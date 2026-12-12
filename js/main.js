/* ========================================
   PORTFOLIO V3.1 — MAIN.JS
   Application Orchestrator
   Fixed: Callbacks, global deps, project filter, CV check, scroll handling
   ======================================== */

const App = (() => {
  const state = {
    activeSection: "home",
    activeFilter: "all",
    isScrolling: false,
    scrollTick: null,
    isInitialRender: true
  };

  const els = {};
  let cvCheckDone = false;

  // Core dependencies (required for the app to start)
  const coreDeps = ["UI", "Animations", "NeuralNetwork", "PROJECTS", "TRANSLATIONS"];
  // Optional animation dependencies (app must keep working without them)
  const optionalDeps = ["gsap", "ScrollTrigger"];

  const checkDependencies = () => {
    const missing = [];
    for (const dep of coreDeps) {
      if (typeof window[dep] === "undefined") missing.push(dep);
    }
    const missingOptional = [];
    for (const dep of optionalDeps) {
      if (typeof window[dep] === "undefined") missingOptional.push(dep);
    }
    window.gsapReady = missingOptional.length === 0;
    if (missingOptional.length > 0) {
      console.warn("[Portfolio] Optional animation deps missing:", missingOptional.join(", "), "- running without animations");
    }
    return missing;
  };

  const cache = () => {
    Object.assign(els, {
      projectsGrid: document.getElementById("projects-grid"),
      filterBtns: document.querySelectorAll(".filter-btn"),
      cvDownload: document.getElementById("cv-download"),
      cvDownloadMobile: document.getElementById("cv-download-mobile"),
      cvDownloadCard: document.getElementById("cv-download-card"),
      cvMissingMsg: document.getElementById("cv-missing-msg"),
      careerGoalsList: document.getElementById("career-goals-list"),
      projectModal: document.getElementById("project-modal"),
      modalClose: document.querySelector(".modal-close"),
      neuralCanvas: document.getElementById("neuralCanvas")
    });
  };

  const init = () => {
    // Check critical dependencies
    const missing = checkDependencies();
    if (missing.length > 0) {
      console.error("[Portfolio] Missing dependencies:", missing.join(", "));
      // Apply fallback: make all content visible
      document.querySelectorAll(".reveal-item").forEach(el => {
        el.style.opacity = "1";
        el.style.transform = "none";
        el.style.visibility = "visible";
      });
      document.querySelectorAll(".hero-badge, .hero-name, .hero-slogan, .hero-intro, .hero-meta, .hero-actions, .hero-social, .hero-visual").forEach(el => {
        el.style.opacity = "1";
        el.style.transform = "none";
      });
      // Hide intro if stuck
      const intro = document.getElementById("intro");
      if (intro) {
        intro.style.opacity = "0";
        intro.style.pointerEvents = "none";
        intro.classList.add("intro-fade-out");
      }
      document.body.classList.remove("intro-active");
      document.documentElement.classList.remove("intro-pending", "intro-skip");
      return;
    }

    cache();
    syncProjectFilters();

    // İçeriği olmayan kartları gizle (veri yoksa render etme)
    if (!CONFIG.social.email) {
      const emailEl = document.getElementById("contact-email");
      if (emailEl) emailEl.style.display = "none";
    }
    // Initialize UI module with callbacks
    UI.init({
      onLangChange: (lang) => {
        // Language changed - re-render dynamic content
        renderProjects();
        renderCareerGoals();
        updateAiToolDetail();
        if (typeof Animations.killTitleRotation === "function") {
          Animations.killTitleRotation();
        }
        if (typeof Animations.initTitleRotation === "function") {
          Animations.initTitleRotation();
        }
      },
      onThemeChange: () => {
        NeuralNetwork.refreshColors();
      }
    });

    // Initialize animations module (starts the intro internally)
    Animations.init();

    // Initialize neural network
    NeuralNetwork.init(els.neuralCanvas);
    NeuralNetwork.stop();
    if (els.neuralCanvas) {
      new IntersectionObserver((entries) => {
        const vis = entries[0].isIntersecting;
        if (vis) NeuralNetwork.start();
        else NeuralNetwork.stop();
      }, { threshold: 0.1 }).observe(els.neuralCanvas);
    }

    // Initialize tech ecosystem particles
    initTechParticles();

    // Keep ecosystem nodes arranged around the core and connect them with SVG spokes.
    initTechOrbits();

    // Check CV file availability (only once)
    checkCvFile();

    // Bind global events
    bindGlobalEvents();
    document.querySelectorAll(".ai-tool[data-tool]").forEach((button) => {
      button.addEventListener("click", () => {
        document.querySelectorAll(".ai-tool[data-tool]").forEach((tool) => tool.setAttribute("aria-pressed", tool === button ? "true" : "false"));
        updateAiToolDetail();
      });
    });
    document.querySelector(".ai-tool[data-tool]")?.setAttribute("aria-pressed", "true");
    updateAiToolDetail();
    document.getElementById("copy-email")?.addEventListener("click", async () => {
      const status = document.getElementById("copy-email-status");
      try {
        await navigator.clipboard.writeText(CONFIG.social.email);
        status.textContent = UI.state.lang === "en" ? "Copied" : "Kopyalandı";
        status.classList.add("visible");
        setTimeout(() => status.classList.remove("visible"), 2200);
      } catch (error) {
        status.textContent = CONFIG.social.email;
        status.classList.add("visible");
      }
    });

    // Initial render
    renderProjects();
    els.filterBtns.forEach((button) => {
      if (button.dataset.filter !== "all" && !PROJECTS.some((project) => project.category === button.dataset.filter)) {
        button.hidden = true;
      }
    });
    renderCareerGoals();
    // Initialize scroll animations after content is rendered
    if (typeof Animations.initRevealAnimations === "function") {
      Animations.initRevealAnimations();
    }
    if (typeof Animations.initTimelineAnimation === "function") {
      Animations.initTimelineAnimation();
    }
    if (typeof Animations.initCounters === "function") {
      Animations.initCounters();
    }
    initTimelineMeasure();
    initScrollSpy();

    // Scroll handler with throttling
    window.addEventListener("scroll", onScrollThrottled, { passive: true });
  };

  const updateAiToolDetail = () => {
    const selected = document.querySelector('.ai-tool[aria-pressed="true"]');
    const detail = document.getElementById("ai-tool-detail");
    if (!selected || !detail) return;
    const descriptions = {
      chatgpt: { tr: "Araştırma, fikir geliştirme ve taslak oluşturma.", en: "Research, ideation, and drafting." },
      codex: { tr: "Kod inceleme, geliştirme ve hata ayıklama.", en: "Code review, development, and debugging." },
      claude: { tr: "Metin analizi ve alternatif çözüm yaklaşımları.", en: "Text analysis and alternative solution approaches." },
      cursor: { tr: "Editör içinde kod geliştirme ve düzenleme.", en: "Developing and refining code in the editor." },
      kilo: { tr: "Kod görevlerini planlama ve uygulama desteği.", en: "Planning and carrying out coding tasks." },
      ollama: { tr: "Yerel modelleri deneyerek araştırma.", en: "Exploring local models for research." },
      vscode: { tr: "Geliştirme ortamında yapay zekâ destekli çalışma.", en: "AI-assisted work in the development environment." }
    };
    detail.textContent = descriptions[selected.dataset.tool][UI.state.lang];
  };

  /* ---------- Timeline SVG Measure ---------- */
  const initTimelineMeasure = () => {
    const svg = document.getElementById("timelineSvg");
    const fill = document.getElementById("timelineFill");
    const timeline = document.querySelector(".timeline");
    if (!svg || !fill || !timeline) return;

    const path = svg.querySelector(".line-path");

    const update = () => {
      const rect = timeline.getBoundingClientRect();
      const height = Math.max(rect.height, 400);
      svg.style.height = `${height}px`;
      path.setAttribute("y2", height);
      fill.setAttribute("y2", height);
      const length = height + 80;
      fill.setAttribute("stroke-dasharray", length);
      fill.setAttribute("stroke-dashoffset", length);
      // GSAP yoksa çizgi varsayılan olarak tam görünür olsun
      if (!window.gsapReady) {
        fill.setAttribute("stroke-dashoffset", "0");
      }
    };

    update();
    window.addEventListener("resize", update, { passive: true });
  };

  /* ---------- Global Event Bindings ---------- */
  const bindGlobalEvents = () => {
    // Filter buttons
    els.filterBtns.forEach(btn => {
      btn.addEventListener("click", (e) => {
        const filter = e.currentTarget.dataset.filter;
        setFilter(filter);
      });
    });

    // Project card clicks (delegated)
    if (els.projectsGrid) {
      els.projectsGrid.addEventListener("click", (e) => {
        const card = e.target.closest(".project-card");
        if (!card) return;
        if (e.target.closest("a")) return;
        const id = card.dataset.id;
        const project = PROJECTS.find(p => p.id === id);
        if (project) {
          openProjectModal(project);
        }
      });
      els.projectsGrid.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        if (event.target.closest("a")) return;
        const card = event.target.closest(".project-card");
        const project = card && PROJECTS.find((item) => item.id === card.dataset.id);
        if (project) {
          event.preventDefault();
          openProjectModal(project);
        }
      });
    }

    // Modal close
    if (els.modalClose) {
      els.modalClose.addEventListener("click", closeProjectModal);
    }
    const backdrop = document.querySelector(".modal-backdrop");
    if (backdrop) {
      backdrop.addEventListener("click", closeProjectModal);
    }

    // Escape key to close modal
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeProjectModal();
      }
    });

    // Anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener("click", (e) => {
        const href = anchor.getAttribute("href");
        if (href && href.length > 1) {
          const id = href.slice(1);
          if (document.getElementById(id)) {
            e.preventDefault();
            UI.scrollToSection(id);
          }
        }
      });
    });
  };

  /* ---------- Scroll Handling (Throttled) ---------- */
  const onScrollThrottled = () => {
    if (state.isScrolling) return;
    state.isScrolling = true;
    state.scrollTick = requestAnimationFrame(() => {
      updateScrollProgress();
      updateScrollTop();
      initScrollSpy();
      state.isScrolling = false;
      state.scrollTick = null;
    });
  };

  const updateScrollProgress = () => {
    const bar = document.querySelector(".scroll-progress-bar");
    if (!bar) return;
    const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = height ? (winScroll / height) * 100 : 0;
    bar.style.width = `${scrolled}%`;
  };

  const updateScrollTop = () => {
    const btn = document.getElementById("scroll-top");
    if (!btn) return;
    if (window.scrollY > 300) {
      btn.classList.add("visible");
    } else {
      btn.classList.remove("visible");
    }
  };

  /* ---------- Scroll Spy ---------- */
  const initScrollSpy = () => {
    const sections = document.querySelectorAll("section[id]");
    const scrollPos = window.scrollY + 100;

    let current = "home";
    sections.forEach(section => {
      const top = section.offsetTop;
      const bottom = top + section.offsetHeight;
      if (scrollPos >= top && scrollPos < bottom) {
        current = section.getAttribute("id");
      }
    });

    if (current !== state.activeSection) {
      state.activeSection = current;
      const navLinks = document.querySelectorAll(".nav-link");
      const mobileLinks = document.querySelectorAll(".mobile-nav-link");
      navLinks.forEach(link => {
        link.classList.toggle("active", link.dataset.section === current);
      });
      mobileLinks.forEach(link => {
        link.classList.toggle("active", link.dataset.section === current);
      });
    }
  };

  /* ---------- Projects ---------- */
  const syncProjectFilters = () => {
    const availableCategories = new Set(PROJECTS.map(project => project.category));
    if (state.activeFilter !== "all" && !availableCategories.has(state.activeFilter)) {
      state.activeFilter = "all";
    }

    els.filterBtns.forEach(button => {
      const filter = button.dataset.filter;
      button.hidden = filter !== "all" && !availableCategories.has(filter);
    });
  };

  const getCardRects = () => [...els.projectsGrid.querySelectorAll(".project-card")].map((c) => ({
    id: c.dataset.id,
    rect: c.getBoundingClientRect()
  }));

  const flipCards = (before) => {
    if (!window.gsapReady || typeof gsap === "undefined") return;
    const after = {};
    els.projectsGrid.querySelectorAll(".project-card").forEach((c) => {
      after[c.dataset.id] = c.getBoundingClientRect();
    });
    before.forEach(({ id, rect }) => {
      const el = els.projectsGrid.querySelector(`[data-id="${id}"]`);
      const target = after[id];
      if (!el || !target) return;
      const dx = rect.left - target.left;
      const dy = rect.top - target.top;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
      gsap.set(el, { x: dx, y: dy });
      gsap.to(el, { x: 0, y: 0, duration: 0.45, ease: "power2.out", clearProps: "transform" });
    });
  };

  const renderProjects = () => {
    const t = window.TRANSLATIONS && window.TRANSLATIONS[UI.state.lang];
    if (!t || !els.projectsGrid) return;

    const projects = PROJECTS.filter(p =>
      state.activeFilter === "all" || p.category === state.activeFilter
    );

    const catLabels = {
      web: t.projects.categories.web,
      it: t.projects.categories.it,
      ai: t.projects.categories.ai,
      apps: t.projects.categories.apps,
      game: t.projects.categories.game,
      other: t.projects.categories.other
    };

    renderProjectsGrid(projects, t, catLabels);
  };

  const renderProjectsGrid = (projects, t, catLabels) => {
    els.projectsGrid.innerHTML = projects.map((p) => {
      const statusLabel = t.projects.status[p.status];
      const imageAlt = typeof p.imageAlt === "string" ? p.imageAlt : p.imageAlt[UI.state.lang];
      const imageMarkup = p.image
        ? `<img src="${p.image}" alt="${imageAlt}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"><div style="display:none;align-items:center;justify-content:center;width:100%;height:100%;color:var(--text-secondary);font-size:0.875rem;">${imageAlt}</div>`
        : renderProjectImagePlaceholder(t.projects.imageComingSoon);
      const badgeLabel = p.statusNote ? p.statusNote[UI.state.lang] : p.status === "inDevelopment" ? statusLabel : "";
      const statusBadge = badgeLabel
        ? `<span class="project-status-badge${p.status === "completed" ? " project-status-badge-completed" : ""}">${badgeLabel}</span>`
        : "";
      // Only show GitHub button if it's a real repo URL (not just profile)
      const isRealRepo = p.github && p.github.includes("/") && p.github.split("/").length >= 5;
      const githubBtn = isRealRepo
        ? `<a href="${p.github}" target="_blank" rel="noopener noreferrer" class="btn-icon" aria-label="${t.projects.github}"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.02c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.33-1.76-1.33-1.76-1.09-.75.08-.74.08-.74 1.2.09 1.84 1.23 1.84 1.23 1.07 1.83 2.81 1.3 3.5.99.11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.34-5.47-5.95 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.16 0 0 1.01-.32 3.3 1.23.96-.27 1.98-.4 3-.4s2.04.13 3 .4c2.29-1.55 3.3-1.23 3.3-1.23.66 1.64.24 2.86.12 3.16.77.84 1.24 1.91 1.24 3.22 0 4.62-2.8 5.65-5.48 5.95.43.37.81 1.1.81 2.22v3.29c0 .32.22.69.83.57A12 12 0 0 0 12 .5Z"/></svg></a>`
        : "";
      const demoBtn = p.liveDemo
        ? `<a href="${p.liveDemo}" target="_blank" rel="noopener noreferrer" class="btn-icon" aria-label="${t.projects.liveDemo}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg></a>`
        : "";

      return `
        <article class="project-card card reveal-item" data-reveal="fade-up" data-category="${p.category}" data-id="${p.id}" data-tilt tabindex="0" role="button" aria-label="${p.title[UI.state.lang]}">
          <div class="project-image-wrap">
            ${imageMarkup}
          </div>
          <div class="project-card-content">
            <span class="project-category">${catLabels[p.category] || p.category}</span>
            <h3>${p.title[UI.state.lang]}</h3>
            <p>${p.description[UI.state.lang]}</p>
            ${statusBadge}
            <div class="project-tech">${p.technologies.map(tech => `<span>${tech}</span>`).join("")}</div>
          </div>
          <div class="project-card-footer">
            ${githubBtn}
            ${demoBtn}
          </div>
        </article>
      `;
    }).join("");

    // Animate in (stagger fade-up)
    const cards = els.projectsGrid.querySelectorAll(".project-card");
    if (window.gsapReady && typeof gsap !== "undefined") {
      gsap.fromTo(cards,
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 0.5, ease: "power3.out", stagger: 0.08 }
      );
      if (state.isInitialRender && typeof Animations.initRevealAnimations === "function") {
        Animations.initRevealAnimations();
        state.isInitialRender = false;
      }
    } else {
      cards.forEach((c) => { c.style.opacity = "1"; c.style.transform = "none"; c.style.visibility = "visible"; });
      if (state.isInitialRender && typeof Animations.initRevealAnimations === "function") {
        Animations.initRevealAnimations();
        state.isInitialRender = false;
      }
    }
  };

  const renderProjectImagePlaceholder = (label, className = "") => `
    <div class="project-image-placeholder ${className}" role="img" aria-label="${label}">
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <rect x="14" y="18" width="36" height="30" rx="8"></rect>
        <path d="M32 10v8M24 32h.01M40 32h.01M25 40h14M8 28v10M56 28v10"></path>
        <circle cx="32" cy="10" r="2"></circle>
      </svg>
      <span>${label}</span>
    </div>`;

  const setFilter = (filter) => {
    state.activeFilter = filter;
    els.filterBtns.forEach(btn => {
      const active = btn.dataset.filter === filter;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active);
    });
    const before = getCardRects();
    renderProjects();
    requestAnimationFrame(() => flipCards(before));
  };

  /* ---------- Career Goals ---------- */
  const renderCareerGoals = () => {
    const t = window.TRANSLATIONS && window.TRANSLATIONS[UI.state.lang];
    if (!t || !els.careerGoalsList) return;

    const items = [
      t.careerGoals?.items1,
      t.careerGoals?.items2,
      t.careerGoals?.items3,
      t.careerGoals?.items4,
      t.careerGoals?.items5,
      t.careerGoals?.items6,
      t.careerGoals?.items7
    ];

    els.careerGoalsList.innerHTML = items
      .filter(Boolean)
      .map((g) => `<span class="career-goal-item" role="listitem">${g}</span>`)
      .join("");
  };

  /* ---------- CV Check ---------- */
  const checkCvFile = () => {
    if (cvCheckDone) return;
    cvCheckDone = true;

    const cvLinks = [els.cvDownload, els.cvDownloadMobile, els.cvDownloadCard];
    const missingMsg = els.cvMissingMsg;

    let anyAvailable = false;

    // Check all links with a single fetch per unique href
    const uniqueLinks = [...new Set(cvLinks.filter(l => l).map(l => l.href))];

    Promise.allSettled(uniqueLinks.map(href =>
      fetch(href, { method: "HEAD", cache: "no-cache" }).then(r => r.ok)
    )).then(results => {
      results.forEach((result, i) => {
        if (result.status === "fulfilled" && result.value) {
          anyAvailable = true;
        }
      });

      cvLinks.forEach(link => {
        if (!link) return;
        link.style.display = anyAvailable ? "" : "none";
      });
      updateCvMissingMsg(anyAvailable, missingMsg);
    });
  };

  const updateCvMissingMsg = (anyAvailable, msgEl) => {
    if (!msgEl) return;
    if (!anyAvailable) {
      const t = window.TRANSLATIONS && window.TRANSLATIONS[UI.state.lang];
      msgEl.textContent = t && t.contact && t.contact.cvMissing
        ? t.contact.cvMissing
        : "The CV is currently unavailable.";
    } else {
      msgEl.textContent = "";
    }
  };

  /* ---------- Project Modal ---------- */
  const openProjectModal = (project) => {
    const t = window.TRANSLATIONS && window.TRANSLATIONS[UI.state.lang];
    if (!t) return;

    const modalImage = document.getElementById("modal-image");
    const modalCategory = document.getElementById("modal-category");
    const modalTitle = document.getElementById("modal-title");
    const modalDesc = document.getElementById("modal-desc");
    const modalTech = document.getElementById("modal-tech");
    const modalStatus = document.getElementById("modal-status");
    const modalGithub = document.getElementById("modal-github");
    const modalDemo = document.getElementById("modal-demo");
    const modalDetails = document.getElementById("modal-details");
    const modalAi = document.getElementById("modal-ai");

    const catLabels = {
      web: t.projects.categories.web,
      it: t.projects.categories.it,
      ai: t.projects.categories.ai,
      apps: t.projects.categories.apps,
      game: t.projects.categories.game,
      other: t.projects.categories.other
    };

    const imageAlt = typeof project.imageAlt === "string" ? project.imageAlt : project.imageAlt[UI.state.lang];
    if (modalImage) {
      modalImage.innerHTML = project.image
        ? `<img src="${project.image}" alt="${imageAlt}" onerror="this.style.display='none';this.parentElement.innerHTML='<div style=\\'display:flex;align-items:center;justify-content:center;width:100%;height:100%;color:var(--text-secondary);font-size:0.875rem;\\'>${imageAlt}</div>'">`
        : renderProjectImagePlaceholder(t.projects.imageComingSoon, "project-image-placeholder-modal");
    }
    if (modalCategory) modalCategory.textContent = catLabels[project.category] || project.category;
    if (modalTitle) modalTitle.textContent = project.title[UI.state.lang];
    if (modalDesc) modalDesc.textContent = project.description[UI.state.lang];
    if (modalTech) modalTech.innerHTML = project.technologies.map(tech => `<span>${tech}</span>`).join("");
    if (modalStatus) {
      const statusLabel = t.projects.status[project.status];
      modalStatus.textContent = statusLabel;
      modalStatus.className = `modal-status ${project.status}`;
    }
    const isRealRepo = project.github && project.github.includes("/") && project.github.split("/").length >= 5;
    if (modalGithub) {
      modalGithub.style.display = isRealRepo ? "inline-flex" : "none";
      modalGithub.href = project.github || "#";
      modalGithub.textContent = t.projects.github;
    }
    if (modalDemo) {
      modalDemo.style.display = project.liveDemo ? "inline-flex" : "none";
      modalDemo.href = project.liveDemo || "#";
      modalDemo.textContent = t.projects.liveDemo;
    }
    if (modalDetails) {
      const platform = project.platform
        ? `<p class="project-platform"><strong>${t.projects.platform}:</strong> ${project.platform}</p>`
        : "";
      const details = `<p style="color:var(--text-secondary);line-height:1.7;">${project.details[UI.state.lang]}</p>`;
      const highlights = project.highlights
        ? `<ul class="project-highlights">${project.highlights.map(item => `<li>${item[UI.state.lang]}</li>`).join("")}</ul>`
        : "";
      modalDetails.innerHTML = `${platform}${details}${highlights}`;
    }
    if (modalAi) {
      if (project.aiUsage) {
        modalAi.style.display = "";
        modalAi.innerHTML = `<p><strong>${t.projects.aiUsage}:</strong> ${project.aiUsage[UI.state.lang]}<br><span style="color:var(--text-muted);font-size:0.875rem;">${t.projects.aiNote}</span></p>`;
      } else {
        modalAi.style.display = "none";
      }
    }

    if (els.projectModal) {
      els.projectModal.classList.add("open");
      els.projectModal.classList.toggle("project-modal-long-content", project.id === "build-a-rescue-robot");
      els.projectModal.setAttribute("aria-hidden", "false");
    }
    document.body.style.overflow = "hidden";

    // Fokus tuzağı (focus trap)
    state.lastFocused = document.activeElement;
    const focusable = els.projectModal.querySelectorAll("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const trap = (e) => {
      if (e.key !== "Tab") return;
      if (e.shiftKey) {
        if (document.activeElement === first || document.activeElement === els.projectModal) { e.preventDefault(); last.focus(); }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    els.projectModal.addEventListener("keydown", trap);
    state.focusTrap = trap;
    if (first) first.focus();
  };

  const closeProjectModal = () => {
    if (els.projectModal) {
      els.projectModal.classList.remove("open");
      els.projectModal.setAttribute("aria-hidden", "true");
    }
    if (state.focusTrap && els.projectModal) {
      els.projectModal.removeEventListener("keydown", state.focusTrap);
      state.focusTrap = null;
    }
    document.body.style.overflow = "";
    if (state.lastFocused) {
      try { state.lastFocused.focus(); } catch (e) {}
      state.lastFocused = null;
    }
  };

  /* ---------- Tech Ecosystem Particles ---------- */
  const initTechParticles = () => {
    const container = document.getElementById("techParticles");
    if (!container) return;

    const particleCount = 15;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement("div");
      particle.className = "tech-particle";
      const size = Math.random() * 3 + 2;
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;
      particle.style.left = `${Math.random() * 100}%`;
      particle.style.top = `${Math.random() * 100}%`;
      particle.style.setProperty("--tx", `${(Math.random() - 0.5) * 200}px`);
      particle.style.setProperty("--ty", `${(Math.random() - 0.5) * 200}px`);
      particle.style.animationDelay = `${Math.random() * 8}s`;
      particle.style.animationDuration = `${6 + Math.random() * 4}s`;
      container.appendChild(particle);
    }
  };

  /* ---------- Tech Ecosystem Orbits ---------- */
  const initTechOrbits = () => {
    const ecosystem = document.querySelector(".tech-ecosystem");
    const linksSvg = document.querySelector(".orbit-links");
    const core = ecosystem && ecosystem.querySelector(".tech-core");
    if (!ecosystem) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const designWidth = 420;
    const nodeEls = [...document.querySelectorAll(".orbit-node")];
    if (nodeEls.length === 0) return;

    const state = nodeEls.map((el, index) => {
      const angle = parseFloat(getComputedStyle(el).getPropertyValue("--angle").replace("deg", "")) || 0;
      const baseRadius = parseFloat(getComputedStyle(el).getPropertyValue("--orbit-radius")) || 140;
      const speed = ((parseFloat(getComputedStyle(el).getPropertyValue("--orbit-speed")) || 0.8) * 0.04) % 360;
      const card = el.querySelector(".node-card");
      return { el, index, angle, baseRadius, speed, card };
    });

    // SVG bağlantı çizgilerini bir kez oluştur
    if (linksSvg) {
      state.forEach((s) => {
        const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line.setAttribute("stroke", "var(--accent)");
        line.setAttribute("stroke-width", "1.2");
        line.setAttribute("fill", "none");
        line.setAttribute("opacity", "0.35");
        line.setAttribute("class", "orbit-link");
        s.linkEl = line;
        linksSvg.appendChild(line);
      });
    }

    let rafId = null;
    let linkRafId = null;
    let hidden = false;
    let parallaxX = 0;
    let parallaxY = 0;

    const rectState = { cx: 0, cy: 0, w: 0, h: 0 };

    const measure = () => {
      rectState.w = linksSvg ? linksSvg.clientWidth : ecosystem.clientWidth;
      rectState.h = linksSvg ? linksSvg.clientHeight : ecosystem.clientHeight;
      rectState.cx = rectState.w / 2;
      rectState.cy = rectState.h / 2;
      rectState.maxCardW = Math.max(...state.map((s) => s.card ? s.card.offsetWidth : 150));
      rectState.maxCardH = Math.max(...state.map((s) => s.card ? s.card.offsetHeight : 36));
      if (linksSvg) linksSvg.setAttribute("viewBox", `0 0 ${rectState.w} ${rectState.h}`);
    };
    measure();

    const place = (s) => {
      const cardW = s.card ? s.card.offsetWidth : 150;
      const cardH = s.card ? s.card.offsetHeight : 36;
      if (rectState.w <= 420) {
        const x = s.index === 0
          ? rectState.w - cardW / 2 - 8
          : s.index === 1
            ? rectState.cx
            : cardW / 2 + 8;
        const y = s.index === 1
          ? rectState.h - 8
          : Math.min(rectState.cy - 58, rectState.h * 0.3);
        s.el.style.left = `${x}px`;
        s.el.style.top = `${y}px`;
        return;
      }

      const horizontalRoom = Math.max(0, (rectState.w - rectState.maxCardW - 40) / 2);
      const verticalRoom = Math.max(0, rectState.h / 2 - rectState.maxCardH - 20);
      const radius = Math.min(s.baseRadius * Math.min(1, rectState.w / designWidth), horizontalRoom, verticalRoom);
      const ax = rectState.cx + radius * Math.cos((s.angle * Math.PI) / 180);
      const ay = rectState.cy + radius * Math.sin((s.angle * Math.PI) / 180);
      s.el.style.left = `${ax + parallaxX}px`;
      s.el.style.top = `${ay + parallaxY}px`;
    };

    const updateLinks = () => {
      if (!linksSvg) return;
      const rect = linksSvg.getBoundingClientRect();
      state.forEach((s) => {
        if (!s.linkEl) return;
        if (reducedMotion) {
          s.linkEl.setAttribute("x1", rectState.cx);
          s.linkEl.setAttribute("y1", rectState.cy);
          s.linkEl.setAttribute("x2", parseFloat(s.el.style.left) || 0);
          s.linkEl.setAttribute("y2", (parseFloat(s.el.style.top) || 0) - 5);
          return;
        }
        const dot = s.el.querySelector(".node-dot").getBoundingClientRect();
        const scaleX = rectState.w / rect.width;
        const scaleY = rectState.h / rect.height;
        s.linkEl.setAttribute("x1", rectState.cx);
        s.linkEl.setAttribute("y1", rectState.cy);
        s.linkEl.setAttribute("x2", (dot.left + dot.width / 2 - rect.left) * scaleX);
        s.linkEl.setAttribute("y2", (dot.top + dot.height / 2 - rect.top) * scaleY);
      });
    };

    const scheduleLinkUpdate = () => {
      if (linkRafId !== null) return;
      linkRafId = requestAnimationFrame(() => {
        linkRafId = null;
        updateLinks();
      });
    };

    const tick = () => {
      rafId = null;
      if (hidden) return;
      if (!reducedMotion) {
        state.forEach((s) => {
          if (rectState.w > 420) s.angle = (s.angle + s.speed) % 360;
          place(s);
        });
        updateLinks();
        rafId = requestAnimationFrame(tick);
      }
    };

    const onResize = () => {
      measure();
      state.forEach(place);
      scheduleLinkUpdate();
    };

    const resizeObserver = typeof ResizeObserver === "undefined"
      ? null
      : new ResizeObserver(onResize);
    if (resizeObserver) {
      resizeObserver.observe(ecosystem);
      state.forEach((s) => {
        if (s.card) resizeObserver.observe(s.card);
      });
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(onResize);
    }

    const onVisibilityChange = () => {
      hidden = document.hidden;
      if (!hidden && !reducedMotion && rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    state.forEach(place);
    scheduleLinkUpdate();

    const onMouseMove = (e) => {
      if (reducedMotion || rectState.w <= 420) return;
      const rect = ecosystem.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      parallaxX = ((e.clientX - cx) / rect.width) * 24;
      parallaxY = ((e.clientY - cy) / rect.height) * 24;
      if (core) {
        core.style.setProperty("--core-tilt-x", `${(((e.clientY - cy) / rect.height) * -10).toFixed(2)}deg`);
        core.style.setProperty("--core-tilt-y", `${(((e.clientX - cx) / rect.width) * 10).toFixed(2)}deg`);
      }
    };
    const onMouseLeave = () => {
      parallaxX = 0;
      parallaxY = 0;
      if (core) {
        core.style.removeProperty("--core-tilt-x");
        core.style.removeProperty("--core-tilt-y");
      }
    };
    ecosystem.addEventListener("mousemove", onMouseMove);
    ecosystem.addEventListener("mouseleave", onMouseLeave);

    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibilityChange);
    if (!reducedMotion) rafId = requestAnimationFrame(tick);

    return {
      stop: () => {
        cancelAnimationFrame(rafId);
        cancelAnimationFrame(linkRafId);
        window.removeEventListener("resize", onResize);
        document.removeEventListener("visibilitychange", onVisibilityChange);
        ecosystem.removeEventListener("mousemove", onMouseMove);
        ecosystem.removeEventListener("mouseleave", onMouseLeave);
        if (resizeObserver) resizeObserver.disconnect();
      }
    };
  };

  /* ---------- Public ---------- */
  return {
    init,
    renderProjects,
    renderCareerGoals,
    scrollToSection: UI.scrollToSection,
    openProjectModal,
    closeProjectModal,
    state
  };
})();

document.addEventListener("DOMContentLoaded", () => {
  App.init();
});
