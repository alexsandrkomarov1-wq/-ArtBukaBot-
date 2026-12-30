// Release synchronization: keep this file in every platform-release commit so Workers Builds stamps the exact main SHA.
import { sendTelegramText, sendTelegramFile } from "./telegram.js";
import { WORKER_BUILD_SHA } from "./release-identity.generated.js";
// Release contract: each production main revision rebuilds the Worker runtime and its own independent static artifact.
// Ira context integration: the shared page reader, global page-index lookup and local PocketPal adapter ship in the same Pages/Worker source revision.
// Cloud chat remains prompt-only; page context and conversation history stay on the selected local engine.
// Platform release 1.2.19 carries the same shared site bundle into the Android and desktop packages.
// The legacy local process on 8765 is left untouched; the new browser bridge uses 8766.
// This final revision also routes Android PocketPal replies back to the embedded same-origin Ira frame.
// The production build, Pages bundle and native packages are validated from the same main commit.
// CI lane v2 avoids stale queued validation runs blocking the current main release.
// PocketPal parity release: /assistant and /ai share the same page-context and local-provider contract.
// Offline shell v83 and Android package use this same main SHA; rebuild Workers from the shared site source.
// Production updater selects the newest Windows platform release with latest.yml, not Android-only GitHub releases.
// This revision keeps the Worker build identity aligned with the corrected updater feed.
// Windows packaged updater runtime test exercises production platform-release discovery from this SHA.
// The packaged updater test discovers the newest Windows release dynamically, so later tags remain covered.
// The packaged updater test accepts both current-version and no-newer-Windows-release states.
// Release dashboard base-path fix and its cache-busted script are included in this shared main revision.
// Explicitly approved unified platform release: build and publish all installers from this exact main SHA.
// This revision keeps the offline cache identity aligned across Pages, Worker and Android.
// macOS arm64 packaging uses the standard Intel hosted runner to avoid arm64 capacity queueing.
// Explicit release authorization applies to this exact main revision and all platform artifacts.
// The updates dashboard no longer hardcodes a stale platform release.
// Windows updater metadata test uses the same dynamic release filter as production.
// Irochka Termux permission recovery and browser five-page research release identity checkpoint.
// Browser parity tests ignore the user-selectable external wallpaper image, whose availability is network-dependent.
// Assistant cache-busting contract accepts automated version refreshes without changing runtime behavior.
/**
 * KOMAROVA_CORE — Cloudflare Worker bridge.
 * Google Drive is the approved file provider. R2 family archive routes are retired and are not exposed by this Worker.
 * Secrets are never logged; uploads are explicit and use the owner-authorized Google Drive account.
 */
const GOOGLE_KEYS_URL = "https://www.googleapis.com/oauth2/v3/certs";
const GOOGLE_USERINFO_URL = "https://openidconnect.googleapis.com/v1/userinfo";
const DRIVE_API = "https://www.googleapis.com/drive/v3";
const DRIVE_UPLOAD_API = "https://www.googleapis.com/upload/drive/v3";
async function fetchWorkerSiteFile(path, request, env) {
  if (!env.ASSETS || typeof env.ASSETS.fetch !== "function") throw new Error("Independent Worker static artifact is not bound");
  const target = new URL(path.startsWith("/") ? path : "/" + path, request.url);
  const init = request ? new Request(target, request) : new Request(target, { method: "GET", headers: { "Cache-Control": "no-cache" } });
  return env.ASSETS.fetch(init);
}

async function sha256Hex(value) {
  const bytes = typeof value === "string" ? new TextEncoder().encode(value) : value;
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

function allowedOrigins(env) {
  return (env.ALLOWED_ORIGINS || "https://alexsandrkomarov1-wq.github.io")
    .split(",").map((v) => v.trim()).filter(Boolean);
}
function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers },
  });
}
function corsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const headers = { "Vary": "Origin", "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS", "Access-Control-Allow-Headers": "Authorization, Content-Type, X-Google-Drive-Token, X-Drive-Upload-Session, Content-Range, Range, If-Range", "Access-Control-Expose-Headers": "Accept-Ranges, Content-Range, Content-Length, ETag", "Access-Control-Max-Age": "600" };
  if (allowedOrigins(env).includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Credentials"] = "true";
  }
  return headers;
}
function b64urlToBytes(value) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - value.length % 4) % 4);
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
}
function decodeJsonPart(value) {
  return JSON.parse(new TextDecoder().decode(b64urlToBytes(value)));
}
let googleKeysCache;
let googleKeysExpiry = 0;
async function googleKeys() {
  if (googleKeysCache && Date.now() < googleKeysExpiry) return googleKeysCache;
  const response = await fetch(GOOGLE_KEYS_URL, { headers: { "Accept": "application/json" } });
  if (!response.ok) throw new Error("Google signing keys unavailable");
  const body = await response.json();
  googleKeysCache = body.keys || [];
  const cacheControl = response.headers.get("Cache-Control") || "";
  const match = cacheControl.match(/max-age=(\d+)/i);
  googleKeysExpiry = Date.now() + Math.min(match ? Number(match[1]) : 3600, 3600) * 1000;
  return googleKeysCache;
}
async function verifyGoogleIdToken(token, env) {
  if (!env.GOOGLE_OAUTH_CLIENT_ID) throw new Error("Google login is not configured");
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("Invalid Google identity token");
  const header = decodeJsonPart(parts[0]);
  const claims = decodeJsonPart(parts[1]);
  if (header.alg !== "RS256" || !header.kid) throw new Error("Unsupported identity token");
  const key = (await googleKeys()).find((item) => item.kid === header.kid && item.kty === "RSA");
  if (!key) throw new Error("Google signing key not found");
  const cryptoKey = await crypto.subtle.importKey("jwk", key, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const signed = new TextEncoder().encode(parts[0] + "." + parts[1]);
  const valid = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", cryptoKey, b64urlToBytes(parts[2]), signed);
  const now = Math.floor(Date.now() / 1000);
  const audienceMatches = claims.aud === env.GOOGLE_OAUTH_CLIENT_ID;
  if (!valid || !["accounts.google.com", "https://accounts.google.com"].includes(claims.iss) ||
      !audienceMatches ||
      !claims.exp || claims.exp <= now || (claims.iat && claims.iat > now + 60) ||
      !claims.email || claims.email_verified !== true) {
    throw new Error("Google identity is not authorized");
  }
  return { email: String(claims.email).toLowerCase(), subject: claims.sub };
}
function bearer(request) {
  const value = request.headers.get("Authorization") || "";
  return value.startsWith("Bearer ") ? value.slice(7).trim() : "";
}
async function requireIdentity(request, env) {
  const token = bearer(request);
  if (!token) throw new Error("Google sign-in required");
  return verifyGoogleIdToken(token, env);
}
function telegramOwnerAllowed(identity, env) {
  const allowed = String(env.TELEGRAM_ALLOWED_EMAILS || "")
    .split(",").map(value => value.trim().toLowerCase()).filter(Boolean);
  return Boolean(identity && identity.email && allowed.includes(String(identity.email).toLowerCase()));
}
async function driveTokenFor(identity, request) {
  const token = request.headers.get("X-Google-Drive-Token") || "";
  if (!token || token.length > 8192) throw new Error("Google Drive permission required");
  const response = await fetch(GOOGLE_USERINFO_URL, { headers: { Authorization: "Bearer " + token } });
  if (!response.ok) throw new Error("Google Drive token is invalid or expired");
  const profile = await response.json();
  if (!profile.email || String(profile.email).toLowerCase() !== identity.email || profile.email_verified !== true) {
    throw new Error("Google Drive account does not match signed-in account");
  }
  return token;
}
async function driveFetch(path, token, init = {}) {
  const response = await fetch(DRIVE_API + path, {
    ...init,
    headers: { Authorization: "Bearer " + token, ...(init.headers || {}) },
  });
  const body = await response.text();
  if (!response.ok) throw new Error("Google Drive request failed (" + response.status + ")");
  return body ? JSON.parse(body) : {};
}
function safeName(value) {
  if (typeof value !== "string" || !value.trim() || value.length > 180 || /[\/\\0-\\x1f]/.test(value)) {
    throw new Error("A valid file or folder name is required");
  }
  return value.trim();
}
async function listFiles(url, token) {
  const parentId = url.searchParams.get("parentId");
  if (!parentId || parentId.length > 256) throw new Error("parentId is required");
  const q = "'" + parentId.replace(/\\/g, "\\\\").replace(/'/g, "\\'") + "' in parents and trashed = false";
  const params = new URLSearchParams({ q, pageSize: "100", orderBy: "folder,name", fields: "files(id,name,mimeType,modifiedTime,size,webViewLink,appProperties),nextPageToken" });
  const pageToken = url.searchParams.get("pageToken");
  if (pageToken) params.set("pageToken", pageToken.slice(0, 2048));
  return driveFetch("/files?" + params.toString(), token);
}
async function createFolder(request, token) {
  const body = await request.json();
  const name = safeName(body.name);
  const parentId = typeof body.parentId === "string" ? body.parentId : "";
  if (!parentId || parentId.length > 256) throw new Error("parentId is required");
  const query = new URLSearchParams({ q: "mimeType = 'application/vnd.google-apps.folder' and name = '" + name.replace(/'/g, "\\'") + "' and '" + parentId.replace(/'/g, "\\'") + "' in parents and trashed = false", pageSize: "10", fields: "files(id,name,mimeType)" });
  const existing = await driveFetch("/files?" + query.toString(), token);
  if (existing.files && existing.files.length) return { folder: existing.files[0], existing: true };
  const folder = await driveFetch("/files?fields=id,name,mimeType", token, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, mimeType: "application/vnd.google-apps.folder", parents: [parentId] }),
  });
  return { folder, existing: false };
}
const MAX_DRIVE_CHUNK_BYTES = 8 * 1024 * 1024;
function driveUploadSessionUrl(value) {
  let parsed;
  try { parsed = new URL(value); } catch { throw new Error("Invalid Google Drive upload session"); }
  if (parsed.protocol !== "https:" || parsed.hostname !== "www.googleapis.com" ||
      parsed.pathname !== "/upload/drive/v3/files" || !parsed.searchParams.has("upload_id")) {
    throw new Error("Invalid Google Drive upload session");
  }
  return parsed.toString();
}
function driveNextOffset(range) {
  const match = /^bytes=0-(\d+)$/.exec(String(range || ""));
  return match ? Number(match[1]) + 1 : 0;
}
async function createDriveUploadSession(request, token) {
  const body = await request.json();
  const name = safeName(body.name);
  const parentId = typeof body.parentId === "string" ? body.parentId : "";
  const size = Number(body.size);
  const mimeType = typeof body.mimeType === "string" && body.mimeType.length <= 255
    ? body.mimeType : "application/octet-stream";
  if (!parentId || parentId.length > 256) throw new Error("parentId is required");
  if (!Number.isSafeInteger(size) || size <= 0) throw new Error("A positive file size is required");
  const contentFingerprint = typeof body.contentFingerprint === "string" ? body.contentFingerprint : "";
  if (!/^sha256-chunk-tree-v1:[a-f0-9]{64}$/.test(contentFingerprint)) throw new Error("A valid full-content fingerprint is required");
  const metadata = { name, parents: [parentId], mimeType, appProperties: { kcoreContentFingerprint: contentFingerprint } };
  const response = await fetch(DRIVE_UPLOAD_API + "/files?uploadType=resumable&fields=id,name,mimeType,size,webViewLink", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json; charset=UTF-8",
      "X-Upload-Content-Type": mimeType,
      "X-Upload-Content-Length": String(size),
    },
    body: JSON.stringify(metadata),
    redirect: "manual",
  });
  if (!response.ok) throw new Error("Google Drive upload session failed (" + response.status + ")");
  const location = response.headers.get("Location");
  if (!location) throw new Error("Google Drive did not return an upload session");
  return { uploadUrl: driveUploadSessionUrl(location), chunkSize: MAX_DRIVE_CHUNK_BYTES, resumable: true };
}
async function readBoundedUploadChunk(request, expected) {
  const declared = Number(request.headers.get("Content-Length") || 0);
  if (declared && declared !== expected) throw new Error("Upload chunk length does not match Content-Range");
  if (!request.body) throw new Error("Upload chunk body is missing");
  const reader = request.body.getReader();
  const bytes = new Uint8Array(expected);
  let offset = 0;
  try {
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      if (offset + part.value.byteLength > expected) {
        await reader.cancel();
        throw new Error("Upload chunk exceeds its declared range");
      }
      bytes.set(part.value, offset);
      offset += part.value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }
  if (offset !== expected) throw new Error("Upload chunk length does not match Content-Range");
  return bytes;
}
async function uploadDriveChunk(request, token) {
  const uploadUrl = driveUploadSessionUrl(request.headers.get("X-Drive-Upload-Session") || "");
  const range = request.headers.get("Content-Range") || "";
  const match = /^bytes (\d+)-(\d+)\/(\d+)$/.exec(range);
  if (!match) throw new Error("A valid Content-Range header is required");
  const start = Number(match[1]), end = Number(match[2]), total = Number(match[3]);
  const expected = end - start + 1;
  if (![start, end, total].every(Number.isSafeInteger) || start < 0 || end < start ||
      end >= total || expected > MAX_DRIVE_CHUNK_BYTES) throw new Error("Invalid or oversized upload chunk");
  const bytes = await readBoundedUploadChunk(request, expected);
  const mimeType = request.headers.get("Content-Type") || "application/octet-stream";
  const response = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": mimeType,
      "Content-Length": String(bytes.byteLength),
      "Content-Range": range,
    },
    body: bytes,
    redirect: "manual",
  });
  if (response.status === 308) {
    const received = response.headers.get("Range") || "";
    return { complete: false, nextOffset: driveNextOffset(received), range: received };
  }
  if (response.status === 200 || response.status === 201) {
    return { complete: true, file: await response.json() };
  }
  throw new Error("Google Drive chunk upload failed (" + response.status + ")");
}
async function downloadDriveFile(url, token, cors) {
  const id = url.searchParams.get("id") || "";
  if (!id || id.length > 256 || !/^[A-Za-z0-9_-]+$/.test(id)) throw new Error("A valid Google Drive file ID is required");
  const rawName = url.searchParams.get("name") || "drive-download.bin";
  const name = safeName(rawName.replace(/[\\/:*?"<>|]/g, "_"));
  const response = await fetch(DRIVE_API + "/files/" + encodeURIComponent(id) + "?alt=media", { headers: { Authorization: "Bearer " + token } });
  if (!response.ok) throw new Error("Google Drive download failed (" + response.status + ")");
  const headers = { ...cors, "Cache-Control": "no-store", "Content-Type": response.headers.get("Content-Type") || "application/octet-stream", "Content-Disposition": "attachment; filename*=UTF-8''" + encodeURIComponent(name) };
  const length = response.headers.get("Content-Length"); if (length) headers["Content-Length"] = length;
  return new Response(response.body, { status: 200, headers });
}
async function getDriveUploadStatus(request, token) {
  const body = await request.json();
  const uploadUrl = driveUploadSessionUrl(body.uploadUrl);
  const total = Number(body.totalBytes);
  if (!Number.isSafeInteger(total) || total <= 0) throw new Error("A valid total file size is required");
  const response = await fetch(uploadUrl, {
    method: "PUT",
    headers: { Authorization: "Bearer " + token, "Content-Length": "0", "Content-Range": "bytes */" + total },
    body: new Uint8Array(0),
    redirect: "manual",
  });
  if (response.status === 308) {
    const range = response.headers.get("Range") || "";
    return { complete: false, nextOffset: driveNextOffset(range), range };
  }
  if (response.status === 200 || response.status === 201) {
    return { complete: true, file: await response.json() };
  }
  if (response.status === 404 || response.status === 410) return { complete: false, expired: true, nextOffset: 0 };
  throw new Error("Google Drive upload status failed (" + response.status + ")");
}

function aiAllowedEmails(env) {
  return String(env.AI_ALLOWED_EMAILS || env.TELEGRAM_ALLOWED_EMAILS || "")
    .split(",").map(value => value.trim().toLowerCase()).filter(Boolean);
}
function aiOwnerAllowed(identity, env) {
  return Boolean(identity?.email && aiAllowedEmails(env).includes(String(identity.email).toLowerCase()));
}
function aiProviderConfig(env) {
  const ownerConfigured = aiAllowedEmails(env).length > 0;
  const googleConfigured = Boolean(env.GOOGLE_OAUTH_CLIENT_ID);
  const providers = [];
  const openAiKey = String(env.OPENAI_API_KEY || "").trim();
  const deepSeekKey = String(env.DEEPSEEK_API_KEY || "").trim();
  const legacyProvider = String(env.AI_PROVIDER || "").trim().toLowerCase();

  // Paid providers are only reachable through the per-message cloud-consent gate in the client.
  // Never place provider keys in browser code or APK assets.
  if (openAiKey) providers.push({
    provider: "openai",
    model: String(env.OPENAI_MODEL || "gpt-4.1-mini").trim(),
    endpoint: "https://api.openai.com/v1/chat/completions",
    apiKey: openAiKey,
    mayIncurCharges: true
  });
  if (deepSeekKey) providers.push({
    provider: "deepseek",
    model: String(env.DEEPSEEK_MODEL || "deepseek-chat").trim(),
    endpoint: "https://api.deepseek.com/chat/completions",
    apiKey: deepSeekKey,
    mayIncurCharges: true
  });

  // Preserve the existing generic OpenAI-compatible configuration for deployments already using it.
  if (!providers.length && legacyProvider === "openai-compatible") {
    const base = String(env.AI_BASE_URL || "").trim();
    let endpoint = "";
    try {
      const parsed = new URL(base);
      if (parsed.protocol === "https:" && !parsed.username && !parsed.password &&
          !["localhost", "127.0.0.1", "::1"].includes(parsed.hostname) &&
          !parsed.hostname.endsWith(".local")) {
        endpoint = parsed.toString().replace(/\/+$/, "") + "/chat/completions";
      }
    } catch {}
    if (endpoint && env.AI_API_KEY) providers.push({
      provider: "openai-compatible",
      model: String(env.AI_MODEL || "").trim(),
      endpoint,
      apiKey: String(env.AI_API_KEY),
      mayIncurCharges: true
    });
  }

  const workersModel = String(env.WORKERS_AI_MODEL || (legacyProvider === "cloudflare-workers-ai" ? env.AI_MODEL : "") || "@cf/zai-org/glm-4.7-flash").trim();
  if (env.AI && workersModel) providers.push({
    provider: "cloudflare-workers-ai",
    model: workersModel,
    mayIncurCharges: false
  });

  return {
    providers,
    provider: providers.map(item => item.provider).join(" → "),
    model: providers.map(item => item.model).join(" → "),
    configured: Boolean(providers.length && ownerConfigured && googleConfigured),
    mayIncurCharges: providers.some(item => item.mayIncurCharges)
  };
}
async function handleAiChat(request, identity, env) {
  if (!aiOwnerAllowed(identity, env)) throw new Error("AI internet mode is not authorized for this Google account");
  const config = aiProviderConfig(env);
  if (!config.configured) throw new Error("Internet AI provider is not configured in Cloudflare Worker");
  const length = Number(request.headers.get("Content-Length") || 0);
  if (length > 12000) throw new Error("AI request is too large");
  const body = await request.json();
  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  if (!prompt || prompt.length > 4000) throw new Error("A prompt of 1–4000 characters is required");
  // Deliberately do not accept or forward browser conversation history, files, or memory.
  const messages = [
    { role: "system", content: "Ты Ирочка, русскоязычный помощник KOMAROVA_CORE. Отвечай естественно и доброжелательно, не выдумывай факты. Выполняй просьбы рассказать историю, сказку, сочинить стихотворение, объяснить тему и поддержать разговор прямо в чате. Не перенаправляй творческие запросы на страницы сайта и не отвечай общим приветствием вместо выполнения конкретной просьбы. Если запрос неясен, задай один короткий уточняющий вопрос. Пользователь может просить о свободном разговоре, вопросах и объяснениях, историях и сказках, творческих текстах, справочной информации и навигации по разделам KOMAROVA_CORE. Для перехода по сайту требуется явная команда открыть или перейти. История диалога, файлы и память браузера не передаются этому провайдеру. У тебя нет доступа к локальным файлам или устройствам пользователя." },
    { role: "user", content: prompt }
  ];
  const failures = [];
  for (const provider of config.providers) {
    try {
      let answer = "";
      if (provider.provider === "cloudflare-workers-ai") {
        const result = await env.AI.run(provider.model, {
          messages,
          max_completion_tokens: 700,
          temperature: 0.65,
          chat_template_kwargs: { enable_thinking: false }
        });
        answer = result?.response ?? result?.choices?.[0]?.message?.content ?? "";
      } else {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 30000);
        try {
          const upstream = await fetch(provider.endpoint, {
            method: "POST",
            headers: { "Authorization": "Bearer " + provider.apiKey, "Content-Type": "application/json", "Accept": "application/json" },
            body: JSON.stringify({ model: provider.model, messages, max_tokens: 700, temperature: 0.65 }),
            redirect: "error",
            signal: controller.signal,
          });
          if (!upstream.ok) throw new Error("HTTP " + upstream.status);
          const result = await upstream.json();
          answer = result?.choices?.[0]?.message?.content ?? "";
        } finally { clearTimeout(timeout); }
      }
      if (Array.isArray(answer)) answer = answer.map(part => part?.text || "").join("");
      if (typeof answer !== "string" || !answer.trim()) throw new Error("empty answer");
      return {
        ok: true,
        mode: "internet",
        provider: provider.provider,
        model: provider.model,
        text: answer.slice(0, 8000),
        fallbackUsed: failures.length > 0,
        previousProviderErrors: failures
      };
    } catch (error) {
      failures.push(provider.provider + ": " + (error?.name === "AbortError" ? "timeout" : String(error?.message || error).slice(0, 180)));
    }
  }
  throw new Error("Все разрешённые интернет-провайдеры недоступны: " + failures.join("; "));
}

function researchDecodeHtml(value) {
  return String(value || "")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&").replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Math.min(0x10ffff, Number(n))))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(Math.min(0x10ffff, parseInt(n, 16))));
}
function researchText(html) {
  return researchDecodeHtml(String(html || "")
    .replace(/<(script|style|noscript|svg|header|footer|nav|form|aside)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ").trim();
}
function researchSafePublicUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.port && url.port !== "443") return null;
    const host = url.hostname.toLowerCase();
    if (!host || !host.includes(".") || host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") ||
        host.endsWith(".internal") || host.endsWith(".test") || /^[0-9.]+$/.test(host) ||
        host.includes(":") || host === "metadata.google.internal") return null;
    if (["google.com", "www.google.com", "google.co.uk", "yandex.com", "www.yandex.com"].includes(host)) return null;
    return url;
  } catch { return null; }
}
function parseResearchCandidates(html, engine) {
  const found = [];
  const seen = new Set();
  const anchors = /<a\b([^>]*)href=(["'])(.*?)\2([^>]*)>([\s\S]*?)<\/a>/gi;
  let match;
  while ((match = anchors.exec(String(html || ""))) !== null && found.length < 15) {
    const href = researchDecodeHtml(match[3]);
    const inner = match[5];
    const titleMatch = /<h3\b[^>]*>([\s\S]*?)<\/h3>/i.exec(inner);
    const title = researchText(titleMatch ? titleMatch[1] : inner);
    if (!title || title.length < 8) continue;
    let target = "";
    try {
      const parsed = new URL(href, engine === "Google Search" ? "https://www.google.com" : "https://yandex.com");
      if (parsed.pathname === "/url") target = parsed.searchParams.get("q") || parsed.searchParams.get("url") || "";
      else target = parsed.href;
    } catch { continue; }
    const safe = researchSafePublicUrl(target);
    if (!safe || seen.has(safe.href)) continue;
    seen.add(safe.href);
    found.push({ title: title.slice(0, 180), url: safe.href });
  }
  return found.slice(0, 5);
}
async function researchReadLimited(response, maxBytes = 1500000) {
  if (!response.ok) throw new Error("HTTP " + response.status);
  const declared = Number(response.headers.get("Content-Length") || 0);
  if (declared > maxBytes) throw new Error("Page is too large");
  if (!response.body) return "";
  const reader = response.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      const remaining = maxBytes - size;
      if (part.value.byteLength > remaining) {
        if (remaining > 0) chunks.push(part.value.slice(0, remaining));
        size = maxBytes;
        await reader.cancel();
        break;
      }
      size += part.value.byteLength;
      chunks.push(part.value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
}
function researchPublicationDate(html) {
  const patterns = [
    /<meta[^>]+(?:property|name)=["']article:published_time["'][^>]+content=["']([^"']+)/i,
    /<meta[^>]+(?:name|property)=["']datePublished["'][^>]+content=["']([^"']+)/i,
    /"datePublished"\s*:\s*"([^"]+)"/i,
    /<time[^>]+datetime=["']([^"']+)/i
  ];
  for (const pattern of patterns) {
    const value = pattern.exec(String(html || ""))?.[1] || "";
    if (value && !Number.isNaN(Date.parse(value))) return new Date(value).toISOString().slice(0, 10);
  }
  return "";
}
async function researchFetchPage(address) {
  const safe = researchSafePublicUrl(address);
  if (!safe) return null;
  try {
    let current = safe;
    let response = null;
    for (let hop = 0; hop < 4; hop++) {
      response = await fetch(current.href, {
        headers: { "User-Agent": "Mozilla/5.0 (compatible; KOMAROVA_CORE/1.0; +https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-/)", "Accept": "text/html,application/xhtml+xml" },
        redirect: "manual",
        signal: AbortSignal.timeout(9000)
      });
      if (response.status < 300 || response.status >= 400) break;
      const location = response.headers.get("Location");
      if (!location) return null;
      current = researchSafePublicUrl(new URL(location, current.href).href);
      if (!current) return null;
    }
    if (!response || response.status >= 300 || response.status < 200) return null;
    const finalUrl = current;
    const html = await researchReadLimited(response);
    if (!html) return null;
    const title = researchText(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] || "").slice(0, 180);
    const text = researchText(html).slice(0, 3600);
    if (!text) return null;
    return { title: title || safe.hostname, url: finalUrl.href, text, publishedAt: researchPublicationDate(html) };
  } catch { return null; }
}
async function consumeResearchQuota(request) {
  const ip = request.headers.get("CF-Connecting-IP") || "";
  if (!ip || !globalThis.caches?.default) return false;
  const key = new Request("https://research-rate-limit.invalid/" + await sha256Hex(ip));
  const cache = globalThis.caches.default;
  if (await cache.match(key)) return false;
  await cache.put(key, new Response("limited", { headers: { "Cache-Control": "public, max-age=12" } }));
  return true;
}
async function handleBrowserWebResearch(request) {
  if (!await consumeResearchQuota(request)) throw new Error("Слишком частые запросы. Подожди 12 секунд и повтори поиск.");
  const length = Number(request.headers.get("Content-Length") || 0);
  if (length > 12000) throw new Error("Поисковый запрос слишком большой.");
  const body = await request.json();
  const query = typeof body.query === "string" ? body.query.trim() : "";
  if (!query || query.length > 300) throw new Error("Поисковый запрос должен содержать от 1 до 300 символов.");
  const headers = { "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131 Safari/537.36", "Accept": "text/html,application/xhtml+xml" };
  let engine = "Google Search";
  let candidates = [];
  try {
    const url = "https://www.google.com/search?q=" + encodeURIComponent(query) + "&num=5&filter=0";
    const response = await fetch(url, { headers, redirect: "follow", signal: AbortSignal.timeout(9000) });
    const html = await researchReadLimited(response);
    if (/unusual traffic|our systems have detected|sorry\/index/i.test(html)) throw new Error("Google ограничил автоматический запрос.");
    candidates = parseResearchCandidates(html, engine);
  } catch { candidates = []; }
  if (!candidates.length) {
    engine = "Yandex Search";
    const url = "https://yandex.com/search/?text=" + encodeURIComponent(query) + "&numdoc=5";
    try {
      const response = await fetch(url, { headers, redirect: "follow", signal: AbortSignal.timeout(9000) });
      const html = await researchReadLimited(response);
      if (/captcha|showcaptcha|подтвердите, что вы не робот/i.test(html)) throw new Error("Яндекс запросил подтверждение.");
      candidates = parseResearchCandidates(html, engine);
    } catch { candidates = []; }
  }
  if (!candidates.length) throw new Error("Google и Яндекс не вернули доступные результаты поиска.");
  const pages = (await Promise.all(candidates.slice(0, 5).map(item => researchFetchPage(item.url))))
    .filter(Boolean)
    .sort((a, b) => (Date.parse(b.publishedAt || "1900-01-01") || 0) - (Date.parse(a.publishedAt || "1900-01-01") || 0));
  if (!pages.length) throw new Error("Поиск найден, но прочитать содержимое страниц не удалось.");
  return { ok: true, query, engine, requestedResults: 5, analyzedResults: pages.length,
    dateOrder: "publication-date-descending; unknown dates last",
    results: pages.map(page => ({ ...page, dateStatus: page.publishedAt ? "Дата публикации: " + page.publishedAt : "Дата публикации не подтверждена" })) };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const pagesBasePath = "/-ArtBukaBot-";
    if (url.pathname === pagesBasePath || url.pathname.startsWith(pagesBasePath + "/")) {
      url.pathname = url.pathname.slice(pagesBasePath.length) || "/";
      request = new Request(url, request);
    }
    const headers = corsHeaders(request, env);
    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") {
      if (origin && !allowedOrigins(env).includes(origin)) return new Response(null, { status: 403, headers: { "Cache-Control": "no-store" } });
      return new Response(null, { status: 204, headers });
    }
    if (origin && !allowedOrigins(env).includes(origin)) return json({ error: "Origin not allowed" }, 403, headers);
    if (request.method === "GET" && url.pathname === "/api/drive/config") {
      return json({ configured: Boolean(env.GOOGLE_OAUTH_CLIENT_ID), clientId: env.GOOGLE_OAUTH_CLIENT_ID || "", pickerApiKey: env.GOOGLE_PICKER_API_KEY || "" }, 200, headers);
    }
    if (request.method === "GET" && url.pathname === "/api/ai/config") {
      const config = aiProviderConfig(env);
      return json({
        configured: config.configured,
        googleSignInAvailable: config.configured,
        workersAiBindingAvailable: Boolean(env.AI),
        ownerAllowlistConfigured: aiAllowedEmails(env).length > 0,
        googleOAuthConfigured: Boolean(env.GOOGLE_OAUTH_CLIENT_ID),
        clientId: env.GOOGLE_OAUTH_CLIENT_ID || "",
        provider: config.provider,
        model: config.configured ? config.model : "",
        providers: config.configured ? config.providers.map(item => ({ provider: item.provider, model: item.model })) : [],
        mayIncurCharges: config.mayIncurCharges,
        privacy: "single_prompt_only_no_history",
      }, 200, headers);
    }
    if (request.method === "GET" && url.pathname === "/api/telegram/status") { const botTokenConfigured = Boolean(env.TELEGRAM_BOT_TOKEN); const chatIdConfigured = Boolean(env.TELEGRAM_CHAT_ID); const configured = botTokenConfigured && chatIdConfigured; return json({ service: "telegram-bridge", configured, outbound: configured, botTokenConfigured, chatIdConfigured, ownerAuthorizationConfigured: Boolean(String(env.TELEGRAM_ALLOWED_EMAILS || "").trim()), googleOAuthConfigured: Boolean(env.GOOGLE_OAUTH_CLIENT_ID), inbound: false, botProcess: "independent", storage: "unchanged" }, 200, headers); }
    if (request.method === "GET" && (url.pathname === "/release.json" || url.pathname === "/health")) {
      let release = null;
      let manifest = null;
      let manifestText = "";
      try {
        const [releaseResponse, manifestResponse] = await Promise.all([
          fetchWorkerSiteFile("/release.json", request, env),
          fetchWorkerSiteFile("/site-assets.sha256.json", request, env)
        ]);
        if (releaseResponse.ok) release = await releaseResponse.json();
        if (manifestResponse.ok) {
          manifestText = await manifestResponse.text();
          manifest = JSON.parse(manifestText);
        }
      } catch {}
      const assetSha = release && release.project_uid === "KCORE-7F3A6B2E-2026-0001" && /^[0-9a-f]{40}$/.test(release.commit_sha || "") ? release.commit_sha : null;
      const runtimeSha = /^[0-9a-f]{40}$/.test(WORKER_BUILD_SHA || "") ? WORKER_BUILD_SHA : null;
      const manifestSha256 = manifestText ? await sha256Hex(manifestText) : null;
      const manifestValid = Boolean(manifest && manifest.schema === 1 && manifest.algorithm === "sha256" &&
        Number.isInteger(manifest.file_count) && manifest.file_count > 0 &&
        manifest.files && typeof manifest.files === "object" &&
        Object.keys(manifest.files).length === manifest.file_count);
      const releaseSha = assetSha || runtimeSha || "unversioned";
      const identity = {
        project_uid: "KCORE-7F3A6B2E-2026-0001",
        app_name: "Ира Комарова",
        commit_sha: releaseSha,
        artifact: release?.artifact || "canonical-pages-site",
        runtime_sha: runtimeSha,
        asset_sha: assetSha,
        site_manifest_sha256: manifestSha256,
        site_file_count: manifestValid ? manifest.file_count : 0
      };
      if (url.pathname === "/release.json") return json(identity, 200, headers);
      const releaseIdentityValid = Boolean(
        assetSha && runtimeSha && assetSha === runtimeSha &&
        release.project_uid === "KCORE-7F3A6B2E-2026-0001" && manifestValid && manifestSha256
      );
      return json({
        ok: releaseIdentityValid,
        service: "artbukabot",
        app_name: "Ира Комарова",
        releaseSha,
        runtimeReleaseSha: runtimeSha,
        assetReleaseSha: assetSha,
        siteManifestSha256: manifestSha256,
        siteFileCount: manifestValid ? manifest.file_count : 0,
        releaseIdentity: {
          valid: releaseIdentityValid,
          projectUidValid: release?.project_uid === "KCORE-7F3A6B2E-2026-0001",
          runtimeShaPresent: Boolean(runtimeSha),
          assetShaPresent: Boolean(assetSha),
          runtimeMatchesAssets: Boolean(runtimeSha && assetSha && runtimeSha === assetSha),
          siteManifestValid: manifestValid
        },
        googleConfigured: Boolean(env.GOOGLE_OAUTH_CLIENT_ID),
        telegramConfigured: Boolean(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID),
        archiveProvider: "google-drive",
        r2Archive: "disabled"
      }, 200, headers);
    }
    if ((request.method === "GET" || request.method === "HEAD") && !url.pathname.startsWith("/api/")) {
      // Static files are served from the independent Worker build.
      if (!env.ASSETS || typeof env.ASSETS.fetch !== "function") return json({ error: "Worker static artifact is unavailable" }, 503, headers);
      return env.ASSETS.fetch(request);
    }
    try {
      if (url.pathname.startsWith("/api/archive/") || url.pathname.startsWith("/api/walks")) {
        return json({ error: "Route retired; use the approved Google Drive integration." }, 410, headers);
      }
      if (request.method !== "POST" && !(request.method === "GET" && ["/api/drive/files","/api/drive/download"].includes(url.pathname)) && !(request.method === "PUT" && url.pathname === "/api/drive/upload/chunk")) {
        return json({ error: "Not found" }, 404, headers);
      }
      if (request.method === "POST" && url.pathname === "/api/research/web") {
        return json(await handleBrowserWebResearch(request), 200, headers);
      }
      const identity = await requireIdentity(request, env);
      if (request.method === "POST" && url.pathname === "/api/ai/chat") {
        return json(await handleAiChat(request, identity, env), 200, headers);
      }
      if (request.method === "POST" && url.pathname === "/api/telegram/send") {
        if (!String(env.TELEGRAM_ALLOWED_EMAILS || "").trim()) throw new Error("Telegram owner allowlist is not configured");
        if (!telegramOwnerAllowed(identity, env)) throw new Error("Telegram owner account is not authorized");
        return json(await sendTelegramText(request, env), 200, headers);
      }
      if (request.method === "POST" && url.pathname === "/api/telegram/upload") {
        return json(await sendTelegramFile(request, env), 200, headers);
      }
      if (url.pathname.startsWith("/api/drive/")) {
        const driveToken = await driveTokenFor(identity, request);
        if (request.method === "GET" && url.pathname === "/api/drive/files") return json(await listFiles(url, driveToken), 200, headers);
        if (request.method === "GET" && url.pathname === "/api/drive/download") return await downloadDriveFile(url, driveToken, headers);
        if (request.method === "POST" && url.pathname === "/api/drive/folders") return json(await createFolder(request, driveToken), 200, headers);
        if (request.method === "POST" && url.pathname === "/api/drive/upload/start") return json(await createDriveUploadSession(request, driveToken), 201, headers);
        if (request.method === "PUT" && url.pathname === "/api/drive/upload/chunk") return json(await uploadDriveChunk(request, driveToken), 200, headers);
        if (request.method === "POST" && url.pathname === "/api/drive/upload/status") return json(await getDriveUploadStatus(request, driveToken), 200, headers);
      }
      return json({ error: "Not found" }, 404, headers);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Request failed";
      const status = /quota|neuron|out of capacity|rate limit|workers ai|not configured|not connected|unavailable|не подключено|недоступен/i.test(message) ? 503 : /provider returned|provider timed out|empty answer|все разрешённые интернет-провайдеры недоступны/i.test(message) ? 502 : /sign-in|required|permission required|not authorized|invalid or expired|does not match/i.test(message) ? 401 : 400;
      return json({ error: message }, status, headers);
    }
  },
};

// Release synchronization checkpoint: publish the exact current main revision and verify Pages/Worker identity.

// Windows updater 1.2.10 release: rebuild the Worker from the same main revision as Pages.

// Cross-platform release 1.2.10: rebuild Worker assets for this exact main SHA.

// Ira desktop settings and launcher update: rebuild the independent Worker artifact from this exact main revision.

// Ira desktop settings Chromium smoke-test selector fix: keep Worker build identity on this exact main revision.

// Health navigation routing regression check: rebuild the independent Worker for this exact revision.

// Ira child-mode profile isolation and skills catalogue: rebuild the independent Worker from this exact main revision.
