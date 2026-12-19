# Elite Clinics Website — Setup & Operations Guide

This website is built with pure HTML5, CSS3, Vanilla JavaScript, lightweight SVG icons, and optimized WebP/PNG imagery—requiring **zero paid subscriptions, databases, or servers**.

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

## 2. Live Website Domain & SEO Files

All canonical URLs, Open Graph tags, JSON-LD structured data, `sitemap.xml`, `robots.txt`, and `llms.txt` are configured for:
- **`https://elite-clinics.pages.dev/`**

---

## 3. Brand Logo & Favicon Assets

All transparent branding files derived from your tooth logo are stored in `assets/brand/`:
- `logo-mark.webp` & `logo-mark.png` — Transparent tooth symbol used in the header
- `favicon.png` — 512×512 transparent browser tab & Apple touch icon
- `logo.png` — Light-background horizontal lockup
- `logo-dark.webp` & `logo-dark.png` — Dark-background dual-color **ELITE** (green) **CLINICS** (cream) lockup
