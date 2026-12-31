// A project up close: opens over the page, changes the picture as the visitor scrolls, and has an address of its own (#money-pocker),
// so the browser's Back button closes it and the link can be shared.
// Money Pocker is written by hand in index.html. The others are built here from the text already on their page (data-more) and their pictures (data-figures), so nothing is written twice.
const page = document.documentElement, main = document.querySelector('main');
const LAST = ['Contact', '#contact'];      // where the last project leads
let cases = [], open = null;

const make = (tag, name, ...inside) => { const e = document.createElement(tag); if (name) e.className = name; e.append(...inside); return e; };
const link = (name, href, text) => { const a = make('a', name, text); a.href = href; return a; };

function build(from) {
  const back = from.closest('section').id, copy = q => from.querySelector(q).cloneNode(true), name = from.dataset.name ?? from.querySelector('h2').textContent;
  const words = make('div', 'words', link('back', '#' + back, 'Back'), copy('.kind'), copy('h2'), ...[...from.querySelectorAll('.award')].map(e => e.cloneNode(true)), copy('p:not(.kind, .acts)'));
  const out = [...from.querySelectorAll('.acts a[target]')].map(e => e.cloneNode(true));      // links that leave the site, such as the code; up close the first one is the main button
  if (out.length) { out[0].className = 'go'; words.append(make('p', 'acts', ...out)); }
  const told = make('figure', 'told', copy('.facts')), rail = make('i', 'rail', make('i'));
  const more = document.querySelector(`[data-figures="${from.dataset.more}"]`)?.content.cloneNode(true).children ?? [];      // its own pictures, if it has any
  const box = make('div', 'case', rail, words, make('div', 'track', make('div', 'frame', ...more, told, make('figure', 'end'))));
  box.dataset.case = from.dataset.more; box.tabIndex = -1; box.hidden = true; box.setAttribute('role', 'region'); box.setAttribute('aria-label', name); rail.setAttribute('aria-hidden', 'true');
  return box;
}
function turn(box) {
  const figures = [...box.querySelectorAll('.frame figure')], room = box.scrollHeight - box.clientHeight, read = room > 0 ? box.scrollTop / room : 0;
  const now = Math.min(figures.length - 1, Math.floor(read * figures.length));
  figures.forEach((f, i) => { f.classList.toggle('on', i === now); f.classList.toggle('past', i < now); });
  box.style.setProperty('--read', read);
}
const wanted = () => cases.find(c => '#' + c.dataset.case === location.hash) ?? null;
const backOf = c => c.querySelector('.back').getAttribute('href');
// Puts the page behind a project on that project, so that Back lands in the right place
function behind(c) {
  const section = document.querySelector(backOf(c)), { top, bottom } = section.getBoundingClientRect(), here = top < innerHeight / 2 && bottom > innerHeight / 2;
  if (!here) section.scrollIntoView({ behavior: 'instant' });
  const i = cases.indexOf(c); if (backOf(c) === '#projects') document.querySelectorAll('.cards button')[i].click();
}
// Shows what the address says: a project up close, or the page behind it
function follow() {
  const next = wanted(); if (next === open) return;
  const last = open; if (last) last.hidden = true;
  open = next; page.classList.toggle('reading', !!open); main.inert = !!open;
  if (open) { behind(open); open.hidden = false; open.scrollTop = 0; turn(open); open.focus({ preventScroll: true }); }
  else main.querySelector(`a[href="#${last.dataset.case}"]`)?.focus({ preventScroll: true });
}
export function caseStudies() {
  const written = document.querySelector('.case'), built = [...document.querySelectorAll('[data-more]')].map(build);
  main.after(written, ...built); cases = [written, ...built];
  cases.forEach((c, i) => {
    const next = cases[i + 1], end = c.querySelector('.end'); if (c !== written) end.append(make('p', '', next ? 'Next project' : 'That was the last one'), next ? link('', '#' + next.dataset.case, next.getAttribute('aria-label')) : link('', LAST[1], LAST[0]));
    c.style.setProperty('--n', c.querySelectorAll('.frame figure').length);
    c.addEventListener('scroll', () => turn(c), { passive: true });
  });
  addEventListener('hashchange', follow); addEventListener('keydown', e => { if (e.key === 'Escape' && open) location.hash = backOf(open); });
  follow();
}
