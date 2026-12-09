/* Team AI: user data shared by the navbar and the pages (load first) */
const USER_KEY = "teamai_user_v2";
const DEMO_USER = { name: "Zeyad Mohamed", initials: "ZM", email: "zeyad@example.com" };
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

// Demo only: start signed in. Remove this line on the real site.
if (!getUser()) storage.set(USER_KEY, JSON.stringify(DEMO_USER));
