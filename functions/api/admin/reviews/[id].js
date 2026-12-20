import {
  hasDatabase,
  jsonResponse,
  readJson,
  requireAdmin,
  sameOriginRequest
} from "../../../_shared/reviews.js";

function isValidReviewId(id) {
  return typeof id === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
}

export async function onRequestPatch({ request, env, params }) {
  if (!hasDatabase(env)) {
    return jsonResponse({ error: "Review administration is temporarily unavailable." }, 503);
  }
  if (!sameOriginRequest(request)) {
    return jsonResponse({ error: "Review update was not accepted." }, 403);
  }
  if (!isValidReviewId(params.id)) {
    return jsonResponse({ error: "Review not found." }, 404);
  }

  try {
    if (!await requireAdmin(request, env)) {
      return jsonResponse({ error: "Administrator sign-in is required." }, 401);
    }

    const parsed = await readJson(request, 2048);
    if (!parsed.ok) return jsonResponse({ error: parsed.error }, parsed.status);
    const status = parsed.body.status;
    if (status !== "approved" && status !== "rejected") {
      return jsonResponse({ error: "Choose approved or rejected status." }, 400);
    }

    const result = await env.DB.prepare(
      `UPDATE patient_reviews
       SET status = ?, moderated_at = ?, moderated_by = 'Clinic administrator'
       WHERE id = ? AND public_consent = 1`
    )
      .bind(status, new Date().toISOString(), params.id)
      .run();
    if (!result.success) throw new Error("D1 did not confirm the review moderation update.");
    if (result.meta.changes === 0) {
      return jsonResponse({ error: "Review not found or lacks public-display permission." }, 404);
    }

    return jsonResponse({ message: `Review ${status}.` });
  } catch (error) {
    console.error("Could not update patient review moderation.", error);
    return jsonResponse({ error: "Review update could not be completed." }, 503);
  }
}

export async function onRequestDelete({ request, env, params }) {
  if (!hasDatabase(env)) {
    return jsonResponse({ error: "Review administration is temporarily unavailable." }, 503);
  }
  if (!sameOriginRequest(request)) {
    return jsonResponse({ error: "Review deletion was not accepted." }, 403);
  }
  if (!isValidReviewId(params.id)) {
    return jsonResponse({ error: "Review not found." }, 404);
  }

  try {
    if (!await requireAdmin(request, env)) {
      return jsonResponse({ error: "Administrator sign-in is required." }, 401);
    }

    const result = await env.DB.prepare("DELETE FROM patient_reviews WHERE id = ?").bind(params.id).run();
    if (!result.success) throw new Error("D1 did not confirm the review deletion.");
    if (result.meta.changes === 0) return jsonResponse({ error: "Review not found." }, 404);

    return jsonResponse({ message: "Review deleted." });
  } catch (error) {
    console.error("Could not delete patient review.", error);
    return jsonResponse({ error: "Review deletion could not be completed." }, 503);
  }
}
