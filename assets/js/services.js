/**
 * ELITE CLINICS — Product-Style Dental Services Catalogue & Detail Drawer
 * Responsive WebP srcset imagery, lazy loading, category filtering,
 * deep-linking (#service-slug), and instant click-to-open treatment details.
 */
(function () {
  "use strict";

  const SERVICES = [
    {
      id: "wisdom-tooth-extraction",
      name: "Wisdom-Tooth Extraction",
      category: "Oral Surgery",
      categorySlug: "surgery",
      shortDesc: "Gentle, precision removal of impacted or misaligned third molars to protect surrounding teeth.",
      image: "assets/images/services/wisdom-tooth-extraction.webp",
      imageSm: "assets/images/services/wisdom-tooth-extraction-sm.webp",
      alt: "Dentist reviewing patient dental X-ray radiograph for wisdom-tooth extraction",
      explanation:
        "Wisdom-tooth extraction is a minor oral surgical procedure to safely remove one or more third molars at the back of the jaw when they lack space to erupt properly or grow at an angle. At Elite Clinics, every extraction begins with a careful clinical evaluation and effective local anaesthesia so you remain comfortable throughout.",
      benefits: [
        "Relieves persistent jaw pressure, gum tenderness, and recurring pericoronitis",
        "Prevents crowding and shifting of neighbouring molar teeth",
        "Reduces the risk of hidden decay and cysts around partially erupted teeth",
        "Supports faster, cleaner healing with clear post-procedure care guidance"
      ],
      whoNeeds:
        "Patients experiencing pain, swelling, or repeated gum infections behind their back molars, or individuals whose wisdom teeth are impacted, growing sideways, or threatening adjacent dental alignment."
    },
    {
      id: "simple-extraction",
      name: "Simple Extraction",
      category: "Oral Surgery",
      categorySlug: "surgery",
      shortDesc: "Calm, minimally invasive removal of visible damaged teeth under comfortable local anaesthesia.",
      image: "assets/images/services/simple-extraction.webp",
      imageSm: "assets/images/services/simple-extraction-sm.webp",
      alt: "Dentist reassuring and examining a patient in the dental chair for simple extraction",
      explanation:
        "A simple extraction removes a tooth that is fully visible above the gumline when it can no longer be restored safely. Using gentle elevation instruments and controlled technique under thorough numbing, the tooth is loosened and removed with minimal trauma to surrounding bone and gum tissue.",
      benefits: [
        "Eliminates acute toothache and chronic dental infection sources",
        "Quick, predictable outpatient visit with minimal tissue disturbance",
        "Preserves surrounding socket architecture for future bridge or implant options",
        "Includes tailored recovery instructions for smooth, comfortable healing"
      ],
      whoNeeds:
        "Patients with severely decayed teeth beyond restorative repair, advanced periodontal looseness, fractured teeth below restoration margins, or specific teeth requiring removal prior to orthodontic alignment."
    },
    {
      id: "root-canal-treatment",
      name: "Root Canal Treatment",
      category: "Restorative Dentistry",
      categorySlug: "restorative",
      shortDesc: "Tooth-saving endodontic therapy that clears deep infection and preserves your natural smile.",
      image: "assets/images/services/root-canal-treatment.webp",
      imageSm: "assets/images/services/root-canal-treatment-sm.webp",
      alt: "Root canal endodontic procedure illustration showing precision canal cleaning inside tooth",
      explanation:
        "Root canal treatment (endodontic therapy) treats infection or inflammation inside the pulp chamber and root canals of a tooth. The damaged pulp is carefully removed, the internal canals are thoroughly disinfected and shaped, and the tooth is sealed with a biocompatible filling to prevent reinfection.",
      benefits: [
        "Saves your natural tooth structure instead of requiring extraction",
        "Stops lingering sensitivity to hot, cold, or biting pressure",
        "Prevents infection from spreading to the surrounding jawbone",
        "Restores natural chewing strength when paired with a protective filling or crown"
      ],
      whoNeeds:
        "Individuals experiencing throbbing toothache, prolonged temperature sensitivity, swollen gums near a specific tooth, or deep cavities and cracks that have reached the nerve."
    },
    {
      id: "teeth-polishing",
      name: "Teeth Polishing",
      category: "Preventive and Hygiene",
      categorySlug: "preventive",
      shortDesc: "Smooth surface refinement that lifts everyday stains and leaves enamel feeling noticeably clean.",
      image: "assets/images/services/teeth-polishing.webp",
      imageSm: "assets/images/services/teeth-polishing-sm.webp",
      alt: "Patient smiling brightly during gentle dental teeth polishing treatment",
      explanation:
        "Teeth polishing is a gentle preventive finishing procedure performed with specialized prophy paste and soft rotating cups or brushes. It removes extrinsic surface stains from tea, coffee, or food while smoothing microscopic roughness on tooth enamel.",
      benefits: [
        "Brightens teeth naturally by lifting surface discolouration without harsh bleaching",
        "Creates a smooth enamel finish that discourages new plaque attachment",
        "Leaves the mouth feeling fresh and clean immediately after treatment",
        "Complements routine scaling for comprehensive oral hygiene"
      ],
      whoNeeds:
        "Anyone seeking a refreshed, cleaner-feeling smile, individuals with tea or coffee surface staining, and patients completing routine dental cleaning appointments."
    },
    {
      id: "full-denture",
      name: "Full Denture",
      category: "Cosmetic Dentistry",
      categorySlug: "cosmetic",
      shortDesc: "Custom-fitted complete arch prosthetics crafted for natural facial support, speech, and chewing.",
      image: "assets/images/services/full-denture.webp",
      imageSm: "assets/images/services/full-denture-sm.webp",
      alt: "Complete upper and lower full denture dental prosthesis",
      explanation:
        "A full (complete) denture is a custom-crafted removable appliance designed to replace an entire upper or lower arch of missing teeth. Careful impressions, jaw-bite measurements, and shade matching ensure the prosthesis fits securely, supports facial contours, and looks natural.",
      benefits: [
        "Restores comfortable chewing ability for balanced daily nutrition",
        "Supports cheeks and lips to maintain natural facial proportions",
        "Improves speech clarity that can be affected by missing teeth",
        "Tailored gum and tooth shades for a dignified, natural appearance"
      ],
      whoNeeds:
        "Patients who have lost all teeth in the upper jaw, lower jaw, or both arches and want a dependable, custom-fitted non-surgical restoration."
    },
    {
      id: "teeth-scaling-and-cleaning",
      name: "Teeth Scaling and Cleaning",
      category: "Preventive and Hygiene",
      categorySlug: "preventive",
      shortDesc: "Ultrasonic plaque and tartar removal to keep gums healthy, calm, and inflammation-free.",
      image: "assets/images/services/teeth-scaling-cleaning.webp",
      imageSm: "assets/images/services/teeth-scaling-cleaning-sm.webp",
      alt: "Dental team performing gentle teeth scaling and cleaning for a patient",
      explanation:
        "Teeth scaling and cleaning uses gentle ultrasonic vibrations and fine hand instruments to remove hardened tartar (calculus) and soft bacterial plaque from tooth surfaces and along the gumline where everyday brushing cannot reach.",
      benefits: [
        "Helps prevent and reverse early gum inflammation (gingivitis)",
        "Reduces gum bleeding, tenderness, and persistent bad breath",
        "Protects the bone and ligaments supporting your natural teeth",
        "Allows early clinical detection of cavities or enamel wear"
      ],
      whoNeeds:
        "Adults and teens for routine preventive maintenance, patients noticing bleeding gums during brushing, or anyone with visible tartar buildup along the lower or back teeth."
    },
    {
      id: "dental-fillings",
      name: "Dental Fillings",
      category: "Restorative Dentistry",
      categorySlug: "restorative",
      shortDesc: "Natural tooth-coloured composite restorations that seal cavities and rebuild tooth strength.",
      image: "assets/images/services/dental-fillings.webp",
      imageSm: "assets/images/services/dental-fillings-sm.webp",
      alt: "Dentist curing a tooth-coloured dental filling for a patient",
      explanation:
        "Dental fillings repair teeth affected by decay or minor chipping. After gently clearing away decayed tooth structure, we bond tooth-coloured composite resin in layers, shaping and polishing it to match your natural bite and enamel shade seamlessly.",
      benefits: [
        "Stops cavity progression before decay reaches the tooth nerve",
        "Blends invisibly with surrounding natural tooth enamel",
        "Preserves more healthy tooth structure than traditional metal fillings",
        "Completed comfortably in a single clinical visit"
      ],
      whoNeeds:
        "Patients diagnosed with early or moderate tooth decay, worn enamel notches near the gumline, small chipped edges, or aging fillings that need replacement."
    },
    {
      id: "braces-and-orthodontics",
      name: "Braces and Orthodontic Treatment",
      category: "Orthodontics",
      categorySlug: "orthodontics",
      shortDesc: "Structured alignment care to guide teeth and jaws into balanced, healthy harmony.",
      image: "assets/images/services/braces-orthodontics.webp",
      imageSm: "assets/images/services/braces-orthodontics-sm.webp",
      alt: "Patient smiling with ceramic orthodontic dental braces",
      explanation:
        "Braces and orthodontic treatment apply gentle, measured forces over time to move crowded, spaced, or misaligned teeth into healthier positions and harmonize your upper and lower bite.",
      benefits: [
        "Creates even spacing that makes daily brushing and flossing much easier",
        "Corrects overbites, underbites, crossbites, and uneven jaw wear",
        "Enhances facial balance and long-term dental stability",
        "Carefully monitored adjustments tailored to teens and adults alike"
      ],
      whoNeeds:
        "Children, teenagers, and adults with crooked teeth, noticeable gaps, crowding, protruding teeth, or bite misalignment causing uneven chewing."
    },
    {
      id: "dental-veneers",
      name: "Dental Veneers",
      category: "Cosmetic Dentistry",
      categorySlug: "cosmetic",
      shortDesc: "Ultra-thin custom facings crafted to refine tooth shade, symmetry, and smile confidence.",
      image: "assets/images/services/dental-veneers.webp",
      imageSm: "assets/images/services/dental-veneers-sm.webp",
      alt: "Close-up of porcelain dental veneer being placed cleanly onto front tooth",
      explanation:
        "Dental veneers are wafer-thin, custom-made shells bonded to the front surfaces of visible teeth. Designed around your facial proportions and preferred natural shade, they gently refine tooth shape, length, spacing, and colour.",
      benefits: [
        "Conceals deep discolouration that does not respond to routine cleaning",
        "Harmonizes uneven tooth lengths, worn edges, or small gaps",
        "Stain-resistant surface engineered for a natural enamel translucency",
        "Conservative cosmetic enhancement tailored to each patient's smile"
      ],
      whoNeeds:
        "Patients wishing to improve chipped front teeth, minor gaps, uneven tooth shapes, or stubborn intrinsic staining for a balanced, natural-looking smile."
    },
    {
      id: "dental-crowns-and-bridges",
      name: "Dental Crowns and Bridges",
      category: "Cosmetic Dentistry",
      categorySlug: "cosmetic",
      shortDesc: "Durable full-coverage caps and fixed spans restoring broken or missing teeth.",
      image: "assets/images/services/dental-crowns-bridges.webp",
      imageSm: "assets/images/services/dental-crowns-bridges-sm.webp",
      alt: "Dental crown and fixed bridge restoration showing replacement of missing teeth",
      explanation:
        "A dental crown completely encases a weakened or root-canal-treated tooth to restore its strength and natural contour, while a dental bridge anchors across adjacent supporting teeth to permanently fill a gap left by one or more missing teeth.",
      benefits: [
        "Protects cracked, heavily filled, or root-treated teeth from fracturing",
        "Prevents neighbouring teeth from tilting into open gaps",
        "Restores balanced biting force and natural dental aesthetics",
        "Fixed comfortably in place without daily removal"
      ],
      whoNeeds:
        "Patients with large fractures, teeth following root canal therapy, worn-down teeth, or one or more missing teeth seeking a fixed restoration."
    },
    {
      id: "tooth-extraction",
      name: "Tooth Extraction",
      category: "Oral Surgery",
      categorySlug: "surgery",
      shortDesc: "Comprehensive surgical and non-surgical extraction care focused on comfort and clean recovery.",
      image: "assets/images/services/tooth-extraction.webp",
      imageSm: "assets/images/services/tooth-extraction-sm.webp",
      alt: "Dentist performing careful tooth examination and extraction care for a patient",
      explanation:
        "General tooth extraction covers both straightforward and complex surgical removals—such as broken-down roots or teeth beneath the gumline—performed with meticulous sterile technique, gentle tissue handling, and clear aftercare support.",
      benefits: [
        "Safely resolves non-restorable teeth, fractured roots, and severe infection",
        "Careful surgical planning minimizes post-visit swelling and discomfort",
        "Maintains clean socket healing to prepare for future tooth replacement",
        "Performed with attentive pain control and patient reassurance"
      ],
      whoNeeds:
        "Patients with broken roots below the gumline, severely compromised teeth that cannot be saved, or complex extractions requiring minor surgical access."
    },
    {
      id: "dental-implants",
      name: "Dental Implants",
      category: "Cosmetic Dentistry",
      categorySlug: "cosmetic",
      shortDesc: "Biocompatible root replacements designed to anchor lifelike teeth for long-term stability.",
      image: "assets/images/services/dental-implants.webp",
      imageSm: "assets/images/services/dental-implants-sm.webp",
      alt: "Dentist demonstrating a custom dental implant restoration model",
      explanation:
        "A dental implant replaces the root of a missing tooth using a biocompatible titanium post placed carefully into the jawbone. Once integrated with the bone, a custom crown or prosthetic is attached on top, functioning and feeling closely like a natural tooth.",
      benefits: [
        "Helps preserve natural jawbone density where a tooth has been lost",
        "Stands independently without grinding down healthy neighbouring teeth",
        "Provides dependable biting stability for natural eating and speaking",
        "Long-term solution engineered for aesthetics and daily durability"
      ],
      whoNeeds:
        "Adults missing a single tooth, multiple teeth, or seeking fixed support for dentures, provided they have healthy gums and adequate jawbone support."
    }
  ];

  window.ELITE_SERVICES = SERVICES;

  const grid = document.getElementById("services-grid");
  const filterButtons = document.querySelectorAll(".filter-pill");
  const countEl = document.getElementById("catalogue-count");
  const directoryContainer = document.getElementById("treatment-directory-grid");

  const backdrop = document.getElementById("service-modal-backdrop");
  const closeBtn = document.getElementById("service-modal-close");
  const modalImg = document.getElementById("modal-service-img");
  const modalCategory = document.getElementById("modal-service-category");
  const modalTitle = document.getElementById("modal-service-title");
  const modalExplanation = document.getElementById("modal-service-explanation");
  const modalBenefits = document.getElementById("modal-service-benefits");
  const modalWho = document.getElementById("modal-service-who");
  const modalBookBtn = document.getElementById("modal-book-btn");
  const prevBtn = document.getElementById("modal-prev-btn");
  const nextBtn = document.getElementById("modal-next-btn");

  if (!grid) return;

  let activeIndex = 0;
  let lastFocusedTrigger = null;

  function renderCards() {
    const fragment = document.createDocumentFragment();
    SERVICES.forEach((service, index) => {
      const card = document.createElement("article");
      card.className = index < 2 ? "product-card reveal is-visible" : "product-card reveal";
      card.dataset.category = service.categorySlug;
      card.dataset.serviceId = service.id;

      card.innerHTML = `
        <button type="button" class="product-card__media" data-open-service="${index}" aria-label="View details for ${service.name}">
          <img
            class="product-card__img"
            src="${service.imageSm}"
            srcset="${service.imageSm} 440w, ${service.image} 720w"
            sizes="(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 380px"
            alt="${service.alt}"
            width="720"
            height="540"
            loading="${index < 2 ? "eager" : "lazy"}"
            decoding="async"
          >
          <span class="product-card__badge">${service.category}</span>
          <span class="product-card__quick-hint" aria-hidden="true">Click for details</span>
        </button>
        <div class="product-card__body">
          <h2 class="product-card__title">${service.name}</h2>
          <p class="product-card__desc">${service.shortDesc}</p>
          <div class="product-card__footer">
            <button type="button" class="product-card__cta" data-open-service="${index}">
              Treatment Details
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
            </button>
            <a class="product-card__book" href="/contact?service=${encodeURIComponent(service.name)}">Inquire</a>
          </div>
        </div>
      `;
      fragment.appendChild(card);
    });

    grid.innerHTML = "";
    grid.appendChild(fragment);
    grid.classList.add("is-ready");
    if (typeof window.ELITE_REFRESH_REVEALS === "function") {
      window.ELITE_REFRESH_REVEALS();
    }
  }

  function renderDirectory() {
    if (!directoryContainer) return;
    const fragment = document.createDocumentFragment();

    SERVICES.forEach((service) => {
      const details = document.createElement("details");
      details.className = "directory-item";
      details.id = "guide-" + service.id;

      const benefitsHtml = service.benefits.map((b) => `<li>${b}</li>`).join("");

      details.innerHTML = `
        <summary>
          <span>${service.name}</span>
          <span class="service-modal__category">${service.category}</span>
        </summary>
        <div class="directory-item__body">
          <p><strong>Treatment Overview:</strong> ${service.explanation}</p>
          <p><strong>Purpose &amp; Benefits:</strong></p>
          <ul class="service-modal__list">${benefitsHtml}</ul>
          <p><strong>Who May Need It:</strong> ${service.whoNeeds}</p>
          <p style="margin-top:0.5rem;"><a class="btn btn--soft btn--sm" href="/contact?service=${encodeURIComponent(service.name)}">Inquire About ${service.name}</a></p>
        </div>
      `;
      fragment.appendChild(details);
    });

    directoryContainer.innerHTML = "";
    directoryContainer.appendChild(fragment);
  }

  function populateModal(index) {
    const service = SERVICES[index];
    if (!service) return;
    activeIndex = index;

    modalImg.src = service.image;
    modalImg.alt = service.alt;
    modalCategory.textContent = service.category;
    modalTitle.textContent = service.name;
    modalExplanation.textContent = service.explanation;
    modalWho.textContent = service.whoNeeds;
    modalBenefits.innerHTML = service.benefits.map((item) => `<li>${item}</li>`).join("");
    modalBookBtn.href = `/contact?service=${encodeURIComponent(service.name)}`;

    if (window.location.hash !== "#" + service.id) {
      history.replaceState(null, "", "#" + service.id);
    }
  }

  function openModal(index, triggerEl) {
    if (!backdrop) return;
    lastFocusedTrigger = triggerEl || document.activeElement;
    populateModal(index);
    backdrop.classList.add("is-open");
    backdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (closeBtn) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (backdrop.classList.contains("is-open")) closeBtn.focus({ preventScroll: true });
        });
      });
    }
  }

  function closeModal() {
    if (!backdrop) return;
    backdrop.classList.remove("is-open");
    backdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (window.location.hash) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
      lastFocusedTrigger.focus();
    }
  }

  grid.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-open-service]");
    if (!trigger) return;
    const idx = Number(trigger.getAttribute("data-open-service"));
    if (!Number.isNaN(idx)) {
      openModal(idx, trigger);
    }
  });

  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (backdrop) {
    backdrop.addEventListener("click", (event) => {
      if (event.target === backdrop) closeModal();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      const nextIdx = (activeIndex - 1 + SERVICES.length) % SERVICES.length;
      populateModal(nextIdx);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      const nextIdx = (activeIndex + 1) % SERVICES.length;
      populateModal(nextIdx);
    });
  }

  document.addEventListener("keydown", (event) => {
    if (!backdrop || !backdrop.classList.contains("is-open")) return;
    if (event.key === "Escape") {
      closeModal();
      return;
    }

    if (event.key === "Tab") {
      const focusableItems = Array.from(
        backdrop.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
      ).filter((item) => item.getClientRects().length > 0);
      const firstItem = focusableItems[0];
      const lastItem = focusableItems[focusableItems.length - 1];

      if (!backdrop.contains(document.activeElement)) {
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

    if (event.key === "ArrowLeft") {
      populateModal((activeIndex - 1 + SERVICES.length) % SERVICES.length);
    }
    if (event.key === "ArrowRight") {
      populateModal((activeIndex + 1) % SERVICES.length);
    }
  });

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.dataset.filter;
      filterButtons.forEach((b) => {
        b.classList.toggle("is-active", b === btn);
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });

      let visibleCount = 0;
      grid.querySelectorAll(".product-card").forEach((card) => {
        const match = selected === "all" || card.dataset.category === selected;
        card.classList.toggle("is-hidden", !match);
        if (match) visibleCount += 1;
      });

      if (countEl) {
        countEl.textContent = `Showing ${visibleCount} of ${SERVICES.length} treatments`;
      }
    });
  });

  renderCards();
  renderDirectory();

  const initialSlug = window.location.hash.replace(/^#/, "").trim();
  if (initialSlug) {
    const matchIndex = SERVICES.findIndex((s) => s.id === initialSlug);
    if (matchIndex !== -1) {
      openModal(matchIndex);
    }
  }
})();
