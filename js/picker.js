// Project cards. Without this script all five projects are simply listed one after another.
const page = document.getElementById('projects'), cards = [...page.querySelectorAll('.cards button')], works = [...page.querySelectorAll('article')];
let shown = -1;
export function showProject(i) {
  if (i === shown) return; shown = i; page.dataset.on = i;
  cards.forEach((c, j) => c.setAttribute('aria-pressed', j === i)); works.forEach((w, j) => w.classList.toggle('on', j === i));
  const row = cards[i].parentElement; row.scrollLeft = cards[i].offsetLeft - row.offsetLeft - 40;      // narrow screens: bring the chosen card into view
}
export function picker() { page.classList.add('picked'); cards.forEach((c, i) => c.addEventListener('click', () => showProject(i))); showProject(0); }
