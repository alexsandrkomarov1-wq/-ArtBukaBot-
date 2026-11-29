# KOMAROVA_CORE DATA operations. PowerShell 7.7+, Windows DPAPI.
Set-StrictMode -Version Latest
$ErrorActionPreference='Stop'
function New-KCoreBackup([string]$Root,[string]$BackupDirectory){
 Add-Type -AssemblyName System.IO.Compression.FileSystem;Add-Type -AssemblyName System.Security.Cryptography.ProtectedData
 $Root=[IO.Path]::GetFullPath($Root);$BackupDirectory=[IO.Path]::GetFullPath($BackupDirectory)
 if(!(Test-Path (Join-Path $Root 'CORE\PROJECT_MANIFEST.json'))){throw 'CORE manifest missing'}
 New-Item -ItemType Directory -Path $BackupDirectory -Force|Out-Null
 $skip=@('.git','node_modules','__pycache__','.venv','venv','BACKUPS','backups','EXPORTS','exports','LOGS','logs','dist')
 $files=@(Get-ChildItem $Root -File -Recurse -Force|Where-Object{$rel=[IO.Path]::GetRelativePath($Root,$_.FullName);-not (($rel -split '[\\/]')|Where-Object{$_ -in $skip})})
 if(!$files.Count){throw 'No project files to back up'}
 $id=[guid]::NewGuid().ToString('N');$zip=Join-Path ([IO.Path]::GetTempPath()) "KCORE-$id.zip";$a=$null
 try{
  $a=[IO.Compression.ZipFile]::Open($zip,[IO.Compression.ZipArchiveMode]::Create);$rows=[Collections.Generic.List[object]]::new()
  foreach($f in $files){$rel=[IO.Path]::GetRelativePath($Root,$f.FullName).Replace('\','/');[IO.Compression.ZipFileExtensions]::CreateEntryFromFile($a,$f.FullName,$rel,[IO.Compression.CompressionLevel]::Optimal)|Out-Null;$rows.Add([pscustomobject]@{path=$rel;length=$f.Length;sha256=(Get-FileHash $f.FullName -Algorithm SHA256).Hash})}
  $m=[ordered]@{schema_version='1';project_uid='KCORE-7F3A6B2E-2026-0001';created_utc=[DateTime]::UtcNow.ToString('o');files=$rows}
  $e=$a.CreateEntry('KCORE_BACKUP_MANIFEST.json');$w=[IO.StreamWriter]::new($e.Open(),[Text.UTF8Encoding]::new($false));try{$w.Write(($m|ConvertTo-Json -Depth 8))}finally{$w.Dispose()};$a.Dispose();$a=$null
  $raw=[IO.File]::ReadAllBytes($zip);if($raw.LongLength -gt 1800000000){[Array]::Clear($raw,0,$raw.Length);throw 'Package exceeds 1.8 GB DPAPI limit'}
  $entropy=[Text.Encoding]::UTF8.GetBytes('KOMAROVA_CORE|KCORE-7F3A6B2E-2026-0001|BACKUP|v1');$enc=[Security.Cryptography.ProtectedData]::Protect($raw,$entropy,[Security.Cryptography.DataProtectionScope]::CurrentUser);[Array]::Clear($raw,0,$raw.Length)
  $out=Join-Path $BackupDirectory ("KOMAROVA_CORE_"+(Get-Date -Format 'yyyyMMdd-HHmmss')+"_"+$id.Substring(0,8)+'.kcb');[IO.File]::WriteAllBytes($out,$enc);[Array]::Clear($enc,0,$enc.Length)
  [pscustomobject]@{path=$out;files=$files.Count;sha256=(Get-FileHash $out -Algorithm SHA256).Hash;encrypted=$true;key_scope='Windows CurrentUser DPAPI'}
 }finally{if($a){$a.Dispose()};if(Test-Path $zip){Remove-Item $zip -Force}}
}
function Test-KCoreBackup([string]$Package){
 Add-Type -AssemblyName System.IO.Compression.FileSystem;Add-Type -AssemblyName System.Security.Cryptography.ProtectedData
 $enc=[IO.File]::ReadAllBytes((Resolve-Path $Package));$entropy=[Text.Encoding]::UTF8.GetBytes('KOMAROVA_CORE|KCORE-7F3A6B2E-2026-0001|BACKUP|v1')
 try{$raw=[Security.Cryptography.ProtectedData]::Unprotect($enc,$entropy,[Security.Cryptography.DataProtectionScope]::CurrentUser)}finally{[Array]::Clear($enc,0,$enc.Length)}
 $zip=Join-Path ([IO.Path]::GetTempPath()) ('KCORE-VERIFY-'+[guid]::NewGuid().ToString('N')+'.zip')
 try{[IO.File]::WriteAllBytes($zip,$raw);[Array]::Clear($raw,0,$raw.Length);$a=[IO.Compression.ZipFile]::OpenRead($zip);try{$me=$a.GetEntry('KCORE_BACKUP_MANIFEST.json');if(!$me){throw 'Manifest missing'};$r=[IO.StreamReader]::new($me.Open());try{$m=$r.ReadToEnd()|ConvertFrom-Json}finally{$r.Dispose()};if($m.project_uid -ne 'KCORE-7F3A6B2E-2026-0001'){throw 'Project UID mismatch'};$n=0;foreach($f in $m.files){$e=$a.GetEntry([string]$f.path);if(!$e-or $e.Length -ne [long]$f.length){throw "Missing or wrong-sized entry: $($f.path)"};$stream=$e.Open();try{$sha=[Security.Cryptography.SHA256]::Create();try{$actual=([BitConverter]::ToString($sha.ComputeHash($stream))).Replace('-','')}finally{$sha.Dispose()}}finally{$stream.Dispose()};if($actual -ne [string]$f.sha256){throw "SHA256 mismatch inside package: $($f.path)"};$n++};[pscustomobject]@{verified=$true;files=$n;created_utc=$m.created_utc}}finally{$a.Dispose()}}finally{if(Test-Path $zip){Remove-Item $zip -Force}}
}
function Restore-KCoreBackup([string]$Package,[string]$Destination){
 Add-Type -AssemblyName System.IO.Compression.FileSystem;Add-Type -AssemblyName System.Security.Cryptography.ProtectedData
 $Destination=[IO.Path]::GetFullPath($Destination);if(Test-Path $Destination){throw 'Restore destination exists; overwrite is forbidden'}
 $enc=[IO.File]::ReadAllBytes((Resolve-Path $Package));$entropy=[Text.Encoding]::UTF8.GetBytes('KOMAROVA_CORE|KCORE-7F3A6B2E-2026-0001|BACKUP|v1')
 try{$raw=[Security.Cryptography.ProtectedData]::Unprotect($enc,$entropy,[Security.Cryptography.DataProtectionScope]::CurrentUser)}finally{[Array]::Clear($enc,0,$enc.Length)}
 $zip=Join-Path ([IO.Path]::GetTempPath()) ('KCORE-RESTORE-'+[guid]::NewGuid().ToString('N')+'.zip')
 try{[IO.File]::WriteAllBytes($zip,$raw);[Array]::Clear($raw,0,$raw.Length);$a=[IO.Compression.ZipFile]::OpenRead($zip);try{$me=$a.GetEntry('KCORE_BACKUP_MANIFEST.json');if(!$me){throw 'Manifest missing'};$r=[IO.StreamReader]::new($me.Open());try{$m=$r.ReadToEnd()|ConvertFrom-Json}finally{$r.Dispose()};if($m.project_uid -ne 'KCORE-7F3A6B2E-2026-0001'){throw 'Project UID mismatch'};New-Item -ItemType Directory -Path $Destination -Force|Out-Null;foreach($f in $m.files){$rel=[string]$f.path;if([IO.Path]::IsPathRooted($rel)-or $rel -match '(^|[\\/])\.\.([\\/]|$)'){throw 'Unsafe path in archive'};$out=[IO.Path]::GetFullPath((Join-Path $Destination $rel.Replace('/',[IO.Path]::DirectorySeparatorChar)));if(!$out.StartsWith($Destination+[IO.Path]::DirectorySeparatorChar,[StringComparison]::OrdinalIgnoreCase)){throw 'Path traversal blocked'};New-Item -ItemType Directory -Path (Split-Path $out -Parent) -Force|Out-Null;[IO.Compression.ZipFileExtensions]::ExtractToFile($a.GetEntry($rel),$out,$false);if((Get-FileHash $out -Algorithm SHA256).Hash -ne [string]$f.sha256){throw "SHA256 mismatch: $rel"}};[pscustomobject]@{restored_to=$Destination;files=@($m.files).Count;verified=$true}}catch{if(Test-Path $Destination){Remove-Item $Destination -Recurse -Force -ErrorAction SilentlyContinue};throw}finally{$a.Dispose()}}finally{if(Test-Path $zip){Remove-Item $zip -Force}}
}
function Sync-KCoreBackup([string]$Package,[string]$Destination){
 $Package=[IO.Path]::GetFullPath($Package);$Destination=[IO.Path]::GetFullPath($Destination);New-Item -ItemType Directory -Path $Destination -Force|Out-Null;$hash=(Get-FileHash $Package -Algorithm SHA256).Hash;$name=[IO.Path]::GetFileName($Package);$out=Join-Path $Destination $name;if(Test-Path $out){$out=Join-Path $Destination ([IO.Path]::GetFileNameWithoutExtension($name)+'_'+(Get-Date -Format 'yyyyMMdd-HHmmss')+'.kcb')};Copy-Item $Package $out;if((Get-FileHash $out -Algorithm SHA256).Hash -ne $hash){Remove-Item $out -Force;throw 'Sync verification failed'};[pscustomobject]@{destination=$out;sha256=$hash;verified=$true;policy='ADD_ONLY_NO_DELETE'}
}


function Sync-KCoreBackupToOneDrive([string]$Root,[string]$Package){
 if(!(Get-Command Get-KCoreOnlineToken -ErrorAction SilentlyContinue)){throw 'ONLINE OAuth module is not loaded.'}
 if(!(Test-Path -LiteralPath $Package -PathType Leaf)){throw 'Backup package not found.'}
 $status=Get-KCoreOnlineStatus -Root $Root
 if($status.ONEDRIVE -notin @('TOKEN_VALID_REFRESHED','TOKEN_PRESENT_DPAPI')){throw "OneDrive authorization unavailable: $($status.ONEDRIVE). Connect OneDrive in ONLINE first."}
 $token=Get-KCoreOnlineToken -Root $Root -Provider 'onedrive';if(!$token -or !$token.access_token){throw 'OneDrive access token missing.'}
 $headers=@{Authorization="Bearer $($token.access_token)"};$folder=$null
 try{$folder=Invoke-RestMethod -Headers $headers -Uri 'https://graph.microsoft.com/v1.0/me/drive/root:/KOMAROVA_CORE'}catch{$code=$_.Exception.Response.StatusCode.value__;if($code -ne 404){throw}}
 if(!$folder){
  $choice=[Windows.Forms.MessageBox]::Show('Папка KOMAROVA_CORE в OneDrive не найдена. Создать её для зашифрованных резервных копий?','KOMAROVA_CORE | OneDrive',[Windows.Forms.MessageBoxButtons]::YesNo,[Windows.Forms.MessageBoxIcon]::Question)
  if($choice -ne [Windows.Forms.DialogResult]::Yes){return [pscustomobject]@{status='CANCELLED'}}
  $body=@{name='KOMAROVA_CORE';folder=@{};'@microsoft.graph.conflictBehavior'='fail'}|ConvertTo-Json -Compress
  $folder=Invoke-RestMethod -Method Post -Headers $headers -ContentType 'application/json' -Body $body -Uri 'https://graph.microsoft.com/v1.0/me/drive/root/children'
 }
 if(!$folder.id){throw 'OneDrive project folder ID was not returned.'}
 $choice=[Windows.Forms.MessageBox]::Show(('Разрешить загрузку зашифрованной резервной копии в OneDrive?'+[Environment]::NewLine+'Папка: KOMAROVA_CORE'+[Environment]::NewLine+'Файл: '+[IO.Path]::GetFileName($Package)+[Environment]::NewLine+'Размер: '+(Get-Item $Package).Length+' байт'),'KOMAROVA_CORE | Подтверждение загрузки',[Windows.Forms.MessageBoxButtons]::YesNo,[Windows.Forms.MessageBoxIcon]::Warning)
 if($choice -ne [Windows.Forms.DialogResult]::Yes){return [pscustomobject]@{status='CANCELLED'}}
 $name=[IO.Path]::GetFileNameWithoutExtension($Package)+'_'+(Get-Date -Format 'yyyyMMdd-HHmmss')+'.kcb';$escaped=[Uri]::EscapeDataString($name);$size=(Get-Item $Package).Length
 if($size -le 4000000){
  $uri="https://graph.microsoft.com/v1.0/me/drive/items/$($folder.id):/"+$escaped+":/content"
  $upload=Invoke-WebRequest -Method Put -Headers $headers -ContentType 'application/octet-stream' -InFile $Package -Uri $uri
  $item=$upload.Content|ConvertFrom-Json
 }else{
  $uri="https://graph.microsoft.com/v1.0/me/drive/items/$($folder.id):/"+$escaped+":/createUploadSession"
  $session=Invoke-RestMethod -Method Post -Headers $headers -ContentType 'application/json' -Body (@{item=@{'@microsoft.graph.conflictBehavior'='fail';name=$name;file=@{}}}|ConvertTo-Json -Depth 5 -Compress) -Uri $uri
  $fs=[IO.File]::OpenRead($Package);$chunkSize=10MB;$offset=[long]0;$item=$null
  try{
   while($offset -lt $size){
    $remaining=$size-$offset;$count=[int][Math]::Min($chunkSize,$remaining);$buffer=New-Object byte[] $count;$read=$fs.Read($buffer,0,$count);if($read -ne $count){throw 'Backup file read ended unexpectedly.'}
    $end=$offset+$count-1;$range="bytes $offset-$end/$size"
    $response=Invoke-WebRequest -Method Put -Uri $session.uploadUrl -ContentType 'application/octet-stream' -Headers @{'Content-Range'=$range} -Body $buffer
    if($response.StatusCode -in @(200,201)){$item=$response.Content|ConvertFrom-Json}
    $offset+=$count
   }
  }finally{$fs.Dispose()}
 }
 if(!$item.id){throw 'OneDrive did not return the uploaded file ID.'}
 $download=Join-Path ([IO.Path]::GetTempPath()) ('KCORE-ONEDRIVE-READBACK-'+[guid]::NewGuid().ToString('N')+'.kcb')
 try{
  Invoke-WebRequest -Headers $headers -Uri "https://graph.microsoft.com/v1.0/me/drive/items/$($item.id)/content" -OutFile $download
  $localHash=(Get-FileHash $Package -Algorithm SHA256).Hash;$remoteHash=(Get-FileHash $download -Algorithm SHA256).Hash
  if($localHash -ne $remoteHash){throw 'OneDrive read-back SHA-256 mismatch. Remote object is retained for investigation; local source is unchanged.'}
  [pscustomobject]@{status='SYNCED_VERIFIED';provider='Microsoft OneDrive';folder='KOMAROVA_CORE';file=$item.name;item_id=$item.id;sha256=$localHash;verified=$true}
 }finally{if(Test-Path $download){Remove-Item $download -Force}}
}
