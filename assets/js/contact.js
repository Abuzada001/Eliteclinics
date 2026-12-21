/**
 * ELITE CLINICS — Appointment & Customer Support Form Handler
 * Sends appointment inquiries through the configured Formspree form
 * with validation, duplicate-submission lock, loading indicator, and pre-fill.
 */
(function () {
  "use strict";

  const RECIPIENT_EMAIL = "contact.eliteclinics@gmail.com";

  const form = document.getElementById("appointment-form");
  if (!form) return;
  const SUBMIT_ENDPOINT = form.action;

  const fullNameInput = document.getElementById("full-name");
  const ageInput = document.getElementById("patient-age");
  const phoneInput = document.getElementById("phone-number");
  const emailInput = document.getElementById("email-address");
  const serviceSelect = document.getElementById("dental-service");
  const messageInput = document.getElementById("inquiry-message");
  const consentCheckbox = document.getElementById("privacy-consent");
  const honeypotInput = document.getElementById("website-company");
  const submitBtn = document.getElementById("submit-btn");
  const statusBox = document.getElementById("form-status");

  let isSubmitting = false;

  // Auto-select service when arriving from Services page (?service=...)
  const params = new URLSearchParams(window.location.search);
  const preselectedService = params.get("service");
  if (preselectedService && serviceSelect) {
    const matchedOption = Array.from(serviceSelect.options).find(
      (opt) => opt.value.toLowerCase() === preselectedService.trim().toLowerCase()
    );
    if (matchedOption) {
      serviceSelect.value = matchedOption.value;
    }
  }

  function setFieldError(input, message) {
    if (!input) return;
    const errorEl = document.getElementById(input.id + "-error");
    if (message) {
      input.setAttribute("aria-invalid", "true");
      if (errorEl) errorEl.textContent = message;
    } else {
      input.removeAttribute("aria-invalid");
      if (errorEl) errorEl.textContent = "";
    }
  }

  function validateForm() {
    let isValid = true;

    const nameVal = fullNameInput.value.trim();
    if (nameVal.length < 2) {
      setFieldError(fullNameInput, "Please enter your full name (at least 2 characters).");
      isValid = false;
    } else {
      setFieldError(fullNameInput, "");
    }

    const ageVal = Number(ageInput.value);
    if (!ageInput.value.trim() || Number.isNaN(ageVal) || ageVal < 1 || ageVal > 120) {
      setFieldError(ageInput, "Please enter a valid age between 1 and 120.");
      isValid = false;
    } else {
      setFieldError(ageInput, "");
    }

    const phoneVal = phoneInput.value.trim();
    const phoneRegex = /^[+]?[\d\s\-()]{7,20}$/;
    if (!phoneRegex.test(phoneVal)) {
      setFieldError(phoneInput, "Please enter a valid contact phone number (7–20 digits).");
      isValid = false;
    } else {
      setFieldError(phoneInput, "");
    }

    if (emailInput) {
      const emailVal = emailInput.value.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if (emailVal && !emailRegex.test(emailVal)) {
        setFieldError(emailInput, "Please enter a valid email address.");
        isValid = false;
      } else {
        setFieldError(emailInput, "");
      }
    }

    if (!serviceSelect.value) {
      setFieldError(serviceSelect, "Please select the dental service you require.");
      isValid = false;
    } else {
      setFieldError(serviceSelect, "");
    }

    const msgVal = messageInput.value.trim();
    if (msgVal.length < 10) {
      setFieldError(messageInput, "Please describe your dental inquiry or preferred timing (at least 10 characters).");
      isValid = false;
    } else {
      setFieldError(messageInput, "");
    }

    if (!consentCheckbox.checked) {
      setFieldError(consentCheckbox, "Please confirm consent so we can respond to your inquiry.");
      isValid = false;
    } else {
      setFieldError(consentCheckbox, "");
    }

    return isValid;
  }

  function showStatus(type, htmlContent) {
    if (!statusBox) return;
    statusBox.className = "form-status is-visible form-status--" + type;
    statusBox.innerHTML = htmlContent;
    statusBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function setLoadingState(loading) {
    isSubmitting = loading;
    submitBtn.disabled = loading;
    submitBtn.classList.toggle("is-loading", loading);
    submitBtn.setAttribute("aria-busy", loading ? "true" : "false");
    if (loading) {
      submitBtn.innerHTML = '<span class="btn__spinner" aria-hidden="true"></span> Sending Inquiry...';
    } else {
      submitBtn.textContent = "Submit Appointment Inquiry";
    }
  }

  [fullNameInput, ageInput, phoneInput, emailInput, serviceSelect, messageInput, consentCheckbox].forEach((el) => {
    if (!el) return;
    el.addEventListener("input", () => setFieldError(el, ""));
    el.addEventListener("change", () => setFieldError(el, ""));
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    // Prevent accidental duplicate submissions
    if (isSubmitting) return;

    // Silent honeypot check for automated spam bots
    if (honeypotInput && honeypotInput.value.trim() !== "") {
      return;
    }

    if (!validateForm()) {
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const emailVal = emailInput ? emailInput.value.trim() : "";

    if (window.location.protocol === "file:") {
      const subject = encodeURIComponent(`Elite Clinics Inquiry: ${serviceSelect.value} — ${fullNameInput.value.trim()}`);
      const body = encodeURIComponent(
        `Full Name: ${fullNameInput.value.trim()}\n` +
        `Age: ${ageInput.value.trim()}\n` +
        `Phone Number: ${phoneInput.value.trim()}\n` +
        (emailVal ? `Email Address: ${emailVal}\n` : "") +
        `Dental Service Required: ${serviceSelect.value}\n\n` +
        `Message:\n${messageInput.value.trim()}`
      );
      showStatus(
        "error",
        `<strong>Local File Mode Notice:</strong> Browsers block background web-form delivery when opening files directly via <code>file://</code>. On the live website (<code>https://elite-clinics.pages.dev/</code>), this sends automatically. For offline testing now, <a href="mailto:${RECIPIENT_EMAIL}?subject=${subject}&body=${body}" style="text-decoration:underline;font-weight:700;">click here to open this inquiry in your Email App</a> or <a href="https://wa.me/923216965630?text=${encodeURIComponent("Hello Elite Clinics, I would like to inquire about " + serviceSelect.value + ".")}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;font-weight:700;">message us on WhatsApp</a>.`
      );
      return;
    }

    setLoadingState(true);
    showStatus("pending", "Your appointment request is being sent securely. Please wait.");

    const formData = new URLSearchParams(new FormData(form));
    formData.set("_subject", `New Elite Clinics Appointment Request — ${fullNameInput.value.trim()}`);
    formData.set("privacyConsent", "granted");

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000);

    try {
      const response = await fetch(SUBMIT_ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: formData,
        signal: controller.signal
      });

      let data = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (response.ok && data && data.ok === true) {
        form.reset();
        showStatus(
          "success",
          "Thank you! Your appointment request has been submitted successfully. Our team will contact you shortly to confirm your appointment."
        );
      } else {
        showStatus(
          "error",
          `We couldn't confirm your submission. Your information is still in the form. Please try again or contact us at <a href="mailto:${RECIPIENT_EMAIL}">${RECIPIENT_EMAIL}</a> or WhatsApp <a href="https://wa.me/923216965630">+92 321 696 5630</a>.`
        );
      }
    } catch (error) {
      const message =
        error.name === "AbortError"
          ? "We couldn't confirm the submission before the connection timed out."
          : "We couldn't connect to the form service.";
      showStatus(
        "error",
        `${message} Your information is still in the form. Please try again or contact us at <a href="mailto:${RECIPIENT_EMAIL}">${RECIPIENT_EMAIL}</a> or WhatsApp <a href="https://wa.me/923216965630">+92 321 696 5630</a>.`
      );
    } finally {
      clearTimeout(timeoutId);
      setLoadingState(false);
    }
  });
})();
