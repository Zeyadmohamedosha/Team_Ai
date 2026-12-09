/* Team AI navbar: mobile menu, user menu, scroll highlight. Needs user.js first. */
(function () {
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
    menu.querySelectorAll("[data-user-name]").forEach((el) => (el.textContent = user.name));
    menu.querySelectorAll("[data-user-email]").forEach((el) => (el.textContent = user.email));
    menu.querySelectorAll("[data-user-initials]").forEach((el) => {
      el.textContent = user.photo ? "" : getInitials(user);
      el.style.backgroundImage = user.photo ? `url("${user.photo}")` : "";
    });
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

  window.addEventListener("teamai:user-changed", render);   // saved on this page
  window.addEventListener("storage", render);               // saved in another tab
  window.addEventListener("pageshow", render);              // came back with the Back button
  render();
}

function initScrollEffects() {
  const header = document.querySelector(".site-header");
  const links = [...document.querySelectorAll(".nav-links a[href^='#']")].filter((a) => a.getAttribute("href").length > 1);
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

initMobileMenu();
initUserMenu();
initScrollEffects();
})();
