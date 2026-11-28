# Install-KOMAROVA_CORE_LAUNCHER.ps1
$ErrorActionPreference = 'Stop'
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$root = [System.IO.Path]::GetFullPath((Join-Path $scriptDir '..\..'))
if (-not ((Test-Path (Join-Path $root 'server.py')) -and (Test-Path (Join-Path $root 'server.py.new')))) {
  Add-Type -AssemblyName System.Windows.Forms
  $d = New-Object System.Windows.Forms.FolderBrowserDialog
  $d.Description = 'Выберите корневую папку KOMAROVA_CORE'
  if ($d.ShowDialog() -ne [System.Windows.Forms.DialogResult]::OK) { throw 'Установка отменена.' }
  $root = $d.SelectedPath
}
$source = Join-Path $scriptDir 'KOMAROVA_CORE_LAUNCHER.ps1'
if (-not (Test-Path $source)) { throw "Не найден файл запускателя: $source" }
$launcherDir = Join-Path (Split-Path -Parent $root) 'KOMAROVA_CORE_LAUNCHER'
New-Item -ItemType Directory -Path $launcherDir -Force | Out-Null
$targetLauncher = Join-Path $launcherDir 'KOMAROVA_CORE_LAUNCHER.ps1'
if (Test-Path $targetLauncher) {
  $stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
  Copy-Item -LiteralPath $targetLauncher -Destination "$targetLauncher.backup-$stamp"
}
Copy-Item -LiteralPath $source -Destination $targetLauncher
$desktop = [Environment]::GetFolderPath('Desktop')
$shortcutPath = Join-Path $desktop 'KOMAROVA_CORE.lnk'
if (Test-Path $shortcutPath) {
  $stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
  Copy-Item -LiteralPath $shortcutPath -Destination "$shortcutPath.backup-$stamp"
}
$wsh = New-Object -ComObject WScript.Shell
$shortcut = $wsh.CreateShortcut($shortcutPath)
$shortcut.TargetPath = 'powershell.exe'
$q = [char]34
$shortcut.Arguments = "-NoProfile -ExecutionPolicy Bypass -File $q$launcherDir\KOMAROVA_CORE_LAUNCHER.ps1$q"
$shortcut.WorkingDirectory = $launcherDir
$shortcut.Description = 'Запуск LOCAL и TEST контуров KOMAROVA_CORE'
$shortcut.Save()
Write-Host "Установлено: $launcherDir" -ForegroundColor Green
Write-Host "Ярлык: $shortcutPath" -ForegroundColor Green
Write-Host 'Файлы проекта не перемещались и не изменялись.' -ForegroundColor Cyan