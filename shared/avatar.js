/* Team AI: keeps the navbar in sync with the saved profile (name, email, photo/initials) on every page.
   My Profile saves to localStorage "teamai_user"; every page reads it from here. */
(function () {
  const USER_KEY = "teamai_user";

  function getUser() {
    try { return JSON.parse(localStorage.getItem(USER_KEY)) || {}; } catch { return {}; }
  }

  function initials(user) {
    if (user.initials) return String(user.initials).toUpperCase();
    const words = (user.name || "").trim().split(/\s+/);
    return ((words[1] ? words[0][0] + words[1][0] : (words[0] || "").slice(0, 2)) || "").toUpperCase();
  }

  function setText(el, value) { if (value != null && el.textContent !== value) el.textContent = value; }

  let painting = false;
  function paint() {
    if (painting) return;
    painting = true;
    try {
      const user = getUser();
      document.querySelectorAll("#userMenu [data-user-name], .site-header [data-user-name]").forEach((el) => { if (user.name) setText(el, user.name); });
      document.querySelectorAll("#userMenu [data-user-email], .site-header [data-user-email]").forEach((el) => { if (user.email) setText(el, user.email); });
      document.querySelectorAll(".avatar[data-user-initials]").forEach((el) => {
        if (user.photo) {
          setText(el, "");
          const bg = `center / cover no-repeat url("${user.photo}")`;
          if (el.dataset.photoSet !== user.photo) { el.style.background = bg; el.dataset.photoSet = user.photo; }
        } else {
          if (el.dataset.photoSet) { el.style.background = ""; delete el.dataset.photoSet; }
          setText(el, initials(user));
        }
      });
    } finally { painting = false; }
  }

  // runs again if a page script rewrites the initials or loads the navbar later
  new MutationObserver(paint).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  window.addEventListener("storage", paint);                // saved in another tab
  window.addEventListener("pageshow", paint);               // came back with the Back button
  window.addEventListener("teamai:user-changed", paint);    // saved on this page
  document.addEventListener("DOMContentLoaded", paint);
  paint();
})();
