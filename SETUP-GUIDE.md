# Elite Clinics Website — Setup & Deployment Guide

This website is built with pure HTML5, CSS3, Vanilla JavaScript, SVG icons, and optimized WebP/PNG imagery—requiring **zero paid subscriptions, databases, or servers**.

---

## 1. Appointment & Contact Form Email Delivery (`contact.eliteclinics@gmail.com`)

The appointment inquiry form on `contact.html` is pre-configured in `assets/js/contact.js` to send all patient inquiries directly to **`contact.eliteclinics@gmail.com`** via **FormSubmit** (free static-form routing):

1. Open the website over `http://` or `https://` (either via a local dev server or after deploying to GitHub Pages). *(Note: Opening `contact.html` directly via `file:///` will block external AJAX form submissions due to browser CORS restrictions.)*
2. Submit one test inquiry from `contact.html`.
3. Check the inbox of **`contact.eliteclinics@gmail.com`** for FormSubmit's one-time activation email and click **Activate Form**.
4. All future inquiries will arrive directly at `contact.eliteclinics@gmail.com` with full patient details (`Full Name`, `Age`, `Phone Number`, `Email Address`, `Dental Service Required`, `Message or Description`) and Reply-To set to the patient's email.

---

## 2. How to Share as a Single Website Link (When Ready to Publish)

Once you are ready to share the website publicly with friends or patients as a single clickable link:
1. Ensure all files are pushed to your GitHub repository (`https://github.com/Abuzada001/Eliteclinics`).
2. On GitHub, open **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, and click **Save**.
4. GitHub will generate your single shareable link (e.g., `https://abuzada001.github.io/Elite-clinics/`).

---

## 3. Update Your Production Domain for SEO

Before submitting to Google Search Console after publishing, replace `https://eliteclinics.example` with your real live URL in:
- `index.html`, `services.html`, `consultants.html`, `contact.html` (`<link rel="canonical">`, `og:url`, `og:image`, and JSON-LD URLs)
- `sitemap.xml`
- `robots.txt`
- `llms.txt`

---

## 4. Brand Logo & Favicon Assets

All transparent branding files derived from your tooth logo are stored in `assets/brand/`:
- `logo-mark.png` & `favicon.png` — Transparent PNG tooth symbol
- `logo.png` — Light-background horizontal lockup
- `logo-dark.png` — Dark-background dual-color **ELITE** (green) **CLINICS** (cream) lockup
