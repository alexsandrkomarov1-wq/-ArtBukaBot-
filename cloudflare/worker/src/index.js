import { sendTelegramText, sendTelegramFile } from "./telegram.js";
/**
 * KOMAROVA_CORE — stateless Cloudflare Worker bridge.
 * No file persistence, background jobs, broad Drive access, or secret logging.
 * This bridge never stores family files; Drive bytes pass through the request only.
 */
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const GOOGLE_KEYS_URL = "https://www.googleapis.com/oauth2/v3/certs";
const GOOGLE_USERINFO_URL = "https://openidconnect.googleapis.com/v1/userinfo";
const DRIVE_API = "https://www.googleapis.com/drive/v3";
const DRIVE_UPLOAD_API = "https://www.googleapis.com/upload/drive/v3";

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
  const headers = { "Vary": "Origin", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Authorization, Content-Type, X-Google-Drive-Token", "Access-Control-Max-Age": "600" };
  if (allowedOrigins(env).includes(origin)) headers["Access-Control-Allow-Origin"] = origin;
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
function allowedEmails(env) {
  return (env.ALLOWED_EMAILS || "").split(",").map((v) => v.trim().toLowerCase()).filter(Boolean);
}
async function verifyGoogleIdToken(token, env) {
  if (!env.GOOGLE_OAUTH_CLIENT_ID || !allowedEmails(env).length) throw new Error("Google login is not configured");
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
      !claims.email || claims.email_verified !== true ||
      !allowedEmails(env).includes(String(claims.email).toLowerCase())) {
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
  if (typeof value !== "string" || !value.trim() || value.length > 180 || /[\\/\\0-\\x1f]/.test(value)) {
    throw new Error("A valid file or folder name is required");
  }
  return value.trim();
}
async function listFiles(url, token) {
  const parentId = url.searchParams.get("parentId");
  if (!parentId || parentId.length > 256) throw new Error("parentId is required");
  const q = "'" + parentId.replace(/\\/g, "\\\\").replace(/'/g, "\\'") + "' in parents and trashed = false";
  const params = new URLSearchParams({ q, pageSize: "100", orderBy: "folder,name", fields: "files(id,name,mimeType,modifiedTime,size,webViewLink),nextPageToken" });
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
async function uploadFile(request, token) {
  const length = Number(request.headers.get("Content-Length") || 0);
  if (length > MAX_UPLOAD_BYTES + 65536) throw new Error("Upload exceeds 10 MiB limit");
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File) || file.size <= 0 || file.size > MAX_UPLOAD_BYTES) throw new Error("A file up to 10 MiB is required");
  const name = safeName(form.get("name") || file.name);
  const parentId = String(form.get("parentId") || "");
  if (!parentId || parentId.length > 256) throw new Error("parentId is required");
  const metadata = { name, parents: [parentId], mimeType: file.type || "application/octet-stream" };
  const boundary = "kc-" + crypto.randomUUID();
  const prefix = "--" + boundary + "\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n" + JSON.stringify(metadata) + "\r\n--" + boundary + "\r\nContent-Type: " + metadata.mimeType + "\r\n\r\n";
  const suffix = "\r\n--" + boundary + "--";
  const encoder = new TextEncoder();
  const payload = new Uint8Array(encoder.encode(prefix).length + file.size + encoder.encode(suffix).length);
  let offset = 0;
  for (const chunk of [encoder.encode(prefix), new Uint8Array(await file.arrayBuffer()), encoder.encode(suffix)]) { payload.set(chunk, offset); offset += chunk.length; }
  const response = await fetch(DRIVE_UPLOAD_API + "/files?uploadType=multipart&fields=id,name,mimeType,size,webViewLink", {
    method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "multipart/related; boundary=" + boundary }, body: payload,
  });
  if (!response.ok) throw new Error("Google Drive upload failed (" + response.status + ")");
  return response.json();
}
const MAX_ARCHIVE_UPLOAD_BYTES = 10 * 1024 * 1024;
async function uploadArchive(request, url, env, identity) {
  if (!env.FAMILY_ARCHIVE || typeof env.FAMILY_ARCHIVE.put !== "function") throw new Error("Private R2 archive is not configured");
  const name = safeName(url.searchParams.get("filename") || "");
  const contentType = (request.headers.get("Content-Type") || "application/octet-stream").split(";")[0].trim().slice(0, 160);
  const declaredLength = Number(request.headers.get("Content-Length") || 0);
  if (!declaredLength || declaredLength > MAX_ARCHIVE_UPLOAD_BYTES) throw new Error("Archive upload must be 1 byte to 10 MiB");
  const bytes = await request.arrayBuffer();
  if (bytes.byteLength !== declaredLength || bytes.byteLength > MAX_ARCHIVE_UPLOAD_BYTES) throw new Error("Archive upload size mismatch or limit exceeded");
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const sha256 = Array.from(new Uint8Array(digest), (value) => value.toString(16).padStart(2, "0")).join("");
  const key = "family/" + crypto.randomUUID() + "/" + name;
  const uploadedAt = new Date().toISOString();
  await env.FAMILY_ARCHIVE.put(key, bytes, {
    httpMetadata: { contentType },
    customMetadata: { filename: name, sha256, uploadedAt, uploadedBy: identity.email, size: String(bytes.byteLength) },
  });
  const stored = await env.FAMILY_ARCHIVE.get(key);
  if (!stored) throw new Error("R2 read-back failed");
  const readBack = await stored.arrayBuffer();
  const readDigest = await crypto.subtle.digest("SHA-256", readBack);
  const readHash = Array.from(new Uint8Array(readDigest), (value) => value.toString(16).padStart(2, "0")).join("");
  if (readBack.byteLength !== bytes.byteLength || readHash !== sha256) {
    await env.FAMILY_ARCHIVE.delete(key);
    throw new Error("R2 read-back integrity check failed");
  }
  return { id: key, filename: name, size: bytes.byteLength, contentType, sha256, uploadedAt };
}
async function listArchive(url, env) {
  if (!env.FAMILY_ARCHIVE || typeof env.FAMILY_ARCHIVE.list !== "function") throw new Error("Private R2 archive is not configured");
  const limit = Math.max(1, Math.min(Number(url.searchParams.get("limit") || 50), 100));
  const options = { prefix: "family/", limit, include: ["customMetadata", "httpMetadata"] };
  const cursor = url.searchParams.get("cursor");
  if (cursor) options.cursor = cursor.slice(0, 2048);
  const result = await env.FAMILY_ARCHIVE.list(options);
  return {
    items: (result.objects || []).map((item) => ({
      id: item.key,
      filename: item.customMetadata && item.customMetadata.filename || item.key.split("/").pop(),
      size: item.size,
      contentType: item.httpMetadata && item.httpMetadata.contentType || "application/octet-stream",
      sha256: item.customMetadata && item.customMetadata.sha256 || null,
      uploadedAt: item.customMetadata && item.customMetadata.uploadedAt || item.uploaded,
    })),
    cursor: result.truncated ? result.cursor : null,
  };
}
async function readArchiveObject(key, env, cors = {}) {
  if (!env.FAMILY_ARCHIVE || typeof env.FAMILY_ARCHIVE.get !== "function") throw new Error("Private R2 archive is not configured");
  if (!key.startsWith("family/") || key.includes("..") || key.length > 1024) throw new Error("Invalid archive object ID");
  const object = await env.FAMILY_ARCHIVE.get(key);
  if (!object) return json({ error: "Archive item not found" }, 404, { ...cors, "Cache-Control": "no-store" });
  const filename = object.customMetadata && object.customMetadata.filename || key.split("/").pop();
  const encodedName = encodeURIComponent(filename).replace(/[!'()*]/g, (character) => "%" + character.charCodeAt(0).toString(16).toUpperCase());
  return new Response(object.body, {
    status: 200,
    headers: {
      ...cors,
      "Content-Type": object.httpMetadata && object.httpMetadata.contentType || "application/octet-stream",
      "Content-Length": String(object.size),
      "Content-Disposition": "attachment; filename*=UTF-8''" + encodedName,
      "Cache-Control": "private, no-store",
      "ETag": object.httpEtag,
    },
  });
}
async function chat(request, env) {
  if (!env.AI || typeof env.AI.run !== "function") throw new Error("Cloudflare Workers AI is not configured");
  const body = await request.json();
  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message || message.length > 8000) throw new Error("Message must contain 1–8000 characters");
  const model = env.AI_MODEL || "@cf/zai-org/glm-4.7-flash";
  const result = await env.AI.run(model, { messages: [{ role: "system", content: "Ты помощник семейного творческого пространства KOMAROVA_CORE. Отвечай бережно, кратко и по-русски, если пользователь пишет по-русски. Не утверждай, что выполнял действия с файлами, если это не подтверждено." }, { role: "user", content: message }] });
  const answer = result && (result.response || result.output_text || result.result);
  if (typeof answer !== "string" || !answer.trim()) throw new Error("AI returned an empty response");
  return { answer: answer.trim(), model };
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const headers = corsHeaders(request, env);
    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") {
      if (origin && !allowedOrigins(env).includes(origin)) return new Response(null, { status: 403, headers: { "Cache-Control": "no-store" } });
      return new Response(null, { status: 204, headers });
    }
    if (origin && !allowedOrigins(env).includes(origin)) return json({ error: "Origin not allowed" }, 403, headers);
    if (request.method === "GET" && url.pathname === "/health") {
      return json({ ok: true, service: "artbukabot", aiConfigured: Boolean(env.AI), googleConfigured: Boolean(env.GOOGLE_OAUTH_CLIENT_ID && allowedEmails(env).length), telegramConfigured: Boolean(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID), archiveConfigured: Boolean(env.FAMILY_ARCHIVE) }, 200, headers);
    }
    try {
      if (request.method !== "POST" && !(request.method === "GET" && (url.pathname === "/api/drive/files" || url.pathname === "/api/archive/list" || url.pathname.startsWith("/api/archive/")))) {
        return json({ error: "Not found" }, 404, headers);
      }
      const identity = await requireIdentity(request, env);
      if (request.method === "POST" && url.pathname === "/api/archive/upload") {
        return json(await uploadArchive(request, url, env, identity), 201, headers);
      }
      if (request.method === "GET" && url.pathname === "/api/archive/list") {
        return json(await listArchive(url, env), 200, headers);
      }
      if (request.method === "GET" && url.pathname.startsWith("/api/archive/")) {
        const key = decodeURIComponent(url.pathname.slice("/api/archive/".length));
        return readArchiveObject(key, env, headers);
      }
      if (request.method === "POST" && url.pathname === "/api/ai/chat") {
        return json(await chat(request, env), 200, headers);
      }
      if (request.method === "POST" && url.pathname === "/api/telegram/send") {
        return json(await sendTelegramText(request, env), 200, headers);
      }
      if (request.method === "POST" && url.pathname === "/api/telegram/upload") {
        return json(await sendTelegramFile(request, env), 200, headers);
      }
      if (url.pathname.startsWith("/api/drive/")) {
        const driveToken = await driveTokenFor(identity, request);
        if (request.method === "GET" && url.pathname === "/api/drive/files") return json(await listFiles(url, driveToken), 200, headers);
        if (request.method === "POST" && url.pathname === "/api/drive/folders") return json(await createFolder(request, driveToken), 200, headers);
        if (request.method === "POST" && url.pathname === "/api/drive/upload") return json({ file: await uploadFile(request, driveToken) }, 201, headers);
      }
      return json({ error: "Not found" }, 404, headers);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Request failed";
      const status = /sign-in|required|permission required|not authorized|invalid or expired|does not match|not configured/i.test(message) ? 401 : 400;
      return json({ error: message }, status, headers);
    }
  },
};
