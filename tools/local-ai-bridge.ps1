# KOMAROVA_CORE local browser bridge and Qwen3 launcher.
# Run with PowerShell 7 on the PC that stores the local model.
# The model and bridge bind to loopback only; nothing is exposed to the LAN.
$ErrorActionPreference = "Stop"
$ModelBase = "http://127.0.0.1:8080"
$ListenPrefix = "http://127.0.0.1:8765/"
$ModelExe = "E:\KOMAROVA_CORE\AI\runtime\llama.cpp-build\bin\llama-server.exe"
$ModelPath = "E:\KOMAROVA_CORE\AI\models\Qwen3-1.7B-Q4_K_M.gguf"
$LogRoot = "E:\KOMAROVA_CORE\AI"
$AllowedOrigins = @(
  "https://alexsandrkomarov1-wq.github.io",
  "https://artbukabot.alexsandr-komarov1.workers.dev",
  "http://127.0.0.1:43871",
  "http://localhost:43871"
)

function Get-LoadedModel {
  try {
    $models = Invoke-RestMethod -Uri "$ModelBase/v1/models" -TimeoutSec 5
    if ($models.data -and $models.data.Count -gt 0) { return [string]$models.data[0].id }
    if ($models.models -and $models.models.Count -gt 0) { return [string]$models.models[0].name }
  } catch {}
  return $null
}

# Reuse a ready Qwen3 process. Otherwise start it from the known local installation.
$model = Get-LoadedModel
if (-not $model) {
  if (-not (Test-Path -LiteralPath $ModelExe -PathType Leaf)) {
    throw "Не найден llama-server.exe: $ModelExe"
  }
  if (-not (Test-Path -LiteralPath $ModelPath -PathType Leaf)) {
    throw "Не найдена модель Qwen3: $ModelPath"
  }
  $modelFile = Get-Item -LiteralPath $ModelPath
  if ($modelFile.Length -lt 100MB) {
    $modelSizeMB = [math]::Round($modelFile.Length / 1MB, 1)
    throw "Файл Qwen3 неполный или повреждён: $modelSizeMB MB. Нужен полноценный GGUF-файл (не менее 100 MB). Существующий файл не удалён и не заменён."
  }
  New-Item -ItemType Directory -Force -Path $LogRoot | Out-Null
  $stdout = Join-Path $LogRoot "qwen-server.log"
  $stderr = Join-Path $LogRoot "qwen-server-error.log"
  $tcp = [System.Net.Sockets.TcpClient]::new()
  $serverPortOpen = $false
  try { $tcp.Connect("127.0.0.1", 8080); $serverPortOpen = $true } catch {} finally { $tcp.Dispose() }
  if (-not $serverPortOpen) {
    Write-Host "Запускаю Qwen3 на CPU, порт 8080…" -ForegroundColor Cyan
    $serverProcess = Start-Process -FilePath $ModelExe -ArgumentList @("--host","127.0.0.1","--port","8080","-m",$ModelPath,"-c","1024","-ngl","0") -WindowStyle Hidden -PassThru -RedirectStandardOutput $stdout -RedirectStandardError $stderr
  } else {
    Write-Host "Сервер 8080 уже запущен, ожидаю завершения загрузки модели…" -ForegroundColor Cyan
    $serverProcess = $null
  }
  $deadline = (Get-Date).AddSeconds(240)
  while ((Get-Date) -lt $deadline) {
    $model = Get-LoadedModel
    if ($model) { break }
    if ($serverProcess -and $serverProcess.HasExited) {
      throw "llama-server завершился при загрузке Qwen3. Проверьте лог: $stderr"
    }
    Start-Sleep -Seconds 2
  }
  if (-not $model) {
    throw "Qwen3 не стала доступна за 240 секунд. Проверьте $stderr и убедитесь, что на диске E: достаточно памяти и места."
  }
}
Write-Host "Qwen3 готова: $model" -ForegroundColor Green

# Avoid a confusing second bridge instance when port 8765 is already occupied.
$tcp = [System.Net.Sockets.TcpClient]::new()
try {
  $tcp.Connect("127.0.0.1", 8765)
  throw "Локальный мост уже занимает порт 8765. Закройте предыдущее окно PowerShell с мостом (Ctrl+C) и запустите этот скрипт снова."
} catch {
  if ($_.Exception.Message -like "Локальный мост уже занимает*") { throw }
} finally { $tcp.Dispose() }

$listener = [System.Net.HttpListener]::new()
$listener.Prefixes.Add($ListenPrefix)
try {
  $listener.Start()
  Write-Host "KOMAROVA_CORE local AI bridge: $ListenPrefix" -ForegroundColor Green
  Write-Host "Model: $model · Qwen3 stays on this computer."
  Write-Host "Keep this PowerShell window open. Stop with Ctrl+C."
  while ($listener.IsListening) {
    $context = $listener.GetContext()
    $request = $context.Request
    $response = $context.Response
    $origin = $request.Headers["Origin"]
    if ($origin -and $AllowedOrigins -notcontains $origin) {
      $response.StatusCode = 403
      $payload = @{ ok = $false; error = "Origin is not allowed." } | ConvertTo-Json -Compress
    } else {
      if ($origin) {
        $response.Headers["Access-Control-Allow-Origin"] = $origin
        $response.Headers["Vary"] = "Origin"
      }
      $response.Headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
      $response.Headers["Access-Control-Allow-Headers"] = "Content-Type"
      $response.Headers["Access-Control-Allow-Private-Network"] = "true"
      $response.Headers["Cache-Control"] = "no-store"
      if ($request.HttpMethod -eq "OPTIONS") {
        $response.StatusCode = 204
        $payload = ""
      } elseif ($request.Url.AbsolutePath -eq "/health" -and $request.HttpMethod -eq "GET") {
        $model = Get-LoadedModel
        if ($model) {
          $response.StatusCode = 200
          $payload = @{ ok = $true; bridge = $true; model = $model; endpoint = "127.0.0.1:8080" } | ConvertTo-Json -Compress
        } else {
          $response.StatusCode = 503
          $payload = @{ ok = $false; bridge = $true; error = "Qwen3 пока не отвечает на 127.0.0.1:8080." } | ConvertTo-Json -Compress
        }
      } elseif ($request.Url.AbsolutePath -eq "/chat" -and $request.HttpMethod -eq "POST") {
        try {
          $reader = [System.IO.StreamReader]::new($request.InputStream, $request.ContentEncoding)
          $inputText = $reader.ReadToEnd()
          $reader.Dispose()
          $inputData = $inputText | ConvertFrom-Json
          $prompt = ([string]$inputData.prompt).Trim()
          if (-not $prompt) { throw "Введите вопрос." }
          if ($prompt.Length -gt 4000) { $prompt = $prompt.Substring(0, 4000) }
          $model = Get-LoadedModel
          if (-not $model) { throw "На локальном сервере нет загруженной модели." }
          $messages = @(
            @{ role = "system"; content = "Ты Ирочка, русскоязычный помощник семейной программы KOMAROVA_CORE. Отвечай естественно, доброжелательно и по делу. Не выдумывай факты; если не уверена, прямо скажи об этом. Не утверждай, что выполняешь действия на компьютере, если у тебя нет соответствующего инструмента." }
          )
          if ($inputData.history -is [array]) {
            foreach ($item in ($inputData.history | Select-Object -Last 10)) {
              if ($item.role -in @("user", "assistant") -and $item.content) {
                $content = [string]$item.content
                if ($content.Length -gt 1500) { $content = $content.Substring(0, 1500) }
                $messages += @{ role = [string]$item.role; content = $content }
              }
            }
          }
          $messages += @{ role = "user"; content = $prompt }
          $body = @{ model = $model; messages = $messages; max_tokens = 700; temperature = 0.65 } | ConvertTo-Json -Depth 12 -Compress
          $result = Invoke-RestMethod -Uri "$ModelBase/v1/chat/completions" -Method Post -ContentType "application/json" -Body $body -TimeoutSec 180
          $answer = $result.choices[0].message.content
          if ($answer -is [array]) { $answer = (($answer | ForEach-Object { $_.text }) -join "") }
          if (-not $answer) { throw "Модель вернула пустой ответ." }
          $response.StatusCode = 200
          $payload = @{ ok = $true; model = $model; text = [string]$answer } | ConvertTo-Json -Compress
        } catch {
          $response.StatusCode = 502
          $payload = @{ ok = $false; error = $_.Exception.Message } | ConvertTo-Json -Compress
        }
      } else {
        $response.StatusCode = 404
        $payload = @{ ok = $false; error = "Not found" } | ConvertTo-Json -Compress
      }
    }
    $bytes = [System.Text.Encoding]::UTF8.GetBytes([string]$payload)
    $response.ContentType = "application/json; charset=utf-8"
    $response.ContentLength64 = $bytes.Length
    try { $response.OutputStream.Write($bytes, 0, $bytes.Length) } finally { $response.Close() }
  }
} finally {
  if ($listener.IsListening) { $listener.Stop() }
  $listener.Close()
}
