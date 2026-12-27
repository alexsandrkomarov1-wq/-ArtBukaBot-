$ErrorActionPreference = "Continue"
$ProgressPreference = "SilentlyContinue"
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$checks = [System.Collections.Generic.List[object]]::new()
function Add-Check([string]$Name,[bool]$Ok,[string]$Detail,[string]$Level="REQUIRED") {
  $checks.Add([pscustomobject]@{Name=$Name;Status=$(if($Ok){"OK"}elseif($Level -eq "OPTIONAL"){"OPTIONAL-MISSING"}else{"MISSING"});Detail=$Detail;Level=$Level})
}
function Find-CommandPath([string]$Name) {
  $cmd = Get-Command $Name -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($cmd) { return $cmd.Source }
  return $null
}
Write-Host "KOMAROVA_CORE Windows development environment audit"
Write-Host "Computer: $env:COMPUTERNAME | OS: $([Environment]::OSVersion.VersionString)"
Write-Host "Repository: $repoRoot"
Write-Host ""
foreach ($name in @("git","node","npm","python","java","javac","gradle","adb","sdkmanager","cmake","ninja","cl","mpv","ffmpeg")) {
  $p = Find-CommandPath $name
  if ($p) { Add-Check $name $true $p "OPTIONAL" }
  else { Add-Check $name $false "Command not found on PATH" "OPTIONAL" }
}
$javaPath = Find-CommandPath "java"
if ($javaPath) {
  $javaText = (& java -version 2>&1 | Out-String).Trim()
  Add-Check "Java runtime" $true ($javaText -replace '\r?\n','; ') "REQUIRED"
} else { Add-Check "Java runtime" $false "Install JDK 21 and set JAVA_HOME" "REQUIRED" }
$jdkCandidates = @()
if ($env:JAVA_HOME -and (Test-Path (Join-Path $env:JAVA_HOME "bin\java.exe"))) { $jdkCandidates += $env:JAVA_HOME }
foreach($base in @("C:\Program Files\Java","C:\Program Files\Eclipse Adoptium","C:\Program Files\Microsoft")) {
  if(Test-Path $base) {
    $jdkCandidates += Get-ChildItem $base -Directory -ErrorAction SilentlyContinue | Where-Object { $_.Name -match 'jdk|21' -and (Test-Path (Join-Path $_.FullName "bin\java.exe")) } | Select-Object -ExpandProperty FullName
  }
}
$jdkCandidates = $jdkCandidates | Select-Object -Unique
$jdk21 = $false
$jdkDetails = @()
foreach($candidate in $jdkCandidates) {
  $versionText = (& (Join-Path $candidate "bin\java.exe") -version 2>&1 | Out-String)
  if ($versionText -match 'version "21(?:\.|")') { $jdk21 = $true }
  $jdkDetails += (($candidate)+" => "+(($versionText -split '\r?\n' | Select-Object -First 1).Trim()))
}
Add-Check "JDK 21" $jdk21 ($(if($jdkDetails.Count -gt 0){$jdkDetails -join "; "}else{"JDK 21 not found; previous confirmed install was JDK 24"})) "REQUIRED"
$sdkCandidates = @($env:ANDROID_HOME,$env:ANDROID_SDK_ROOT,(Join-Path $env:LOCALAPPDATA "Android\Sdk"),"C:\Android\Sdk") | Where-Object { $_ } | Select-Object -Unique
$sdk = $sdkCandidates | Where-Object { Test-Path (Join-Path $_ "platform-tools\adb.exe") } | Select-Object -First 1
Add-Check "Android SDK" ([bool]$sdk) ($(if($sdk){$sdk}else{"Not found in ANDROID_HOME, ANDROID_SDK_ROOT or standard locations"})) "REQUIRED"
if ($sdk) {
  foreach($rel in @("platform-tools\adb.exe","platforms\android-35\android.jar","build-tools\35.0.0\aapt.exe","build-tools\35.0.0\apksigner.bat")) {
    $full = Join-Path $sdk $rel
    Add-Check ("Android SDK "+$rel) (Test-Path $full) $full "REQUIRED"
  }
  $ndkRoot = Join-Path $sdk "ndk"
  $ndkFound = Test-Path $ndkRoot
  Add-Check "Android NDK" $ndkFound ($(if($ndkFound){(Get-ChildItem $ndkRoot -Directory | Select-Object -ExpandProperty Name) -join ", "}else{"Not installed; only required when native C/C++ Android libraries are integrated"})) "OPTIONAL"
  $cmakeSdk = Join-Path $sdk "cmake"
  Add-Check "Android SDK CMake" (Test-Path $cmakeSdk) ($(if(Test-Path $cmakeSdk){$cmakeSdk}else{"Not installed; required for planned native C/C++ builds"})) "OPTIONAL"
}
$studioPaths = @("$env:ProgramFiles\Android\Android Studio","$env:LOCALAPPDATA\Programs\Android Studio","$env:ProgramFiles\Android Studio")
$studio = $studioPaths | Where-Object { Test-Path $_ } | Select-Object -First 1
Add-Check "Android Studio" ([bool]$studio) ($(if($studio){$studio}else{"Not found in standard locations; command-line SDK can build without the IDE"})) "OPTIONAL"
$vswhere = Join-Path ${env:ProgramFiles(x86)} "Microsoft Visual Studio\Installer\vswhere.exe"
$vs = $null
if (Test-Path $vswhere) { $vs = & $vswhere -latest -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath }
Add-Check "Visual Studio C++ Build Tools" ([bool]$vs) ($(if($vs){$vs}else{"C++ workload not detected; required to compile Windows native C++ engines from source"})) "OPTIONAL"
$cmake = Find-CommandPath "cmake"
Add-Check "CMake" ([bool]$cmake) ($(if($cmake){$cmake}else{"Required for building llama.cpp / whisper.cpp native components from source"})) "OPTIONAL"
$git = Find-CommandPath "git"
Add-Check "Git for Windows" ([bool]$git) ($(if($git){$git}else{"Install Git for Windows for source retrieval and version control"})) "REQUIRED"
$nativeDirs = @("desktop\native","desktop\vendor","desktop\runtime","vendor\media","vendor\ai") | ForEach-Object { Join-Path $repoRoot $_ }
$mpv = $nativeDirs | ForEach-Object { Join-Path $_ "mpv-2.dll" } | Where-Object { Test-Path $_ } | Select-Object -First 1
Add-Check "libmpv runtime" ([bool]$mpv) ($(if($mpv){$mpv}else{"Not bundled; selected for Desktop but integration is still pending"})) "OPTIONAL"
$onnx = Find-CommandPath "onnxruntime_perf_test"
Add-Check "ONNX Runtime CLI" ([bool]$onnx) ($(if($onnx){$onnx}else{"Not detected; Python package and Node package are separate deployment choices"})) "OPTIONAL"
Write-Host ""
$checks | Format-Table -AutoSize -Wrap
$requiredMissing = @($checks | Where-Object { $_.Level -eq "REQUIRED" -and $_.Status -eq "MISSING" })
Write-Host ""
Write-Host ("Required missing: "+$requiredMissing.Count)
Write-Host "This script is read-only. It does not install software, alter PATH, print secrets, or change signing keys."
if ($requiredMissing.Count -gt 0) { exit 2 }
exit 0
