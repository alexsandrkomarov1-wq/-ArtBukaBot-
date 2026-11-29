# KOMAROVA_CORE_LAUNCHER.ps1
$ErrorActionPreference = 'Stop'
$LauncherDir = Split-Path -Parent $MyInvocation.MyCommand.Path
function Find-CoreRoot {
  $candidates = @((Join-Path $LauncherDir '..\KOMAROVA_CORE'), (Join-Path $LauncherDir '..'), (Join-Path $LauncherDir '..\..\KOMAROVA_CORE'))
  foreach ($candidate in $candidates) {
    try { $full = [System.IO.Path]::GetFullPath($candidate); if ((Test-Path (Join-Path $full 'server.py')) -and (Test-Path (Join-Path $full 'server.py.new'))) { return $full } } catch {}
  }
  Add-Type -AssemblyName System.Windows.Forms
  $dialog = New-Object System.Windows.Forms.FolderBrowserDialog
  $dialog.Description = 'Выберите корневую папку KOMAROVA_CORE'
  if ($dialog.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) {
    $full = $dialog.SelectedPath
    if ((Test-Path (Join-Path $full 'server.py')) -and (Test-Path (Join-Path $full 'server.py.new'))) { return $full }
  }
  throw 'Корень KOMAROVA_CORE не найден: требуются server.py и server.py.new.'
}
function Test-Http([string]$Url) {
  try { return ((Invoke-WebRequest -Uri $Url -TimeoutSec 2 -UseBasicParsing).StatusCode -eq 200) } catch { return $false }
}
function Start-CoreServer([string]$Root, [int]$Port, [string]$ScriptName, [string]$Title) {
  $url = "http://127.0.0.1:$Port/"
  if (Test-Http $url) { Write-Host "$Title уже отвечает: $url" -ForegroundColor Green; return }
  # Never start a duplicate if an unknown process already owns the port.
  $listener = $null
  try { $listener = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1 } catch {}
  if ($listener) {
    $owner = Get-Process -Id $listener.OwningProcess -ErrorAction SilentlyContinue
    $ownerName = if ($owner) { $owner.ProcessName } else { 'unknown process' }
    Write-Warning "${Title}: порт $Port занят PID $($listener.OwningProcess) ($ownerName), но HTTP не отвечает. Дубликат не запускаю; процесс не останавливаю."
    return
  }
  $scriptPath = Join-Path $Root $ScriptName
  if (-not (Test-Path $scriptPath)) { throw "Не найден файл сервера: $scriptPath" }
  if (-not (Get-Command py.exe -ErrorAction SilentlyContinue)) { throw 'Не найден Python Launcher py.exe.' }
  $command = "Set-Location -LiteralPath '$Root'; py -3.10 '$scriptPath'"
  Start-Process -FilePath 'powershell.exe' -ArgumentList @('-NoExit','-Command',$command) -WorkingDirectory $Root
  for ($i=0; $i -lt 25; $i++) { Start-Sleep -Seconds 1; if (Test-Http $url) { Write-Host "$Title запущен: $url" -ForegroundColor Green; return } }
  Write-Warning "$Title не подтвердил HTTP-ответ. Окно сервера оставлено открытым."
}
function Find-Browser {
  $paths = @("$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles(x86)\Microsoft\Edge\Application\msedge.exe", "$env:LOCALAPPDATA\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "$env:ProgramFiles(x86)\Google\Chrome\Application\chrome.exe", "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe", "$env:ProgramFiles\Mozilla Firefox\firefox.exe", "$env:ProgramFiles(x86)\Mozilla Firefox\firefox.exe")
  foreach ($path in $paths) { if ($path -and (Test-Path $path)) { return $path } }
  return $null
}
try {
  $Root = Find-CoreRoot
  Write-Host "KOMAROVA_CORE: $Root" -ForegroundColor Cyan
  Start-CoreServer -Root $Root -Port 8080 -ScriptName 'server.py' -Title 'LOCAL / 8080'
  Start-CoreServer -Root $Root -Port 8081 -ScriptName 'server.py.new' -Title 'TEST / 8081'
  $urls = @('http://127.0.0.1:8080/','http://127.0.0.1:8081/')
  $browser = Find-Browser
  if ($browser) { foreach ($url in $urls) { Start-Process -FilePath $browser -ArgumentList @('--new-window',$url) } }
  else { foreach ($url in $urls) { Start-Process $url } }
  Write-Host 'Готово. Запускатель не останавливает серверы.' -ForegroundColor Cyan
} catch { Write-Host "ОШИБКА: $($_.Exception.Message)" -ForegroundColor Red; Read-Host 'Нажмите Enter для закрытия' }