// Resting points: where the page should stop so that a section's card and scene are both in view.
// Wide screens rest with the section centred. Narrow screens rest with the scene on top and the card below it;
// a card that is too tall starts under the scene and can be scrolled to its end before the scene moves on.
export const STAGE = .44;      // share of a narrow screen kept for the scene
export const DOCK = 84;        // matches --dock in css/site.css

const cardOf = s => s.querySelector('.copy, .postcard'), narrow = matchMedia('(max-width: 767px), (max-aspect-ratio: 11/10)');
let cache = null;
export function stops(sections) {
  if (cache) return cache;
  const H = innerHeight;
  return cache = sections.map((s, i) => {
    const middle = s.offsetTop + s.offsetHeight / 2 - H / 2;
    if (!i || !narrow.matches) return { from: middle, to: middle };
    const card = cardOf(s), top = s.offsetTop + (card.offsetParent === s ? card.offsetTop : card.offsetParent.offsetTop + card.offsetTop), end = top + card.offsetHeight;
    if (s.id === 'contact') { const free = H - DOCK - card.offsetHeight, at = top - Math.max(8, free / 2); return { from: at, to: Math.max(at, end - (H - DOCK)) }; }
    const to = end - (H - DOCK); return { from: Math.min(to, top - STAGE * H), to };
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
