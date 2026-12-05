Team AI Frontend

Structure
  index.html            Page shell - loads the components below
  components/           navbar, header (hero), features, why-us, tools, footer
  css/                  style.css (tokens, base, sections), navbar.css, header.css, footer.css
  js/script.js          Component loader, menus, back-to-top, scroll animations
  images/               logo.png, hero.webp

How to run
  Either way works:
    - Double-click index.html. Browsers block fetch() on file://, so the page uses the
      fallback copy of each component written inside its slot in index.html.
    - Use VS Code "Live Server" or run  python -m http.server  in this folder.
      The real files in /components are loaded, so your edits show immediately.
  If you edit a file in /components, also update its fallback copy in index.html
  (or develop with Live Server).

Notes
  - User dropdown reads { name, email } from localStorage key "teamai_user".
  - Animations respect "prefers-reduced-motion".
  - Built with HTML, CSS and vanilla JavaScript only.
