# Install the KOMAROVA_CORE one-click desktop launcher.
param(
  [string]$ProjectRoot
)

$ErrorActionPreference = 'Stop'
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
if ([string]::IsNullOrWhiteSpace($ProjectRoot)) {
  $root = [System.IO.Path]::GetFullPath((Join-Path $scriptDir '..\..'))
} else {
  $root = [System.IO.Path]::GetFullPath($ProjectRoot)
  if (-not (Test-Path -LiteralPath $root -PathType Container)) {
    throw "Папка проекта не найдена: $root"
  }
}

if (-not ((Test-Path (Join-Path $root 'server.py')) -and (Test-Path (Join-Path $root 'server.py.new')))) {
  Add-Type -AssemblyName System.Windows.Forms
  $dialog = New-Object System.Windows.Forms.FolderBrowserDialog
  $dialog.Description = 'Выберите корневую папку KOMAROVA_CORE'
  if ($dialog.ShowDialog() -ne [System.Windows.Forms.DialogResult]::OK) { throw 'Установка отменена.' }
  $root = $dialog.SelectedPath
}
$source = Join-Path $scriptDir 'KOMAROVA_CORE_LAUNCHER.ps1'
$registrySource = Join-Path $scriptDir 'COMPONENT_REGISTRY.json'
$dataEngineSource = Join-Path $scriptDir 'KOMAROVA_CORE_DATA.ps1'
$onlineEngineSource = Join-Path $scriptDir 'KOMAROVA_CORE_ONLINE.ps1'
if (-not (Test-Path -LiteralPath $source -PathType Leaf)) { throw "Не найден файл диспетчера: $source" }
if (-not (Test-Path -LiteralPath $registrySource -PathType Leaf)) { throw "Не найден реестр компонентов: $registrySource" }
if (-not (Test-Path -LiteralPath $dataEngineSource -PathType Leaf)) { throw "Не найден движок DATA: $dataEngineSource" }
if (-not (Test-Path -LiteralPath $onlineEngineSource -PathType Leaf)) { throw "Не найден модуль ONLINE: $onlineEngineSource" }

$launcherDir = Join-Path (Split-Path -Parent $root) 'KOMAROVA_CORE_LAUNCHER'
New-Item -ItemType Directory -Path $launcherDir -Force | Out-Null
$targetLauncher = Join-Path $launcherDir 'KOMAROVA_CORE_LAUNCHER.ps1'
$targetRegistry = Join-Path $launcherDir 'COMPONENT_REGISTRY.json'
$targetDataEngine = Join-Path $launcherDir 'KOMAROVA_CORE_DATA.ps1'
$targetOnlineEngine = Join-Path $launcherDir 'KOMAROVA_CORE_ONLINE.ps1'
$backupDir = Join-Path $launcherDir 'backups'
New-Item -ItemType Directory -Path $backupDir -Force | Out-Null

if (Test-Path -LiteralPath $targetLauncher -PathType Leaf) {
  $stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
  Copy-Item -LiteralPath $targetLauncher -Destination (Join-Path $backupDir "KOMAROVA_CORE_LAUNCHER.ps1.backup-$stamp")
}
Copy-Item -LiteralPath $source -Destination $targetLauncher -Force
if (Test-Path -LiteralPath $targetRegistry -PathType Leaf) {
  $stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
  Copy-Item -LiteralPath $targetRegistry -Destination (Join-Path $backupDir "COMPONENT_REGISTRY.json.backup-$stamp")
}
Copy-Item -LiteralPath $registrySource -Destination $targetRegistry -Force
if (Test-Path -LiteralPath $targetDataEngine -PathType Leaf) {
  $stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
  Copy-Item -LiteralPath $targetDataEngine -Destination (Join-Path $backupDir "KOMAROVA_CORE_DATA.ps1.backup-$stamp")
}
Copy-Item -LiteralPath $dataEngineSource -Destination $targetDataEngine -Force
if (Test-Path -LiteralPath $targetOnlineEngine -PathType Leaf) {
  $stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
  Copy-Item -LiteralPath $targetOnlineEngine -Destination (Join-Path $backupDir "KOMAROVA_CORE_ONLINE.ps1.backup-$stamp")
}
Copy-Item -LiteralPath $onlineEngineSource -Destination $targetOnlineEngine -Force

# Create a small custom Windows icon for the desktop shortcut.
$iconPath = Join-Path $launcherDir 'KOMAROVA_CORE.ico'
try {
  Add-Type -AssemblyName System.Drawing
  $bitmap = [System.Drawing.Bitmap]::new(64,64)
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $rect = [System.Drawing.Rectangle]::new(0,0,64,64)
  $background = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
    $rect,
    [System.Drawing.Color]::FromArgb(12,28,54),
    [System.Drawing.Color]::FromArgb(24,105,145),
    [single]45
  )
  $graphics.FillRectangle($background,$rect)
  $ringPen = [System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb(120,190,235),2.5)
  $graphics.DrawEllipse($ringPen,7,7,50,50)
  $font = [System.Drawing.Font]::new('Segoe UI',29,[System.Drawing.FontStyle]::Bold,[System.Drawing.GraphicsUnit]::Pixel)
  $format = [System.Drawing.StringFormat]::new()
  $format.Alignment = [System.Drawing.StringAlignment]::Center
  $format.LineAlignment = [System.Drawing.StringAlignment]::Center
  $textRect = [System.Drawing.RectangleF]::new(0,1,64,62)
  $graphics.DrawString('K',$font,[System.Drawing.Brushes]::White,$textRect,$format)
  $nativeIcon = [System.Drawing.Icon]::FromHandle($bitmap.GetHicon())
  $stream = [System.IO.File]::Open($iconPath,[System.IO.FileMode]::Create)
  $nativeIcon.Save($stream)
  $stream.Dispose()
  $nativeIcon.Dispose()
  $format.Dispose()
  $font.Dispose()
  $ringPen.Dispose()
  $background.Dispose()
  $graphics.Dispose()
  $bitmap.Dispose()
} catch {
  Write-Warning "Не удалось создать собственную иконку: $($_.Exception.Message). Будет использована системная иконка."
  $iconPath = "$env:SystemRoot\System32\shell32.dll"
}

$desktop = [Environment]::GetFolderPath('Desktop')
$shortcutPath = Join-Path $desktop 'KOMAROVA_CORE.lnk'
if (Test-Path -LiteralPath $shortcutPath -PathType Leaf) {
  $stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
  Copy-Item -LiteralPath $shortcutPath -Destination (Join-Path $backupDir "KOMAROVA_CORE.lnk.backup-$stamp")
}

$powerShell = Get-Command pwsh.exe -ErrorAction SilentlyContinue
if (-not $powerShell) { $powerShell = Get-Command powershell.exe -ErrorAction SilentlyContinue }
if (-not $powerShell) { throw 'Не найден PowerShell для ярлыка.' }

$wsh = New-Object -ComObject WScript.Shell
$shortcut = $wsh.CreateShortcut($shortcutPath)
$shortcut.TargetPath = $powerShell.Source
$q = [char]34
$shortcut.Arguments = "-NoProfile -ExecutionPolicy Bypass -File $q$targetLauncher$q"
$shortcut.WorkingDirectory = $launcherDir
$shortcut.Description = 'KOMAROVA_CORE | Единый диспетчер CORE + LOCAL + ONLINE + DATA'
$shortcut.IconLocation = "$iconPath,0"
$shortcut.Save()

# Optional desktop shortcuts for DB Browser editions. Never install software automatically.
$registry = Get-Content -LiteralPath $targetRegistry -Raw | ConvertFrom-Json
foreach ($cap in @($registry.capabilities | Where-Object { $_.type -eq 'desktop_tool' })) {
  $exe = $null
  foreach ($candidate in $cap.paths) { if (Test-Path -LiteralPath $candidate -PathType Leaf) { $exe = $candidate; break } }
  if (-not $exe) {
    $cmdName = if ($cap.id -eq 'DB_BROWSER_SQLCIPHER') { 'sqlitebrowser-sqlcipher.exe' } else { 'sqlitebrowser.exe' }
    $found = Get-Command $cmdName -ErrorAction SilentlyContinue
    if ($found) { $exe = $found.Source }
  }
  if ($exe) {
    $safeName = if ($cap.id -eq 'DB_BROWSER_SQLCIPHER') { 'DB Browser SQLCipher.lnk' } else { 'DB Browser SQLite.lnk' }
    $toolShortcutPath = Join-Path $desktop $safeName
    if (Test-Path -LiteralPath $toolShortcutPath -PathType Leaf) {
      $stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
      Copy-Item -LiteralPath $toolShortcutPath -Destination (Join-Path $backupDir ($safeName + '.backup-' + $stamp))
    }
    $toolShortcut = $wsh.CreateShortcut($toolShortcutPath)
    $toolShortcut.TargetPath = $exe
    $toolShortcut.WorkingDirectory = Split-Path -Parent $exe
    $toolShortcut.Description = $cap.title
    $toolShortcut.Save()
    Write-Host "Ярлык инструмента создан: $toolShortcutPath"
  } else {
    Write-Host "Не установлен, ярлык пропущен: $($cap.title)" -ForegroundColor Yellow
  }
}

Write-Host 'УСТАНОВКА ЗАВЕРШЕНА' -ForegroundColor Green
Write-Host "Проект: $root"
Write-Host "Переносимый запускатель: $targetLauncher"
Write-Host "Иконка: $iconPath"
Write-Host "Кнопка рабочего стола: $shortcutPath" -ForegroundColor Green
Write-Host 'Ярлык открывает единый диспетчер CORE / LOCAL / ONLINE / DATA. Неизвестные процессы не останавливаются. Файлы проекта, базы, секреты и оригиналы не изменяются.' -ForegroundColor Cyan

# Open the dispatcher immediately after installation so the user sees the control window.
$launcherArgs = '-NoProfile -ExecutionPolicy Bypass -File "' + $targetLauncher + '"'
Start-Process -FilePath $powerShell.Source -ArgumentList $launcherArgs -WorkingDirectory $launcherDir | Out-Null
