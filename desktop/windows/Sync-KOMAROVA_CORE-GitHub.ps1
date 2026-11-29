[CmdletBinding()]
param(
 [string]$ProjectRoot=(Split-Path -Parent (Split-Path -Parent $PSScriptRoot)),
 [string]$Branch="core-backend-foundation",
 [switch]$ApplyNewFiles,
 [switch]$ApplyReplacements
)
$ErrorActionPreference="Stop"
$Repo="alexsandrkomarov1-wq/-ArtBukaBot-"
$Url="https://codeload.github.com/$Repo/zip/refs/heads/$Branch"
$Root=(Resolve-Path -LiteralPath $ProjectRoot).Path
$Stamp=Get-Date -Format "yyyyMMdd-HHmmss"
$Stage=Join-Path $env:TEMP "KOMAROVA_CORE-STAGING-$Stamp"
$Zip=Join-Path $env:TEMP "KOMAROVA_CORE-$Stamp.zip"
$Backup=Join-Path $Root "backups\code-sync\$Stamp"
$Report=Join-Path $Root "logs\code-sync-$Stamp.json"
$Denied=@('^\.git/','(^|/)\.env($|\.)','(^|/)client_secret\.json$','(^|/)google_drive_token',
 '(^|/)(data|DATA|media|MEDIA|documents|DOCUMENTS|backups|BACKUPS|exports|EXPORTS|logs|LOGS|instances|RUNTIME)/',
 '(^|/).*\.(sqlite3?|db|kca)$','(^|/)(id_rsa|.*\.pem|.*\.p12)$')
$Rows=[System.Collections.Generic.List[object]]::new()
try {
 New-Item -ItemType Directory -Path $Stage -Force | Out-Null
 Invoke-WebRequest -Uri $Url -OutFile $Zip
 Expand-Archive -LiteralPath $Zip -DestinationPath $Stage -Force
 $SourceRoot=Get-ChildItem -LiteralPath $Stage -Directory | Select-Object -First 1
 if(-not $SourceRoot){throw "GitHub archive is empty"}
 foreach($File in Get-ChildItem -LiteralPath $SourceRoot.FullName -File -Recurse){
  $Rel=$File.FullName.Substring($SourceRoot.FullName.Length).TrimStart('\','/').Replace('\','/')
  if($Denied | Where-Object {$Rel -match $_}){continue}
  $Dest=Join-Path $Root ($Rel.Replace('/','\'))
  $SH=(Get-FileHash -LiteralPath $File.FullName -Algorithm SHA256).Hash
  if(-not(Test-Path -LiteralPath $Dest -PathType Leaf)){
   $Rows.Add([pscustomobject]@{path=$Rel;state="NEW_FILE";source_sha256=$SH;local_sha256=$null;action="REPORT_ONLY"})
  } else {
   $LH=(Get-FileHash -LiteralPath $Dest -Algorithm SHA256).Hash
   if($LH -eq $SH){$Rows.Add([pscustomobject]@{path=$Rel;state="IDENTICAL";source_sha256=$SH;local_sha256=$LH;action="NONE"})}
   else{$Rows.Add([pscustomobject]@{path=$Rel;state="CONFLICT";source_sha256=$SH;local_sha256=$LH;action="REPORT_ONLY"})}
  }
 }
 foreach($Row in $Rows){
  $Do=($Row.state -eq "NEW_FILE" -and $ApplyNewFiles) -or ($Row.state -eq "CONFLICT" -and $ApplyReplacements)
  if(-not $Do){continue}
  $Src=Join-Path $SourceRoot.FullName ($Row.path.Replace('/','\'))
  $Dst=Join-Path $Root ($Row.path.Replace('/','\'))
  New-Item -ItemType Directory -Path (Split-Path -Parent $Dst) -Force | Out-Null
  if(Test-Path -LiteralPath $Dst -PathType Leaf){
   $B=Join-Path $Backup ($Row.path.Replace('/','\'))
   New-Item -ItemType Directory -Path (Split-Path -Parent $B) -Force | Out-Null
   Copy-Item -LiteralPath $Dst -Destination $B
  }
  Copy-Item -LiteralPath $Src -Destination $Dst
  $Row.action=if($Row.state -eq "NEW_FILE"){"COPIED_NEW"}else{"BACKED_UP_AND_REPLACED"}
 }
 $New=@($Rows|Where-Object state -eq "NEW_FILE").Count
 $Conflicts=@($Rows|Where-Object state -eq "CONFLICT").Count
 $Summary=[pscustomobject]@{repository=$Repo;branch=$Branch;project_root=$Root;generated_at=(Get-Date).ToString("o");
  new_files=$New;conflicts=$Conflicts;apply_new_files=[bool]$ApplyNewFiles;apply_replacements=[bool]$ApplyReplacements;
  backup_root=if(Test-Path $Backup){$Backup}else{$null};files=$Rows;
  safety=@("No deletions.","Secrets, databases, private media/documents and runtime state excluded.",
  "Default is report-only.","Replacements require -ApplyReplacements and are backed up first.",
  "One-way public code sync only; not private archive synchronization.")}
 New-Item -ItemType Directory -Path (Split-Path -Parent $Report) -Force | Out-Null
 $Summary|ConvertTo-Json -Depth 8|Set-Content -LiteralPath $Report -Encoding utf8
 Write-Host "Staging: $Stage"; Write-Host "Report: $Report"
 Write-Host "New files: $New; conflicts: $Conflicts"
} catch {Write-Error $_;exit 1} finally {if(Test-Path $Zip){Remove-Item -LiteralPath $Zip -Force}}
