# KOMAROVA_CORE local browser bridge for the local OpenAI-compatible model server.
# Run in PowerShell 7 on the PC where Qwen3 is already running on 127.0.0.1:8080.
# Stop with Ctrl+C. This service binds to loopback only and does not expose the model to LAN.
$ErrorActionPreference = "Stop"
$ModelBase = "http://127.0.0.1:8080"
$ListenPrefix = "http://127.0.0.1:8765/"
$AllowedOrigins = @(
  "https://alexsandrkomarov1-wq.github.io",
  "http://127.0.0.1:43871",
  "http://localhost:43871"
)
$listener = [System.Net.HttpListener]::new()
$listener.Prefixes.Add($ListenPrefix)
try {
  $listener.Start()
  Write-Host "KOMAROVA_CORE local AI bridge: $ListenPrefix" -ForegroundColor Green
  Write-Host "Model endpoint: $ModelBase"
  Write-Host "Allowed website: https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-/"
  Write-Host "Stop: Ctrl+C"
  while ($listener.IsListening) {
    $context = $listener.GetContext()
    $request = $context.Request
    $response = $context.Response
    $origin = $request.Headers["Origin"]
    if ($origin -and $AllowedOrigins -notcontains $origin) {
      $response.StatusCode = 403
      $payload = @{ ok = $false; error = "Origin is not allowed." } | ConvertTo-Json -Compress
    }
    else {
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
      }
      elseif ($request.Url.AbsolutePath -eq "/health" -and $request.HttpMethod -eq "GET") {
        try {
          $models = Invoke-RestMethod -Uri "$ModelBase/v1/models" -TimeoutSec 8
          $model = $null
          if ($models.data -and $models.data.Count -gt 0) { $model = $models.data[0].id }
          elseif ($models.models -and $models.models.Count -gt 0) { $model = $models.models[0].name }
          if (-not $model) { throw "Модель не найдена в /v1/models." }
          $response.StatusCode = 200
          $payload = @{ ok = $true; model = [string]$model; endpoint = "127.0.0.1:8080" } | ConvertTo-Json -Compress
        }
        catch {
          $response.StatusCode = 503
          $payload = @{ ok = $false; error = $_.Exception.Message; endpoint = "127.0.0.1:8080" } | ConvertTo-Json -Compress
        }
      }
      elseif ($request.Url.AbsolutePath -eq "/chat" -and $request.HttpMethod -eq "POST") {
        try {
          $reader = [System.IO.StreamReader]::new($request.InputStream, $request.ContentEncoding)
          $inputText = $reader.ReadToEnd()
          $reader.Dispose()
          $inputData = $inputText | ConvertFrom-Json
          $prompt = ([string]$inputData.prompt).Trim()
          if (-not $prompt) { throw "Введите вопрос." }
          if ($prompt.Length -gt 4000) { $prompt = $prompt.Substring(0, 4000) }
          $models = Invoke-RestMethod -Uri "$ModelBase/v1/models" -TimeoutSec 8
          $model = $null
          if ($models.data -and $models.data.Count -gt 0) { $model = $models.data[0].id }
          elseif ($models.models -and $models.models.Count -gt 0) { $model = $models.models[0].name }
          if (-not $model) { throw "На локальном сервере нет загруженной модели." }
          $messages = @(
            @{ role = "system"; content = "Ты полезный русскоязычный помощник. Отвечай естественно, ясно и по делу. Не выдумывай факты; если не уверен, прямо скажи об этом. Ты отдельный модуль вопросов и ответов KOMAROVA_CORE, не персонаж Ирочка." }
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
          $body = @{
            model = [string]$model
            messages = $messages
            max_tokens = 700
            temperature = 0.65
          } | ConvertTo-Json -Depth 12 -Compress
          $result = Invoke-RestMethod -Uri "$ModelBase/v1/chat/completions" -Method Post -ContentType "application/json" -Body $body -TimeoutSec 120
          $answer = $result.choices[0].message.content
          if ($answer -is [array]) { $answer = (($answer | ForEach-Object { $_.text }) -join "") }
          if (-not $answer) { throw "Модель вернула пустой ответ." }
          $response.StatusCode = 200
          $payload = @{ ok = $true; model = [string]$model; text = [string]$answer } | ConvertTo-Json -Compress
        }
        catch {
          $response.StatusCode = 502
          $payload = @{ ok = $false; error = $_.Exception.Message } | ConvertTo-Json -Compress
        }
      }
      else {
        $response.StatusCode = 404
        $payload = @{ ok = $false; error = "Not found" } | ConvertTo-Json -Compress
      }
    }
    $bytes = [System.Text.Encoding]::UTF8.GetBytes([string]$payload)
    $response.ContentType = "application/json; charset=utf-8"
    $response.ContentLength64 = $bytes.Length
    try { $response.OutputStream.Write($bytes, 0, $bytes.Length) } finally { $response.Close() }
  }
}
finally {
  if ($listener.IsListening) { $listener.Stop() }
  $listener.Close()
}
