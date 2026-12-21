(function () {
  "use strict";

  const form = document.getElementById("review-form");
  const reviewList = document.getElementById("review-list");
  const loadingMessage = document.getElementById("review-loading");
  const emptyMessage = document.getElementById("review-empty");
  const loadError = document.getElementById("review-load-error");
  const nameInput = document.getElementById("patient-name");
  const treatmentSelect = document.getElementById("review-treatment");
  const reviewInput = document.getElementById("review-text");
  const ratingField = form.querySelector(".rating-field");
  const honeypotInput = document.getElementById("review-website");
  const submitButton = document.getElementById("review-submit-btn");
  const statusBox = document.getElementById("review-form-status");
  let isSubmitting = false;

  const serviceImages = {
    "Wisdom-Tooth Extraction": "wisdom-tooth-extraction",
    "Simple Extraction": "simple-extraction",
    "Tooth Extraction": "tooth-extraction",
    "Root Canal Treatment": "root-canal-treatment",
    "Teeth Scaling and Cleaning": "teeth-scaling-cleaning",
    "Teeth Polishing": "teeth-polishing",
    "Dental Fillings": "dental-fillings",
    "Braces and Orthodontic Treatment": "braces-orthodontics",
    "Dental Veneers": "dental-veneers",
    "Dental Crowns and Bridges": "dental-crowns-bridges",
    "Full Denture": "full-denture",
    "Dental Implants": "dental-implants"
  };

  function setFieldError(field, errorId, message) {
    if (message) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
    const error = document.getElementById(errorId);
    if (error) error.textContent = message;
  }

  function validateForm() {
    let isValid = true;
    const name = nameInput.value.trim();
    const review = reviewInput.value.trim();
    const rating = form.querySelector('input[name="rating"]:checked');

    if (name.length > 100) {
      setFieldError(nameInput, "patient-name-error", "Please keep your name to 100 characters or fewer.");
      isValid = false;
    } else {
      setFieldError(nameInput, "patient-name-error", "");
    }

    if (!rating) {
      setFieldError(ratingField, "rating-error", "Please select a rating from 1 to 5 stars.");
      isValid = false;
    } else {
      setFieldError(ratingField, "rating-error", "");
    }

    if (review.length < 20 || review.length > 2000) {
      setFieldError(reviewInput, "review-text-error", "Please enter a review between 20 and 2,000 characters.");
      isValid = false;
    } else {
      setFieldError(reviewInput, "review-text-error", "");
    }

    return isValid;
  }

  function showFormStatus(type, message) {
    statusBox.className = "form-status is-visible form-status--" + type;
    statusBox.textContent = message;
    statusBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function setLoadingState(loading) {
    isSubmitting = loading;
    submitButton.disabled = loading;
    submitButton.classList.toggle("is-loading", loading);
    submitButton.setAttribute("aria-busy", loading ? "true" : "false");
    submitButton.textContent = loading ? "Submitting Review..." : "Submit Review";
  }

  function makeTextElement(tagName, className, value) {
    const element = document.createElement(tagName);
    if (className) element.className = className;
    element.textContent = value;
    return element;
  }

  function formatDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Date unavailable";
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeZone: "UTC"
    }).format(date);
  }

  function renderReview(review) {
    const card = document.createElement("article");
    card.className = "review-card reveal";

    const header = document.createElement("div");
    header.className = "review-card__header";
    const identity = document.createElement("div");
    identity.className = "review-card__identity";

    const patientName = typeof review.patient_name === "string" && review.patient_name.trim()
      ? review.patient_name
      : "A Valued Patient";
    identity.append(makeTextElement("h3", "review-card__name", patientName));

    const rating = document.createElement("p");
    rating.className = "review-card__rating";
    rating.setAttribute("aria-label", `${review.rating} out of 5 stars`);
    rating.textContent = "★".repeat(review.rating);
    identity.append(rating);
    header.append(identity);

    if (typeof review.treatment === "string" && review.treatment.trim()) {
      const treatment = review.treatment.trim();
      const imageSlug = serviceImages[treatment];
      card.classList.add("review-card--with-service");
      const service = document.createElement("div");
      service.className = "review-service";

      if (imageSlug) {
        const image = document.createElement("img");
        image.className = "review-service__image";
        image.src = `assets/images/services/${imageSlug}-sm.webp`;
        image.width = 440;
        image.height = 330;
        image.loading = "lazy";
        image.decoding = "async";
        image.alt = `Illustrative ${treatment} service image, not a photograph of this patient`;
        service.append(image);
      }

      service.append(
        makeTextElement("p", "review-service__name", treatment),
        makeTextElement("span", "review-service__label", "Selected Service")
      );
      header.append(service);
    }

    card.append(header);
    card.append(makeTextElement("p", "review-card__text", review.review_text));
    card.append(makeTextElement("p", "review-card__date", formatDate(review.submitted_at)));
    return card;
  }

  async function loadApprovedReviews() {
    loadingMessage.hidden = false;
    emptyMessage.hidden = true;
    loadError.hidden = true;
    reviewList.replaceChildren();

    try {
      const response = await fetch("/api/reviews", {
        method: "GET",
        cache: "no-store",
        credentials: "same-origin",
        headers: { Accept: "application/json" }
      });
      if (!response.ok) throw new Error("Patient reviews could not be loaded.");
      const data = await response.json();
      if (!data || !Array.isArray(data.reviews)) {
        throw new Error("The review service returned an invalid response.");
      }

      data.reviews.forEach((review) => reviewList.append(renderReview(review)));
      if (typeof window.ELITE_REFRESH_REVEALS === "function") {
        window.ELITE_REFRESH_REVEALS();
      }
      emptyMessage.hidden = data.reviews.length > 0;
    } catch (error) {
      console.error("Could not display approved patient reviews.", error);
      loadError.hidden = false;
    } finally {
      loadingMessage.hidden = true;
    }
  }

  [nameInput, treatmentSelect, reviewInput].forEach((field) => {
    field.addEventListener("input", () => {
      field.removeAttribute("aria-invalid");
      const error = document.getElementById(field.id + "-error");
      if (error) error.textContent = "";
    });
    field.addEventListener("change", () => {
      field.removeAttribute("aria-invalid");
      const error = document.getElementById(field.id + "-error");
      if (error) error.textContent = "";
    });
  });

  form.querySelectorAll('input[name="rating"]').forEach((rating) => {
    rating.addEventListener("change", () => setFieldError(ratingField, "rating-error", ""));
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    if (honeypotInput.value.trim()) return;

    if (!validateForm()) {
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) {
        if (firstInvalid.matches(".rating-field")) {
          form.querySelector('input[name="rating"]').focus();
        } else {
          firstInvalid.focus();
        }
      }
      return;
    }

    setLoadingState(true);
    const payload = {
      patientName: nameInput.value.trim(),
      rating: Number(form.querySelector('input[name="rating"]:checked').value),
      treatment: treatmentSelect.value,
      reviewText: reviewInput.value.trim(),
      website: honeypotInput.value
    };

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify(payload)
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.error || "We could not submit your review. Please try again later.");
      }

      form.reset();
      showFormStatus("success", "Thank you! Your review has been received and will be uploaded soon.");
    } catch (error) {
      showFormStatus("error", error.message);
    } finally {
      setLoadingState(false);
    }
  });

  loadApprovedReviews();
})();
