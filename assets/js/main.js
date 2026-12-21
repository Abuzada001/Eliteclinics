/**
 * ELITE CLINICS — Core Interactive & Motion Controller
 * Lightweight vanilla JS: navigation drawer, mobile-reliable scroll reveals,
 * touch feedback animations, and count-up indicators.
 */
(function () {
  "use strict";

  // 1. Dynamic footer year
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Sticky header scroll state
  const header = document.querySelector(".site-header");
  if (header) {
    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // 3. Accessible mobile navigation drawer
  const menuToggle = document.getElementById("menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  const mobileBackdrop = document.getElementById("mobile-nav-backdrop");
  const mobileClose = document.getElementById("mobile-nav-close");

  if (menuToggle && mobileNav && mobileBackdrop) {
    let lastFocused = null;

    const openMenu = () => {
      lastFocused = document.activeElement;
      mobileNav.classList.add("is-open");
      mobileBackdrop.classList.add("is-open");
      mobileNav.setAttribute("aria-hidden", "false");
      menuToggle.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      if (mobileClose) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (mobileNav.classList.contains("is-open")) mobileClose.focus({ preventScroll: true });
          });
        });
      }
    };

    const closeMenu = () => {
      mobileNav.classList.remove("is-open");
      mobileBackdrop.classList.remove("is-open");
      mobileNav.setAttribute("aria-hidden", "true");
      menuToggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    };

    menuToggle.addEventListener("click", openMenu);
    if (mobileClose) mobileClose.addEventListener("click", closeMenu);
    mobileBackdrop.addEventListener("click", closeMenu);

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (!mobileNav.classList.contains("is-open")) return;

      if (event.key === "Escape") {
        closeMenu();
        return;
      }

      if (event.key === "Tab") {
        const focusableItems = Array.from(
          mobileNav.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
        ).filter((item) => item.getClientRects().length > 0);
        const firstItem = focusableItems[0];
        const lastItem = focusableItems[focusableItems.length - 1];

        if (!mobileNav.contains(document.activeElement)) {
          event.preventDefault();
          (event.shiftKey ? lastItem : firstItem).focus();
        } else if (event.shiftKey && document.activeElement === firstItem) {
          event.preventDefault();
          lastItem.focus();
        } else if (!event.shiftKey && document.activeElement === lastItem) {
          event.preventDefault();
          firstItem.focus();
        }
      }
    });
  }

  // 4. Mobile & desktop scroll-triggered reveals (supports dynamically rendered service cards too)
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const observedSet = new WeakSet();
  let revealObserver = null;

  const observeReveals = () => {
    const items = Array.from(document.querySelectorAll(".reveal")).filter(
      (el) => !el.closest(".hero") && !observedSet.has(el)
    );
    if (items.length === 0) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      items.forEach((el) => {
        el.classList.add("is-visible");
        observedSet.add(el);
      });
      return;
    }

    document.documentElement.classList.add("js-reveal-ready");

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.04, rootMargin: "40px 0px -10px 0px" }
      );
    }

    const vh = window.innerHeight || document.documentElement.clientHeight;
    items.forEach((el) => {
      observedSet.add(el);
      if (el.getBoundingClientRect().top <= vh + 20) {
        el.classList.add("is-visible");
      } else {
        revealObserver.observe(el);
      }
    });
  };

  window.ELITE_REFRESH_REVEALS = observeReveals;
  observeReveals();

  if (!prefersReducedMotion) {
    const revealVisibleOnScroll = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      document.querySelectorAll(".reveal:not(.is-visible)").forEach((el) => {
        if (el.getBoundingClientRect().top <= vh + 30) {
          el.classList.add("is-visible");
        }
      });
    };
    window.addEventListener("scroll", revealVisibleOnScroll, { passive: true });
    window.addEventListener("resize", revealVisibleOnScroll, { passive: true });
  }

  // 4b. Mobile touchscreen tap feedback animations (pointerdown + touchstart)
  const interactiveSelector =
    ".brand-lockup, .brand-pill, .showcase-card, .diff-point, .consultant-card, .info-card, .product-card, .whatsapp-float";
  let touchTimer = null;

  document.addEventListener(
    "pointerdown",
    (event) => {
      const target = event.target.closest(interactiveSelector);
      if (!target) return;
      if (touchTimer) clearTimeout(touchTimer);
      document.querySelectorAll(interactiveSelector + ".is-active-touch").forEach((other) => {
        if (other !== target) other.classList.remove("is-active-touch");
      });
      target.classList.add("is-active-touch");
      touchTimer = setTimeout(() => target.classList.remove("is-active-touch"), 750);
    },
    { passive: true }
  );

  // 5. Smooth count-up animation for key clinic figures (15+, 12 treatments)
  const counters = document.querySelectorAll("[data-count-to]");
  if (counters.length > 0) {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const animateCounter = (el) => {
      if (el.dataset.counted === "1") return;
      el.dataset.counted = "1";
      const target = Number(el.getAttribute("data-count-to"));
      const suffix = el.getAttribute("data-suffix") || "";
      if (prefersReduced || Number.isNaN(target)) {
        el.textContent = `${target}${suffix}`;
        return;
      }
      const duration = 850;
      const startTime = performance.now();
      const step = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.round(eased * target);
        el.textContent = `${value}${suffix}`;
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    if (!("IntersectionObserver" in window) || prefersReduced) {
      counters.forEach(animateCounter);
    } else {
      const counterObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1 }
      );
      counters.forEach((el) => counterObserver.observe(el));
    }
  }
})();
