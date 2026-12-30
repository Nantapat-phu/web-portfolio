// The menu: one word in the corner that opens a list of the pages. The same on every screen size. A mouse only has to point at it; a finger or the keyboard presses it.
const menu = document.querySelector('nav'), button = document.querySelector('#menu'), links = [...document.querySelectorAll('#links a')];
let here = -1;      // the page the visitor is on

function open(yes) {
  button.setAttribute('aria-expanded', yes); button.textContent = yes ? 'Close' : 'Menu';
  menu.classList.toggle('open', yes); document.body.classList.toggle('menu-open', yes);
}
// page: 0 is Home, which has no link of its own; 1 to 5 are the links in order. The scene calls this on every frame
export function showPage(page) {
  if (page === here) return; here = page;
  links.forEach((l, i) => i === page - 1 ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'));
  document.body.dataset.page = page;      // some pages colour their text by it, see css/projects.css
}
export function nav() {
  let leave = 0, since = 0;      // the timer that closes it, and when the mouse opened it
  menu.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; clearTimeout(leave); if (!menu.classList.contains('open')) { since = e.timeStamp; open(true); } });
  menu.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') leave = setTimeout(() => open(false), 250); });      // a short slip off the edge does not close it
  button.addEventListener('click', e => { if (since && e.timeStamp - since < 500) return; open(!menu.classList.contains('open')); });      // pointing and pressing in one go leaves it open
  links.forEach(l => l.addEventListener('click', () => { open(false); l.blur(); }));
  document.addEventListener('pointerdown', e => { if (!menu.contains(e.target)) open(false); });      // a press anywhere else
  menu.addEventListener('keydown', e => { if (e.key === 'Escape') { open(false); button.focus(); } });
  menu.addEventListener('focusout', e => { if (e.relatedTarget && !menu.contains(e.relatedTarget)) open(false); });
}
