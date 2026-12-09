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
/* 2. User menu ---------------------------------------------------------------
   After a successful login, store the user and the menu fills itself:
   localStorage.setItem("teamai_user_v2", JSON.stringify({ name: "...", email: "..." }));
   (optional field: initials, e.g. "ZA") */
/* Start --------------------------------------------------------------------- */
