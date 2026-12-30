// The star is the mouse pointer. It strolls along with the mouse, cheers on a click, gets dizzy when shaken and naps when left alone.
// Touch screens never see it, and text fields keep the normal pointer so typing stays easy.
const COLUMNS = 8, ROWS = 5;      // media/star-poses.webp is a sheet of 40 small pictures
const POSES = {      // [first picture, how many, pictures per second]
  stand: [0, 2, 1.5], move: [2, 8, 14], left: [10, 8, 14], click: [18, 4, 9], scroll: [22, 4, 8], shake: [26, 6, 9], rest: [32, 4, 2], hey: [36, 4, 7],
};
const RANK = ['scroll', 'click', 'shake', 'hey'];      // a later one may interrupt an earlier one
const NAP = 4000, SIZE = 128;      // milliseconds without the mouse before a nap; room the star needs beside the arrow, in pixels
const star = (size, x, y) => `<svg width="${size}" height="${size}" viewBox="0 0 40 40" style="left:${x}px;top:${y}px"><path d="M20 2 25.5 13 38 14.5 29 23 31.5 35.5 20 29.5 8.5 35.5 11 23 2 14.5 14.5 13Z"/></svg>`;
const LOOK = `<div class="body"><i class="sprite"></i><b class="bubble">Hi!</b><b class="zzz"><i>z</i><i>z</i><i>Z</i></b><span class="dizzy">${star(18, -4, 18)}${star(14, 4, -4)}${star(20, 26, -10)}</span></div>
  <svg class="arrow" width="26" height="30" viewBox="0 0 26 30"><path d="M2 2V23L8 18 12 27 16.5 25 12.5 16.5 20 16Z"/></svg>`;

export function cursor() {
  if (!matchMedia('(any-hover: hover) and (any-pointer: fine)').matches) return;
  const buddy = document.createElement('div'); buddy.id = 'buddy'; buddy.setAttribute('aria-hidden', 'true'); buddy.innerHTML = LOOK;
  const sprite = buddy.querySelector('.sprite'), bubble = buddy.querySelector('.bubble'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  let act = null, until = 0, moved = 0, side = 1, x = 0, y = 0, turns = [], shown = '', begun = 0, on = false;

  // Do something for a while, unless something more important is going on
  function play(name, ms, word) {
    const now = performance.now(); if (act && now < until && RANK.indexOf(act) > RANK.indexOf(name)) return;
    if (word) bubble.textContent = word; act = name; until = now + ms; moved = now; begun = now;
  }
  const pose = now => {
    if (act && now < until) return act;
    act = null; return now - moved < 160 ? (side < 0 ? 'left' : 'move') : now - moved > NAP ? 'rest' : 'stand';
  };
  // Shaking = the mouse turns round four times within 0.7 seconds
  function shaken(dx, now) {
    if (Math.abs(dx) < 6) return; const way = Math.sign(dx); if (way === side) return;
    side = way; turns = [...turns.filter(t => now - t < 700), now]; if (turns.length >= 4) { turns = []; play('shake', 1700); }
  }
  function show(yes) {
    if (on === yes) return; on = yes; document.documentElement.classList.toggle('star-cursor', on);
    if (on) { moved = performance.now(); requestAnimationFrame(frame); }
  }
  function frame(now) {
    if (!on) return;
    const name = pose(now), [first, count, fps] = POSES[name]; if (name !== shown) { shown = buddy.dataset.pose = name; if (name !== act) begun = now; }
    const still = calm.matches || document.body.classList.contains('paused'), i = first + (still ? 0 : Math.floor(Math.max(0, now - begun) / 1000 * fps) % count);
    sprite.style.backgroundPosition = `${i % COLUMNS / (COLUMNS - 1) * 100}% ${Math.floor(i / COLUMNS) / (ROWS - 1) * 100}%`;
    requestAnimationFrame(frame);
  }
  document.body.append(buddy);
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return show(false);
    const now = performance.now(), dx = e.clientX - x, far = Math.hypot(dx, e.clientY - y); x = e.clientX; y = e.clientY;
    show(!e.target.closest?.('input, textarea')); if (far > 1) moved = now; shaken(dx, now);
    buddy.style.transform = `translate(${x}px, ${y}px)`;
    buddy.classList.toggle('flip-x', x > innerWidth - SIZE); buddy.classList.toggle('flip-y', y > innerHeight - SIZE);      // stay inside the window
  }, { passive: true });
  addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') play('click', 450); else show(false); }, { passive: true });
  addEventListener('wheel', () => play('scroll', 550), { passive: true });
  addEventListener('dblclick', () => play('hey', 2000, 'Hi!'));
  addEventListener('posted', () => play('hey', 2400, 'Sent!'));      // js/postcard.js calls this when a card is on its way
  document.documentElement.addEventListener('pointerleave', () => show(false));
}
