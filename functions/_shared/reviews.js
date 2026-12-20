export const REVIEW_TREATMENTS = new Set([
  "Wisdom-Tooth Extraction",
  "Simple Extraction",
  "Tooth Extraction",
  "Root Canal Treatment",
  "Teeth Scaling and Cleaning",
  "Teeth Polishing",
  "Dental Fillings",
  "Braces and Orthodontic Treatment",
  "Dental Veneers",
  "Dental Crowns and Bridges",
  "Full Denture",
  "Dental Implants",
  "Other dental treatment"
]);

export const SESSION_COOKIE = "__Host-elite_reviews_session";
export const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;

export function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "X-Frame-Options": "DENY",
      "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
      ...extraHeaders
    }
  });
}

export function hasDatabase(env) {
  return Boolean(env && env.DB && typeof env.DB.prepare === "function");
}

export function sameOriginRequest(request) {
  const origin = request.headers.get("Origin");
  return Boolean(origin && origin === new URL(request.url).origin);
}

export async function readJson(request, maxBytes = 8192) {
  const declaredLength = Number(request.headers.get("Content-Length") || 0);
  if (declaredLength > maxBytes) {
    return { ok: false, status: 413, error: "Request body is too large." };
  }

  if (!request.body) {
    return { ok: false, status: 400, error: "Invalid JSON request body." };
  }

  const reader = request.body.getReader();
  const chunks = [];
  let totalBytes = 0;
  while (true) {
    const chunk = await reader.read();
    if (chunk.done) break;
    totalBytes += chunk.value.byteLength;
    if (totalBytes > maxBytes) {
      await reader.cancel();
      return { ok: false, status: 413, error: "Request body is too large." };
    }
    chunks.push(chunk.value);
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  chunks.forEach((chunk) => {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  });

  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    const body = JSON.parse(text);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return { ok: false, status: 400, error: "Invalid request body." };
    }
    return { ok: true, body };
  } catch {
    return { ok: false, status: 400, error: "Invalid JSON request body." };
  }
}

export function cleanText(value, maxLength) {
  if (typeof value !== "string") return null;
  const text = value
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
  if (!text || text.length > maxLength) return null;
  return text;
}

async function hmacHex(secret, value) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function takeRateLimit(env, request, bucket, limit, windowMs) {
  if (!hasDatabase(env)) throw new Error("The D1 DB binding is unavailable.");
  if (typeof env.RATE_LIMIT_SECRET !== "string" || env.RATE_LIMIT_SECRET.length < 32) {
    throw new Error("RATE_LIMIT_SECRET is missing or too short.");
  }

  const address = request.headers.get("CF-Connecting-IP") || "unknown";
  const keyHash = await hmacHex(env.RATE_LIMIT_SECRET, address);
  const now = Date.now();
  const result = await env.DB.prepare(
    `INSERT INTO review_rate_limits (bucket, key_hash, window_started_at, request_count, updated_at)
     VALUES (?, ?, ?, 1, ?)
     ON CONFLICT (bucket, key_hash) DO UPDATE SET
       window_started_at = CASE
         WHEN review_rate_limits.window_started_at <= ? THEN excluded.window_started_at
         ELSE review_rate_limits.window_started_at
       END,
       request_count = CASE
         WHEN review_rate_limits.window_started_at <= ? THEN 1
         ELSE review_rate_limits.request_count + 1
       END,
       updated_at = excluded.updated_at
     RETURNING request_count`
  )
    .bind(bucket, keyHash, now, now, now - windowMs, now - windowMs)
    .first();

  if (!result || typeof result.request_count !== "number") {
    throw new Error("The D1 rate-limit query returned no counter.");
  }
  return result.request_count <= limit;
}

export async function sha256Hex(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function sessionCookie(token, maxAgeSeconds = SESSION_DURATION_MS / 1000) {
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAgeSeconds}`;
}

export function getSessionToken(request) {
  const cookies = request.headers.get("Cookie");
  if (!cookies) return null;
  const prefix = `${SESSION_COOKIE}=`;
  const cookie = cookies.split(";").map((part) => part.trim()).find((part) => part.startsWith(prefix));
  if (!cookie) return null;
  const token = cookie.slice(prefix.length);
  return /^[a-f0-9]{64}$/.test(token) ? token : null;
}

export async function requireAdmin(request, env) {
  const token = getSessionToken(request);
  if (!token || !hasDatabase(env)) return false;

  const tokenHash = await sha256Hex(token);
  const now = Date.now();
  const session = await env.DB.prepare(
    "SELECT token_hash FROM review_admin_sessions WHERE token_hash = ? AND expires_at > ?"
  )
    .bind(tokenHash, now)
    .first();
  return Boolean(session);
}
