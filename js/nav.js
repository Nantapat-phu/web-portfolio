// The menu. On a wide screen it is a slim white bar; on a phone it is one button that opens a list.
// The yellow line sits under the page you are on and slides to the name you point at.
const menu = document.querySelector('nav'), button = document.querySelector('#menu'), list = document.querySelector('#links'), links = [...list.querySelectorAll('a')], mark = document.createElement('i');
mark.className = 'mark'; list.append(mark);
let here = null;      // the link of the current page, or null on Home

function underline(link) {
  mark.style.opacity = link ? 1 : 0; if (!link) return;
  list.style.setProperty('--x', link.offsetLeft + 'px'); list.style.setProperty('--y', link.offsetTop + 'px'); list.style.setProperty('--w', link.offsetWidth + 'px');
}
function open(yes) {
  button.setAttribute('aria-expanded', yes); menu.classList.toggle('open', yes); if (yes) underline(here);
}
// page: 0 is Home, which has no link of its own; 1 to 5 are the links in order. The scene calls this on every frame
export function showPage(page) {
  const link = links[page - 1] ?? null; if (link === here) return;
  here = link; links.forEach(l => l === here ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'));
  button.firstElementChild.textContent = here ? here.textContent : 'Menu'; underline(here);
}
export function nav() {
  button.addEventListener('click', () => open(!menu.classList.contains('open')));
  links.forEach(l => {
    l.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') underline(l); });
    l.addEventListener('click', () => { if (menu.classList.contains('open')) { open(false); l.blur(); } });
  });
  list.addEventListener('pointerleave', () => underline(here));
  addEventListener('pointerdown', e => { if (!menu.contains(e.target)) open(false); });
  menu.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { open(false); button.focus(); } });
  menu.addEventListener('focusout', e => { if (e.relatedTarget && !menu.contains(e.relatedTarget)) open(false); });
  new ResizeObserver(() => underline(here)).observe(list);      // names change width when the font arrives or the window changes
}
