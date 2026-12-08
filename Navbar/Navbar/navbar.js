/* ==========================================================================
   Team AI — navbar.js  (standalone)
   1. Mobile menu   2. User menu (dropdown + login/logout)   3. Scroll effects
   ========================================================================== */

/* 1. Mobile menu ---------------------------------------------------------- */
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

/* 2. User menu ---------------------------------------------------------------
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

/* 3. Scroll effects ----------------------------------------------------------
   - header gets a shadow once you scroll
   - the link of the section you are looking at is highlighted
     (needs sections on the page with ids matching the links: #home, #tools ...) */
function initScrollEffects() {
  const header = document.querySelector(".site-header");
  const links = [...document.querySelectorAll(".nav-links a[href^='#']")];
  const spy = links.map((a) => [a, document.querySelector(a.getAttribute("href"))]).filter(([, el]) => el);

  let ticking = false;
  const update = () => {
    ticking = false;
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle("is-scrolled", y > 10);

    if (spy.length) {
      let current = spy[0], best = -Infinity;
      spy.forEach((pair) => {                       // the section whose top is closest above the line wins
        const top = pair[1].getBoundingClientRect().top + y;
        if (top <= y + 140 && top > best) { best = top; current = pair; }
      });
      if (max > 0 && y >= max - 4) current = spy[spy.length - 1];   // bottom of page = last link
      spy.forEach(([a]) => a.classList.toggle("active", a === current[0]));
    }
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
}

/* Start --------------------------------------------------------------------- */
[initMobileMenu, initUserMenu, initScrollEffects].forEach((start) => {
  try { start(); } catch (err) { console.error(`${start.name} failed:`, err); }   // one failure never stops the others
});
