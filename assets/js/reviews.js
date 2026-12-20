(function () {
  "use strict";

  const form = document.getElementById("review-form");
  const reviewList = document.getElementById("review-list");
  const loadingMessage = document.getElementById("review-loading");
  const emptyMessage = document.getElementById("review-empty");
  const loadError = document.getElementById("review-load-error");
  const nameInput = document.getElementById("patient-name");
  const namePermission = document.getElementById("name-public-permission");
  const treatmentSelect = document.getElementById("review-treatment");
  const reviewInput = document.getElementById("review-text");
  const ratingField = form.querySelector(".rating-field");
  const publicPermission = document.getElementById("public-permission");
  const honeypotInput = document.getElementById("review-website");
  const submitButton = document.getElementById("review-submit-btn");
  const statusBox = document.getElementById("review-form-status");
  let isSubmitting = false;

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

    if (!publicPermission.checked) {
      setFieldError(publicPermission, "public-permission-error", "Public-display permission is required to submit a review.");
      isValid = false;
    } else {
      setFieldError(publicPermission, "public-permission-error", "");
    }

    if (namePermission.checked && !name) {
      namePermission.checked = false;
      setFieldError(namePermission, "name-public-permission-error", "Enter a name before giving permission to display it.");
      isValid = false;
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
    card.className = "review-card reveal is-visible";
    card.append(makeTextElement("span", "review-card__badge", "Unverified patient review"));

    const rating = document.createElement("p");
    rating.className = "review-card__rating";
    rating.setAttribute("aria-label", `${review.rating} out of 5 stars`);
    rating.textContent = "★".repeat(review.rating);
    card.append(rating);
    card.append(makeTextElement("p", "review-card__text", review.review_text));

    const details = [];
    if (review.treatment) details.push(review.treatment);
    details.push(review.patient_name || "Anonymous patient");
    details.push(formatDate(review.submitted_at));
    card.append(makeTextElement("p", "review-card__meta", details.join(" · ")));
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
      if (!response.ok) throw new Error("Approved reviews could not be loaded.");
      const data = await response.json();
      if (!data || !Array.isArray(data.reviews)) {
        throw new Error("The review service returned an invalid response.");
      }

      data.reviews.forEach((review) => reviewList.append(renderReview(review)));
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

  nameInput.addEventListener("input", () => {
    namePermission.disabled = !nameInput.value.trim();
    if (namePermission.disabled) namePermission.checked = false;
  });

  form.querySelectorAll('input[name="rating"]').forEach((rating) => {
    rating.addEventListener("change", () => setFieldError(ratingField, "rating-error", ""));
  });
  publicPermission.addEventListener("change", () =>
    setFieldError(publicPermission, "public-permission-error", "")
  );
  namePermission.addEventListener("change", () =>
    setFieldError(namePermission, "name-public-permission-error", "")
  );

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
      namePublic: namePermission.checked,
      rating: Number(form.querySelector('input[name="rating"]:checked').value),
      treatment: treatmentSelect.value,
      reviewText: reviewInput.value.trim(),
      publicConsent: publicPermission.checked,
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
      namePermission.disabled = true;
      if (result.notificationSent) {
        showFormStatus("success", "Thank you. Your review was saved as pending approval and is not publicly visible yet.");
      } else {
        showFormStatus("success", "Thank you. Your review was saved as pending approval and is not publicly visible yet. The clinic email notification could not be confirmed, but your review is safely stored.");
      }
    } catch (error) {
      showFormStatus("error", error.message);
    } finally {
      setLoadingState(false);
    }
  });

  loadApprovedReviews();
})();
