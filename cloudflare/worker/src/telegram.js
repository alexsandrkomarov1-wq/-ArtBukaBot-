const MAX_TELEGRAM_UPLOAD_BYTES = 10 * 1024 * 1024;
function telegramConfig(env) {
  const token = env.TELEGRAM_BOT_TOKEN || "";
  const chatId = env.TELEGRAM_CHAT_ID || "";
  if (!token || !chatId) throw new Error("Telegram export is not configured");
  if (!/^[0-9]+:[A-Za-z0-9_-]+$/.test(token) || token.length > 256) throw new Error("Telegram bot configuration is invalid");
  if (chatId.length > 128) throw new Error("Telegram destination configuration is invalid");
  return { token, chatId };
}
async function telegramRequest(token, method, body) {
  const response = await fetch("https://api.telegram.org/bot" + token + "/" + method, { method: "POST", body });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || result.ok !== true) throw new Error("Telegram delivery failed (" + response.status + ")");
  return result.result || {};
}
export async function sendTelegramText(request, env) {
  const { token, chatId } = telegramConfig(env);
  const body = await request.json();
  const text = typeof body.text === "string" ? body.text.trim() : "";
  if (!text || text.length > 4096) throw new Error("Telegram text must contain 1–4096 characters");
  const form = new FormData();
  form.set("chat_id", chatId);
  form.set("text", text);
  form.set("disable_web_page_preview", "true");
  const result = await telegramRequest(token, "sendMessage", form);
  return { delivered: true, messageId: result.message_id, chatId: String(result.chat && result.chat.id || chatId) };
}
export async function sendTelegramFile(request, env) {
  const { token, chatId } = telegramConfig(env);
  const contentLength = Number(request.headers.get("Content-Length") || 0);
  if (contentLength > MAX_TELEGRAM_UPLOAD_BYTES + 65536) throw new Error("Telegram export exceeds 10 MiB");
  const incoming = await request.formData();
  const file = incoming.get("file");
  if (!(file instanceof File) || file.size <= 0 || file.size > MAX_TELEGRAM_UPLOAD_BYTES) throw new Error("A file up to 10 MiB is required");
  const caption = String(incoming.get("caption") || "").trim();
  if (caption.length > 1024) throw new Error("Telegram caption must not exceed 1024 characters");
  const form = new FormData();
  form.set("chat_id", chatId);
  form.set("document", file, file.name || "export.bin");
  if (caption) form.set("caption", caption);
  const result = await telegramRequest(token, "sendDocument", form);
  return { delivered: true, messageId: result.message_id, fileName: file.name, fileSize: file.size, chatId: String(result.chat && result.chat.id || chatId) };
}
