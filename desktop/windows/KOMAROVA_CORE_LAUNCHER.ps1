# KOMAROVA_CORE unified four-component launcher
# Project UID: KCORE-7F3A6B2E-2026-0001
$ErrorActionPreference = 'Continue'
$LauncherDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ProjectUid = 'KCORE-7F3A6B2E-2026-0001'
$script:Statuses = [System.Collections.Generic.List[string]]::new()

function Add-Status([string]$Name, [string]$State, [string]$Details) {
  $line = '{0,-34} {1,-18} {2}' -f $Name, $State, $Details
  $script:Statuses.Add($line)
  $color = if ($State -eq 'READY' -or $State -eq 'PASSED') { 'Green' } elseif ($State -eq 'PARTIAL') { 'Yellow' } else { 'Red' }
  Write-Host $line -ForegroundColor $color
}

function Find-CoreRoot {
  $candidates = @(
    (Join-Path $LauncherDir '..\KOMAROVA_CORE'),
    (Join-Path $LauncherDir '..'),
    (Join-Path $LauncherDir '..\..\KOMAROVA_CORE')
  )
  foreach ($candidate in $candidates) {
    try {
      $full = [System.IO.Path]::GetFullPath($candidate)
      if ((Test-Path (Join-Path $full 'server.py')) -and (Test-Path (Join-Path $full 'server.py.new'))) { return $full }
    } catch {}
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
  try {
    $response = Invoke-WebRequest -Uri $Url -TimeoutSec 3 -UseBasicParsing
    return ($response.StatusCode -ge 200 -and $response.StatusCode -lt 400)
  } catch {
    try {
      if ($_.Exception.Response -and [int]$_.Exception.Response.StatusCode -ge 200 -and [int]$_.Exception.Response.StatusCode -lt 400) { return $true }
    } catch {}
    return $false
  }
}

function Find-Browser {
  $paths = @(
    "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
    "$env:ProgramFiles(x86)\Microsoft\Edge\Application\msedge.exe",
    "$env:LOCALAPPDATA\Microsoft\Edge\Application\msedge.exe",
    "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
    "$env:ProgramFiles(x86)\Google\Chrome\Application\chrome.exe",
    "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe",
    "$env:ProgramFiles\Mozilla Firefox\firefox.exe",
    "$env:ProgramFiles(x86)\Mozilla Firefox\firefox.exe"
  )
  foreach ($path in $paths) { if ($path -and (Test-Path $path)) { return $path } }
  foreach ($name in @('msedge.exe','chrome.exe','firefox.exe')) {
    $command = Get-Command $name -ErrorAction SilentlyContinue
    if ($command) { return $command.Source }
  }
  return $null
}

function Open-ComponentWindow([string]$Name, [string]$Url) {
  try {
    if ($script:Browser) {
      Start-Process -FilePath $script:Browser -ArgumentList @('--new-window', $Url) | Out-Null
    } else {
      Start-Process -FilePath $Url | Out-Null
    }
    Add-Status $Name 'PARTIAL' 'Окно браузера запрошено; работа удалённой среды не подтверждена.'
  } catch {
    Add-Status $Name 'FAILED' $_.Exception.Message
  }
}

function Start-LocalComponent([string]$Root, [int]$Port, [string]$ScriptName, [string]$Name) {
  $url = "http://127.0.0.1:$Port/"
  try {
    if (Test-Http $url) {
      Add-Status $Name 'READY' "HTTP отвечает: $url"
      Open-ComponentWindow "$Name / интерфейс" $url
      return
    }

    $listener = $null
    try { $listener = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1 } catch {}
    if ($listener) {
      $owner = Get-Process -Id $listener.OwningProcess -ErrorAction SilentlyContinue
      $ownerName = if ($owner) { $owner.ProcessName } else { 'unknown process' }
      Add-Status $Name 'FAILED' "Порт занят PID $($listener.OwningProcess) ($ownerName), HTTP не отвечает. Процесс не остановлен."
      return
    }

    $scriptPath = Join-Path $Root $ScriptName
    if (-not (Test-Path -LiteralPath $scriptPath -PathType Leaf)) {
      Add-Status $Name 'FAILED' "Файл сервера не найден: $scriptPath"
      return
    }
    $pythonLauncher = Get-Command py.exe -ErrorAction SilentlyContinue
    if (-not $pythonLauncher) {
      Add-Status $Name 'FAILED' 'Не найден Python Launcher py.exe.'
      return
    }

    $hostCommand = Get-Command pwsh.exe -ErrorAction SilentlyContinue
    if (-not $hostCommand) { $hostCommand = Get-Command powershell.exe -ErrorAction SilentlyContinue }
    if (-not $hostCommand) {
      Add-Status $Name 'FAILED' 'Не найден PowerShell для отдельного окна сервера.'
      return
    }

    $command = "Set-Location -LiteralPath '$Root'; py -3.10 '$scriptPath'"
    Start-Process -FilePath $hostCommand.Source -ArgumentList @('-NoExit','-Command',$command) -WorkingDirectory $Root | Out-Null

    for ($i = 0; $i -lt 25; $i++) {
      Start-Sleep -Seconds 1
      if (Test-Http $url) {
        Add-Status $Name 'READY' "Запущен и отвечает: $url"
        Open-ComponentWindow "$Name / интерфейс" $url
        return
      }
    }
    Add-Status $Name 'PARTIAL' 'Процесс запрошен, но HTTP-ответ за 25 секунд не подтверждён. Окно сервера оставлено открытым.'
  } catch {
    Add-Status $Name 'FAILED' $_.Exception.Message
  }
}

function Start-PluginRegistryComponent([string]$Root) {
  $validator = Join-Path $Root 'CORE\tools\validate_registries.py'
  $pythonLauncher = Get-Command py.exe -ErrorAction SilentlyContinue
  if (-not (Test-Path -LiteralPath $validator -PathType Leaf)) {
    Add-Status 'Plugin Support Registry' 'FAILED' 'Не найден CORE\tools\validate_registries.py.'
  } elseif (-not $pythonLauncher) {
    Add-Status 'Plugin Support Registry' 'PARTIAL' 'Локальная проверка пропущена: py.exe не найден.'
  } else {
    try {
      & $pythonLauncher.Source -3.10 $validator
      if ($LASTEXITCODE -eq 0) {
        Add-Status 'Plugin Support Registry' 'PASSED' 'Локальная структурная проверка реестров пройдена.'
      } else {
        Add-Status 'Plugin Support Registry' 'FAILED' "Проверка реестров завершилась с кодом $LASTEXITCODE."
      }
    } catch {
      Add-Status 'Plugin Support Registry' 'FAILED' $_.Exception.Message
    }
  }

  Open-ComponentWindow 'Plugin Registry / Colab notebook' $script:PluginNotebookUrl
}

try {
  Write-Host ''
  Write-Host 'KOMAROVA_CORE | ЕДИНЫЙ ЦЕНТР ЗАПУСКА' -ForegroundColor Cyan
  Write-Host "Project UID: $ProjectUid" -ForegroundColor DarkCyan
  Write-Host 'Запуск четырёх независимых компонентов. Неизвестные процессы не останавливаются.' -ForegroundColor Gray
  Write-Host ''

  $Root = Find-CoreRoot
  Write-Host "Корень проекта: $Root" -ForegroundColor Cyan
  $script:Browser = Find-Browser
  if ($script:Browser) { Write-Host "Браузер: $script:Browser" -ForegroundColor Gray }
  else { Write-Host 'Используется браузер Windows по умолчанию.' -ForegroundColor Yellow }

  $repo = 'alexsandrkomarov1-wq/-ArtBukaBot-'
  $branch = 'core-backend-foundation'
  $script:QwenNotebookUrl = "https://colab.research.google.com/github/$repo/blob/$branch/notebooks/KOMAROVA_CORE_Qwen_Research.ipynb"
  $script:PluginNotebookUrl = "https://colab.research.google.com/github/$repo/blob/$branch/notebooks/KOMAROVA_CORE_Plugin_Support_Registry.ipynb"

  # Component 1: existing LOCAL server.py on 8080.
  Start-LocalComponent -Root $Root -Port 8080 -ScriptName 'server.py' -Name 'KOMAROVA_CORE_LOCAL'

  # Component 2: TEST server.py.new on 8081.
  Start-LocalComponent -Root $Root -Port 8081 -ScriptName 'server.py.new' -Name 'KOMAROVA_CORE_TEST'

  # Component 3: Colab Qwen notebook. Opening a notebook does not claim inference is running.
  Open-ComponentWindow 'KOMAROVA_CORE_Qwen_Research' $script:QwenNotebookUrl

  # Component 4: local registry validation plus the corresponding Colab notebook.
  Start-PluginRegistryComponent -Root $Root

  Write-Host ''
  Write-Host 'ИТОГ ЧЕТЫРЁХ КОМПОНЕНТОВ' -ForegroundColor Cyan
  foreach ($status in $script:Statuses) { Write-Host $status }
  Write-Host ''
  Write-Host 'READY/PASSED = проверка пройдена; PARTIAL = запуск запрошен, но полная готовность не подтверждена; FAILED = компонент не запущен.' -ForegroundColor Gray
  Write-Host 'Colab считается работающим только после ручного запуска notebook и успешного выполнения его ячеек.' -ForegroundColor Gray
} catch {
  Add-Status 'LAUNCHER' 'FAILED' $_.Exception.Message
}

Write-Host ''
Read-Host 'Нажмите Enter, чтобы закрыть окно отчёта. Окна серверов останутся открытыми'
