// The postcard: write on it, then open it as an email. Nothing is stored or sent from this page.
const $ = s => document.querySelector(s), card = $('.postcard'), note = $('#note'), who = $('#who'), left = $('#left'), said = $('#said'), mail = $('#mail').textContent;

export function mailto(message, name) {
  const body = (message.trim() + (name ? `\n\n${name}` : '')).replace(/\r?\n/g, '\r\n');      // mail clients expect CRLF
  return `mailto:${mail}?subject=${encodeURIComponent(name ? `Postcard from ${name}` : 'Postcard from your portfolio')}&body=${encodeURIComponent(body)}`;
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
    if (!note.value.trim()) { said.textContent = 'Write a message first.'; note.focus(); return; }
    location.href = mailto(note.value, who.value.trim());
    said.textContent = 'Asked your mail app to open with this card. If nothing opened, copy the address instead.'; dispatchEvent(new Event('posted'));
  });
  $('#copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(mail); said.textContent = 'Address copied.'; }
    catch { getSelection().selectAllChildren($('#mail')); said.textContent = 'Could not copy. The address is selected, so you can copy it yourself.'; }
  });
}
// Called by the scene only: without it the stamp stays a flat picture of the star
export function openStamp() { card.classList.add('cut'); new ResizeObserver(cut).observe(card); }
