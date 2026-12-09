/* ==========================================================================
   Team AI — profile.js  (standalone "My Profile" page)
   1. Saved user (shared with the rest of the site through localStorage)
   2. Fill the page   3. Change / remove photo   4. Live preview + bio counter
   5. Save Changes    6. Side-menu logout
   ========================================================================== */

/* 1. Saved user ----------------------------------------------------------------
   Your login page should store the user like this after a successful sign-in:
   localStorage.setItem("teamai_user", JSON.stringify({ name: "...", email: "..." }));
   This page reads it, and "Save Changes" writes the updated user back
   (name, bio, photo, initials). When the user changes, a "teamai:user-changed"
   event is fired so a navbar on the same page can refresh itself. */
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

/* 2-6. The page ------------------------------------------------------------- */
const MAX_PHOTO_MB = 5;      // biggest photo the user may pick
const PHOTO_SIZE = 256;      // photo is cropped to a square and shrunk to this many px

const $ = (id) => document.getElementById(id);

function initProfilePage() {
  const form = $("profileForm");
  if (!form) return;

  const nameInput = $("fullName"), emailInput = $("email"), bioInput = $("bio");
  const nameHint = $("nameHint");
  const cardName = $("cardName"), cardBio = $("cardBio"), bioCount = $("bioCount");
  const photoInput = $("photoInput"), photoAvatar = $("photoAvatar");
  const removeBtn = $("removePhoto"), photoError = $("photoError");
  const toast = $("toast");
  const DEFAULT_BIO = "Add a short bio so people know you.";
  const DEFAULT_HINT = nameHint.textContent;

  let user = getUser() || {};
  let photo = user.photo || "";          // photo shown now (saved only when "Save Changes" is pressed)

  /* 1. Fill the page ------------------------------------------------------ */
  nameInput.value = user.name || "";
  emailInput.value = user.email || "";
  bioInput.value = user.bio || "";

  const showPhoto = () => {
    if (photo) { photoAvatar.textContent = ""; photoAvatar.style.background = `center / cover no-repeat url("${photo}")`; }
    else {
      const typed = nameInput.value.trim();
      const same = !typed || typed === user.name;          // unchanged name keeps the saved initials (e.g. "ZA")
      photoAvatar.textContent = getInitials(same && user.initials ? user : { name: typed || user.name || "?" });
      photoAvatar.style.background = "";
    }
    removeBtn.hidden = !photo;
  };
  const refreshCard = () => {
    cardName.textContent = nameInput.value.trim() || user.name || "Your name";
    cardBio.textContent = bioInput.value.trim() || DEFAULT_BIO;
    bioCount.textContent = `${bioInput.value.length}/${bioInput.maxLength}`;
    if (!photo) showPhoto();             // initials follow the typed name
  };
  showPhoto();
  refreshCard();

  /* 3. Live preview ------------------------------------------------------- */
  const setNameError = (message) => {
    nameInput.classList.toggle("invalid", !!message);
    nameInput.setAttribute("aria-invalid", String(!!message));
    nameHint.textContent = message || DEFAULT_HINT;
    nameHint.classList.toggle("error", !!message);
  };
  nameInput.addEventListener("input", () => { if (nameInput.value.trim()) setNameError(""); refreshCard(); });
  bioInput.addEventListener("input", refreshCard);

  /* 2. Photo -------------------------------------------------------------- */
  const readPhoto = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read this file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("This file is not a valid image."));
      img.onload = () => {
        const side = Math.min(img.width, img.height);                  // centre square crop
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = PHOTO_SIZE;
        canvas.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, PHOTO_SIZE, PHOTO_SIZE);
        resolve(canvas.toDataURL("image/jpeg", 0.88));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

  photoInput.addEventListener("change", async () => {
    const file = photoInput.files[0];
    photoError.textContent = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) { photoError.textContent = "Please choose an image file."; return; }
    if (file.size > MAX_PHOTO_MB * 1024 * 1024) { photoError.textContent = `The photo must be smaller than ${MAX_PHOTO_MB} MB.`; return; }
    try { photo = await readPhoto(file); showPhoto(); }
    catch (err) { photoError.textContent = err.message; }
    photoInput.value = "";               // lets the same file be chosen again
  });
  removeBtn.addEventListener("click", () => { photo = ""; photoError.textContent = ""; showPhoto(); });

  /* 4. Save --------------------------------------------------------------- */
  let toastTimer;
  const notify = (message, isError = false) => {
    toast.textContent = message;
    toast.classList.toggle("error", isError);
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = nameInput.value.trim().replace(/\s+/g, " ");
    if (name.length < 2) {
      setNameError("Please enter your name (at least 2 characters).");
      nameInput.focus();
      return;
    }
    user = { ...user, name, bio: bioInput.value.trim(), photo, initials: getInitials({ name }) };
    if (!photo) delete user.photo;
    try {
      storage.set(USER_KEY, JSON.stringify(user));
    } catch {
      notify("Could not save your changes.", true);
      return;
    }
    nameInput.value = name;
    refreshCard();
    window.dispatchEvent(new Event("teamai:user-changed"));   // updates the navbar menu
    notify("Profile updated successfully ✓");
  });

  /* 5. Side-menu logout (same behaviour as the navbar one) ---------------- */
  $("sideLogout").addEventListener("click", (e) => {
    e.preventDefault();
    storage.remove(USER_KEY);
    window.location.href = LOGIN_URL;
  });
}

// Demo only: if nobody is signed in, create the demo user so the page has data to show.
// In your real site remove the next line; send signed-out visitors to LOGIN_URL instead.
if (!getUser()) storage.set(USER_KEY, JSON.stringify(DEMO_USER));

try { initProfilePage(); } catch (err) { console.error("initProfilePage failed:", err); }

