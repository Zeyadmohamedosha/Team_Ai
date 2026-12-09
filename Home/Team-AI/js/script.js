/* ==========================================================================
   Team AI — script.js
   1. Component loader   2. Mobile menu   3. User menu   4. Newsletter
   5. View-all button    6. Back to top   7. Scroll reveal   8. Scroll effects
   ========================================================================== */

/* 1. Component loader -------------------------------------------------------
   Replaces every <div data-include="components/x.html"> with that file's HTML.
   - With a web server (Live Server / python -m http.server): the file in
     /components is fetched, so edits to components show up immediately.
   - Opened by double-click (file://): browsers block fetch(), so the fallback
     copy written inside the slot in index.html is used instead. */
                                 // true  = fetch /components/*.html (needs Live Server / a web server)

/* 3. User menu ---------------------------------------------------------------
   After a successful login, store the user and the menu fills itself:
   localStorage.setItem("teamai_user_v2", JSON.stringify({ name: "...", email: "..." }));
   (optional field: initials, e.g. "ZA") */

/* 4. Newsletter ------------------------------------------------------------- */
function initNewsletter() {
  const form = document.getElementById("newsletter");
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = form.querySelector("input").value.trim();
    document.getElementById("formMessage").textContent =
      `Thanks! ${email} has been added to the demo newsletter.`;
    form.reset();
  });
}

/* 5. "View All Tools" button ----------------------------------------------- */
function initViewAll() {
  const btn = document.getElementById("viewAll");
  if (!btn) return;
  btn.addEventListener("click", () => {
    document.querySelector(".tools-grid").scrollIntoView({ behavior: "smooth", block: "center" });
  });
}

/* 6. Back to top ------------------------------------------------------------ */
function initBackToTop() {
  document.querySelectorAll(".back-top").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
}

/* 7. Scroll reveal ------------------------------------------------------------
   [data-reveal] animates in when it enters the screen. data-reveal="up|left|right|zoom|fade".
   Children of [data-stagger="N"] appear one after another (N = columns per row). */
function initScrollReveal() {
  const tag = (el, kind) => { if (el && !el.hasAttribute("data-reveal")) el.setAttribute("data-reveal", kind); };

  // choose the animation style for each group
  const groups = [
    [".feature-strip",  "up"],
    [".why-grid",       "zoom"],
    [".tools-grid",     "up"],
    [".footer-main",    "up"],
  ];
  groups.forEach(([sel, kind]) => {
    const group = document.querySelector(sel);
    if (!group) return;
    const cols = parseInt(group.dataset.stagger, 10) || 4;
    [...group.children].forEach((child, i) => {
      tag(child, kind);
      child.style.setProperty("--i", i % cols);
    });
  });

  // anything else already marked data-stagger in the HTML
  document.querySelectorAll("[data-stagger]").forEach((group) => {
    const cols = parseInt(group.dataset.stagger, 10) || 4;
    [...group.children].forEach((child, i) => {
      tag(child, "up");
      if (!child.style.getPropertyValue("--i")) child.style.setProperty("--i", i % cols);
    });
  });

  // section headings, the button and the footer bottom bar
  document.querySelectorAll(".section-heading").forEach((el) => tag(el, "up"));
  tag(document.getElementById("viewAll"), "zoom");
  tag(document.querySelector(".footer-bottom"), "fade");

  const items = document.querySelectorAll("[data-reveal]");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  items.forEach((el) => observer.observe(el));
}

/* 8. Scroll effects -----------------------------------------------------------
   - progress bar at the top of the page
   - header gets a shadow once you scroll
   - hero background moves slower than the page (parallax)
   - the current section is highlighted in the navbar */
function initHomeScroll() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = document.querySelector(".hero");

  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);

  let ticking = false;
  const update = () => {
    ticking = false;
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;

    bar.style.setProperty("--p", max > 0 ? Math.min(y / max, 1).toFixed(4) : 0);
    if (hero && !reduce && y < hero.offsetHeight) hero.style.setProperty("--py", Math.min(y * 0.18, 70) + "px");
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
}

/* Start --------------------------------------------------------------------- */
(function init() {
  // Each feature starts on its own, so one failure can never stop the others.
  [initNewsletter, initViewAll, initBackToTop, initScrollReveal, initHomeScroll]
    .forEach((start) => {
      try { start(); } catch (err) { console.error(`${start.name} failed:`, err); }
    });
})();