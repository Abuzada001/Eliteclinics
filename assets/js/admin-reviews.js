(function () {
  "use strict";

  const loginPanel = document.getElementById("admin-login");
  const dashboard = document.getElementById("admin-dashboard");
  const loginForm = document.getElementById("admin-login-form");
  const passwordInput = document.getElementById("admin-password");
  const loginButton = document.getElementById("admin-login-button");
  const loginStatus = document.getElementById("admin-login-status");
  const logoutButton = document.getElementById("admin-logout-button");
  const statusFilter = document.getElementById("admin-status-filter");
  const refreshButton = document.getElementById("admin-refresh-button");
  const dashboardStatus = document.getElementById("admin-dashboard-status");
  const reviewList = document.getElementById("admin-review-list");

  function showStatus(target, type, message) {
    target.className = "form-status is-visible form-status--" + type;
    target.textContent = message;
  }

  function clearStatus(target) {
    target.className = "form-status";
    target.textContent = "";
  }

  async function api(path, options) {
    const response = await fetch(path, {
      cache: "no-store",
      credentials: "same-origin",
      ...options,
      headers: {
        Accept: "application/json",
        ...(options && options.headers ? options.headers : {})
      }
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(result.error || "The request could not be completed.");
      error.status = response.status;
      throw error;
    }
    return result;
  }

  function textElement(tagName, className, value) {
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
      timeStyle: "short",
      timeZone: "UTC"
    }).format(date) + " UTC";
  }

  function setAuthenticated(authenticated) {
    loginPanel.hidden = authenticated;
    dashboard.hidden = !authenticated;
    if (authenticated) {
      passwordInput.value = "";
      clearStatus(loginStatus);
    }
  }

  function createActionButton(label, className, action) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = label;
    button.addEventListener("click", action);
    return button;
  }

  async function updateReview(review, method, status) {
    clearStatus(dashboardStatus);
    try {
      await api("/api/admin/reviews/" + encodeURIComponent(review.id), {
        method,
        headers: { "Content-Type": "application/json" },
        body: method === "PATCH" ? JSON.stringify({ status }) : undefined
      });
      const listLoaded = await loadReviews();
      if (listLoaded) {
        showStatus(dashboardStatus, "success", method === "DELETE" ? "Review deleted." : `Review ${status}.`);
      }
    } catch (error) {
      if (error.status === 401) {
        setAuthenticated(false);
        showStatus(loginStatus, "error", "Your session expired. Sign in again.");
      } else {
        showStatus(dashboardStatus, "error", error.message);
      }
    }
  }

  function renderReview(review) {
    const card = document.createElement("article");
    card.className = "admin-review-card";

    const heading = document.createElement("div");
    heading.className = "admin-review-card__heading";
    heading.append(
      textElement("h2", "", review.patient_name || "Name not provided"),
      textElement("span", "admin-review-status admin-review-status--" + review.status, review.status)
    );
    card.append(heading);

    const detailList = document.createElement("dl");
    detailList.className = "admin-review-details";
    const details = [
      ["Rating", `${review.rating} / 5`],
      ["Treatment", review.treatment || "Not provided"],
      ["Submitted", formatDate(review.submitted_at)],
      ["Public-display consent", review.public_consent ? "Yes" : "No"],
      ["Name-display consent", review.name_public ? "Yes" : "No"],
      ["Notification", review.notification_status || "Unknown"]
    ];
    details.forEach(([term, value]) => {
      detailList.append(
        textElement("dt", "", term),
        textElement("dd", "", value)
      );
    });
    card.append(detailList);
    card.append(textElement("p", "admin-review-card__text", review.review_text));

    if (review.moderated_at) {
      card.append(textElement(
        "p",
        "admin-review-moderation",
        `Last moderated ${formatDate(review.moderated_at)} by ${review.moderated_by || "administrator"}.`
      ));
    }

    const actions = document.createElement("div");
    actions.className = "admin-review-actions";
    if (review.status !== "approved") {
      actions.append(createActionButton("Approve", "btn btn--primary btn--sm", () =>
        updateReview(review, "PATCH", "approved")
      ));
    }
    if (review.status !== "rejected") {
      actions.append(createActionButton("Reject", "btn btn--outline btn--sm", () =>
        updateReview(review, "PATCH", "rejected")
      ));
    }
    actions.append(createActionButton("Delete", "btn btn--danger btn--sm", () => {
      if (window.confirm("Permanently delete this review? This cannot be undone.")) {
        updateReview(review, "DELETE");
      }
    }));
    card.append(actions);
    return card;
  }

  async function loadReviews() {
    clearStatus(dashboardStatus);
    reviewList.replaceChildren(textElement("p", "admin-review-loading", "Loading reviews…"));
    try {
      const data = await api("/api/admin/reviews?status=" + encodeURIComponent(statusFilter.value));
      reviewList.replaceChildren();
      if (!data.reviews || data.reviews.length === 0) {
        reviewList.append(textElement("p", "admin-review-loading", "No reviews in this status."));
        return true;
      }
      data.reviews.forEach((review) => reviewList.append(renderReview(review)));
      return true;
    } catch (error) {
      reviewList.replaceChildren();
      if (error.status === 401) {
        setAuthenticated(false);
        return false;
      }
      showStatus(dashboardStatus, "error", error.message);
      return false;
    }
  }

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearStatus(loginStatus);
    loginButton.disabled = true;
    loginButton.classList.add("is-loading");

    try {
      await api("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: passwordInput.value })
      });
      setAuthenticated(true);
      await loadReviews();
    } catch (error) {
      showStatus(loginStatus, "error", error.message);
      passwordInput.focus();
    } finally {
      loginButton.disabled = false;
      loginButton.classList.remove("is-loading");
    }
  });

  logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;
    try {
      await api("/api/admin/logout", { method: "POST" });
      setAuthenticated(false);
      showStatus(loginStatus, "success", "You have signed out.");
    } catch (error) {
      showStatus(dashboardStatus, "error", error.message);
    } finally {
      logoutButton.disabled = false;
    }
  });

  statusFilter.addEventListener("change", loadReviews);
  refreshButton.addEventListener("click", loadReviews);

  loadReviews();
})();
