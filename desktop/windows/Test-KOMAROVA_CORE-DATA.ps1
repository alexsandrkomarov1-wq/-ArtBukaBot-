$ErrorActionPreference='Stop'
$engine=Join-Path $PSScriptRoot 'KOMAROVA_CORE_DATA.ps1'
. $engine
$base=Join-Path ([IO.Path]::GetTempPath()) ('KCORE-DATA-TEST-'+[guid]::NewGuid().ToString('N'))
$root=Join-Path $base 'project';$backup=Join-Path $base 'backup';$restore=Join-Path $base 'restore';$sync=Join-Path $base 'sync'
try{
 New-Item -ItemType Directory -Path (Join-Path $root 'CORE') -Force|Out-Null
 Set-Content -LiteralPath (Join-Path $root 'CORE\PROJECT_MANIFEST.json') -Value '{"project_uid":"KCORE-7F3A6B2E-2026-0001"}' -Encoding utf8
 New-Item -ItemType Directory -Path (Join-Path $root 'data') -Force|Out-Null
 Set-Content -LiteralPath (Join-Path $root 'data\sample.txt') -Value 'synthetic-data-test' -Encoding utf8
 $b=New-KCoreBackup -Root $root -BackupDirectory $backup
 if(!$b.encrypted -or !(Test-Path $b.path)){throw 'Backup creation failed'}
 $v=Test-KCoreBackup -Package $b.path
 if(!$v.verified -or $v.files -lt 2){throw 'Backup SHA256 verification failed'}
 $r=Restore-KCoreBackup -Package $b.path -Destination $restore
 if(!$r.verified -or (Get-Content (Join-Path $restore 'data\sample.txt') -Raw).Trim() -ne 'synthetic-data-test'){throw 'Staged restore failed'}
 $s=Sync-KCoreBackup -Package $b.path -Destination $sync
 if(!$s.verified -or !(Test-Path $s.destination)){throw 'Additive sync failed'}
 try{Restore-KCoreBackup -Package $b.path -Destination $restore;throw 'Restore overwrote an existing destination'}catch{if($_.Exception.Message -like 'Restore overwrote*'){throw}}
 Write-Host 'DATA BACKUP / SHA256 / STAGED RESTORE / ADDITIVE SYNC: PASS' -ForegroundColor Green
}finally{if(Test-Path $base){Remove-Item $base -Recurse -Force -ErrorAction SilentlyContinue}}
