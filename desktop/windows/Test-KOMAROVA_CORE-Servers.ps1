[CmdletBinding()]
param([int[]]$Ports=@(8080,8081))
$ErrorActionPreference="Continue"
foreach($Port in $Ports){
 Write-Host "";Write-Host "=== PORT $Port ==="
 $Listeners=@(Get-NetTCPConnection -State Listen -LocalPort $Port -ErrorAction SilentlyContinue)
 if(-not $Listeners){Write-Host "NO_LISTENER";continue}
 foreach($L in $Listeners){
  $P=Get-CimInstance Win32_Process -Filter "ProcessId=$($L.OwningProcess)" -ErrorAction SilentlyContinue
  [pscustomobject]@{Port=$Port;PID=$L.OwningProcess;Process=$P.Name;CommandLine=$P.CommandLine}|Format-List
 }
 foreach($Path in @("/","/api/status","/api/health")){
  try{$R=Invoke-RestMethod -Uri "http://127.0.0.1:$Port$Path" -TimeoutSec 5
   Write-Host "HTTP $Path : OK"
   if($Path -ne "/"){$R|ConvertTo-Json -Depth 6}
  }catch{Write-Host "HTTP $Path : FAILED"}
 }
}
$Root=(Resolve-Path (Join-Path $PSScriptRoot "..\..\..")).Path
Write-Host "";Write-Host "=== DATABASE REFERENCES IN SERVER SOURCE ==="
foreach($Name in @("server.py","server.py.new")){
 $Path=Join-Path $Root $Name
 if(Test-Path $Path){Write-Host "-- $Name --";Select-String -Path $Path -Pattern "sqlite|database|DB_PATH|PORT\s*="|ForEach-Object{"{0}: {1}" -f $_.LineNumber,$_.Line.Trim()}}
}
Write-Host "READ ONLY: no processes stopped and no databases modified."
