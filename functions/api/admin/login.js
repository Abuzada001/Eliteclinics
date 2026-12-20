import {
  SESSION_DURATION_MS,
  hasDatabase,
  jsonResponse,
  readJson,
  sameOriginRequest,
  sha256Hex,
  sessionCookie,
  takeRateLimit
} from "../../_shared/reviews.js";

async function passwordMatches(candidate, expected) {
  const encoder = new TextEncoder();
  const [candidateHash, expectedHash] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(candidate)),
    crypto.subtle.digest("SHA-256", encoder.encode(expected))
  ]);
  const actualBytes = new Uint8Array(candidateHash);
  const expectedBytes = new Uint8Array(expectedHash);
  let difference = 0;
  for (let index = 0; index < actualBytes.length; index += 1) {
    difference |= actualBytes[index] ^ expectedBytes[index];
  }
  return difference === 0;
}

export async function onRequestPost({ request, env }) {
  if (!hasDatabase(env)) {
    return jsonResponse({ error: "Administrator sign-in is temporarily unavailable." }, 503);
  }
  if (!sameOriginRequest(request)) {
    return jsonResponse({ error: "Sign-in request was not accepted." }, 403);
  }
  if (!request.headers.get("Content-Type")?.toLowerCase().startsWith("application/json")) {
    return jsonResponse({ error: "Submit the sign-in form using the website." }, 415);
  }
  if (typeof env.ADMIN_PASSWORD !== "string" || env.ADMIN_PASSWORD.length < 16) {
    console.error("ADMIN_PASSWORD must be configured as a secret of at least 16 characters.");
    return jsonResponse({ error: "Administrator sign-in is not configured." }, 503);
  }

  let allowed;
  try {
    allowed = await takeRateLimit(env, request, "admin-login", 8, 15 * 60 * 1000);
  } catch (error) {
    console.error("Administrator login rate limiting is unavailable.", error);
    return jsonResponse({ error: "Administrator sign-in is temporarily unavailable." }, 503);
  }
  if (!allowed) {
    return jsonResponse({ error: "Too many sign-in attempts. Please wait and try again." }, 429);
  }

  const parsed = await readJson(request, 2048);
  if (!parsed.ok) return jsonResponse({ error: parsed.error }, parsed.status);
  if (typeof parsed.body.password !== "string" || parsed.body.password.length > 1024) {
    return jsonResponse({ error: "The password is incorrect." }, 401);
  }

  let validPassword;
  try {
    validPassword = await passwordMatches(parsed.body.password, env.ADMIN_PASSWORD);
  } catch (error) {
    console.error("Administrator password verification failed.", error);
    return jsonResponse({ error: "Administrator sign-in is temporarily unavailable." }, 503);
  }
  if (!validPassword) {
    return jsonResponse({ error: "The password is incorrect." }, 401);
  }

  const tokenBytes = crypto.getRandomValues(new Uint8Array(32));
  const token = Array.from(tokenBytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  const now = Date.now();
  const expiresAt = now + SESSION_DURATION_MS;

  try {
    const cleanup = await env.DB.prepare("DELETE FROM review_admin_sessions WHERE expires_at <= ?")
      .bind(now)
      .run();
    if (!cleanup.success) throw new Error("D1 did not confirm expired session cleanup.");
    const tokenHash = await sha256Hex(token);
    const result = await env.DB.prepare(
      "INSERT INTO review_admin_sessions (token_hash, created_at, expires_at) VALUES (?, ?, ?)"
    )
      .bind(tokenHash, now, expiresAt)
      .run();

    if (!result.success) throw new Error("D1 did not confirm administrator session creation.");
  } catch (error) {
    console.error("Could not create administrator session.", error);
    return jsonResponse({ error: "Administrator sign-in is temporarily unavailable." }, 503);
  }

  return jsonResponse(
    { message: "Signed in." },
    200,
    { "Set-Cookie": sessionCookie(token) }
  );
}
