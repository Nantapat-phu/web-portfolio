// The postcard: write on it and press the button. It opens as a finished email to me in Gmail, and the visitor presses Send there.
// A web page may not send mail on its own, so the last step always belongs to the visitor. Phones open their mail app, because Gmail's website cannot start a new message there.
const $ = s => document.querySelector(s), card = $('.postcard'), note = $('#note'), who = $('#who'), left = $('#left'), said = $('#said'), mail = $('#mail').textContent;
const phone = matchMedia('(hover: none) and (pointer: coarse)');

// The same letter as two links: one for Gmail, one for whatever mail app the device uses
export function letter(message, name) {
  const subject = encodeURIComponent(name ? `Postcard from ${name}` : 'Postcard from your portfolio');
  const body = encodeURIComponent((message.trim() + (name ? `\n\n${name}` : '')).replace(/\r?\n/g, '\r\n'));      // mail programs expect CRLF
  return { gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(mail)}&su=${subject}&body=${body}`, app: `mailto:${mail}?subject=${subject}&body=${body}` };
}
// Say what happened, with a link for people who do not use Gmail
function tell(text, link) {
  said.textContent = text; if (!link) return;
  const a = document.createElement('a'); a.href = link; a.textContent = 'Use my mail app'; said.append(' ', a);
}
// The stamp is cut out of the card with a scalloped edge, so the star standing behind it shows through
function cut() {
  const s = $('.stamp'), W = card.offsetWidth, HGT = card.offsetHeight, x = s.offsetLeft + card.clientLeft, y = s.offsetTop + card.clientTop, w = s.offsetWidth, h = s.offsetHeight, at = [], bite = (ax, ay, bx, by, n) => {
    const dx = (bx - ax) / n, dy = (by - ay) / n, len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len, r = len * .3;
    for (let i = 0; i < n; i++) for (let k = 0; k <= 6; k++) { const a = Math.PI * k / 6, mx = ax + dx * (i + .5), my = ay + dy * (i + .5); at.push([mx - dx / len * r * Math.cos(a) + nx * r * Math.sin(a), my - dy / len * r * Math.cos(a) + ny * r * Math.sin(a)]); }
  };
  const across = Math.round(w / 13), down = Math.round(h / 13); at.push([x, y]); bite(x, y, x + w, y, across); at.push([x + w, y]); bite(x + w, y, x + w, y + h, down); at.push([x + w, y + h]); bite(x + w, y + h, x, y + h, across); at.push([x, y + h]); bite(x, y + h, x, y, down); at.push([x, y]);
  const px = p => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`; card.style.clipPath = `polygon(evenodd, ${[[0, 0], [W, 0], [W, HGT], [0, HGT], [0, 0], ...at, [0, 0]].map(px).join(', ')})`;
}
export function postcard() {
  const count = () => { const n = note.maxLength - note.value.length; left.textContent = `${n} character${n === 1 ? '' : 's'} left`; left.classList.toggle('few', n <= 50); };
  note.addEventListener('input', () => { count(); said.textContent = ''; }); count();
  card.addEventListener('submit', e => {
    e.preventDefault();
    if (!note.value.trim()) { tell('Write a message first.'); note.focus(); return; }
    const { gmail, app } = letter(note.value, who.value.trim());
    dispatchEvent(new Event('posted'));      // the star in the stamp hops
    if (phone.matches) { location.href = app; tell('Your mail app should be open. Press Send there.'); return; }
    const tab = open(gmail, '_blank');      // must happen right in the click, or the browser blocks the new tab
    if (tab) { tab.opener = null; tell('Your card is open in Gmail. Press Send there. No Gmail?', app); }
    else { location.href = app; tell('The browser blocked the Gmail tab, so I asked your mail app to open instead.'); }
  });
  $('#copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(mail); said.textContent = 'Address copied.'; }
    catch { getSelection().selectAllChildren($('#mail')); said.textContent = 'Could not copy. The address is selected, so you can copy it yourself.'; }
  });
}
// Called by the scene only: without it the stamp stays a flat picture of the star
export function openStamp() { card.classList.add('cut'); new ResizeObserver(cut).observe(card); }
