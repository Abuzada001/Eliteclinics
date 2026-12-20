const REVIEW_RECIPIENT = "contact.eliteclinics@gmail.com";
const REVIEW_SUBJECT = "New Patient Review — Pending Approval | Elite Clinics";
const BREVO_EMAIL_ENDPOINT = "https://api.brevo.com/v3/smtp/email";

export class ReviewNotificationError extends Error {
  constructor(code) {
    super(code);
    this.name = "ReviewNotificationError";
    this.code = code;
  }
}

function getBrevoErrorCode(responseBody) {
  const code = responseBody && typeof responseBody.code === "string"
    ? responseBody.code
    : "";
  return /^[A-Za-z0-9_-]{1,48}$/.test(code) ? code.toUpperCase() : "";
}

export async function sendReviewNotification(env, review, dashboardUrl) {
  const apiKey = typeof env?.BREVO_API_KEY === "string" ? env.BREVO_API_KEY.trim() : "";
  const senderEmail = typeof env?.BREVO_FROM_EMAIL === "string" ? env.BREVO_FROM_EMAIL.trim() : "";

  console.info("apiKeyBound:", Boolean(apiKey));

  if (!apiKey) throw new ReviewNotificationError("BREVO_API_KEY_MISSING");
  if (!senderEmail) throw new ReviewNotificationError("BREVO_FROM_EMAIL_MISSING");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail)) {
    throw new ReviewNotificationError("BREVO_FROM_EMAIL_INVALID");
  }

  const treatment = review.treatment || "Not provided";
  const message = [
    "PENDING APPROVAL",
    "",
    "A new patient review was saved and is awaiting moderation. It is not publicly visible.",
    "",
    `Patient name: ${review.patientName || "Not provided"}`,
    `Star rating: ${review.rating} out of 5`,
    `Treatment/service: ${treatment}`,
    `Submission date: ${review.submittedAt}`,
    "",
    "Review:",
    review.reviewText,
    "",
    `Administrator dashboard: ${dashboardUrl}`
  ].join("\n");

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);
  try {
    let response;
    try {
      response = await fetch(BREVO_EMAIL_ENDPOINT, {
        method: "POST",
        headers: {
          "api-key": apiKey,
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          sender: { name: "Elite Clinics", email: senderEmail },
          to: [{ email: REVIEW_RECIPIENT, name: "Elite Clinics" }],
          subject: REVIEW_SUBJECT,
          textContent: message
        }),
        signal: controller.signal
      });
    } catch (error) {
      throw new ReviewNotificationError(
        error && error.name === "AbortError" ? "BREVO_REQUEST_TIMEOUT" : "BREVO_NETWORK_ERROR"
      );
    }

    if (!response.ok) {
      const responseBody = await response.json().catch(() => null);
      const brevoCode = getBrevoErrorCode(responseBody);
      throw new ReviewNotificationError(
        `BREVO_HTTP_${response.status}${brevoCode ? `_${brevoCode}` : ""}`
      );
    }
  } finally {
    clearTimeout(timeoutId);
  }
}
