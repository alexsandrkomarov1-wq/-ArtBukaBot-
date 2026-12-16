# KOMAROVA_CORE ONLINE OAuth connection manager. Tokens are DPAPI protected per Windows user.
Set-StrictMode -Version Latest
$ErrorActionPreference='Stop'
function Get-KCoreOnlineConfig([string]$Root){$p=Join-Path $Root 'CONFIG\online-auth.private.json';if(Test-Path $p){return (Get-Content $p -Raw|ConvertFrom-Json)};return [pscustomobject]@{microsoft_client_id=''}}
function Save-KCoreOnlineConfig([string]$Root,$Config){$p=Join-Path $Root 'CONFIG\online-auth.private.json';New-Item -ItemType Directory -Path (Split-Path $p -Parent) -Force|Out-Null;$Config|ConvertTo-Json -Depth 5|Set-Content $p -Encoding utf8}
function Save-KCoreOnlineToken([string]$Root,[string]$Provider,$Token){
 Add-Type -AssemblyName System.Security.Cryptography.ProtectedData;$dir=Join-Path $Root 'CONFIG\auth-cache';New-Item -ItemType Directory -Path $dir -Force|Out-Null
 $raw=[Text.Encoding]::UTF8.GetBytes(($Token|ConvertTo-Json -Compress -Depth 8));$entropy=[Text.Encoding]::UTF8.GetBytes("KOMAROVA_CORE|$Provider|OAUTH_TOKEN|v1")
 $enc=[Security.Cryptography.ProtectedData]::Protect($raw,$entropy,[Security.Cryptography.DataProtectionScope]::CurrentUser);[IO.File]::WriteAllBytes((Join-Path $dir "$Provider.token.dpapi"),$enc);[Array]::Clear($raw,0,$raw.Length);[Array]::Clear($enc,0,$enc.Length)
}
function Get-KCoreOnlineToken([string]$Root,[string]$Provider){
 Add-Type -AssemblyName System.Security.Cryptography.ProtectedData;$p=Join-Path $Root "CONFIG\auth-cache\$Provider.token.dpapi";if(!(Test-Path $p)){return $null}
 $enc=[IO.File]::ReadAllBytes($p);$entropy=[Text.Encoding]::UTF8.GetBytes("KOMAROVA_CORE|$Provider|OAUTH_TOKEN|v1")
 try{$raw=[Security.Cryptography.ProtectedData]::Unprotect($enc,$entropy,[Security.Cryptography.DataProtectionScope]::CurrentUser);$obj=[Text.Encoding]::UTF8.GetString($raw)|ConvertFrom-Json;[Array]::Clear($raw,0,$raw.Length);return $obj}finally{[Array]::Clear($enc,0,$enc.Length)}
}
function Connect-KCoreOneDrive([string]$Root,[string]$ClientId){
 if([string]::IsNullOrWhiteSpace($ClientId)){throw 'Microsoft Entra public-client application Client ID is required.'}
 $scope='offline_access User.Read Files.ReadWrite'
 $device=Invoke-RestMethod -Method Post -Uri 'https://login.microsoftonline.com/common/oauth2/v2.0/devicecode' -Body @{client_id=$ClientId;scope=$scope}
 $nl=[Environment]::NewLine
 $msg='Microsoft OneDrive authorization'+$nl+$nl+$device.message+$nl+$nl+'Requested permissions: User.Read and Files.ReadWrite. Files.ReadWrite allows access to files in the signed-in OneDrive account. Continue only if you approve this scope.'
 $choice=[Windows.Forms.MessageBox]::Show($msg,'KOMAROVA_CORE | OAuth authorization',[Windows.Forms.MessageBoxButtons]::OKCancel,[Windows.Forms.MessageBoxIcon]::Warning)
 if($choice -ne [Windows.Forms.DialogResult]::OK){return [pscustomobject]@{status='CANCELLED'}}
 Start-Process $device.verification_uri|Out-Null
 $deadline=[DateTime]::UtcNow.AddSeconds([int]$device.expires_in);$interval=[Math]::Max(5,[int]$device.interval);$token=$null
 while([DateTime]::UtcNow -lt $deadline){
  Start-Sleep -Seconds $interval
  try{$token=Invoke-RestMethod -Method Post -Uri 'https://login.microsoftonline.com/common/oauth2/v2.0/token' -Body @{grant_type='urn:ietf:params:oauth:grant-type:device_code';client_id=$ClientId;device_code=$device.device_code};break}
  catch{$body=$_.ErrorDetails.Message;if($body -match 'authorization_pending'){continue};if($body -match 'slow_down'){$interval+=5;continue};throw}
 }
 if(!$token -or !$token.access_token){throw 'OAuth timed out or no access token returned.'}
 $headers=@{Authorization="Bearer $($token.access_token)"}
 $me=Invoke-RestMethod -Headers $headers -Uri 'https://graph.microsoft.com/v1.0/me?$select=id,displayName,userPrincipalName'
 $drive=Invoke-RestMethod -Headers $headers -Uri 'https://graph.microsoft.com/v1.0/me/drive/root?$select=id,name,folder'
 $token|Add-Member -NotePropertyName expires_at_utc -NotePropertyValue ([DateTime]::UtcNow.AddSeconds([int]$token.expires_in).ToString('o')) -Force
 Save-KCoreOnlineToken -Root $Root -Provider 'onedrive' -Token $token
 $cfg=Get-KCoreOnlineConfig $Root;$cfg.microsoft_client_id=$ClientId;Save-KCoreOnlineConfig $Root $cfg
 [pscustomobject]@{status='CONNECTED';account=$me.userPrincipalName;display_name=$me.displayName;drive_root=$drive.name;drive_root_id=$drive.id;scope=$scope}
}
function Get-KCoreOnlineStatus([string]$Root){
 $cfg=Get-KCoreOnlineConfig $Root;$token=Get-KCoreOnlineToken -Root $Root -Provider 'onedrive';$ms='NOT_CONFIGURED_CLIENT_ID_REQUIRED'
 if($token){
  $ms='TOKEN_PRESENT_DPAPI'
  if($token.refresh_token -and $cfg.microsoft_client_id){
   try{
    $expires=[DateTime]::Parse([string]$token.expires_at_utc).ToUniversalTime()
    if($expires -lt [DateTime]::UtcNow.AddMinutes(5)){
     $fresh=Invoke-RestMethod -Method Post -Uri 'https://login.microsoftonline.com/common/oauth2/v2.0/token' -Body @{grant_type='refresh_token';client_id=$cfg.microsoft_client_id;refresh_token=$token.refresh_token;scope='offline_access User.Read Files.ReadWrite'}
     $fresh|Add-Member -NotePropertyName expires_at_utc -NotePropertyValue ([DateTime]::UtcNow.AddSeconds([int]$fresh.expires_in).ToString('o')) -Force
     Save-KCoreOnlineToken -Root $Root -Provider 'onedrive' -Token $fresh;$token=$fresh
    }
    $ms='TOKEN_VALID_REFRESHED'
   }catch{$ms='TOKEN_REFRESH_FAILED_REAUTHORIZE'}
  }elseif(!$token.refresh_token){$ms='TOKEN_PRESENT_NO_REFRESH_TOKEN'}
 }elseif($cfg.microsoft_client_id){$ms='CLIENT_CONFIGURED_AUTH_REQUIRED'}
 [pscustomobject]@{
  ONEDRIVE=$ms
  GOOGLE_DRIVE=$(if(Test-Path (Join-Path $Root 'google_drive_token.json')){'LOCAL_TOKEN_EXISTS_NOT_VERIFIED'}else{'TEMPORARY_PENDING_OWNER_CONFIRMATION'})
  YANDEX_DISK='NOT_CONFIGURED_OAUTH_APP_REQUIRED'
  TINYFISH='BROWSER_PROFILE_MANUAL_AUTH_CHECK_REQUIRED'
  QWEN_COLAB='MANUAL_GOOGLE_SESSION_AND_RUNTIME'
  PLUGIN_REGISTRY_COLAB='MANUAL_GOOGLE_SESSION_AND_RUNTIME'
 }
}
