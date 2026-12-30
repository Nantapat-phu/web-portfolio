// The menu is a row of stops, and the star walks along it to the page you are on.
// To try another menu, replace this file and the "Menu" block in css/site.css; the scene only calls showPage().
const COLUMNS = 6, ROWS = 3, FPS = 14, WALK = 700;      // media/star-walk.webp: picture 0 stands, 1 to 8 walk right, 9 to 16 walk left. WALK matches the transition in css/site.css
const menu = document.querySelector('nav'), links = [...menu.querySelectorAll('a')], star = document.createElement('i');
star.className = 'walker'; star.setAttribute('aria-hidden', 'true'); menu.append(star);
let at = -1, timer = 0;
const picture = i => { star.style.backgroundPosition = `${i % COLUMNS / (COLUMNS - 1) * 100}% ${Math.floor(i / COLUMNS) / (ROWS - 1) * 100}%`; };

// page: 0 is Home, which has no stop of its own; 1 to 5 are the links in order
export function showPage(page) {
  const next = page - 1; if (next === at) return;
  links.forEach((l, i) => i === next ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'));
  const from = at; at = next; if (next < 0) return;
  menu.style.setProperty('--at', next);
  clearInterval(timer); picture(0); if (from < 0 || document.body.classList.contains('paused') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const first = next > from ? 1 : 9, begun = performance.now();
  timer = setInterval(() => { const ms = performance.now() - begun; if (ms > WALK) clearInterval(timer); picture(ms > WALK ? 0 : first + Math.floor(ms / 1000 * FPS) % 8); }, 1000 / FPS);
}
