// แนว A: จับการ์ดงานโยนลงช่อง ครบ 8 ใบแล้วพลิกเป็นคำว่า PLAN DONE
import { THREE, H, scene, mat, mesh, run, shadowWall, clamp } from './kit.js';
const WORDS = ['คุยโจทย์', 'แตกงาน', 'วางแผน', 'ความเสี่ยง', 'แบ่งคน', 'ลงมือ', 'ทดสอบ', 'ส่งมอบ'], BACK = 'PLANDONE', N = 8;
const JITTER = [[.1, .1, .2], [-.05, -.25, -.16], [-.15, .1, -.24], [.1, -.15, .12], [0, -.2, -.14], [.05, .15, .22], [-.1, .05, .18], [.1, -.1, -.2]];
await Promise.race([document.fonts.load('700 80px Kanit', 'กA'), new Promise(r => setTimeout(r, 2000))]);
const face = (text, bg, fg, size) => {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 416; c.height = 320;
  g.fillStyle = bg; g.fillRect(0, 0, 416, 320); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `700 ${size}px Kanit, "Sukhumvit Set", sans-serif`; g.fillText(text, 208, 172);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map: t, roughness: .7 });
};
const wall = shadowWall(-.35, .2), geometry = new THREE.BoxGeometry(1.3, 1, .12), edge = mat('#f4f0e6');
const holes = Array.from({ length: N }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 1.08), new THREE.MeshBasicMaterial({ color: '#c99a12' })); m.position.z = -.34; scene.add(m); return m; });
const cards = WORDS.map(w => { const m = mesh(geometry, [edge, edge, edge, edge, face(w, '#ffffff', '#1b1b1b', 78), edge]); scene.add(m); return m; });
const letters = [...BACK].map(l => face(l, '#d3301c', '#ffffff', 250));

const slotAt = (narrow, i) => [(i % 4 - 1.5) * 1.5, (narrow ? 2.1 : -.45) - Math.floor(i / 4) * 1.2];
const homeAt = (narrow, i) => { const [jx, jy] = JITTER[i];
  return narrow ? [(i % 4 - 1.5) * 1.5 + jx, -1.1 - Math.floor(i / 4) * 1.6 + jy] : [(i < 4 ? -1 : 1) * (3.95 + i % 2 * 1.3) + jx, .75 - (i % 4 >> 1) * 1.7 + jy]; };

run({
  box: { wide: { w: 13.8, h: 7, use: [1, 1], x: 0, y: 0 }, tall: { w: 6.7, h: 12, use: [1, 1], x: 0, y: 0 } },
  targets: cards,
  make: narrow => ({ narrow, t: 0, idle: 1, prev: -1, done: 0, cards: WORDS.map((_, i) => { const [x, y] = homeAt(narrow, i); return { x, y, z: 0, vx: 0, vy: 0, rz: JITTER[i][2], flip: 0, vf: 0, slot: -1, to: null }; }) }),
  step(s, input) {
    const empty = () => WORDS.map((_, i) => i).filter(i => !s.cards.some(c => c.slot === i));
    const seat = (c, i) => { c.slot = i; c.to = slotAt(s.narrow, i); };
    for (const e of input.events) {
      if (e === 'place') { const c = s.cards.find((c, i) => c.slot < 0 && i !== input.held); if (c) seat(c, empty()[0]); }
      else s.cards.forEach((c, i) => { c.slot = -1; c.to = homeAt(s.narrow, i); });
    }
    if (input.held >= 0 && s.prev !== input.held) Object.assign(s.cards[input.held], { slot: -1, to: null });
    if (s.prev >= 0 && input.held !== s.prev) {          // ปล่อยมือใกล้ช่องว่าง การ์ดเข้าช่องเอง
      const c = s.cards[s.prev], gap = i => { const [x, y] = slotAt(s.narrow, i); return Math.hypot(input.x - x, input.y - y); };   // วัดจากนิ้ว เพราะการ์ดตามมาช้ากว่า
      const best = empty().sort((a, b) => gap(a) - gap(b))[0];
      if (best !== undefined && gap(best) < 1.05) seat(c, best);
    }
    s.prev = input.held;
    s.done = s.cards.every(c => c.slot >= 0) ? s.done + H : 0;
    const bx = s.narrow ? 2.7 : 5.5, top = s.narrow ? 2.6 : 2.6, low = s.narrow ? -3.6 : -2.2;
    s.cards.forEach((c, i) => {
      const held = i === input.held, to = held ? [input.x, input.y] : c.to;
      if (to) { const [k, d] = held ? [260, 26] : [120, 17]; c.vx += (k * (to[0] - c.x) - d * c.vx) * H; c.vy += (k * (to[1] - c.y) - d * c.vy) * H; }
      else { c.vx *= Math.exp(-2.5 * H); c.vy *= Math.exp(-2.5 * H);
        if (Math.abs(c.x) > bx && c.x * c.vx > 0) c.vx *= -.6;
        if ((c.y > top && c.vy > 0) || (c.y < low && c.vy < 0)) c.vy *= -.6; }
      c.x += c.vx * H; c.y += c.vy * H;
      c.z += ((held ? 1 : 0) - c.z) * (1 - Math.exp(-H / .07));
      c.rz += ((held || c.slot >= 0 ? 0 : JITTER[i][2]) - c.rz) * (1 - Math.exp(-H / .1));
      const turn = s.done > .35 + c.slot * .09 ? Math.PI : 0;
      c.vf += (70 * (turn - c.flip) - 10 * c.vf) * H; c.flip += c.vf * H;
    });
  },
  draw(s) {
    holes.forEach((h, i) => h.position.set(...slotAt(s.narrow, i), -.34));
    s.cards.forEach((c, i) => {
      const free = c.slot < 0 ? s.idle : 0, bob = Math.sin(Math.PI * .4 * s.t + i * 1.7) * .07 * free;
      cards[i].position.set(c.x, c.y + bob, c.z + (c.slot < 0 ? .16 + i * .13 : 0) + Math.sin(clamp(c.flip, 0, Math.PI)) * .7);
      cards[i].rotation.set(clamp(-c.vy * .05, -.6, .6), clamp(c.vx * .05, -.6, .6) + c.flip, c.rz);
      if (c.slot >= 0) cards[i].material[5] = letters[c.slot];
    });
  },
  act: a => a,
  say: s => { const n = s.cards.filter(c => c.slot >= 0).length; return n === N ? 'ครบแล้ว ทีมเริ่มงานได้' : n ? `เข้าที่แล้ว ${n} จาก ${N} ใบ` : 'ลากการ์ดไปวางในช่อง'; },
  test: {
    input: n => n < 10 ? { held: 0, x: -2.2, y: -.4 } : { x: -2.2, y: -.4, events: n > 200 && n < 1100 && n % 100 === 0 ? ['place'] : [] },
    watch: (s, log) => log.push(s.cards[0].slot),
    expect: (s, log) => ({ 'ลากเร็วก็เข้าช่อง': log[20] === 0, 'การ์ดเข้าช่องครบ': s.cards.every(c => c.slot >= 0), 'ไม่ซ้ำช่อง': new Set(s.cards.map(c => c.slot)).size === N, 'พลิกครบ': s.cards.every(c => Math.abs(c.flip - Math.PI) < .05) }),
  },
});
