/* ========================================
   PORTFOLIO V3.1 — UI.JS
   User Interface Interactions
   Theme, Language, Mobile Menu, Cursor, Buttons
   Fixed: Global exports, language callback, proper exposure
   ======================================== */

const UI = (() => {
  const readStorage = (key, fallback) => {
    try {
      const value = localStorage.getItem(key);
      return value || fallback;
    } catch (e) {
      return fallback;
    }
  };

  const writeStorage = (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      // Storage blocked - continue with safe defaults
    }
  };

  const state = {
    lang: readStorage("portfolio-lang", "tr"),
    theme: readStorage("portfolio-theme", "dark"),
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    isMobile: /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
  };

  const els = {};
  let mouseX = 0;
  let mouseY = 0;
  let langChangeCallback = null;
  let themeChangeCallback = null;
  let themeChangeTimeout = null;
  let accentRgb = "139, 92, 246";

  const cache = () => {
    Object.assign(els, {
      html: document.documentElement,
      body: document.body,
      themeToggle: document.getElementById("theme-toggle"),
      langToggle: document.getElementById("lang-toggle"),
      themeToggleMobile: document.getElementById("theme-toggle-mobile"),
      langToggleMobile: document.getElementById("lang-toggle-mobile"),
      mobileMenuBtn: document.getElementById("mobile-menu-btn"),
      mobileMenu: document.getElementById("mobile-menu"),
      navLinks: document.querySelectorAll(".nav-link"),
      mobileNavLinks: document.querySelectorAll(".mobile-nav-link"),
      cursorDot: document.querySelector(".cursor-dot"),
      cursorOutline: document.querySelector(".cursor-outline"),
      spotlight: document.querySelector(".spotlight"),
      aboutSpotlight: document.querySelector(".about-spotlight"),
      techSpotlight: document.querySelector(".tech-spotlight"),
      scrollProgressBar: document.querySelector(".scroll-progress-bar"),
      scrollTop: document.getElementById("scroll-top")
    });
  };

  const init = (callbacks = {}) => {
    cache();
    accentRgb = getComputedStyle(els.html).getPropertyValue("--accent-1-rgb").trim() || accentRgb;
    langChangeCallback = callbacks.onLangChange || null;
    themeChangeCallback = callbacks.onThemeChange || null;
    applyTheme();
    applyLang();
    bindThemeEvents();
    bindLangEvents();
    bindMobileMenu();
    bindNavLinks();
    initCustomCursor();
    initMagneticButtons();
    initCardTilt();
    initScrollProgress();
    initScrollTop();
  };

  /* ---------- Theme ---------- */
  const bindThemeEvents = () => {
    [els.themeToggle, els.themeToggleMobile].forEach(btn => {
      if (btn) btn.addEventListener("click", event => toggleTheme(event.currentTarget));
    });
  };

  const toggleTheme = () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    writeStorage("portfolio-theme", state.theme);

    if (themeChangeTimeout) {
      window.clearTimeout(themeChangeTimeout);
      themeChangeTimeout = null;
    }

    if (!state.reducedMotion) els.html.classList.add("theme-changing");
    applyTheme();
    if (themeChangeCallback) themeChangeCallback(state.theme);

    if (!state.reducedMotion) {
      themeChangeTimeout = window.setTimeout(() => {
        els.html.classList.remove("theme-changing");
        themeChangeTimeout = null;
      }, 220);
    }
  };

  const applyTheme = () => {
    els.html.setAttribute("data-theme", state.theme);

    const setIcons = (toggle) => {
      if (!toggle) return;
      const sun = toggle.querySelector(".icon-sun");
      const moon = toggle.querySelector(".icon-moon");
      if (sun && moon) {
        sun.style.display = state.theme === "light" ? "block" : "none";
        moon.style.display = state.theme === "dark" ? "block" : "none";
      }
    };
    setIcons(els.themeToggle);
    setIcons(els.themeToggleMobile);

    const t = window.TRANSLATIONS && window.TRANSLATIONS[state.lang];
    const nav = t && t.nav;
    const label = nav
      ? (state.theme === "dark" ? nav.themeToLight : nav.themeToDark)
      : (state.theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
    [els.themeToggle, els.themeToggleMobile].forEach(btn => {
      if (!btn) return;
      btn.setAttribute("aria-checked", state.theme === "dark" ? "false" : "true");
      btn.setAttribute("aria-label", label);
      btn.setAttribute("title", label);
    });
  };

  /* ---------- Language ---------- */
  const bindLangEvents = () => {
    [els.langToggle, els.langToggleMobile].forEach(btn => {
      if (btn) btn.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        toggleLang();
      });
    });
  };

  const toggleLang = () => {
    state.lang = state.lang === "tr" ? "en" : "tr";
    writeStorage("portfolio-lang", state.lang);
    applyLang();
    if (langChangeCallback) langChangeCallback(state.lang);
  };

  const applyLang = () => {
    els.html.setAttribute("lang", state.lang);
    const t = window.TRANSLATIONS && window.TRANSLATIONS[state.lang];
    if (!t) return;

    // Update text-only elements (data-tr) - these don't contain SVGs
    document.querySelectorAll("[data-tr]").forEach(el => {
      const key = el.dataset.tr;
      const parts = key.split(".");
      let value = t;
      for (const part of parts) {
        value = value[part];
        if (!value) break;
      }
      if (typeof value === "string") {
        el.textContent = value;
      }
    });

    document.querySelectorAll("[data-tr-aria-label]").forEach(el => {
      const parts = el.dataset.trAriaLabel.split(".");
      let value = t;
      for (const part of parts) {
        value = value && value[part];
      }
      if (typeof value === "string") el.setAttribute("aria-label", value);
    });

    const responsibilities = t.experience && t.experience.responsibilities;
    if (responsibilities) {
      document.querySelectorAll(".timeline-responsibilities li").forEach((el, index) => {
        if (responsibilities[index]) el.textContent = responsibilities[index];
      });
    }

    // Update text-only spans inside buttons with SVGs (data-text-content)
    // This prevents wiping SVG icons inside buttons
    document.querySelectorAll("[data-text-content]").forEach(el => {
      const key = el.dataset.textContent;
      const parts = key.split(".");
      let value = t;
      for (const part of parts) {
        value = value[part];
        if (!value) break;
      }
      if (typeof value === "string") {
        el.textContent = value;
      }
    });

    // Update lang label buttons
    const updateLabel = (btn) => {
      if (!btn) return;
      const label = btn.querySelector(".lang-label");
      if (label) label.textContent = state.lang === "tr" ? "TR" : "EN";
      const nav = t.nav || {};
      btn.setAttribute("aria-label", state.lang === "tr" ? nav.switchToEnglish : nav.switchToTurkish);
      btn.setAttribute("title", nav.changeLanguage || "");
    };
    updateLabel(els.langToggle);
    updateLabel(els.langToggleMobile);
  };

  /* ---------- Mobile Menu ---------- */
  const bindMobileMenu = () => {
    if (!els.mobileMenuBtn || !els.mobileMenu) return;

    els.mobileMenuBtn.addEventListener("click", toggleMobileMenu);

    els.mobileNavLinks.forEach(link => {
      link.addEventListener("click", (e) => {
        const id = e.currentTarget.dataset.section;
        if (id) {
          closeMobileMenu();
          scrollToSection(id);
        }
      });
    });
  };

  const toggleMobileMenu = () => {
    const open = els.mobileMenu.classList.toggle("open");
    els.mobileMenuBtn.setAttribute("aria-expanded", open);
    const t = window.TRANSLATIONS && window.TRANSLATIONS[state.lang];
    if (t && t.nav) els.mobileMenuBtn.setAttribute("aria-label", open ? t.nav.menuClose : t.nav.menuOpen);
    const spans = els.mobileMenuBtn.querySelectorAll("span");
    if (open) {
      spans[0].style.transform = "rotate(45deg) translate(5px, 5px)";
      spans[1].style.opacity = "0";
      spans[2].style.transform = "rotate(-45deg) translate(5px, -5px)";
    } else {
      spans[0].style.transform = "none";
      spans[1].style.opacity = "1";
      spans[2].style.transform = "none";
    }
  };

  const closeMobileMenu = () => {
    if (!els.mobileMenu) return;
    els.mobileMenu.classList.remove("open");
    els.mobileMenuBtn.setAttribute("aria-expanded", "false");
    const t = window.TRANSLATIONS && window.TRANSLATIONS[state.lang];
    if (t && t.nav) els.mobileMenuBtn.setAttribute("aria-label", t.nav.menuOpen);
    const spans = els.mobileMenuBtn.querySelectorAll("span");
    spans[0].style.transform = "none";
    spans[1].style.opacity = "1";
    spans[2].style.transform = "none";
  };

  const bindNavLinks = () => {
    els.navLinks.forEach(link => {
      link.addEventListener("click", (e) => {
        const id = e.currentTarget.dataset.section;
        if (id) {
          e.preventDefault();
          closeMobileMenu();
          scrollToSection(id);
        }
      });
    });
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const headerHeight = 72;
    const top = el.offsetTop - headerHeight;
    window.scrollTo({ top, behavior: "smooth" });
    closeMobileMenu();
  };

  /* ---------- Custom Cursor ---------- */
  const initCustomCursor = () => {
    if (state.reducedMotion || state.isMobile || !window.matchMedia("(pointer: fine)").matches) return;
    if (!els.cursorDot || !els.cursorOutline) return;
    let ringX = window.innerWidth / 2;
    let ringY = window.innerHeight / 2;
    let targetX = ringX;
    let targetY = ringY;
    let frame = 0;
    let lastX = targetX;
    let lastY = targetY;

    const animateRing = () => {
      if (document.hidden) { frame = 0; return; }
      ringX += (targetX - ringX) * 0.18;
      ringY += (targetY - ringY) * 0.18;
      const velocity = Math.min(Math.hypot(targetX - lastX, targetY - lastY) / 35, 0.35);
      els.cursorOutline.style.left = `${ringX}px`;
      els.cursorOutline.style.top = `${ringY}px`;
      els.cursorOutline.style.setProperty("--cursor-stretch", (1 + velocity).toFixed(2));
      lastX = targetX;
      lastY = targetY;
      frame = requestAnimationFrame(animateRing);
    };
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && !frame) frame = requestAnimationFrame(animateRing);
    });

    const updateCursor = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!document.body.classList.contains("cursor-active")) document.body.classList.add("cursor-active");
      targetX = mouseX;
      targetY = mouseY;
      els.cursorDot.style.left = `${mouseX}px`;
      els.cursorDot.style.top = `${mouseY}px`;
      if (!frame) frame = requestAnimationFrame(animateRing);

      if (els.spotlight) {
        const xPct = (mouseX / window.innerWidth) * 100;
        const yPct = (mouseY / window.innerHeight) * 100;
        els.spotlight.style.background = `radial-gradient(600px circle at ${xPct}% ${yPct}%, rgba(${accentRgb}, 0.15), transparent 40%)`;
      }
      if (els.aboutSpotlight) {
        const xPct = (mouseX / window.innerWidth) * 100;
        const yPct = (mouseY / window.innerHeight) * 100;
        els.aboutSpotlight.style.background = `radial-gradient(500px circle at ${xPct}% ${yPct}%, rgba(${accentRgb}, 0.1), transparent 40%)`;
      }
      if (els.techSpotlight) {
        const xPct = (mouseX / window.innerWidth) * 100;
        const yPct = (mouseY / window.innerHeight) * 100;
        els.techSpotlight.style.background = `radial-gradient(650px circle at ${xPct}% ${yPct}%, rgba(${accentRgb}, 0.18), transparent 50%)`;
      }
    };

    document.addEventListener("mousemove", updateCursor);

    document.addEventListener("pointerdown", (event) => {
      els.cursorOutline.classList.add("cursor-pressed");
      const ripple = document.createElement("span");
      ripple.className = "cursor-ripple";
      ripple.style.left = `${event.clientX}px`;
      ripple.style.top = `${event.clientY}px`;
      document.body.appendChild(ripple);
      ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
    });
    document.addEventListener("pointerup", () => els.cursorOutline.classList.remove("cursor-pressed"));

    const interactables = document.querySelectorAll("a, button, .btn, .skill-item, .filter-btn, .project-card, .career-card");
    interactables.forEach(el => {
      el.addEventListener("mouseenter", () => {
        els.cursorOutline.classList.add("cursor-hover");
        if (el.closest(".project-card")) els.cursorOutline.classList.add("cursor-view");
      });
      el.addEventListener("mouseleave", () => {
        els.cursorOutline.classList.remove("cursor-hover", "cursor-view");
      });
    });
  };

  /* ---------- Magnetic Buttons ---------- */
  const initMagneticButtons = () => {
    if (state.reducedMotion || state.isMobile) return;
    const magnets = document.querySelectorAll(".btn, .btn-icon, .filter-btn, .theme-toggle, .lang-toggle");
    magnets.forEach(magnet => {
      magnet.addEventListener("mousemove", (e) => {
        const rect = magnet.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        magnet.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
      });
      magnet.addEventListener("mouseleave", () => {
        magnet.style.transform = "translate(0, 0)";
      });
    });
  };

  /* ---------- Kart 3D Efekti ve Işık Fırçası ---------- */
  const initCardTilt = () => {
    if (state.reducedMotion || state.isMobile) return;
    const tilts = document.querySelectorAll("[data-tilt], .tilt-item");
    tilts.forEach(el => {
      const update = (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const ry = ((x / rect.width) - 0.5) * 6;
        const rx = ((y / rect.height) - 0.5) * -6;
        el.style.transition = "none";
        el.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
        el.style.setProperty("--card-mx", `${(x / rect.width) * 100}%`);
        el.style.setProperty("--card-my", `${(y / rect.height) * 100}%`);
      };
      el.addEventListener("mousemove", update);
      el.addEventListener("mouseleave", () => {
        el.style.transition = "";
        el.style.transform = "";
        el.style.removeProperty("--card-mx");
        el.style.removeProperty("--card-my");
      });
    });
  };

  /* ---------- Scroll Progress ---------- */
  const initScrollProgress = () => {
    const update = () => {
      const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
      const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scrolled = height ? (winScroll / height) * 100 : 0;
      if (els.scrollProgressBar) {
        els.scrollProgressBar.style.width = `${scrolled}%`;
      }
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
  };

  /* ---------- Scroll Top ---------- */
  const initScrollTop = () => {
    if (!els.scrollTop) return;

    const toggle = () => {
      if (window.scrollY > 300) {
        els.scrollTop.classList.add("visible");
      } else {
        els.scrollTop.classList.remove("visible");
      }
    };
    toggle();
    window.addEventListener("scroll", toggle, { passive: true });

    els.scrollTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  };

  /* ---------- Public API ---------- */
  const publicAPI = {
    init,
    state,
    closeMobileMenu,
    applyLang,
    applyTheme,
    scrollToSection
  };

  // Expose globally for other modules
  window.UI = publicAPI;
  window.scrollToSection = scrollToSection;

  return publicAPI;
})();
