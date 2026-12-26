// แนว B: ทีม 6 คนผูกเชือกกัน ดึงใครคนหนึ่ง คนที่เหลือถูกลากตาม
import { THREE, H, scene, mat, mesh, run, shadowWall, clamp } from './kit.js';
const TEAM = [['PM', '#4654e8', 0, 0, 1.02], ['ลูกค้า', '#f7c948', -1.95, 1.75, .72], ['ดีไซเนอร์', '#f4a3b3', 1.5, 2.05, .66],
  ['นักพัฒนา', '#e86a3c', 2.45, -.2, .78], ['ผู้ทดสอบ', '#9fd67a', 1.05, -2.1, .62], ['ผู้ใช้', '#2b2b2b', -1.9, -1.55, .74]];
const LINKS = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [2, 3], [3, 4], [1, 5]].map(([a, b]) => [a, b, Math.hypot(TEAM[a][2] - TEAM[b][2], TEAM[a][3] - TEAM[b][3])]);
shadowWall(-1.1, .13);
const sphere = new THREE.SphereGeometry(1, 64, 48), dark = mat('#161616', .25), white = mat('#ffffff', .4);
const people = TEAM.map(([, color, , , r]) => {
  const outer = new THREE.Group(), inner = new THREE.Group(), body = mesh(sphere, mat(color, .5)); body.scale.setScalar(r);
  const eyes = [-1, 1].map(side => { const e = new THREE.Mesh(sphere, color === '#2b2b2b' ? white : dark); e.position.set(side * r * .3, r * .12, r * .93); e.scale.set(r * .1, r * .17, r * .07); inner.add(e); return e; });
  inner.add(body); outer.add(inner); scene.add(outer); outer.userData = { inner, eyes, r }; return outer;
});
const ropes = LINKS.map(() => { const m = mesh(new THREE.CylinderGeometry(.045, .045, 1, 12), mat('#1c1c1c', .8)); scene.add(m); return m; });
const up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3();

run({
  box: { wide: { w: 7.2, h: 7.2, use: [.56, .94], x: .21, y: 0 }, tall: { w: 7, h: 7.4, use: [1, .58], x: 0, y: -.07 } },
  targets: people,
  make: () => ({ t: 0, idle: 1, last: -1, next: 1, lookX: 0, lookY: 0, look: 0, p: TEAM.map(([, , x, y]) => ({ x, y, vx: 0, vy: 0 })) }),
  step(s, input) {
    for (const e of input.events) { const p = s.p[s.next], [, , x, y] = TEAM[s.next], l = Math.hypot(x, y); p.vx += x / l * 17; p.vy += y / l * 17; s.last = s.next; s.next = s.next % 5 + 1; }
    if (input.held >= 0) s.last = input.held;
    const f = s.p.map((p, i) => { const [, , x, y] = TEAM[i], w = Math.PI * .4 * s.t + i * 1.9;
      return [12 * (x + .13 * s.idle * Math.sin(w) - p.x) - 3 * p.vx, 12 * (y + .13 * s.idle * Math.cos(w) - p.y) - 3 * p.vy]; });
    const pull = (a, b, amount, dx, dy) => { f[a][0] += dx * amount; f[a][1] += dy * amount; f[b][0] -= dx * amount; f[b][1] -= dy * amount; };
    for (const [a, b, rest] of LINKS) { const dx = s.p[b].x - s.p[a].x, dy = s.p[b].y - s.p[a].y, l = Math.hypot(dx, dy) || 1; pull(a, b, 55 * (l - rest), dx / l, dy / l); }
    for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) {        // ตัวชนกันแล้วดันออก
      const dx = s.p[b].x - s.p[a].x, dy = s.p[b].y - s.p[a].y, l = Math.hypot(dx, dy) || 1, over = TEAM[a][4] + TEAM[b][4] - l;
      if (over > 0) pull(a, b, -700 * over, dx / l, dy / l); }
    if (input.held >= 0) { const p = s.p[input.held]; f[input.held][0] += 420 * (input.x - p.x) - 26 * p.vx; f[input.held][1] += 420 * (input.y - p.y) - 26 * p.vy; }
    s.p.forEach((p, i) => { p.vx += f[i][0] * H; p.vy += f[i][1] * H; p.x += p.vx * H; p.y += p.vy * H; });
    const k = 1 - Math.exp(-H / .1);
    s.look += ((input.near ? 1 : 0) - s.look) * k; s.lookX += (input.x - s.lookX) * k; s.lookY += (input.y - s.lookY) * k;
  },
  draw(s) {
    people.forEach((o, i) => {
      const p = s.p[i], { inner, eyes, r } = o.userData, speed = Math.hypot(p.vx, p.vy), stretch = 1 + Math.min(speed * .022, .28), a = Math.atan2(p.vy, p.vx);
      o.position.set(p.x, p.y, 0); o.rotation.z = a; o.scale.set(stretch, 1 / Math.sqrt(stretch), 1 / Math.sqrt(stretch));
      inner.rotation.set(-clamp((s.lookY - p.y) * .2, -.6, .6) * s.look, clamp((s.lookX - p.x) * .2, -.6, .6) * s.look, 0);
      inner.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -a));
      const blink = Math.abs(s.t - 1.5 - i * 1.4) < .07 ? .12 : 1; for (const e of eyes) e.scale.y = r * .17 * blink;
    });
    LINKS.forEach(([a, b], i) => { const A = s.p[a], B = s.p[b], l = d.set(B.x - A.x, B.y - A.y, 0).length();
      ropes[i].position.set((A.x + B.x) / 2, (A.y + B.y) / 2, 0); ropes[i].scale.y = l; ropes[i].quaternion.setFromUnitVectors(up, d.normalize()); });
  },
  act: a => a,
  say: s => s.last < 0 ? 'จับใครก็ได้แล้วดึง' : s.last ? `ดึง${TEAM[s.last][0]} คนอื่นขยับตาม` : 'ดึง PM ทุกคนไปด้วยกัน',
  test: {
    input: n => n < 240 ? { held: 3, x: 4.5, y: -.2, near: true } : { events: n === 700 ? ['pull'] : [], paused: true },
    watch: (s, log) => log.push(s.p[0].x),
    expect: (s, log) => ({ 'PM ถูกลากตาม': Math.max(...log) > .3, 'กลับที่เดิม': s.p.every((p, i) => Math.hypot(p.x - TEAM[i][2], p.y - TEAM[i][3]) < .05) }),
  },
});
