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
(function () {
  const root = document.getElementById('taskApp');
  if (!root) return;
  const STORAGE_KEY = 'ta_tasks';
  let tasks = loadTasks();
  let editingId = null;
  let newestId = null;
  let toggledId = null;
  const titleInput = root.querySelector('#taTitle');
  const descInput = root.querySelector('#taDesc');
  const submitBtn = root.querySelector('#taSubmit');
  const submitText = root.querySelector('#taSubmitText');
  const cancelBtn = root.querySelector('#taCancel');
  const searchInput = root.querySelector('#taSearch');
  const deleteAllBtn = root.querySelector('#taDeleteAll');
  const list = root.querySelector('#taList');
  const emptyMsg = root.querySelector('#taEmpty');
  const totalEl = root.querySelector('#taTotal');
  const doneEl = root.querySelector('#taDone');
  const leftEl = root.querySelector('#taLeft');
  const ICON_CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
  const ICON_EDIT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
  const ICON_TRASH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>';
  // ===== التخزين في المتصفح =====
  function loadTasks() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (err) {
      // لو المتصفح مانعه أو البيانات بايظة، نبدأ بقايمة فاضية
      return [];
    }
  }
  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (err) {
      console.error('تعذر حفظ المهام:', err);
    }
  }
  function createId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }
  function getTodayString() {
    const d = new Date();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + month + '-' + day;
  }
  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }
  function resetForm() {
    titleInput.value = '';
    descInput.value = '';
    editingId = null;
    submitText.textContent = 'إضافة مهمة';
    cancelBtn.hidden = true;
  }
  function saveTask() {
    const title = titleInput.value.trim();
    const desc = descInput.value.trim();
    if (!title) {
      titleInput.focus();
      return;
    }
    if (editingId) {
      const task = tasks.find(t => t.id === editingId);
      if (task) {
        task.title = title;
        task.desc = desc;
      }
    } else {
      const task = {
        id: createId(),
        title: title,
        desc: desc,
        date: getTodayString(),
        done: false
      };
      tasks.unshift(task);
      newestId = task.id;
    }
    resetForm();
    render();
  }
  function startEdit(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    editingId = id;
    titleInput.value = task.title;
    descInput.value = task.desc;
    submitText.textContent = 'حفظ التعديل';
    cancelBtn.hidden = false;
    titleInput.focus();
    root.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    task.done = !task.done;
    toggledId = id;
    render();
  }
  function removeTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    if (editingId === id) resetForm();
    render();
  }
  function deleteTask(id) {
    const row = list.querySelector('[data-id="' + id + '"]');
    if (!row) {
      removeTask(id);
      return;
    }
    row.classList.add('ta-leave');
    setTimeout(() => removeTask(id), 280);
  }
  function deleteAllTasks() {
    if (tasks.length === 0) return;
    if (!confirm('هل تريد حذف جميع المهام؟')) return;
    tasks = [];
    resetForm();
    render();
  }
  function createRow(task) {
    const li = createEl('li', 'ta-item' + (task.done ? ' done' : ''));
    li.dataset.id = task.id;
    if (task.id === newestId) li.classList.add('ta-enter');
    const dateEl = createEl('div', 'ta-date', task.date);
    const info = createEl('div', 'ta-info');
    info.appendChild(createEl('h3', 'ta-title', task.title));
    if (task.desc) {
      info.appendChild(createEl('p', 'ta-desc', task.desc));
    }
    const badge = createEl('span', 'ta-badge' + (task.done ? ' done' : ''),
      task.done ? 'اكتمل' : 'غير مكتمل');
    const actions = createEl('div', 'ta-actions');
    const editBtn = createEl('button', 'ta-icon-btn ta-edit');
    editBtn.innerHTML = ICON_EDIT;
    editBtn.title = 'تعديل';
    editBtn.addEventListener('click', () => startEdit(task.id));
    const deleteBtn = createEl('button', 'ta-icon-btn ta-del');
    deleteBtn.innerHTML = ICON_TRASH;
    deleteBtn.title = 'حذف';
    deleteBtn.addEventListener('click', () => deleteTask(task.id));
    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);
    const checkBtn = createEl('button', 'ta-check' + (task.done ? ' done' : ''));
    checkBtn.innerHTML = ICON_CHECK;
    checkBtn.title = 'تحديد كمكتمل';
    if (task.id === toggledId) checkBtn.classList.add('ta-pop');
    checkBtn.addEventListener('click', () => toggleTask(task.id));
    li.appendChild(dateEl);
    li.appendChild(info);
    li.appendChild(badge);
    li.appendChild(actions);
    li.appendChild(checkBtn);
    return li;
  }
  function setStat(el, value) {
    el.textContent = value;
    el.classList.remove('ta-bump');
    void el.offsetWidth;
    el.classList.add('ta-bump');
  }
  function updateStats() {
    const done = tasks.filter(t => t.done).length;
    setStat(totalEl, tasks.length);
    setStat(doneEl, done);
    setStat(leftEl, tasks.length - done);
  }
  function render() {
    saveTasks(); // كل تغيير في المهام بيتحفظ هنا
    const query = searchInput.value.trim().toLowerCase();
    const visible = tasks.filter(task =>
      task.title.toLowerCase().includes(query) ||
      task.desc.toLowerCase().includes(query)
    );
    list.innerHTML = '';
    visible.forEach(task => list.appendChild(createRow(task)));
    deleteAllBtn.disabled = tasks.length === 0;
    updateStats();
    if (tasks.length === 0) {
      emptyMsg.textContent = 'لا توجد مهام بعد، أضف مهمتك الأولى من الفورم بالأعلى';
      emptyMsg.hidden = false;
    } else if (visible.length === 0) {
      emptyMsg.textContent = 'لا توجد نتائج مطابقة للبحث';
      emptyMsg.hidden = false;
    } else {
      emptyMsg.hidden = true;
    }
    newestId = null;
    toggledId = null;
  }
  submitBtn.addEventListener('click', saveTask);
  cancelBtn.addEventListener('click', resetForm);
  titleInput.addEventListener('keydown', e => { if (e.key === 'Enter') saveTask(); });
  descInput.addEventListener('keydown', e => { if (e.key === 'Enter') saveTask(); });
  searchInput.addEventListener('input', render);
  deleteAllBtn.addEventListener('click', deleteAllTasks);
  resetForm();
  render();
})();