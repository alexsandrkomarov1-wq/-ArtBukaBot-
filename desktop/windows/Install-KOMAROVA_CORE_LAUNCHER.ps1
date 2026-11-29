# Install the KOMAROVA_CORE one-click desktop launcher.
$ErrorActionPreference = 'Stop'
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$root = [System.IO.Path]::GetFullPath((Join-Path $scriptDir '..\..'))

if (-not ((Test-Path (Join-Path $root 'server.py')) -and (Test-Path (Join-Path $root 'server.py.new')))) {
  Add-Type -AssemblyName System.Windows.Forms
  $dialog = New-Object System.Windows.Forms.FolderBrowserDialog
  $dialog.Description = 'Выберите корневую папку KOMAROVA_CORE'
  if ($dialog.ShowDialog() -ne [System.Windows.Forms.DialogResult]::OK) { throw 'Установка отменена.' }
  $root = $dialog.SelectedPath
}
$source = Join-Path $scriptDir 'KOMAROVA_CORE_LAUNCHER.ps1'
if (-not (Test-Path -LiteralPath $source -PathType Leaf)) { throw "Не найден файл запускателя: $source" }

$launcherDir = Join-Path (Split-Path -Parent $root) 'KOMAROVA_CORE_LAUNCHER'
New-Item -ItemType Directory -Path $launcherDir -Force | Out-Null
$targetLauncher = Join-Path $launcherDir 'KOMAROVA_CORE_LAUNCHER.ps1'
$backupDir = Join-Path $launcherDir 'backups'
New-Item -ItemType Directory -Path $backupDir -Force | Out-Null

if (Test-Path -LiteralPath $targetLauncher -PathType Leaf) {
  $stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
  Copy-Item -LiteralPath $targetLauncher -Destination (Join-Path $backupDir "KOMAROVA_CORE_LAUNCHER.ps1.backup-$stamp")
}
Copy-Item -LiteralPath $source -Destination $targetLauncher -Force

# Create a small custom Windows icon for the desktop shortcut.
$iconPath = Join-Path $launcherDir 'KOMAROVA_CORE.ico'
try {
  Add-Type -AssemblyName System.Drawing
  $bitmap = New-Object System.Drawing.Bitmap(64,64)
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $rect = New-Object System.Drawing.Rectangle(0,0,64,64)
  $background = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    $rect,
    [System.Drawing.Color]::FromArgb(12,28,54),
    [System.Drawing.Color]::FromArgb(24,105,145),
    [single]45
  )
  $graphics.FillRectangle($background,$rect)
  $ringPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(120,190,235),2.5)
  $graphics.DrawEllipse($ringPen,7,7,50,50)
  $font = New-Object System.Drawing.Font('Segoe UI',29,[System.Drawing.FontStyle]::Bold,[System.Drawing.GraphicsUnit]::Pixel)
  $format = New-Object System.Drawing.StringFormat
  $format.Alignment = [System.Drawing.StringAlignment]::Center
  $format.LineAlignment = [System.Drawing.StringAlignment]::Center
  $graphics.DrawString('K',$font,[System.Drawing.Brushes]::White,(New-Object System.Drawing.RectangleF(0,1,64,62)),$format)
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
$shortcut.Description = 'KOMAROVA_CORE | Единый центр запуска четырёх компонентов LOCAL + ONLINE'
$shortcut.IconLocation = "$iconPath,0"
$shortcut.Save()

Write-Host 'УСТАНОВКА ЗАВЕРШЕНА' -ForegroundColor Green
Write-Host "Проект: $root"
Write-Host "Переносимый запускатель: $targetLauncher"
Write-Host "Иконка: $iconPath"
Write-Host "Кнопка рабочего стола: $shortcutPath" -ForegroundColor Green
Write-Host 'Ярлык запускает четыре независимых компонента. Файлы проекта, базы, секреты и серверные процессы установщик не изменяет.' -ForegroundColor Cyan
