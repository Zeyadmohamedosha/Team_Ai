/* ==========================================================================
   Team AI — navbar.js  (standalone)
   1. Mobile menu   2. User menu (dropdown + login/logout)   3. Scroll effects
   ========================================================================== */
/* 2. User menu ---------------------------------------------------------------
   After a successful login, store the user and the menu fills itself:
   localStorage.setItem("teamai_user_v2", JSON.stringify({ name: "...", email: "..." }));
   (optional field: initials, e.g. "ZA") */
/* Start --------------------------------------------------------------------- */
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
  const ICON_CHECK = '<i class="fa-solid fa-check" aria-hidden="true"></i>';
  const ICON_EDIT = '<i class="fa-solid fa-pen" aria-hidden="true"></i>';
  const ICON_TRASH = '<i class="fa-regular fa-trash-can" aria-hidden="true"></i>';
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