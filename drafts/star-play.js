// หน้าลองเล่นตัวละคร
import { THREE, scene, run, clamp } from './kit.js';
import { star, rest, live, pose } from './star.js';
import { NAVY } from './cast.js';
const hero = star(), FLOOR = -1.18, SAY = { flip: 'Ta-da!', dance: 'This is my song.', wink: 'Got you.', held: 'Hey! Put me down.', '': 'Poke me or throw me around.' }; scene.add(hero.root, hero.pops);
const shade = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshBasicMaterial({ color: NAVY, transparent: true })); shade.position.z = -1.2; scene.add(shade);
run({
  box: { wide: { w: 5.6, h: 4.3, use: [1, 1], x: 0, y: 0 }, tall: { w: 3.9, h: 5.4, use: [1, 1], x: 0, y: .04 } }, targets: [hero.root],
  make: () => ({ t: 0, idle: 1, ...rest() }),
  step(s, input) { live(s, input, input.events[0], [2, 1.4], -.3); },
  draw(s) {
    const p = pose(hero, s), x = s.x + p.x, y = s.y + p.y, up = clamp((y + .1) / 1.6, 0, 1), k = 1 / Math.sqrt(p.squash);
    hero.root.position.set(x, y, 0); hero.root.scale.set(k, p.squash, k); hero.root.rotation.set(-s.lookY * .1, s.lookX * .3 + p.turn, p.tilt); hero.pops.position.set(s.x, s.y, 0);
    shade.position.set(x, FLOOR - .02, -.4); shade.scale.set(.95 - .4 * up, .085 - .03 * up, 1); shade.material.opacity = .28 - .16 * up;
  },
  act: a => a, tap: i => i === 0 ? 'poke' : undefined, say: s => SAY[s.held > .5 ? 'held' : s.trick],
  test: { input: n => ({ held: n > 500 && n < 620 ? 0 : -1, dx: 1.2, dy: .8, events: n === 100 || n === 160 ? ['poke'] : n === 1100 ? ['wink'] : [] }), watch: (s, log) => log.push([s.trick, s.x, s.held, s.bursts.length]),
    expect: (s, log) => ({ 'แตะแล้วตีลังกา': log[150][0] === 'flip', 'แตะซ้ำได้ดาวเพิ่ม': log[170][3] === 2, 'ดาวหายเอง': !s.bursts.length, 'ปุ่มใช้ได้': log[1150][0] === 'wink', 'ยกขึ้นได้': log.some(l => l[2] > .9 && l[1] > .9), 'กลับมายืนที่เดิม': Math.hypot(s.x, s.y) < .02 && !s.trick }) },
});
for (const b of document.querySelectorAll('[data-cap]')) b.addEventListener('click', () => { hero.cap.visible = !hero.cap.visible; b.textContent = hero.cap.visible ? 'Cap off' : 'Cap on'; });
