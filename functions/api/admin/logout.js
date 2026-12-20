import {
  SESSION_COOKIE,
  getSessionToken,
  hasDatabase,
  jsonResponse,
  sameOriginRequest,
  sha256Hex
} from "../../_shared/reviews.js";

export async function onRequestPost({ request, env }) {
  if (!sameOriginRequest(request)) {
    return jsonResponse({ error: "Sign-out request was not accepted." }, 403);
  }

  const token = getSessionToken(request);
  if (token && !hasDatabase(env)) {
    return jsonResponse({ error: "Sign-out could not be completed. Please try again." }, 503);
  }
  if (token) {
    try {
      const result = await env.DB.prepare("DELETE FROM review_admin_sessions WHERE token_hash = ?")
        .bind(await sha256Hex(token))
        .run();
      if (!result.success) throw new Error("D1 did not confirm administrator session deletion.");
    } catch (error) {
      console.error("Could not remove administrator session during sign-out.", error);
      return jsonResponse({ error: "Sign-out could not be completed. Please try again." }, 503);
    }
  }

  return jsonResponse(
    { message: "Signed out." },
    200,
    { "Set-Cookie": `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0` }
  );
}
