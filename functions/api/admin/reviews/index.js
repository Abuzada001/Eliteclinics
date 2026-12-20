import {
  hasDatabase,
  jsonResponse,
  requireAdmin
} from "../../../_shared/reviews.js";

const REVIEW_STATUSES = new Set(["pending", "approved", "rejected", "all"]);

export async function onRequestGet({ request, env }) {
  if (!hasDatabase(env)) {
    return jsonResponse({ error: "Review administration is temporarily unavailable." }, 503);
  }

  try {
    if (!await requireAdmin(request, env)) {
      return jsonResponse({ error: "Administrator sign-in is required." }, 401);
    }

    const requestedStatus = new URL(request.url).searchParams.get("status") || "pending";
    if (!REVIEW_STATUSES.has(requestedStatus)) {
      return jsonResponse({ error: "Choose a valid review status." }, 400);
    }

    const result = requestedStatus === "all"
      ? await env.DB.prepare(
        `SELECT id, patient_name, name_public, rating, treatment, review_text, public_consent,
                status, submitted_at, moderated_at, moderated_by, notification_status,
                notification_sent_at, notification_error
         FROM patient_reviews ORDER BY submitted_at DESC LIMIT 250`
      ).all()
      : await env.DB.prepare(
        `SELECT id, patient_name, name_public, rating, treatment, review_text, public_consent,
                status, submitted_at, moderated_at, moderated_by, notification_status,
                notification_sent_at, notification_error
         FROM patient_reviews WHERE status = ? ORDER BY submitted_at DESC LIMIT 250`
      )
        .bind(requestedStatus)
        .all();

    if (!result.success || !Array.isArray(result.results)) {
      throw new Error("D1 did not return an administrator review list.");
    }
    return jsonResponse({ reviews: result.results });
  } catch (error) {
    console.error("Could not load administrator reviews.", error);
    return jsonResponse({ error: "Review administration is temporarily unavailable." }, 503);
  }
}
