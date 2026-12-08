// 1) الأسئلة: كل سؤال فيه (السؤال - الإجابة - اسم الأيقونة)
const faqs = [
    {
        question: "How do I use AI Tools?",
        answer: "Choose the tool you want from the Tools menu, enter your text or upload your file, then follow the instructions and click Generate or Submit to get your result.",
        icon: "fa-rocket"
    },
    {
        question: "How can I convert text into an image?",
        answer: "Open the Text to Image tool, enter a description of the image you want, then click Generate. The AI will create an image based on your description.",
        icon: "fa-image"
    },
    {
        question: "How does the AI Chat work?",
        answer: "Open AI Chat, type your question or message, and click Send. The AI will respond instantly, and you can continue the conversation by asking follow-up questions.",
        icon: "fa-comments"
    },
    {
        question: "How can I translate text into another language?",
        answer: "Open the Translate tool, enter the text you want to translate, select the target language, and click Translate to get your result.",
        icon: "fa-language"
    },
    {
        question: "How can I remove an image background?",
        answer: "Open the Background Remover tool, upload your image, and click Remove Background. Once processing is complete, you can preview and download the result.",
        icon: "fa-wand-magic-sparkles"
    },
    {
        question: "How can I create a QR Code?",
        answer: "Open the QR Code Generator, enter your website link or text, then click Generate. Your QR Code will be ready to preview and download.",
        icon: "fa-qrcode"
    },
    {
        question: "How can I add new tasks?",
        answer: "Go to My Tasks from your account menu, click Add Task, enter the task title and details, then save it. You can manage and track your tasks from the same page.",
        icon: "fa-list-check"
    },
    {
        question: "What should I do if a tool is not working?",
        answer: "Try refreshing the page and checking your internet connection. If the problem continues, try again later or contact our team through the Contact page.",
        icon: "fa-triangle-exclamation"
    },
    {
        question: "Why is my image generation failing?",
        answer: "Make sure your description is clear and your internet connection is stable. Try generating the image again. If the problem continues, contact our support team.",
        icon: "fa-circle-exclamation"
    },
    {
        question: "How can I change my password?",
        answer: "Go to Account Settings, find the password section, enter your current password and your new password, then save your changes.",
        icon: "fa-lock"
    }
];
const faqList = document.getElementById("faq");
// 2) دالة بتفتح/تقفل السؤال
function toggleItem(item) {
    item.classList.toggle("open");
    // نحدّث aria-expanded عشان قارئات الشاشة
    const button = item.querySelector(".q");
    button.setAttribute("aria-expanded", item.classList.contains("open"));
}
// 3) نعمل عنصر لكل سؤال ونضيفه للصفحة
faqs.forEach(function (faq, index) {
    const item = document.createElement("li");
    item.className = "item";
    item.setAttribute("data-reveal", ""); // عشان يظهر بانيميشن وقت النزول
    item.innerHTML = `
    <button class="q" id="q${index}" aria-expanded="false" aria-controls="a${index}">
      <span class="ico"><i class="fa-solid ${faq.icon}"></i></span>
      <span class="q-text">${faq.question}</span>
      <i class="fa-solid fa-chevron-down chev"></i>
    </button>
    <div class="a" id="a${index}" role="region" aria-labelledby="q${index}">
      <div class="a-inner"><p>${faq.answer}</p></div>
    </div>
  `;
    // لما أضغط على السؤال يفتح أو يقفل
    item.querySelector(".q").addEventListener("click", function () {
        toggleItem(item);
    });
    faqList.appendChild(item);
});
// 4) نفتح أول سؤال تلقائي
toggleItem(faqList.firstElementChild);
// 5) انيميشن الظهور: أي عنصر عليه data-reveal يظهر لما يدخل الشاشة
const revealItems = document.querySelectorAll("[data-reveal]");
if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(function (entries) {
        let order = 0; // ترتيب العناصر اللي ظهرت مع بعض
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.style.setProperty("--i", Math.min(order, 8));
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target); // مرة واحدة بس
            order++;
        });
    }, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
    revealItems.forEach(function (el) {
        observer.observe(el);
    });
} else {
    // متصفح قديم: نظهر كل حاجة على طول
    revealItems.forEach(function (el) {
        el.classList.add("is-visible");
    });
}
// 6) شريط تقدم النزول
const progressBar = document.querySelector(".scroll-progress");
let waiting = false;
function updateProgress() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.setProperty("--p", max > 0 ? window.scrollY / max : 0);
    waiting = false;
}
function onScroll() {
    if (!waiting) {
        waiting = true;
        requestAnimationFrame(updateProgress);
    }
}
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll);
updateProgress();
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
    get(key) { try { return localStorage.getItem(key); } catch { return memoryStore[key] ?? null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { memoryStore[key] = value; } },
    remove(key) { try { localStorage.removeItem(key); } catch { delete memoryStore[key]; } },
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
