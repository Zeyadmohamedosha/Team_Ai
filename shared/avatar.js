/* Team AI: shows the saved profile photo in the navbar on every page. */
(function () {
  const USER_KEY = "teamai_user";

  function getUser() {
    try { return JSON.parse(localStorage.getItem(USER_KEY)) || {}; } catch { return {}; }
  }

  function initials(user) {
    const words = (user.name || "").trim().split(/\s+/);
    return (user.initials || (words[1] ? words[0][0] + words[1][0] : words[0].slice(0, 2))).toUpperCase();
  }

  function paint() {
    const user = getUser();
    document.querySelectorAll(".avatar[data-user-initials]").forEach((el) => {
      if (user.photo) {
        if (el.textContent) el.textContent = "";
        el.style.background = `center / cover no-repeat url("${user.photo}")`;
      } else {
        el.style.background = "";
        if (!el.textContent) el.textContent = initials(user);
      }
    });
  }

  // runs again if a page script rewrites the initials or loads the navbar later
  new MutationObserver(paint).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("storage", paint);                // saved in another tab
  window.addEventListener("pageshow", paint);               // came back with the Back button
  window.addEventListener("teamai:user-changed", paint);    // saved on this page
  paint();
})();
