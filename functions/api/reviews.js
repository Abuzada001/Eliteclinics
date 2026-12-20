import {
  REVIEW_TREATMENTS,
  cleanText,
  hasDatabase,
  jsonResponse,
  readJson,
  sameOriginRequest,
  takeRateLimit
} from "../_shared/reviews.js";
import {
  ReviewNotificationError,
  sendReviewNotification
} from "../_shared/email.js";

export async function onRequestGet({ env }) {
  if (!hasDatabase(env)) {
    return jsonResponse({ error: "Patient reviews are temporarily unavailable." }, 503);
  }

  try {
    const result = await env.DB.prepare(
      `SELECT id,
              CASE WHEN name_public = 1 THEN patient_name ELSE NULL END AS patient_name,
              rating,
              treatment,
              review_text,
              submitted_at
       FROM patient_reviews
       WHERE status = 'approved' AND public_consent = 1
       ORDER BY submitted_at DESC
       LIMIT 100`
    ).all();

    if (!result.success || !Array.isArray(result.results)) {
      throw new Error("D1 did not return an approved review list.");
    }
    return jsonResponse({ reviews: result.results });
  } catch (error) {
    console.error("Could not load approved patient reviews.", error);
    return jsonResponse({ error: "Patient reviews are temporarily unavailable." }, 503);
  }
}

export async function onRequestPost({ request, env }) {
  if (!hasDatabase(env)) {
    return jsonResponse({ error: "Review submissions are temporarily unavailable." }, 503);
  }
  if (!sameOriginRequest(request)) {
    return jsonResponse({ error: "Review submission was not accepted." }, 403);
  }
  if (!request.headers.get("Content-Type")?.toLowerCase().startsWith("application/json")) {
    return jsonResponse({ error: "Submit the review using the website form." }, 415);
  }

  let allowed;
  try {
    allowed = await takeRateLimit(env, request, "review-submit", 5, 24 * 60 * 60 * 1000);
  } catch (error) {
    console.error("Patient review rate limiting is unavailable.", error);
    return jsonResponse({ error: "Review submissions are temporarily unavailable." }, 503);
  }
  if (!allowed) {
    return jsonResponse({ error: "Please wait before submitting another review." }, 429);
  }

  const parsed = await readJson(request);
  if (!parsed.ok) return jsonResponse({ error: parsed.error }, parsed.status);
  const body = parsed.body;

  if (typeof body.website === "string" && body.website.trim()) {
    return jsonResponse({ message: "If the submission was valid, it has been received." }, 202);
  }

  const hasPatientName = typeof body.patientName === "string" && body.patientName.trim().length > 0;
  const patientName = hasPatientName ? cleanText(body.patientName, 100) : null;
  if ((body.patientName != null && typeof body.patientName !== "string") || (hasPatientName && !patientName)) {
    return jsonResponse({ error: "Enter a valid name up to 100 characters, or leave it blank." }, 400);
  }

  const treatment = body.treatment === "" || body.treatment == null
    ? null
    : body.treatment;
  if (treatment !== null && (typeof treatment !== "string" || !REVIEW_TREATMENTS.has(treatment))) {
    return jsonResponse({ error: "Select a valid dental treatment or leave it blank." }, 400);
  }

  const rating = body.rating;
  if (typeof rating !== "number" || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return jsonResponse({ error: "Choose a rating from 1 to 5 stars." }, 400);
  }

  const reviewText = cleanText(body.reviewText, 2000);
  if (!reviewText || reviewText.length < 20) {
    return jsonResponse({ error: "Write a review between 20 and 2,000 characters." }, 400);
  }
  const review = {
    id: crypto.randomUUID(),
    patientName,
    rating,
    treatment,
    reviewText,
    submittedAt: new Date().toISOString()
  };

  try {
    const result = await env.DB.prepare(
      `INSERT INTO patient_reviews
         (id, patient_name, name_public, rating, treatment, review_text, public_consent, status, submitted_at)
       VALUES (?, ?, ?, ?, ?, ?, 1, 'pending', ?)`
    )
      .bind(
        review.id,
        review.patientName,
        review.patientName ? 1 : 0,
        review.rating,
        review.treatment,
        review.reviewText,
        review.submittedAt
      )
      .run();

    if (!result.success) throw new Error("D1 did not confirm saving the patient review.");
  } catch (error) {
    console.error("Could not save patient review.", error);
    return jsonResponse({ error: "We could not save your review. Please try again later." }, 503);
  }

  let notificationSent = false;
  let notificationErrorCode = null;
  try {
    const dashboardUrl = new URL("/admin/reviews.html", request.url).href;
    await sendReviewNotification(env, review, dashboardUrl);
    notificationSent = true;
  } catch (error) {
    notificationErrorCode = error instanceof ReviewNotificationError
      ? error.code
      : "BREVO_NOTIFICATION_FAILED";
    console.error("Review notification delivery failed.", { code: notificationErrorCode });
  }

  if (notificationSent) {
    try {
      const result = await env.DB.prepare(
        "UPDATE patient_reviews SET notification_status = 'sent', notification_sent_at = ?, notification_error = NULL WHERE id = ?"
      )
        .bind(new Date().toISOString(), review.id)
        .run();
      if (!result.success) throw new Error("D1 did not confirm notification status.");
    } catch {
      console.error("Brevo accepted the review notification, but D1 status was not updated.", {
        code: "D1_NOTIFICATION_STATUS_UPDATE_FAILED"
      });
    }
  } else {
    try {
      const result = await env.DB.prepare(
        "UPDATE patient_reviews SET notification_status = 'failed', notification_error = ? WHERE id = ?"
      )
        .bind(notificationErrorCode, review.id)
        .run();
      if (!result.success) throw new Error("D1 did not confirm the failed notification status.");
    } catch {
      console.error("Could not record the review notification failure.", {
        code: "D1_NOTIFICATION_FAILURE_RECORD_FAILED"
      });
    }
  }

  return jsonResponse(
    {
      message: "Thank you! Your review has been received and will be uploaded soon.",
      notificationSent
    },
    201
  );
}
