const REVIEW_RECIPIENT = "contact.eliteclinics@gmail.com";
const REVIEW_SUBJECT = "New Patient Review — Pending Approval | Elite Clinics";

export async function sendReviewNotification(env, review, dashboardUrl) {
  if (!env.BREVO_API_KEY || !env.BREVO_FROM_EMAIL) {
    throw new Error("Brevo API key or verified sender is not configured.");
  }

  const patientName = review.patientName || "Not provided";
  const treatment = review.treatment || "Not provided";
  const message = [
    "PENDING APPROVAL",
    "",
    "A new patient review was saved and is awaiting moderation. It is not publicly visible.",
    "",
    `Patient name: ${patientName}`,
    `Star rating: ${review.rating} out of 5`,
    `Treatment/service: ${treatment}`,
    `Public display consent: Yes`,
    `Name display consent: ${review.namePublic ? "Yes" : "No"}`,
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
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": env.BREVO_API_KEY,
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify({
        sender: { name: "Elite Clinics", email: env.BREVO_FROM_EMAIL },
        to: [{ email: REVIEW_RECIPIENT, name: "Elite Clinics" }],
        subject: REVIEW_SUBJECT,
        textContent: message
      }),
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`Brevo rejected the notification (HTTP ${response.status}).`);
    }
  } finally {
    clearTimeout(timeoutId);
  }
}
