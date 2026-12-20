# Elite Clinics Website — Setup & Operations Guide

Most pages use HTML5, CSS3, Vanilla JavaScript, lightweight SVG icons, and optimized WebP/PNG imagery. The patient-review feature adds Cloudflare Pages Functions and uses the existing D1 database binding; see section 2 for the required configuration.

---

## 1. Appointment & Contact Form Email Delivery (`contact.eliteclinics@gmail.com`)

During testing, **FormSubmit** (`formsubmit.co`) timed out from this network (`HTTP 000`). To guarantee fast, reliable submissions to **`contact.eliteclinics@gmail.com`** (plus an online response dashboard), we strongly recommend connecting a free **Formspree** endpoint:

1. Go to [https://formspree.io/](https://formspree.io/) and sign up free using **`contact.eliteclinics@gmail.com`**.
2. Click **+ New Form**, name it `Elite Clinics Appointments`, and copy your endpoint URL (e.g. `https://formspree.io/f/xabcdefg`).
3. Open `assets/js/contact.js` and paste it on line 13:
   ```js
   const FORMSPREE_ENDPOINT = "https://formspree.io/f/xabcdefg";
   ```
4. Save and push to GitHub. Submissions will deliver to `contact.eliteclinics@gmail.com` and appear in your Formspree dashboard. *(If `FORMSPREE_ENDPOINT` is left blank, the form tries FormSubmit with a 6.5-second timeout and offers instant one-click Email App / WhatsApp fallbacks if FormSubmit is unreachable.)*

---

## 2. Patient Review System

The public review page uses the Pages Function APIs in `functions/` and the existing D1 database through the `DB` binding. Patients may optionally provide a name; new reviews remain `pending` until approved by an administrator. A provided name is returned publicly only when the submission recorded name-display consent (`name_public = 1`). Reviews without a displayable name appear as **A Valued Patient**. Names submitted before this notice was added remain private.

The separate dashboard is at `/admin/reviews.html`. Its API requires a password held as a Cloudflare secret and an expiring, HttpOnly, Secure session cookie. Do not share the password or dashboard session.

### Cloudflare Pages and D1 setup

1. In Cloudflare, open **Workers & Pages → your existing `elite-clinics` Pages project → Settings → Builds & deployments**. Verify that the Git-connected project deploys from the repository root, has no build command, and publishes the root static files. The `functions/` directory must remain at the repository root. Do not configure or edit the separate `eliteclinics` Worker.
2. Under the Pages project **Settings → Bindings**, verify the production environment has a D1 binding named exactly `DB` pointing to the existing database **Elite Clinics Reviews**. Check Preview separately if preview deployments will be used. A binding on the separate Worker is not inherited by Pages. Do not create a database or add a duplicate binding.
3. Apply `migrations/0001_patient_reviews.sql` once to the existing database, either in that database's D1 Console or using Wrangler after authenticating the CLI:
   ```powershell
   npx wrangler d1 execute "Elite Clinics Reviews" --remote --file="migrations/0001_patient_reviews.sql"
   ```
   This executes the migration against the named existing database; it does not create one. Do not run it against a different database.
4. In the **Pages project** (not the separate Worker), open **Settings → Variables and Secrets**. Add the following to the **Production** environment; configure Preview separately if it is used. Use **Secrets** for the sensitive values:
   - `ADMIN_PASSWORD` — an administrator password of 8–10 characters containing at least one uppercase letter, one lowercase letter, one number, and one special character.
   - `RATE_LIMIT_SECRET` — a randomly generated secret with at least 32 characters, used to hash visitor IPs for rate limiting.
   - `BREVO_API_KEY` — a Brevo API v3 key stored as a secret.
   - `BREVO_FROM_EMAIL` — the exact sender email address verified under Brevo transactional senders (a non-secret text variable). The Pages Function reads both values from its `env` object.
5. Save the settings and redeploy the Pages project so the Functions receive them. The code changes in this repository do not deploy themselves.

### Free email notifications

Review notifications use Brevo's transactional email API, not Formspree. Brevo currently advertises a free plan with up to 300 emails per day and no credit card required ([pricing](https://www.brevo.com/pricing/)). Create a Brevo account, generate an API key, register a sender, and complete its sender verification before configuring the Pages secrets. Sender-domain authentication is recommended for delivery; verify that your chosen sender can be used by the account before enabling notifications. No paid plan or domain purchase is required by this code.

Each notification uses Brevo's `POST /v3/smtp/email` endpoint with the verified `BREVO_FROM_EMAIL` sender and is sent to `contact.eliteclinics@gmail.com`. It includes the submitted review details and admin dashboard link, and clearly says **PENDING APPROVAL**. Brevo receives the review text to deliver the email, so this is disclosed next to the submission form. If delivery fails, the review remains safely saved in D1, the admin-only notification status records a diagnostic code (never a key or email body), and the patient still sees confirmation that the review was saved. Check the Pages Function logs for the code; do not log or share secret values.

Diagnostic codes such as `BREVO_API_KEY_MISSING`, `BREVO_FROM_EMAIL_MISSING`, `BREVO_HTTP_401_UNAUTHORIZED`, and `BREVO_NETWORK_ERROR` indicate whether to check the Pages Production secret, verified sender configuration, or outbound request. Confirm the sender variable exactly matches an active verified sender in Brevo.

### Moderation and privacy

Sign in at `/admin/reviews.html` to view Pending, Approved, Rejected, or All reviews. Approve and reject actions update the database immediately; approved reviews appear on the public page the next time it loads, without editing HTML or publishing a new static review entry. A patient's name appears only when name-display consent was recorded; otherwise the card uses **A Valued Patient**. Delete permanently removes a review. Visitors cannot use the admin APIs without a valid administrator session.

Do not approve content that was not reviewed for suitability. The system does not add fabricated ratings or aggregate review counts. The clinic is responsible for handling review data and retention in line with its privacy obligations.

---

## 3. Live Website Domain & SEO Files

All canonical URLs, Open Graph tags, JSON-LD structured data, `sitemap.xml`, `robots.txt`, and `llms.txt` are configured for:
- **`https://elite-clinics.pages.dev/`**

---

## 4. Brand Logo & Favicon Assets

All transparent branding files derived from your tooth logo are stored in `assets/brand/`:
- `logo-mark.webp` & `logo-mark.png` — Transparent tooth symbol used in the header
- `favicon.png` — 512×512 transparent browser tab & Apple touch icon
- `logo.png` — Light-background horizontal lockup
- `logo-dark.webp` & `logo-dark.png` — Dark-background dual-color **ELITE** (green) **CLINICS** (cream) lockup
