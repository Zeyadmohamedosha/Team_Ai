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
const LOAD_FROM_FILES = false;   // false = use the copies inside index.html (always complete, works everywhere)
                                 // true  = fetch /components/*.html (needs Live Server / a web server)
async function loadComponents() {
  const slots = [...document.querySelectorAll("[data-include]")];
  if (!LOAD_FROM_FILES) {                       // unwrap the inline copies, no network involved
    slots.forEach((slot) => slot.replaceWith(...slot.childNodes));
    return;
  }
  await Promise.all(slots.map(async (slot) => {
    try {
      const res = await fetch(slot.dataset.include);
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
      slot.insertAdjacentHTML("beforebegin", await res.text());
      slot.remove();
    } catch (err) {
      console.warn(`Using fallback copy for ${slot.dataset.include} (${err.message})`);
      if (slot.children.length) slot.replaceWith(...slot.childNodes);   // unwrap the fallback
    }
  }));
}

/* 2. Mobile menu ---------------------------------------------------------- */
function initMobileMenu() {
  const button = document.querySelector(".menu-toggle");
  const links = document.querySelector(".nav-links");
  if (!button || !links) return;

  const setOpen = (open) => {
    links.classList.toggle("open", open);
    button.setAttribute("aria-expanded", String(open));
    button.textContent = open ? "✕" : "☰";
  };
  button.addEventListener("click", () => setOpen(!links.classList.contains("open")));
  links.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setTimeout(() => setOpen(false), 180)));  // short delay so the tap highlight is visible
}

/* 3. User menu ---------------------------------------------------------------
   After a successful login, store the user and the menu fills itself:
   localStorage.setItem("teamai_user", JSON.stringify({ name: "...", email: "..." }));
   (optional field: initials, e.g. "ZA") */
const USER_KEY = "teamai_user";
const DEMO_USER = { name: "Zeyad", initials: "ZA", email: "zeyad@example.com" };
const LOGIN_URL = "login.html";   // where Logout sends the user (your sign-in page)

/* Safe storage: some browsers/privacy settings block localStorage.
   Fall back to memory so the menu still works (it just won't persist). */
const memoryStore = {};
const storage = {
  get(key)        { try { return localStorage.getItem(key); } catch { return memoryStore[key] ?? null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { memoryStore[key] = value; } },
  remove(key)     { try { localStorage.removeItem(key); } catch { delete memoryStore[key]; } },
};

function getUser() {
  try { return JSON.parse(storage.get(USER_KEY)); } catch { return null; }
}

function getInitials(user) {
  if (user.initials) return user.initials.toUpperCase();
  const words = user.name.trim().split(/\s+/);
  return (words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2)).toUpperCase();
}

function initUserMenu() {
  const menu = document.getElementById("userMenu");
  const profileBtn = document.getElementById("profileBtn");
  const dropdown = document.getElementById("profileDropdown");
  if (!menu) return;

  const close = () => {
    dropdown.classList.remove("open");
    profileBtn.setAttribute("aria-expanded", "false");
  };

  const render = () => {
    const user = getUser();
    menu.hidden = !user;                 // signed out = no account menu (and no Login button here)
    if (!user) return;
    document.querySelectorAll("[data-user-name]").forEach((el) => (el.textContent = user.name));
    document.querySelectorAll("[data-user-email]").forEach((el) => (el.textContent = user.email));
    document.querySelectorAll("[data-user-initials]").forEach((el) => (el.textContent = getInitials(user)));
  };

  profileBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = dropdown.classList.toggle("open");
    profileBtn.setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("click", (e) => { if (!menu.contains(e.target)) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });

  document.getElementById("logoutBtn").addEventListener("click", (e) => {
    e.preventDefault();
    storage.remove(USER_KEY);
    close();
    render();
    window.location.href = LOGIN_URL;     // leave the site to sign in again
  });

  // Demo only: start signed in. In your real site remove this line; the menu then
  // appears only after your login page saves the user (see the comment above).
  if (!getUser()) storage.set(USER_KEY, JSON.stringify(DEMO_USER)); // demo: start signed in
  render();
}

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
function initScrollEffects() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const header = document.querySelector(".site-header");
  const hero = document.querySelector(".hero");
  const links = [...document.querySelectorAll(".nav-links a[href^='#']")];

  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);

  // [link, section] pairs (links without a matching section, like "Team", are skipped)
  const spy = links.map((a) => [a, document.querySelector(a.getAttribute("href"))]).filter(([, el]) => el);

  let ticking = false;
  const update = () => {
    ticking = false;
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;

    bar.style.setProperty("--p", max > 0 ? Math.min(y / max, 1).toFixed(4) : 0);
    if (header) header.classList.toggle("is-scrolled", y > 10);
    if (hero && !reduce && y < hero.offsetHeight) hero.style.setProperty("--py", Math.min(y * 0.18, 70) + "px");

    if (spy.length) {
      let current = spy[0], best = -Infinity;
      const line = y + 140;
      spy.forEach((pair) => {                       // the section whose top is closest above the line wins
        const top = pair[1].getBoundingClientRect().top + y;
        if (top <= line && top > best) { best = top; current = pair; }
      });
      if (max > 0 && y >= max - 4) current = spy[spy.length - 1];       // bottom of page = last link
      spy.forEach(([a]) => a.classList.toggle("active", a === current[0]));
    }
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
}

/* Start --------------------------------------------------------------------- */
(async function init() {
  await loadComponents();   // everything below needs the components in the DOM
  // Each feature starts on its own, so one failure can never stop the others.
  [initMobileMenu, initUserMenu, initNewsletter, initViewAll, initBackToTop, initScrollReveal, initScrollEffects]
    .forEach((start) => {
      try { start(); } catch (err) { console.error(`${start.name} failed:`, err); }
    });
})();
