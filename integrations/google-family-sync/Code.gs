/**
 * KOMAROVA_CORE · Google Forms → Google Sheets sync outbox
 * Bind this script to the response spreadsheet, not to the public website.
 * Install the spreadsheet form-submit trigger from the custom menu.
 */
const KCORE = {
  outboxName: "KCORE_SYNC_OUTBOX",
  headers: ["RECORD_UID","SOURCE_RESPONSE_ID","CREATED_AT_UTC","TITLE","PLACE_NAME","ADDRESS","LATITUDE","LONGITUDE","EVENT_DATE","CATEGORY","DESCRIPTION","CONTRIBUTOR","PUBLIC_CONSENT","SYNC_STATE"]
};
function onOpen() {
  SpreadsheetApp.getUi().createMenu("KOMAROVA_CORE")
    .addItem("Установить триггер формы", "installKcoreTrigger")
    .addItem("Обработать последнюю строку", "processLatestKcoreRow")
    .addToUi();
}
function installKcoreTrigger() {
  const ss = SpreadsheetApp.getActive();
  if (!ss) throw new Error("Скрипт должен быть привязан к таблице ответов Google Forms.");
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === "onKcoreFormSubmit")
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("onKcoreFormSubmit").forSpreadsheet(ss).onFormSubmit().create();
  SpreadsheetApp.getUi().alert("Триггер установлен. Новые ответы будут попадать в KCORE_SYNC_OUTBOX.");
}
function onKcoreFormSubmit(e) {
  if (!e || !e.namedValues) throw new Error("Нет события отправки формы. Используйте тестовую обработку строки.");
  appendKcoreRecord_(e.namedValues, String(e.range ? e.range.getRow() : ""));
}
function processLatestKcoreRow() {
  const sheet = SpreadsheetApp.getActiveSheet();
  const row = sheet.getLastRow();
  if (row < 2) throw new Error("В таблице пока нет ответов формы.");
  const headers = sheet.getRange(1,1,1,sheet.getLastColumn()).getDisplayValues()[0];
  const values = sheet.getRange(row,1,1,sheet.getLastColumn()).getDisplayValues()[0];
  const named = {};
  headers.forEach((h,i) => named[h] = [values[i]]);
  appendKcoreRecord_(named, String(row));
  SpreadsheetApp.getUi().alert("Последняя строка обработана. Проверьте лист KCORE_SYNC_OUTBOX.");
}
function appendKcoreRecord_(namedValues, sourceRow) {
  const ss = SpreadsheetApp.getActive();
  const out = ss.getSheetByName(KCORE.outboxName) || ss.insertSheet(KCORE.outboxName);
  if (out.getLastRow() === 0) out.appendRow(KCORE.headers);
  const get = aliases => {
    const keys = Object.keys(namedValues);
    const key = keys.find(k => aliases.some(a => normalizeKcore_(k) === normalizeKcore_(a)));
    const value = key ? namedValues[key] : "";
    return Array.isArray(value) ? String(value[0] || "").trim() : String(value || "").trim();
  };
  const responseId = get(["Идентификатор ответа","Response ID"]) || "ROW-" + sourceRow;
  const title = get(["Название","Заголовок","Название места","Title"]);
  const place = get(["Место","Место или объект","Название места","Place","Place name"]);
  const address = get(["Адрес","Местоположение","Address"]);
  const lat = get(["Широта","Latitude"]);
  const lon = get(["Долгота","Longitude"]);
  const date = get(["Дата события","Дата посещения","Дата","Event date"]);
  const category = get(["Категория","Тип места","Category"]);
  const description = get(["Описание","Комментарий","История","Description"]);
  const contributor = get(["Кто добавил","Автор","Участник","Contributor"]);
  const consent = get(["Разрешение на публикацию","Можно показывать семье","Публичное согласие","Public consent"]);
  const existing = out.getLastRow() > 1 ? out.getRange(2,2,out.getLastRow()-1,1).getDisplayValues().flat() : [];
  if (existing.includes(responseId)) return;
  const uid = "KCORE-POINT-" + Utilities.base64EncodeWebSafe(responseId).replace(/=+$/,"").slice(0,32);
  const now = new Date().toISOString();
  const numeric = v => v === "" ? "" : (Number.isFinite(Number(v.replace(",","."))) ? Number(v.replace(",",".")) : "");
  out.appendRow([uid,responseId,now,title,place,address,numeric(lat),numeric(lon),date,category,description,contributor,consent,"PENDING"]);
}
function normalizeKcore_(value) {
  return String(value || "").toLowerCase().replace(/[ё]/g,"е").replace(/[^a-zа-я0-9]/g,"");
}
