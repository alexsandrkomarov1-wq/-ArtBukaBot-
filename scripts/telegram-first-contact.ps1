$ErrorActionPreference = "Stop"
Write-Host "Telegram: безопасная первичная проверка связи" -ForegroundColor Cyan
$secureToken = Read-Host "Вставьте токен Telegram-бота (ввод скрыт)" -AsSecureString
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureToken)
try { $token = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr); $secureToken.Dispose() }
$base = "https://api.telegram.org/bot$token"
try {
  $me = Invoke-RestMethod -Method Get -Uri "$base/getMe" -TimeoutSec 20
  if (-not $me.ok) { throw "Telegram не подтвердил токен." }
  Write-Host ("Бот найден: @{0}" -f $me.result.username) -ForegroundColor Green
  $hook = Invoke-RestMethod -Method Get -Uri "$base/getWebhookInfo" -TimeoutSec 20
  if ($hook.result.url) { throw "У бота уже настроен webhook. Скрипт не отключает его и не меняет настройки. Сначала нужно подключить этот сценарий к существующему webhook." }
  Write-Host "Откройте своего бота в Telegram и отправьте ему /start." -ForegroundColor Yellow
  $chatId = $null
  $offset = 0
  while (-not $chatId) {
    $updates = Invoke-RestMethod -Method Get -Uri "$base/getUpdates?timeout=25&offset=$offset" -TimeoutSec 35
    foreach ($u in $updates.result) {
      $offset = [Math]::Max($offset, [int64]$u.update_id + 1)
      if ($u.message -and $u.message.chat.type -eq "private" -and $u.message.text) {
        $chatId = [string]$u.message.chat.id
        break
      }
    }
  }
  $first = "Связь установлена. Это первое тестовое сообщение из программы ArtBukaBot. Ответьте на него любым текстом."
  $payload = @{ chat_id = $chatId; text = $first } | ConvertTo-Json -Compress
  $sent = Invoke-RestMethod -Method Post -Uri "$base/sendMessage" -ContentType "application/json; charset=utf-8" -Body ([Text.Encoding]::UTF8.GetBytes($payload)) -TimeoutSec 20
  if (-not $sent.ok) { throw "Telegram не принял первое сообщение." }
  Write-Host "Первое сообщение отправлено. Теперь ответьте боту в Telegram." -ForegroundColor Green
  $reply = $null
  while (-not $reply) {
    $updates = Invoke-RestMethod -Method Get -Uri "$base/getUpdates?timeout=25&offset=$offset" -TimeoutSec 35
    foreach ($u in $updates.result) {
      $offset = [Math]::Max($offset, [int64]$u.update_id + 1)
      if ($u.message -and [string]$u.message.chat.id -eq $chatId -and $u.message.text) {
        $reply = $u.message.text
        break
      }
    }
  }
  Write-Host ""
  Write-Host "ОТВЕТ ИЗ TELEGRAM:" -ForegroundColor Cyan
  Write-Host $reply -ForegroundColor White
  Write-Host ""
  Write-Host "Скопируйте только текст ответа сюда. Токен скрипт не сохраняет." -ForegroundColor Green
} catch {
  Write-Host "Ошибка подключения. Проверьте интернет, токен и текст сообщения выше. Токен не выводится." -ForegroundColor Red
} finally {
  $token = $null
  $base = $null
  [GC]::Collect()
}