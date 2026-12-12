/* ========================================
   PORTFOLIO V3.2 — ANIMATIONS.JS
   GSAP Animations: Intro, Hero, Reveal, Timeline
   Fixed: Function hoisting, intro safety, content visibility
   ======================================== */

const Animations = (() => {
  const state = {
    isIntro: true,
    introCompleted: false,
    titleRotationTl: null,
    gsapReady: false,
    revealInstances: [],
    introTimeout: null,
    heroAnimStarted: false
  };

  const els = {};
  let introTl = null;

  /* ---------- Helper Functions (defined FIRST for hoisting) ---------- */

  const setContentVisible = (visible) => {
    const items = document.querySelectorAll(".reveal-item");
    items.forEach(el => {
      if (visible) {
        el.style.opacity = "1";
        el.style.transform = "none";
        el.style.visibility = "visible";
      } else {
        el.style.opacity = "0";
        el.style.visibility = "hidden";
      }
    });

    const heroElements = document.querySelectorAll(
      ".hero-badge, .hero-name, .hero-slogan, .hero-intro, .hero-meta, .hero-actions, .hero-social, .hero-visual"
    );
    heroElements.forEach(el => {
      if (visible) {
        el.style.opacity = "1";
        el.style.transform = "none";
      } else {
        el.style.opacity = "0";
      }
    });
  };

  const cache = () => {
    Object.assign(els, {
      intro: document.getElementById("intro"),
      skipIntro: document.getElementById("skip-intro"),
      body: document.body
    });
  };

  const bindSkipButton = () => {
    if (els.skipIntro) {
      els.skipIntro.addEventListener("click", forceFinishIntro);
      els.skipIntro.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          forceFinishIntro();
        }
      });
    }
  };

  const forceFinishIntro = () => {
    if (introTl) {
      introTl.kill();
      introTl = null;
    }
    if (state.introTimeout) {
      clearTimeout(state.introTimeout);
      state.introTimeout = null;
    }
    finishIntro();
  };

  const initGsapAndIntro = () => {
    // Default: make content visible (progressive enhancement)
    setContentVisible(true);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    state.gsapReady = !reducedMotion && !window.gsapLoadFailed && typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined";
    window.gsapReady = state.gsapReady;

    if (reducedMotion) {
      applyNoGsapFallback();
      return;
    }

    // Storage can be unavailable in privacy-restricted browser contexts.
    let introSeen = false;
    try {
      introSeen = sessionStorage.getItem("portfolio-intro-seen") === "1";
    } catch (e) {
      // Continue with the intro when storage is unavailable.
    }
    if (introSeen) {
      setContentVisible(true);
      finishIntro();
      return;
    }

    // GSAP check
    const checkGsap = () => {
      return !window.gsapLoadFailed && typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined";
    };

    if (checkGsap() && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      state.gsapReady = true;
      window.gsapReady = true;
      gsap.registerPlugin(ScrollTrigger);
      // Show intro when GSAP is ready
      if (els.intro) els.intro.classList.add("intro-visible");
      // Mark reveal items for GSAP animation
      document.querySelectorAll(".reveal-item").forEach(el => el.classList.add("gsap-ready"));
      // Reset default visibility since GSAP will handle it
      setContentVisible(false);
      initIntro();
    } else {
      // Wait for GSAP with timeout
      state.introTimeout = setTimeout(() => {
        if (!state.gsapReady && checkGsap()) {
          state.gsapReady = true;
          window.gsapReady = true;
          gsap.registerPlugin(ScrollTrigger);
          setContentVisible(false);
          initIntro();
        } else if (!state.gsapReady) {
          // GSAP failed to load - use fallback
          window.gsapReady = false;
          applyNoGsapFallback();
        }
      }, 2000); // 2 second max wait as specified
    }
  };

  const applyNoGsapFallback = () => {
    state.gsapReady = false;
    window.gsapReady = false;
    setContentVisible(true);
    finishIntro();
  };

  /* ---------- Intro ---------- */
  const initIntro = () => {
    if (!state.gsapReady) {
      finishIntro();
      return;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      finishIntro();
      return;
    }

    const monoLine = document.querySelector(".mono-line");

    // Check elements exist
    if (!monoLine || !els.intro) {
      finishIntro();
      return;
    }

    // 2 saniyelik bağımsız güvenlik mekanizması: intro asla ekranda takılmasın
    state.introTimeout = setTimeout(() => {
      forceFinishIntro();
    }, 2000);

    try {
      introTl = gsap.timeline({
        onComplete: () => {
          if (state.introCompleted) return;
          finishIntro();
        }
      });

      // Toplam intro süresi maksimum 1,5 saniye
      introTl
        .to(monoLine, {
          strokeDashoffset: 0,
          duration: 0.42,
          ease: "power2.out"
        })
        .to(".intro-overlay", { scaleX: 0, transformOrigin: "right center", duration: 0.3, ease: "power3.inOut" }, "-=0.06")
        .to(els.intro, {
          opacity: 0,
          duration: 0.26,
          ease: "power2.inOut",
          onComplete: () => {
            if (els.intro) els.intro.classList.add("intro-fade-out");
          }
        }, "-=0.16");
    } catch (e) {
      // GSAP hata verdiğinde overlay ekranda kalmasın
      console.warn("[Portfolio] Intro animation error:", e);
      forceFinishIntro();
    }
  };

  const finishIntro = () => {
    if (state.introCompleted) return;
    state.introCompleted = true;
    state.isIntro = false;

    if (introTl) {
      introTl.kill();
      introTl = null;
    }
    if (state.introTimeout) {
      clearTimeout(state.introTimeout);
      state.introTimeout = null;
    }

    if (els.intro) {
      els.intro.classList.remove("intro-visible");
      els.intro.classList.add("intro-fade-out");
      els.intro.style.pointerEvents = "none";
    }
    if (els.body) {
      els.body.classList.remove("intro-active");
    }
    document.documentElement.classList.remove("intro-pending", "intro-skip");

    // Intro bu oturum için göründü olarak işaretle (yeniden ziyarette gösterme)
    try {
      sessionStorage.setItem("portfolio-intro-seen", "1");
    } catch (e) {
      // Storage blocked - ignore
    }

    // Start hero animations immediately after intro (exactly once)
    if (!state.heroAnimStarted) {
      state.heroAnimStarted = true;
      initHeroAnimations();
    }
  };

  /* ---------- Hero Animations ---------- */
  const initHeroAnimations = () => {
    if (!state.gsapReady) {
      setContentVisible(true);
      initTitleRotation();
      return;
    }

    const heroTimeline = gsap.timeline({ defaults: { ease: "power3.out" } });
    heroTimeline
      .fromTo(".hero-badge", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.55 })
      .fromTo(".hero-name", { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.75 }, "-=0.2")
      .fromTo(".hero-title-wrap", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.55 }, "-=0.3")
      .fromTo(".hero-slogan", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.55 }, "-=0.25")
      .fromTo(".hero-intro", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6 }, "-=0.25")
      .fromTo(".hero-meta", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45 }, "-=0.25")
      .fromTo(".hero-actions", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5 }, "-=0.2")
      .fromTo(".hero-actions .btn", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.1 }, "-=0.2")
      .fromTo(".hero-social", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4 }, "-=0.2")
      .fromTo(".hero-social .social-link", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.1 }, "-=0.2")
      .fromTo(".hero-visual", { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.9 }, 0.25);

    initHeroSplitText();
    initTitleRotation();
  };

  /* ---------- Hero Split Text ---------- */
  const initHeroSplitText = () => {
    const nameEl = document.querySelector(".hero-name");
    if (!nameEl || nameEl.dataset.splitDone) return;
    const text = nameEl.textContent.trim();
    const lastSpace = text.lastIndexOf(" ");
    if (lastSpace === -1) return;
    const first = text.slice(0, lastSpace);
    const last = text.slice(lastSpace + 1);
    const chars = (str) => Array.from(str, (ch) => `<span class="char">${ch === " " ? "\u00A0" : ch}</span>`).join("");
    nameEl.innerHTML = `<span class="name-part">${chars(first)}</span> <span class="name-part hero-name-surname">${chars(last)}</span>`;
    nameEl.dataset.splitDone = "1";

    const charEls = nameEl.querySelectorAll(".char");
    gsap.fromTo(charEls,
      { y: 120, opacity: 0 },
      {
        y: 0, opacity: 1,
        duration: 0.5,
        ease: "power3.out",
        stagger: 0.03,
        delay: 0.35
      }
    );
  };

  /* ---------- Title Rotation ---------- */
  const initTitleRotation = () => {
    const words = document.querySelectorAll(".mask-word");
    if (words.length === 0) return;

    // Get translations - window.TRANSLATIONS is defined in translations.js
    const lang = (window.UI && UI.state && UI.state.lang) ? UI.state.lang : "tr";
    const t = window.TRANSLATIONS && window.TRANSLATIONS[lang];
    const keys = ["titleWord1", "titleWord2", "titleWord3", "titleWord4", "titleWord5"];

    words.forEach((w, i) => {
      const val = t && t.home && t.home[keys[i]];
      if (val) w.textContent = val;
    });

    if (state.titleRotationTl) {
      clearInterval(state.titleRotationTl);
      state.titleRotationTl = null;
    }

    // Set initial state - only first word visible
    words.forEach((w, i) => {
      w.classList.toggle("active", i === 0);
    });

    // CSS handles the visual cycle and keeps a title visible if animation scripts fail.
  };

  const killTitleRotation = () => {
    if (state.titleRotationTl) {
      clearInterval(state.titleRotationTl);
      state.titleRotationTl = null;
    }
  };

  /* ---------- Reveal Animations ---------- */
  const initRevealAnimations = () => {
    state.revealInstances.forEach(instance => instance.kill());
    state.revealInstances = [];

    if (!state.gsapReady) {
      setContentVisible(true);
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const revealItems = gsap.utils.toArray(".reveal-item");

    revealItems.forEach((item) => {
      const delay = parseFloat(item.style.getPropertyValue("--reveal-delay")) || 0;
      const revealType = item.dataset.reveal || "fade-up";
      const fromY = revealType === "fade-up" ? 40 : 0;
      const fromX = revealType === "slide-reveal" ? -40 : 0;
      const fromScale = revealType === "scale-reveal" ? 0.9 : 1;

      const instance = gsap.fromTo(item,
        { opacity: 0, y: fromY, x: fromX, scale: fromScale, visibility: "hidden" },
        {
          opacity: 1, y: 0, x: 0, scale: 1, visibility: "visible",
          duration: 0.8, delay: delay, ease: "power3.out",
          scrollTrigger: {
            trigger: item,
            start: "top 85%",
            end: "bottom 60%",
            toggleActions: "play none none none",
            once: true
          }
        }
      );
      state.revealInstances.push(instance);
    });
  };

  /* ---------- Timeline Animation ---------- */
  const initTimelineAnimation = () => {
    if (!state.gsapReady) return;

    const lineFill = document.querySelector(".line-fill");
    if (!lineFill) return;

    gsap.registerPlugin(ScrollTrigger);

    ScrollTrigger.create({
      trigger: ".timeline-item",
      start: "top 80%",
      onEnter: () => {
        gsap.to(lineFill, { strokeDashoffset: 0, duration: 1.5, ease: "power2.out" });
      },
      once: true
    });

    const marker = document.querySelector(".timeline-marker");
    if (marker) {
      ScrollTrigger.create({
        trigger: ".timeline-item",
        start: "top 70%",
        end: "bottom 30%",
        onEnter: () => {
          marker.style.backgroundColor = "var(--accent)";
          marker.style.boxShadow = "0 0 0 4px rgba(var(--accent-1-rgb), 0.3)";
        },
        onEnterBack: () => {
          marker.style.backgroundColor = "var(--accent)";
          marker.style.boxShadow = "0 0 0 4px rgba(var(--accent-1-rgb), 0.3)";
        },
        onLeave: () => {
          marker.style.backgroundColor = "";
          marker.style.boxShadow = "";
        },
        onLeaveBack: () => {
          marker.style.backgroundColor = "";
          marker.style.boxShadow = "";
        }
      });
    }
  };

  /* ---------- Sayaç Animasyonları ---------- */
  const animateCounter = (el) => {
    const target = parseFloat(el.dataset.counter) || 0;
    const suffixTr = el.dataset.counterSuffixTr || "";
    const suffixEn = el.dataset.counterSuffixEn || "";
    const suffix = document.documentElement.lang === "en" ? suffixEn : suffixTr;
    const duration = 0.8;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / (duration * 1000), 1);
      const ease = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.floor(target * ease) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const initCounters = () => {
    const counters = document.querySelectorAll("[data-counter]");
    if (counters.length === 0) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          io.unobserve(entry.target);
          animateCounter(entry.target);
        }
      });
    }, { threshold: 0.45 });
    counters.forEach((c) => io.observe(c));
  };

  const initFooterAnimation = () => {
    const footer = document.querySelector(".footer");
    if (!footer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      footer.classList.add("footer-visible");
      observer.disconnect();
    }, { threshold: 0.1 });
    observer.observe(footer);
  };

  /* ---------- Module init ---------- */
  const init = () => {
    cache();
    bindSkipButton();
    initFooterAnimation();
    initGsapAndIntro();
  };

  /* ---------- Public ---------- */
  return {
    init,
    initIntro,
    initHeroAnimations,
    initRevealAnimations,
    initTimelineAnimation,
    initTitleRotation,
    killTitleRotation,
    finishIntro,
    initCounters,
    state
  };
})();

window.Animations = Animations;
