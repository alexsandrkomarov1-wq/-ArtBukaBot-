const SITE_ORIGIN = "https://alexsandrkomarov1-wq.github.io";
const JSON_TYPE = "application/json; charset=utf-8";
const MAX_JSON_BYTES = 12 * 1024;
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

function allowedOrigins(env) {
  return (env.ALLOWED_ORIGINS || SITE_ORIGIN).split(",").map((v) => v.trim()).filter(Boolean);
}

function headersFor(origin, env) {
  const headers = new Headers({
    "Content-Type": JSON_TYPE,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Vary": "Origin",
  });
  if (origin && allowedOrigins(env).includes(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "Authorization, Content-Type, X-Google-Drive-Token");
    headers.set("Access-Control-Max-Age", "600");
  }
  return headers;
}

function json(data, status, origin, env) {
  return new Response(JSON.stringify(data), { status, headers: headersFor(origin, env) });
}

async function readJsonLimited(request) {
  const declared = Number(request.headers.get("Content-Length") || 0);
  if (declared > MAX_JSON_BYTES) throw new Error("BODY_TOO_LARGE");
  const bytes = await request.arrayBuffer();
  if (bytes.byteLength > MAX_JSON_BYTES) throw new Error("BODY_TOO_LARGE");
  try {
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new Error("INVALID_JSON");
  }
}

function bearer(request) {
  const value = request.headers.get("Authorization") || "";
  return value.startsWith("Bearer ") ? value.slice(7).trim() : "";
}

function allowedEmails(env) {
  return (env.ALLOWED_EMAILS || "").split(",").map((v) => v.trim().toLowerCase()).filter(Boolean);
}

let googleJwksCache = null;
let googleJwksCacheUntil = 0;

function base64UrlToBytes(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

function decodeJwtPart(value) {
  return JSON.parse(new TextDecoder().decode(base64UrlToBytes(value)));
}

async function googleSigningKeys(forceRefresh) {
  if (!forceRefresh && googleJwksCache && Date.now() < googleJwksCacheUntil) return googleJwksCache;
  const response = await fetch("https://www.googleapis.com/oauth2/v3/certs");
  if (!response.ok) throw new Error("AUTH_PROVIDER_UNAVAILABLE");
  const payload = await response.json();
  if (!Array.isArray(payload.keys)) throw new Error("AUTH_PROVIDER_UNAVAILABLE");
  googleJwksCache = payload.keys;
  const cacheControl = response.headers.get("Cache-Control") || "";
  const maxAge = Number((cacheControl.match(/max-age=(\d+)/i) || [])[1] || 3600);
  googleJwksCacheUntil = Date.now() + Math.max(300, Math.min(maxAge, 86400)) * 1000;
  return googleJwksCache;
}

async function verifyGoogleIdentity(idToken, env) {
  if (!env.GOOGLE_OAUTH_CLIENT_ID || allowedEmails(env).length === 0) {
    throw new Error("AUTH_NOT_CONFIGURED");
  }
  if (!idToken || idToken.length > 12000) throw new Error("AUTH_REQUIRED");

  const parts = idToken.split(".");
  if (parts.length !== 3) throw new Error("AUTH_INVALID");

  let header;
  let claims;
  try {
    header = decodeJwtPart(parts[0]);
    claims = decodeJwtPart(parts[1]);
  } catch {
    throw new Error("AUTH_INVALID");
  }
  if (header.alg !== "RS256" || !header.kid) throw new Error("AUTH_INVALID");

  let keys = await googleSigningKeys(false);
  let jwk = keys.find((key) => key.kid === header.kid && key.alg === "RS256" && key.use === "sig");
  if (!jwk) {
    keys = await googleSigningKeys(true);
    jwk = keys.find((key) => key.kid === header.kid && key.alg === "RS256" && key.use === "sig");
  }
  if (!jwk) throw new Error("AUTH_INVALID");

  let verified = false;
  try {
    const publicKey = await crypto.subtle.importKey(
      "jwk",
      jwk,
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["verify"],
    );
    verified = await crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5",
      publicKey,
      base64UrlToBytes(parts[2]),
      new TextEncoder().encode(parts[0] + "." + parts[1]),
    );
  } catch {
    throw new Error("AUTH_INVALID");
  }
  if (!verified) throw new Error("AUTH_INVALID");

  const expiry = Number(claims.exp || 0);
  const issuedAt = Number(claims.iat || 0);
  const email = String(claims.email || "").toLowerCase();
  const validIssuer = claims.iss === "accounts.google.com" || claims.iss === "https://accounts.google.com";
  const validAudience = claims.aud === env.GOOGLE_OAUTH_CLIENT_ID ||
    (Array.isArray(claims.aud) && claims.aud.includes(env.GOOGLE_OAUTH_CLIENT_ID));
  if (
    !validIssuer ||
    !validAudience ||
    (claims.azp && claims.azp !== env.GOOGLE_OAUTH_CLIENT_ID) ||
    claims.email_verified !== true && claims.email_verified !== "true" ||
    expiry <= Math.floor(Date.now() / 1000) ||
    issuedAt > Math.floor(Date.now() / 1000) + 60 ||
    !claims.sub ||
    !allowedEmails(env).includes(email)
  ) {
    throw new Error("AUTH_FORBIDDEN");
  }
  return { email };
}

async function verifyDriveAccess(request, env) {
  const identity = await verifyGoogleIdentity(bearer(request), env);
  const accessToken = request.headers.get("X-Google-Drive-Token") || "";
  if (!accessToken || accessToken.length > 12000) throw new Error("DRIVE_AUTH_REQUIRED");

  const response = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: "Bearer " + accessToken },
  });
  if (!response.ok) throw new Error("DRIVE_AUTH_INVALID");
  const profile = await response.json();
  if (String(profile.email || "").toLowerCase() !== identity.email) {
    throw new Error("DRIVE_IDENTITY_MISMATCH");
  }
  return { email: identity.email, accessToken };
}

function driveError(error) {
  const map = {
    AUTH_NOT_CONFIGURED: [503, "Авторизация Google ещё не настроена."],
    AUTH_REQUIRED: [401, "Войдите через разрешённый аккаунт Google."],
    AUTH_INVALID: [401, "Сеанс Google истёк. Войдите снова."],
    AUTH_PROVIDER_UNAVAILABLE: [503, "Сервис проверки входа Google временно недоступен."],
    AUTH_FORBIDDEN: [403, "Этот аккаунт пока не добавлен в список семьи."],
    DRIVE_AUTH_REQUIRED: [401, "Нужно отдельно разрешить доступ к Google Диску."],
    DRIVE_AUTH_INVALID: [401, "Разрешение Google Диска истекло. Подключите его снова."],
    DRIVE_IDENTITY_MISMATCH: [403, "Аккаунт Диска не совпадает с вошедшим аккаунтом."],
    BODY_TOO_LARGE: [413, "Запрос слишком большой."],
    INVALID_JSON: [400, "Не удалось прочитать запрос."],
  };
  if (error.message === "DRIVE_UPSTREAM") {
    if (error.status === 401) return [401, "Разрешение Google Диска истекло. Подключите его снова."];
    if (error.status === 403) return [403, "Google Диск не разрешил эту операцию. Проверьте доступ к выбранной папке."];
  }
  return map[error.message] || [502, "Внешний сервис временно недоступен."];
}

async function handleAi(request, env) {
  if (!env.GEMINI_API_KEY) return { status: 503, body: { error: "ИИ пока не подключён: секретный ключ не настроен." } };
  const identity = await verifyGoogleIdentity(bearer(request), env);
  const body = await readJsonLimited(request);
  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  if (!prompt || prompt.length > 4000) {
    return { status: 400, body: { error: "Напишите запрос длиной от 1 до 4000 символов." } };
  }

  const model = env.GEMINI_MODEL || "gemini-3.1-flash-lite";
  const endpoint = "https://generativelanguage.googleapis.com/v1beta/models/" +
    encodeURIComponent(model) + ":generateContent?key=" + encodeURIComponent(env.GEMINI_API_KEY);
  const upstream = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": JSON_TYPE },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{
          text: "Ты творческий помощник семейного сайта KOMAROVA_CORE. Отвечай ясно и доброжелательно. Не проси пароли, ключи и документы. Не утверждай, что сохранил или переместил файлы. Пользователь пока отправляет только текстовые запросы.",
        }],
      },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { maxOutputTokens: 700, temperature: 0.6 },
    }),
  });

  if (!upstream.ok) {
    return {
      status: upstream.status === 429 ? 429 : 502,
      body: { error: upstream.status === 429 ? "Бесплатный лимит ИИ временно исчерпан." : "ИИ-сервис не ответил. Попробуйте позже." },
    };
  }
  const result = await upstream.json();
  const answer = (result.candidates?.[0]?.content?.parts || [])
    .map((part) => typeof part.text === "string" ? part.text : "")
    .join("")
    .trim();
  if (!answer) return { status: 502, body: { error: "ИИ не вернул текстовый ответ." } };
  return { status: 200, body: { answer, provider: "Google Gemini", model } };
}

async function driveApi(url, accessToken, init) {
  const response = await fetch(url, {
    ...init,
    headers: {
      ...(init && init.headers ? init.headers : {}),
      Authorization: "Bearer " + accessToken,
    },
  });
  if (!response.ok) {
    const status = response.status === 401 ? 401 : response.status === 403 ? 403 : 502;
    throw Object.assign(new Error("DRIVE_UPSTREAM"), { status });
  }
  return response.status === 204 ? null : response.json();
}

async function handleDriveFiles(request, env) {
  const { accessToken } = await verifyDriveAccess(request, env);
  const incoming = new URL(request.url);
  const parentId = incoming.searchParams.get("parentId") || "";
  if (!/^[A-Za-z0-9_-]{5,200}$/.test(parentId)) {
    return { status: 400, body: { error: "Укажите папку Google Диска." } };
  }
  const query = "'" + parentId.replace(/\\/g, "\\\\").replace(/'/g, "\\'") + "' in parents and trashed = false";
  const url = new URL("https://www.googleapis.com/drive/v3/files");
  url.searchParams.set("q", query);
  url.searchParams.set("pageSize", "100");
  url.searchParams.set("orderBy", "folder,name");
  url.searchParams.set("fields", "files(id,name,mimeType,size,modifiedTime,webViewLink,parents)");
  url.searchParams.set("supportsAllDrives", "true");
  url.searchParams.set("includeItemsFromAllDrives", "true");
  const result = await driveApi(url.toString(), accessToken);
  return { status: 200, body: { files: result.files || [] } };
}

async function handleDriveFolder(request, env) {
  const { accessToken } = await verifyDriveAccess(request, env);
  const body = await readJsonLimited(request);
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const parentId = typeof body.parentId === "string" ? body.parentId.trim() : "";
  if (!name || name.length > 100 || /[\\/\u0000-\u001f]/.test(name)) {
    return { status: 400, body: { error: "Название папки должно быть от 1 до 100 символов." } };
  }
  if (parentId && !/^[A-Za-z0-9_-]{5,200}$/.test(parentId)) {
    return { status: 400, body: { error: "Некорректная родительская папка." } };
  }

  const escapedName = name.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
  const clauses = ["name = '" + escapedName + "'", "mimeType = 'application/vnd.google-apps.folder'", "trashed = false"];
  clauses.push(parentId ? "'" + parentId + "' in parents" : "'root' in parents");
  const search = new URL("https://www.googleapis.com/drive/v3/files");
  search.searchParams.set("q", clauses.join(" and "));
  search.searchParams.set("pageSize", "1");
  search.searchParams.set("fields", "files(id,name,mimeType,webViewLink)");
  search.searchParams.set("supportsAllDrives", "true");
  search.searchParams.set("includeItemsFromAllDrives", "true");
  const existing = await driveApi(search.toString(), accessToken);
  if (existing.files && existing.files.length) {
    return { status: 200, body: { folder: existing.files[0], existed: true } };
  }

  const created = await driveApi("https://www.googleapis.com/drive/v3/files?fields=id,name,mimeType,webViewLink,parents", accessToken, {
    method: "POST",
    headers: { "Content-Type": JSON_TYPE },
    body: JSON.stringify({
      name,
      mimeType: "application/vnd.google-apps.folder",
      ...(parentId ? { parents: [parentId] } : {}),
    }),
  });
  return { status: 201, body: { folder: created, existed: false } };
}

async function handleDriveUpload(request, env) {
  const { accessToken } = await verifyDriveAccess(request, env);
  const declared = Number(request.headers.get("Content-Length") || 0);
  if (!declared) return { status: 411, body: { error: "Не удалось определить размер файла. Повторите загрузку из браузера." } };
  if (declared > MAX_UPLOAD_BYTES + 64 * 1024) {
    return { status: 413, body: { error: "Файл больше 10 МБ. Для крупных видео нужен отдельный прямой поток в Google Диск." } };
  }
  const form = await request.formData();
  const file = form.get("file");
  const parentId = String(form.get("parentId") || "");
  if (!file || typeof file.arrayBuffer !== "function") {
    return { status: 400, body: { error: "Выберите файл для загрузки." } };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { status: 413, body: { error: "Файл больше 10 МБ. Для крупных видео нужен отдельный прямой поток в Google Диск." } };
  }
  if (!/^[A-Za-z0-9_-]{5,200}$/.test(parentId)) {
    return { status: 400, body: { error: "Укажите папку назначения на Google Диске." } };
  }
  const safeName = String(file.name || "file").replace(/[\\/\u0000-\u001f]/g, "_").slice(0, 180);
  const metadata = { name: safeName, parents: [parentId] };
  const multipart = new FormData();
  multipart.append("metadata", new Blob([JSON.stringify(metadata)], { type: JSON_TYPE }));
  multipart.append("file", new Blob([await file.arrayBuffer()], { type: file.type || "application/octet-stream" }), safeName);
  const created = await driveApi(
    "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,size,webViewLink,parents",
    accessToken,
    { method: "POST", body: multipart },
  );
  return { status: 201, body: { file: created } };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const url = new URL(request.url);
    if (request.method === "OPTIONS") {
      if (!allowedOrigins(env).includes(origin)) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: headersFor(origin, env) });
    }

    if (url.pathname === "/health" && request.method === "GET") {
      return json({
        service: "KOMAROVA_CORE bridge",
        status: "ready",
        aiConfigured: Boolean(env.GEMINI_API_KEY),
        googleLoginConfigured: Boolean(env.GOOGLE_OAUTH_CLIENT_ID && allowedEmails(env).length),
        driveConfigured: Boolean(env.GOOGLE_OAUTH_CLIENT_ID && allowedEmails(env).length),
        storage: "Google Drive only; no family files stored by this Worker",
      }, 200, origin, env);
    }

    if (!allowedOrigins(env).includes(origin)) {
      return json({ error: "Источник запроса не разрешён." }, 403, origin, env);
    }

    try {
      let result;
      if (url.pathname === "/api/ai/chat" && request.method === "POST") {
        result = await handleAi(request, env);
      } else if (url.pathname === "/api/drive/files" && request.method === "GET") {
        result = await handleDriveFiles(request, env);
      } else if (url.pathname === "/api/drive/folders" && request.method === "POST") {
        result = await handleDriveFolder(request, env);
      } else if (url.pathname === "/api/drive/upload" && request.method === "POST") {
        result = await handleDriveUpload(request, env);
      } else {
        return json({ error: "Маршрут не найден." }, 404, origin, env);
      }
      return json(result.body, result.status, origin, env);
    } catch (error) {
      const [status, message] = driveError(error);
      return json({ error: message }, status, origin, env);
    }
  },
};
