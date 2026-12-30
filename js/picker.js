// Project cards. Without this script all five projects are simply listed one after another.
const page = document.getElementById('projects'), cards = [...page.querySelectorAll('.cards button')], works = [...page.querySelectorAll('article')];
let shown = -1;
export function showProject(i) {
  if (i === shown) return; shown = i; document.body.dataset.project = i;
  cards.forEach((c, j) => c.setAttribute('aria-pressed', j === i)); works.forEach((w, j) => w.classList.toggle('on', j === i));
}
export function picker() { page.classList.add('picked'); cards.forEach((c, i) => c.addEventListener('click', () => showProject(i))); showProject(0);
  page.querySelectorAll('.step').forEach(b => b.addEventListener('click', () => cards[(shown + +b.dataset.step + cards.length) % cards.length].click()));      // the arrows go round
}
