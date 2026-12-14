# KOMAROVA_CORE unified dispatcher CORE / LOCAL / ONLINE / DATA
# PowerShell 7.7+, Windows 10+
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
[Windows.Forms.Application]::EnableVisualStyles()
$script:Here=Split-Path -Parent $MyInvocation.MyCommand.Path
function Find-Root {
  $list=@((Join-Path $script:Here '..\KOMAROVA_CORE'),(Join-Path $script:Here '..'),(Join-Path $script:Here '..\..\KOMAROVA_CORE'),'C:\Users\KomarovA\KOMAROVA_CORE')
  foreach($v in $list){try{$p=[IO.Path]::GetFullPath($v);if((Test-Path (Join-Path $p 'CORE\PROJECT_MANIFEST.json')) -and (Test-Path (Join-Path $p 'server.py'))){return $p}}catch{}}
  $d=[Windows.Forms.FolderBrowserDialog]::new();$d.Description='Выберите корневую папку KOMAROVA_CORE';if($d.ShowDialog() -eq 'OK'){return $d.SelectedPath};throw 'Корень проекта не выбран.'
}
$script:Root=Find-Root

# Safely synchronize only the public CITY EXPLORER document.
# Offline startup remains available; private data and server files are never touched.
$script:CityExplorerSyncStatus='NOT_CHECKED'
function Sync-CityExplorerDocument {
  $relative='world-3d\index.md'
  $target=Join-Path $script:Root $relative
  $targetDir=Split-Path -Parent $target
  $temp=$target+'.download.tmp'
  try{
    if(Test-Path -LiteralPath $target -PathType Container){throw 'Путь локального документа занят папкой, обновление отменено.'}
    if(-not(Test-Path -LiteralPath $targetDir -PathType Container)){
      New-Item -ItemType Directory -Path $targetDir -Force|Out-Null
    }
    $uri='https://raw.githubusercontent.com/alexsandrkomarov1-wq/-ArtBukaBot-/core-backend-foundation/world-3d/index.md'
    Invoke-WebRequest -Uri $uri -OutFile $temp -TimeoutSec 12 -ErrorAction Stop
    $download=Get-Item -LiteralPath $temp -ErrorAction Stop
    if($download.Length -lt 10000){throw 'Полученный документ слишком мал; обновление отменено.'}
    $content=[IO.File]::ReadAllText($temp,[Text.Encoding]::UTF8)
    foreach($required in @('id="spb-view-map"','id="spb-view-panorama"','id="spb-panorama-view"','function setViewMode')){
      if(-not $content.Contains($required)){throw "Проверка документа не пройдена: $required"}
    }
    $newHash=(Get-FileHash -LiteralPath $temp -Algorithm SHA256).Hash
    if(Test-Path -LiteralPath $target -PathType Leaf){
      $oldHash=(Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash
      if($newHash -eq $oldHash){
        $script:CityExplorerSyncStatus='ALREADY_CURRENT'
        return
      }
      $stamp=Get-Date -Format 'yyyyMMdd-HHmmss'
      $backup=$target+'.backup-'+$stamp
      Copy-Item -LiteralPath $target -Destination $backup -ErrorAction Stop
    }
    Move-Item -LiteralPath $temp -Destination $target -Force -ErrorAction Stop
    $script:CityExplorerSyncStatus='SYNCED_LOCAL'
  }catch{
    $script:CityExplorerSyncStatus='OFFLINE_OR_SYNC_ERROR: '+$_.Exception.Message
  }finally{
    if(Test-Path -LiteralPath $temp){Remove-Item -LiteralPath $temp -Force -ErrorAction SilentlyContinue}
  }
}
Sync-CityExplorerDocument
$script:DataEngine=Join-Path $script:Here 'KOMAROVA_CORE_DATA.ps1'
if(Test-Path -LiteralPath $script:DataEngine){. $script:DataEngine}
$script:OnlineEngine=Join-Path $script:Here 'KOMAROVA_CORE_ONLINE.ps1'
if(Test-Path -LiteralPath $script:OnlineEngine){. $script:OnlineEngine}
$reg=Join-Path $script:Here 'COMPONENT_REGISTRY.json'
if(-not(Test-Path $reg)){$reg=Join-Path $script:Root 'CORE\COMPONENT_REGISTRY.json'}
if(-not(Test-Path $reg)){throw 'COMPONENT_REGISTRY.json не найден.'}
$script:Registry=Get-Content $reg -Raw|ConvertFrom-Json
$script:Browser=$null
foreach($n in @('msedge.exe','chrome.exe','firefox.exe')){$c=Get-Command $n -ErrorAction SilentlyContinue;if($c){$script:Browser=$c.Source;break}}
function Open-Link($u){if($script:Browser){Start-Process $script:Browser -ArgumentList @('--new-window',$u)|Out-Null}else{Start-Process $u|Out-Null}}
function Http-Ok($u){try{$r=Invoke-WebRequest $u -TimeoutSec 3 -UseBasicParsing;return $r.StatusCode -ge 200 -and $r.StatusCode -lt 400}catch{return $false}}
function Set-State($id,$state,$msg){$script:labels[$id].Text=$state+' | '+$msg;$script:labels[$id].ForeColor=if($state -in @('READY','PASSED')){[Drawing.Color]::LightGreen}elseif($state -in @('PARTIAL','NOT_CONFIGURED','NOT_CHECKED','BLOCKED')){[Drawing.Color]::Khaki}else{[Drawing.Color]::Salmon};[Windows.Forms.Application]::DoEvents()}
function Check-Core {
 $files=@('CORE\PROJECT_MANIFEST.json','CORE\registries\plugin_support_registry.json','CORE\registries\ai_model_registry.json','CORE\registries\storage_target_registry.json')
 $missing=@($files|Where-Object{-not(Test-Path (Join-Path $script:Root $_))})
 if($missing.Count){Set-State CORE PARTIAL ('Не найдены: '+($missing -join ', '));return}
 try{foreach($f in $files){Get-Content (Join-Path $script:Root $f) -Raw|ConvertFrom-Json|Out-Null};Set-State CORE PASSED 'Манифест и основные реестры проверены'}catch{Set-State CORE FAILED $_.Exception.Message}
}
function Start-Local {
 $py=Get-Command py.exe -ErrorAction SilentlyContinue
 $pw=Get-Command pwsh.exe -ErrorAction SilentlyContinue
 if(-not $py -or -not $pw){Set-State LOCAL NOT_CONFIGURED 'Требуются py.exe и pwsh.exe';return}
 $ready=@()
 $issues=@()
 $services=@(
  @{port=8080;file='server.py';url='http://127.0.0.1:8080/';title='LOCAL API 8080'},
  @{port=8081;file='server.py.new';url='http://127.0.0.1:8081/';title='LOCAL API 8081'}
 )
 foreach($svc in $services){
  if(-not(Test-Path (Join-Path $script:Root $svc.file))){
   $issues+=($svc.title+': файл '+$svc.file+' отсутствует')
   continue
  }
  if(Http-Ok $svc.url){
   $ready+=$svc.title
   Open-Link $svc.url
   continue
  }
  $listener=$null
  try{$listener=Get-NetTCPConnection -LocalPort $svc.port -State Listen -ErrorAction SilentlyContinue|Select-Object -First 1}catch{}
  if($listener){
   $proc=Get-CimInstance Win32_Process -Filter "ProcessId=$($listener.OwningProcess)" -ErrorAction SilentlyContinue
   $procName=if($proc){$proc.Name}else{'unknown'}
   $issues+=($svc.title+': порт занят PID '+$listener.OwningProcess+' ('+$procName+'); процесс не остановлен')
   continue
  }
  $scriptFile=$svc.file
  $cmd="Set-Location -LiteralPath '$($script:Root)'; py -3.10 '$scriptFile'"
  Start-Process $pw.Source -ArgumentList @('-NoExit','-Command',$cmd) -WorkingDirectory $script:Root|Out-Null
  $confirmed=$false
  for($i=0;$i -lt 25;$i++){
   Start-Sleep 1
   if(Http-Ok $svc.url){$confirmed=$true;break}
  }
  if($confirmed){
   $ready+=$svc.title
   Open-Link $svc.url
  }else{
   $issues+=($svc.title+': окно запущено, HTTP-ответ не подтверждён')
  }
 }
 if($ready.Count -eq 2){
  Set-State LOCAL READY ('Оба сервера отвечают: 8080 и 8081; открыты две вкладки. CITY EXPLORER: '+$script:CityExplorerSyncStatus)
 }elseif($ready.Count -gt 0){
  Set-State LOCAL PARTIAL (($ready -join ', ')+'. CITY EXPLORER: '+$script:CityExplorerSyncStatus+'. '+($issues -join '; '))
 }else{
  Set-State LOCAL BLOCKED ($issues -join '; ')
 }
}
function Open-Online {
 $caps=@($script:Registry.capabilities|Where-Object{$_.component -eq 'ONLINE' -and $_.url})
 foreach($x in $caps){Open-Link $x.url}
 $status=Get-KCoreOnlineStatus -Root $script:Root
 Set-State ONLINE PARTIAL ('OneDrive: '+$status.ONEDRIVE+'; Google Drive: '+$status.GOOGLE_DRIVE+'; Yandex: '+$status.YANDEX_DISK+'; TinyFish/Colab требуют отдельной проверки.')
}
function Connect-OnlineOneDrive {
 $cfg=Get-KCoreOnlineConfig -Root $script:Root
 $client=$cfg.microsoft_client_id
 if([string]::IsNullOrWhiteSpace($client)){Add-Type -AssemblyName Microsoft.VisualBasic;$client=[Microsoft.VisualBasic.Interaction]::InputBox('Введите Client ID публичного приложения Microsoft Entra. Секрет приложения не требуется.','KOMAROVA_CORE | OneDrive OAuth')}
 if([string]::IsNullOrWhiteSpace($client)){return}
 $result=Connect-KCoreOneDrive -Root $script:Root -ClientId $client
 if($result.status -eq 'CONNECTED'){Set-State ONLINE READY ('OneDrive OAuth подтверждён: '+$result.account+'; корень: '+$result.drive_root);[Windows.Forms.MessageBox]::Show(('OneDrive подключён.'+[Environment]::NewLine+'Аккаунт: '+$result.account+[Environment]::NewLine+'Корень: '+$result.drive_root+[Environment]::NewLine+'Токен хранится в DPAPI.'),'KOMAROVA_CORE ONLINE')|Out-Null}else{Set-State ONLINE PARTIAL 'Авторизация отменена пользователем'}
}
function Check-Data {
 $d=Join-Path $script:Root 'BACKUPS';$pkg=@();if(Test-Path $d){$pkg=@(Get-ChildItem $d -Filter '*.kcb' -File -Recurse -ErrorAction SilentlyContinue)}
 $db=@(Get-ChildItem $script:Root -File -Recurse -ErrorAction SilentlyContinue|Where-Object{$_.Extension -in @('.db','.sqlite','.sqlite3')})
 $msg='БД: '+$db.Count+'. DPAPI backup packages: '+$pkg.Count+'.'
 if(Get-Command Test-KCoreBackup -ErrorAction SilentlyContinue){Set-State DATA PARTIAL ($msg+' Доступны зашифрованная копия, SHA-256, staged restore и additive sync.')}else{Set-State DATA NOT_CONFIGURED ($msg+' Модуль DATA отсутствует.')}
}
function Invoke-DataBackup {
 $out=New-KCoreBackup -Root $script:Root -BackupDirectory (Join-Path $script:Root 'BACKUPS\encrypted')
 Set-State DATA READY ('Создана зашифрованная копия: '+$out.files+' файлов; SHA-256 '+$out.sha256.Substring(0,12))
 [Windows.Forms.MessageBox]::Show(('Резервная копия зашифрована DPAPI.'+[Environment]::NewLine+'Файлов: '+$out.files+[Environment]::NewLine+$out.path),'KOMAROVA_CORE DATA')|Out-Null
}
function Invoke-DataVerify {
 $p=Get-ChildItem (Join-Path $script:Root 'BACKUPS') -Filter '*.kcb' -File -Recurse -ErrorAction SilentlyContinue|Sort-Object LastWriteTime -Descending|Select-Object -First 1
 if(!$p){throw 'Зашифрованные резервные копии не найдены.'}
 $v=Test-KCoreBackup -Package $p.FullName
 Set-State DATA READY ('Проверена копия: '+$v.files+' файлов; '+$p.Name)
 [Windows.Forms.MessageBox]::Show(('Проверка успешна. Файлов: '+$v.files+[Environment]::NewLine+'Создана: '+$v.created_utc),'KOMAROVA_CORE DATA')|Out-Null
}
function Invoke-DataRestore {
 $dlg=[Windows.Forms.OpenFileDialog]::new();$dlg.Filter='KOMAROVA_CORE backup (*.kcb)|*.kcb';$dlg.InitialDirectory=(Join-Path $script:Root 'BACKUPS')
 if($dlg.ShowDialog() -ne 'OK'){return}
 $dest=Join-Path $script:Root ('EXPORTS\RESTORE_STAGING\'+(Get-Date -Format 'yyyyMMdd-HHmmss'))
 $v=Restore-KCoreBackup -Package $dlg.FileName -Destination $dest
 Set-State DATA READY ('Восстановлено в отдельную область: '+$v.files+' файлов')
 [Windows.Forms.MessageBox]::Show(('Восстановление проверено. Файлов: '+$v.files+[Environment]::NewLine+'Путь: '+$dest+[Environment]::NewLine+'Исходные файлы не перезаписывались.'),'KOMAROVA_CORE DATA')|Out-Null
}
function Invoke-DataSync {
 $dlg=[Windows.Forms.FolderBrowserDialog]::new();$dlg.Description='Выберите локальную или синхронизируемую папку. Ничего не удаляется.'
 if($dlg.ShowDialog() -ne 'OK'){return}
 $p=Get-ChildItem (Join-Path $script:Root 'BACKUPS') -Filter '*.kcb' -File -Recurse -ErrorAction SilentlyContinue|Sort-Object LastWriteTime -Descending|Select-Object -First 1
 if(!$p){throw 'Сначала создайте зашифрованную резервную копию.'}
 $v=Sync-KCoreBackup -Package $p.FullName -Destination $dlg.SelectedPath
 Set-State DATA READY ('Копия синхронизирована и проверена: '+$v.destination)
 [Windows.Forms.MessageBox]::Show(('Копия скопирована; SHA-256 совпадает.'+[Environment]::NewLine+$v.destination+[Environment]::NewLine+'Режим: без удаления и перезаписи.'),'KOMAROVA_CORE DATA')|Out-Null
}
function Invoke-DataSyncOneDrive {
 $p=Get-ChildItem (Join-Path $script:Root 'BACKUPS') -Filter '*.kcb' -File -Recurse -ErrorAction SilentlyContinue|Sort-Object LastWriteTime -Descending|Select-Object -First 1
 if(!$p){throw 'Сначала создайте зашифрованную резервную копию.'}
 $v=Sync-KCoreBackupToOneDrive -Root $script:Root -Package $p.FullName
 if($v.status -eq 'SYNCED_VERIFIED'){Set-State DATA READY ('OneDrive: загрузка и SHA-256 подтверждены; '+$v.file);[Windows.Forms.MessageBox]::Show(('OneDrive: копия загружена и проверена.'+[Environment]::NewLine+'Папка: '+$v.folder+[Environment]::NewLine+'Файл: '+$v.file+[Environment]::NewLine+'SHA-256: '+$v.sha256),'KOMAROVA_CORE DATA')|Out-Null}else{Set-State DATA PARTIAL 'Загрузка в OneDrive отменена'}
}
function Open-Cap($x) {
 if($x.type -eq 'desktop_tool'){$found=$null;foreach($p in $x.paths){if(Test-Path $p){$found=$p;break}};if($found){Start-Process $found|Out-Null}else{[Windows.Forms.MessageBox]::Show('Программа не обнаружена: '+$x.title+' . Установка необязательна.','KOMAROVA_CORE')|Out-Null}}
 elseif($x.url){Open-Link $x.url}
}
$form=[Windows.Forms.Form]::new();$form.Text='KOMAROVA_CORE | Единый диспетчер';$form.Size=[Drawing.Size]::new(960,690);$form.MinimumSize=[Drawing.Size]::new(900,620);$form.StartPosition='CenterScreen';$form.BackColor=[Drawing.Color]::FromArgb(12,20,36);$form.ForeColor=[Drawing.Color]::White;$form.Font=[Drawing.Font]::new('Segoe UI',10)
$h=[Windows.Forms.Label]::new();$h.Text='KOMAROVA_CORE';$h.Font=[Drawing.Font]::new('Segoe UI Semibold',23,[Drawing.FontStyle]::Bold);$h.ForeColor=[Drawing.Color]::FromArgb(130,210,255);$h.Location=[Drawing.Point]::new(28,18);$h.Size=[Drawing.Size]::new(600,44);$form.Controls.Add($h)
$s=[Windows.Forms.Label]::new();$s.Text='ЕДИНЫЙ ДИСПЕТЧЕР  |  CORE  •  LOCAL  •  ONLINE  •  DATA';$s.Location=[Drawing.Point]::new(32,68);$s.Size=[Drawing.Size]::new(800,28);$s.ForeColor=[Drawing.Color]::LightSteelBlue;$form.Controls.Add($s)
$r=[Windows.Forms.Label]::new();$r.Text='Проект: '+$script:Root;$r.Location=[Drawing.Point]::new(32,98);$r.Size=[Drawing.Size]::new(870,24);$r.ForeColor=[Drawing.Color]::Silver;$form.Controls.Add($r)
$all=[Windows.Forms.Button]::new();$all.Text='ЗАПУСТИТЬ ВСЁ';$all.Location=[Drawing.Point]::new(32,135);$all.Size=[Drawing.Size]::new(245,58);$all.BackColor=[Drawing.Color]::FromArgb(20,115,160);$all.ForeColor=[Drawing.Color]::White;$all.FlatStyle='Flat';$all.Font=[Drawing.Font]::new('Segoe UI Semibold',15,[Drawing.FontStyle]::Bold);$form.Controls.Add($all)
$mb=[Windows.Forms.Button]::new();$mb.Text='МЕНЮ ВОЗМОЖНОСТЕЙ  ▼';$mb.Location=[Drawing.Point]::new(295,145);$mb.Size=[Drawing.Size]::new(270,40);$mb.BackColor=[Drawing.Color]::FromArgb(32,48,70);$mb.ForeColor=[Drawing.Color]::White;$form.Controls.Add($mb)
$menu=[Windows.Forms.ContextMenuStrip]::new()
foreach($cap in $script:Registry.capabilities){$it=[Windows.Forms.ToolStripMenuItem]::new($cap.title);$cc=$cap;$it.add_Click({Open-Cap $cc}.GetNewClosure());[void]$menu.Items.Add($it)}
$mb.add_Click({$menu.Show($mb,[Drawing.Point]::new(0,$mb.Height))})
$dm=[Windows.Forms.ToolStripMenuItem]::new('DATA: резервирование и восстановление')
foreach($spec in @(@('Создать зашифрованную резервную копию','Invoke-DataBackup'),@('Проверить последнюю копию (SHA-256)','Invoke-DataVerify'),@('Восстановить в отдельную область','Invoke-DataRestore'),@('Синхронизировать копию в выбранную папку','Invoke-DataSync'),@('Синхронизировать зашифрованную копию в OneDrive','Invoke-DataSyncOneDrive'))){$mi=[Windows.Forms.ToolStripMenuItem]::new($spec[0]);$fn=$spec[1];$mi.add_Click({try{& $fn}catch{[Windows.Forms.MessageBox]::Show($_.Exception.Message,'KOMAROVA_CORE DATA')|Out-Null}}.GetNewClosure());[void]$dm.DropDownItems.Add($mi)}
[void]$menu.Items.Add([Windows.Forms.ToolStripSeparator]::new())
[void]$menu.Items.Add($dm)
$om=[Windows.Forms.ToolStripMenuItem]::new('ONLINE: управление подключениями')
$oi=[Windows.Forms.ToolStripMenuItem]::new('Подключить OneDrive через OAuth device flow');$oi.add_Click({try{Connect-OnlineOneDrive}catch{Set-State ONLINE FAILED $_.Exception.Message;[Windows.Forms.MessageBox]::Show($_.Exception.Message,'KOMAROVA_CORE ONLINE')|Out-Null}});[void]$om.DropDownItems.Add($oi)
$os=[Windows.Forms.ToolStripMenuItem]::new('Показать статусы подключений');$os.add_Click({$v=Get-KCoreOnlineStatus -Root $script:Root;$lines=@($v.PSObject.Properties|ForEach-Object{$_.Name+': '+$_.Value});[Windows.Forms.MessageBox]::Show(($lines -join [Environment]::NewLine),'KOMAROVA_CORE ONLINE')|Out-Null});[void]$om.DropDownItems.Add($os)
[void]$menu.Items.Add($om)
$script:labels=@{}
$defs=@(@{id='CORE';desc='Ядро, манифест, идентификаторы и реестры';x=32;y=220},@{id='LOCAL';desc='Локальный сервер и автономная работа';x=490;y=220},@{id='ONLINE';desc='Сайт, Colab и сетевые службы';x=32;y=365},@{id='DATA';desc='Архив, базы и резервирование';x=490;y=365})
foreach($d in $defs){$p=[Windows.Forms.Panel]::new();$p.Location=[Drawing.Point]::new($d.x,$d.y);$p.Size=[Drawing.Size]::new(430,125);$p.BackColor=[Drawing.Color]::FromArgb(24,38,59);$p.BorderStyle='FixedSingle';$form.Controls.Add($p);$n=[Windows.Forms.Label]::new();$n.Text=$d.id;$n.Font=[Drawing.Font]::new('Segoe UI Semibold',15,[Drawing.FontStyle]::Bold);$n.ForeColor=[Drawing.Color]::FromArgb(130,210,255);$n.Location=[Drawing.Point]::new(15,10);$n.Size=[Drawing.Size]::new(380,28);$p.Controls.Add($n);$ds=[Windows.Forms.Label]::new();$ds.Text=$d.desc;$ds.Location=[Drawing.Point]::new(15,42);$ds.Size=[Drawing.Size]::new(395,25);$ds.ForeColor=[Drawing.Color]::LightSteelBlue;$p.Controls.Add($ds);$st=[Windows.Forms.Label]::new();$st.Text='NOT_CHECKED';$st.Location=[Drawing.Point]::new(15,78);$st.Size=[Drawing.Size]::new(395,34);$st.ForeColor=[Drawing.Color]::Khaki;$p.Controls.Add($st);$script:labels[$d.id]=$st}
$buttons=@(@{id='CORE';t='Проверить CORE';x=32},@{id='LOCAL';t='Запустить LOCAL';x=250},@{id='ONLINE';t='Открыть ONLINE';x=468},@{id='DATA';t='Проверить DATA';x=686})
foreach($b in $buttons){$z=[Windows.Forms.Button]::new();$z.Text=$b.t;$z.Location=[Drawing.Point]::new($b.x,515);$z.Size=[Drawing.Size]::new(205,38);$form.Controls.Add($z);switch($b.id){CORE{$z.add_Click({Check-Core})}LOCAL{$z.add_Click({Start-Local})}ONLINE{$z.add_Click({Open-Online})}DATA{$z.add_Click({Check-Data})}}}
$f=[Windows.Forms.Label]::new();$f.Text='Неизвестные процессы не останавливаются. Личные данные не публикуются. Неподключённые службы отмечаются отдельно.';$f.Location=[Drawing.Point]::new(32,570);$f.Size=[Drawing.Size]::new(880,45);$f.ForeColor=[Drawing.Color]::Silver;$form.Controls.Add($f)
$all.add_Click({$all.Enabled=$false;try{Check-Core}catch{Set-State CORE FAILED $_.Exception.Message};try{Start-Local}catch{Set-State LOCAL FAILED $_.Exception.Message};try{Open-Online}catch{Set-State ONLINE FAILED $_.Exception.Message};try{Check-Data}catch{Set-State DATA FAILED $_.Exception.Message};$all.Enabled=$true})
$form.add_Shown({foreach($id in @('CORE','LOCAL','ONLINE','DATA')){Set-State $id NOT_CHECKED 'Ожидает проверки'}})
[void]$form.ShowDialog()
