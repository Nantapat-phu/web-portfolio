// Three layouts, kept in step with the media queries in css/site.css:
// wide (scene beside the copy), narrow (scene above a white card) and low (a phone on its side or a small window: scene left, white card right).
export const narrow = matchMedia('(max-aspect-ratio: 11/10), (max-width: 767px) and (min-height: 601px)');
export const low = matchMedia('(min-aspect-ratio: 11/10) and (max-height: 600px), (min-aspect-ratio: 11/10) and (min-width: 768px) and (max-width: 1000px)');

// Resting points: where the page should stop so that a section's card and scene are both in view.
// Wide screens rest with the section centred, low screens with the top of the card under the menu. Narrow screens rest with the scene on top and the card below it;
// a card that is too tall starts under the scene and can be scrolled to its end before the scene moves on.
export const STAGE = .44;      // share of a narrow screen kept for the scene
export const dock = s => s.querySelector('.play:not(.acts .play)') ? 84 : 20;        // room under a card for the button of the page, unless it stands beside View project; matches --dock in css/site.css

const cardOf = s => s.querySelector('.copy, .postcard');
let cache = null;
export function stops(sections) {
  if (cache) return cache;
  const H = innerHeight;
  return cache = sections.map((s, i) => {
    const middle = s.offsetTop + s.offsetHeight / 2 - H / 2;
    if (!i || !(narrow.matches || low.matches)) return { from: middle, to: middle };
    const card = cardOf(s), top = s.offsetTop + (card.offsetParent === s ? card.offsetTop : card.offsetParent.offsetTop + card.offsetTop), end = top + card.offsetHeight + 8;      // 8: the thick edge under the card
    if (!narrow.matches) { const at = top - Math.max(76, (H - card.offsetHeight) / 2); return { from: at, to: Math.max(at, end - H + 16) }; }
    // the postcard rests in the middle, but never under the menu
    if (s.id === 'contact') { const free = H - dock(s) - card.offsetHeight, at = top - Math.max(104, free / 2); return { from: at, to: Math.max(at, end - (H - dock(s))) }; }
    const to = end - (H - dock(s)); return { from: Math.min(to, top - STAGE * H), to };
  });
}
// Browsers jump to #projects before the web font has loaded; the cards then change height and the page is off.
// So measure again when the layout settles, and land again unless the visitor has already moved.
export function anchors(sections) {
  let moved = false;
  for (const e of ['wheel', 'touchmove', 'keydown', 'pointerdown']) addEventListener(e, () => { moved = true; }, { passive: true, once: true });
  const measure = () => { cache = null; stops(sections).forEach((p, i) => { if (i) sections[i].style.scrollMarginTop = `${sections[i].offsetTop - p.from}px`; }); };
  const settle = () => { measure(); if (!moved && location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }); };
  addEventListener('resize', measure); new ResizeObserver(measure).observe(document.querySelector('main')); settle(); document.fonts.ready.then(settle);
}
