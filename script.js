(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Year ---------- */
  const yearEl = document.querySelector("[data-year]");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Mobile nav ---------- */
  const navToggle = document.querySelector("[data-nav-toggle]");
  const navMenu = document.querySelector("[data-nav-menu]");

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const open = navMenu.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll("[data-reveal]");
  revealEls.forEach((el) => {
    const d = el.getAttribute("data-reveal-delay");
    if (d) el.style.setProperty("--reveal-delay", `${d}ms`);
  });

  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Parallax (subtle) ---------- */
  const orbs = document.querySelectorAll(".gradient-orb");
  if (!prefersReducedMotion && orbs.length) {
    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const y = window.scrollY;
          orbs.forEach((orb, i) => {
            const factor = (i + 1) * 0.04;
            orb.style.transform = `translate3d(0, ${y * factor}px, 0)`;
          });
          ticking = false;
        });
      },
      { passive: true }
    );
  }

  /* ---------- Starfield ---------- */
  const canvas = document.getElementById("starfield");
  if (canvas && canvas.getContext && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    let stars = [];
    let w = 0;
    let h = 0;
    let raf = 0;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      const count = Math.min(160, Math.floor((w * h) / 14000));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.2 + 0.2,
        a: Math.random() * Math.PI * 2,
        s: 0.3 + Math.random() * 0.8,
      }));
    }

    function frame() {
      ctx.clearRect(0, 0, w, h);
      stars.forEach((st) => {
        st.a += 0.012 * st.s;
        const tw = 0.35 + Math.sin(st.a) * 0.35;
        ctx.fillStyle = `rgba(245,243,255,${tw})`;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      });
      raf = requestAnimationFrame(frame);
    }

    resize();
    frame();
    window.addEventListener("resize", resize);

    document.addEventListener(
      "visibilitychange",
      () => {
        if (document.hidden) cancelAnimationFrame(raf);
        else frame();
      },
      { passive: true }
    );
  }

  /* ---------- Zodiac cards ---------- */
  const zodiac = [
    { name: "Aries", glyph: "♈", dates: "Mar 21 – Apr 19", text: "Momentum returns—name one brave yes, and protect your peace while you build." },
    { name: "Taurus", glyph: "♉", dates: "Apr 20 – May 20", text: "Stability sweetens when you simplify. A financial or values conversation opens doors." },
    { name: "Gemini", glyph: "♊", dates: "May 21 – Jun 20", text: "Ideas sparkle; choose depth over distraction. A message could shift the whole week." },
    { name: "Cancer", glyph: "♋", dates: "Jun 21 – Jul 22", text: "Home and heart ask for honesty. Nurture yourself first—the ripple heals everyone." },
    { name: "Leo", glyph: "♌", dates: "Jul 23 – Aug 22", text: "Visibility suits you now, but refine the story. Lead with warmth, not volume." },
    { name: "Virgo", glyph: "♍", dates: "Aug 23 – Sep 22", text: "Systems support magic. Edit your calendar like a sacred text—space is success." },
    { name: "Libra", glyph: "♎", dates: "Sep 23 – Oct 22", text: "Balance is an active practice. Choose harmony that still honors your truth." },
    { name: "Scorpio", glyph: "♏", dates: "Oct 23 – Nov 21", text: "Intimacy deepens where secrecy ends. A transformation is quieter—and truer—than drama." },
    { name: "Sagittarius", glyph: "♐", dates: "Nov 22 – Dec 21", text: "Adventure calls through learning. Say yes to a mentor, map, or meaningful detour." },
    { name: "Capricorn", glyph: "♑", dates: "Dec 22 – Jan 19", text: "Ambition aligns with integrity. One disciplined step today outshines ten rushed ones." },
    { name: "Aquarius", glyph: "♒", dates: "Jan 20 – Feb 18", text: "Community genius sparks. Share the vision, invite co-creation, keep boundaries luminous." },
    { name: "Pisces", glyph: "♓", dates: "Feb 19 – Mar 20", text: "Dreams deliver clues—journal the symbols. Compassion flows; ground it in gentle action." },
  ];

  const grid = document.getElementById("zodiac-grid");
  if (grid) {
    grid.innerHTML = zodiac
      .map(
        (z) => `
      <article class="zodiac-card glass-card" data-reveal>
        <div class="zodiac-card__top">
          <span class="zodiac-card__glyph" aria-hidden="true">${z.glyph}</span>
          <div>
            <h3>${z.name}</h3>
            <p class="zodiac-card__dates">${z.dates}</p>
          </div>
        </div>
        <p>${z.text}</p>
        <a href="#book">Read More</a>
      </article>
    `
      )
      .join("");

    if ("IntersectionObserver" in window && !prefersReducedMotion) {
      const io2 = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io2.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.1 }
      );
      grid.querySelectorAll("[data-reveal]").forEach((el) => io2.observe(el));
    } else {
      grid.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-visible"));
    }
  }

  /* ---------- Forms ---------- */
  const bookingForm = document.getElementById("booking-form");
  const bookingNote = document.querySelector("[data-form-note]");

  if (bookingForm && bookingNote) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!bookingForm.reportValidity()) return;
      bookingNote.hidden = false;
      bookingNote.textContent = "Thank you—your request is received. We will reply within two business days with available times.";
      bookingForm.reset();
    });
  }

  const newsForm = document.getElementById("newsletter-form");
  if (newsForm) {
    newsForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = newsForm.querySelector('input[type="email"]');
      if (input && input.checkValidity()) {
        newsForm.reset();
        input.placeholder = "You are on the list ✦";
      }
    });
  }
})();
