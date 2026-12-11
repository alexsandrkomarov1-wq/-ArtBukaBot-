import { sendTelegramText, sendTelegramFile } from "./telegram.js";
import { handleFamilyCloud } from "./family-cloud.js";
/**
 * KOMAROVA_CORE — Cloudflare Worker bridge.
 * Google Drive remains an explicit temporary-copy path; private family originals use R2 only when the FAMILY_ARCHIVE binding and ALLOWED_EMAILS allowlist are configured.
 * Private archive routes fail closed when either requirement is missing. Secrets are never logged.
 */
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
let accessKeysCache = [];
let accessKeysExpiry = 0;
async function cloudflareAccessKeys(env, refresh = false) {
  let team = String(env.CF_ACCESS_TEAM_DOMAIN || "").trim();
  if (team.startsWith("https://")) team = team.slice(8);
  else if (team.startsWith("http://")) team = team.slice(7);
  while (team.endsWith("/")) team = team.slice(0, -1);
  if (!team) throw new Error("Cloudflare Access family login is not configured");
  if (!refresh && accessKeysCache.length && Date.now() < accessKeysExpiry) return accessKeysCache;
  const response = await fetch("https://" + team + "/cdn-cgi/access/certs", { headers: { "Accept": "application/json" } });
  if (!response.ok) throw new Error("Cloudflare Access signing keys unavailable");
  const body = await response.json();
  accessKeysCache = Array.isArray(body.keys) ? body.keys.filter(key => key.kty === "RSA" && key.alg === "RS256") : [];
  const cacheControl = response.headers.get("Cache-Control") || "";
  const maxAgePart = cacheControl.split(",").map(value => value.trim()).find(value => value.toLowerCase().startsWith("max-age="));
  const maxAge = maxAgePart ? Number(maxAgePart.slice(8)) : 3600;
  accessKeysExpiry = Date.now() + Math.min(Number.isFinite(maxAge) ? maxAge : 3600, 3600) * 1000;
  return accessKeysCache;
}
async function verifyCloudflareAccessToken(token, env) {
  let team = String(env.CF_ACCESS_TEAM_DOMAIN || "").trim();
  if (team.startsWith("https://")) team = team.slice(8);
  else if (team.startsWith("http://")) team = team.slice(7);
  while (team.endsWith("/")) team = team.slice(0, -1);
  const audience = String(env.CF_ACCESS_AUD || "").trim();
  if (!team || !audience) throw new Error("Cloudflare Access family login is not configured");
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("Invalid Cloudflare Access identity token");
  const header = decodeJsonPart(parts[0]);
  const claims = decodeJsonPart(parts[1]);
  if (header.alg !== "RS256" || !header.kid) throw new Error("Unsupported Cloudflare Access identity token");
  let keys = await cloudflareAccessKeys(env);
  let key = keys.find(item => item.kid === header.kid && item.kty === "RSA");
  if (!key) {
    keys = await cloudflareAccessKeys(env, true);
    key = keys.find(item => item.kid === header.kid && item.kty === "RSA");
  }
  if (!key) throw new Error("Cloudflare Access signing key not found");
  const cryptoKey = await crypto.subtle.importKey("jwk", key, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const signed = new TextEncoder().encode(parts[0] + "." + parts[1]);
  const valid = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", cryptoKey, b64urlToBytes(parts[2]), signed);
  const now = Math.floor(Date.now() / 1000);
  const issuer = "https://" + team;
  const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!valid || claims.iss !== issuer || !audiences.includes(audience) ||
      !claims.exp || claims.exp <= now || (claims.nbf && claims.nbf > now + 60) ||
      !claims.email || typeof claims.email !== "string") {
    throw new Error("Cloudflare Access identity is not authorized");
  }
  return { email: claims.email.toLowerCase(), subject: String(claims.sub || "") };
}
async function requireFamilyIdentity(request, env) {
  const token = request.headers.get("CF-Access-Jwt-Assertion") || "";
  if (!token || token.length > 16384) throw new Error("Cloudflare Access sign-in required");
  return verifyCloudflareAccessToken(token, env);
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
  const metadata = { name, parents: [parentId], mimeType };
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
    if (request.method === "GET" && url.pathname === "/api/drive/config") {
      return json({ configured: Boolean(env.GOOGLE_OAUTH_CLIENT_ID), clientId: env.GOOGLE_OAUTH_CLIENT_ID || "", pickerApiKey: env.GOOGLE_PICKER_API_KEY || "" }, 200, headers);
    }
    if (request.method === "GET" && url.pathname === "/api/telegram/status") { return json({ service: "telegram-bridge", configured: Boolean(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID), outbound: Boolean(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID), inbound: false, botProcess: "independent", storage: "unchanged" }, 200, headers); }
    if (request.method === "GET" && url.pathname === "/health") {
      return json({ ok: true, service: "artbukabot", googleConfigured: Boolean(env.GOOGLE_OAUTH_CLIENT_ID), archiveConfigured: Boolean(env.FAMILY_ARCHIVE), familyAccessConfigured: Boolean(env.CF_ACCESS_TEAM_DOMAIN && env.CF_ACCESS_AUD && env.CF_ACCESS_LOGIN_URL && (env.ALLOWED_EMAILS || "").split(",").some(value => value.trim())), familyAccessLoginUrl: env.CF_ACCESS_LOGIN_URL || "", telegramConfigured: Boolean(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) }, 200, headers);
    }
    try {
      const familyCloudPath = url.pathname.startsWith("/api/archive/") || url.pathname.startsWith("/api/walks");
      if (!familyCloudPath && request.method !== "POST" && !(request.method === "GET" && url.pathname === "/api/drive/files") && !(request.method === "PUT" && url.pathname === "/api/drive/upload/chunk")) {
        return json({ error: "Not found" }, 404, headers);
      }
      const identity = familyCloudPath ? await requireFamilyIdentity(request, env) : await requireIdentity(request, env);
      if (familyCloudPath) {
        const familyResponse = await handleFamilyCloud(request, env, url, identity, headers);
        if (familyResponse) return familyResponse;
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
        if (request.method === "POST" && url.pathname === "/api/drive/upload/start") return json(await createDriveUploadSession(request, driveToken), 201, headers);
        if (request.method === "PUT" && url.pathname === "/api/drive/upload/chunk") return json(await uploadDriveChunk(request, driveToken), 200, headers);
        if (request.method === "POST" && url.pathname === "/api/drive/upload/status") return json(await getDriveUploadStatus(request, driveToken), 200, headers);
      }
      return json({ error: "Not found" }, 404, headers);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Request failed";
      const status = /family access denied/i.test(message) ? 403 : /not configured|not connected|unavailable|не подключено|недоступен/i.test(message) ? 503 : /sign-in|required|permission required|not authorized|invalid or expired|does not match/i.test(message) ? 401 : 400;
      return json({ error: message }, status, headers);
    }
  },
};
