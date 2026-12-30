// Shared base: camera, light, pointer input, and time in fixed steps (same input, same state)
//   ?at=2.5 freezes the picture at 2.5 seconds
//   ?check  the tab title becomes PASS when the same input gives the same state and picture, and the scene's own tests hold
import * as THREE from 'three';
import { narrow as narrowQuery } from '../js/stops.js';
export { THREE };
export const H = 1 / 120, $ = s => document.querySelector(s);
export const { clamp, lerp } = THREE.MathUtils;
export const mesh = (geometry, material) => { const m = new THREE.Mesh(geometry, material); m.castShadow = m.receiveShadow = true; return m; };

const q = new URLSearchParams(location.search), canvas = $('canvas');
export const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, 1, 100);
export const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: q.has('check') || q.has('at') });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
scene.add(new THREE.HemisphereLight('#ffffff', '#b9a48c', 2.1));
const key = new THREE.DirectionalLight('#fff4e2', 2.4);
key.position.set(-4, 7, 9); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.normalBias = .03;
Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, far: 30 });
scene.add(key);

// box: size of the scene in units, use: share of the screen it may fill, x y: shift right and up as a share of the screen
export function run({ box, make, step, draw, targets, say, act, tap, test }) {
  let state, W, HGT, narrow;
  const input = { held: -1, over: -1, x: 0, y: 0, dx: 0, dy: 0, near: false, look: null, events: [], paused: matchMedia('(prefers-reduced-motion: reduce)').matches };
  function resize() {
    W = canvas.clientWidth; HGT = canvas.clientHeight;
    if (narrow !== narrowQuery.matches) { narrow = narrowQuery.matches; state = make(narrow); if (input.paused) state.idle = 0; input.held = -1; }
    const b = box[narrow ? 'tall' : 'wide'];
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(W, HGT, false);
    camera.aspect = W / HGT;
    camera.position.z = Math.max(b.w / (camera.aspect * b.use[0]), b.h / b.use[1]) / (2 * Math.tan(camera.fov * Math.PI / 360));
    camera.setViewOffset(W, HGT, -b.x * W, b.y * HGT, W, HGT);
    camera.updateMatrixWorld();
  }
  const paint = s => { draw(s, { W, HGT }); renderer.render(scene, camera); };
  resize(); addEventListener('resize', resize);

  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1)), at = new THREE.Vector3(), ndc = new THREE.Vector2();
  function point(e) {
    ray.setFromCamera(ndc.set(e.clientX / W * 2 - 1, 1 - e.clientY / HGT * 2), camera);
    ray.ray.intersectPlane(plane, at); input.x = at.x; input.y = at.y;
  }
  const shown = o => !o || (o.visible && shown(o.parent));      // hidden things must not catch taps
  function pick(e) {
    point(e);
    let o = ray.intersectObjects(targets.filter(shown), true)[0]?.object;
    while (o && !targets.includes(o)) o = o.parent;
    return o ? targets.indexOf(o) : -1;
  }
  // Where the pointer is anywhere on the page, also over the cards and buttons, so the star can look at it. null: no pointer
  const look = e => { ndc.set(e.clientX / W * 2 - 1, 1 - e.clientY / HGT * 2); ray.setFromCamera(ndc, camera); ray.ray.intersectPlane(plane, at); input.look = [at.x, at.y]; }, away = () => { input.look = null; };
  for (const n of ['pointermove', 'pointerdown']) addEventListener(n, look, { passive: true });
  addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') away(); }); addEventListener('pointercancel', away); document.documentElement.addEventListener('pointerleave', away);
  let grabX = 0, grabY = 0, far = 0;
  // Touching an object plays with it; touching empty space scrolls the page as usual
  if (getComputedStyle(canvas).touchAction === 'auto') canvas.addEventListener('touchstart', e => { if (pick(e.touches[0]) >= 0) e.preventDefault(); }, { passive: false });
  canvas.addEventListener('pointerdown', e => {
    if (e.button || input.held >= 0) return;
    const i = pick(e); if (i < 0) return;
    input.held = i; input.dx = input.dy = 0; grabX = input.x; grabY = input.y; far = 0; input.near = true;
    canvas.setPointerCapture(e.pointerId); canvas.classList.add('held');
  });
  canvas.addEventListener('pointermove', e => {
    if (input.held < 0) { input.over = pick(e); canvas.classList.toggle('on', input.over >= 0); } else { point(e); input.dx = input.x - grabX; input.dy = input.y - grabY; far = Math.max(far, Math.hypot(input.dx, input.dy)); }
    input.near = true;
  });
  const drop = () => { input.held = -1; canvas.classList.remove('held'); };
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(n, drop);
  canvas.addEventListener('pointerleave', () => { input.near = false; input.over = -1; });
  for (const b of document.querySelectorAll('[data-act]')) b.addEventListener('click', () => input.events.push(act(b.dataset.act)));
  const pause = $('#pause'), label = () => { pause.textContent = input.paused ? 'Play motion' : 'Pause motion'; document.body.classList.toggle('paused', input.paused); };
  pause.addEventListener('click', () => { input.paused = !input.paused; label(); }); label();

  const advance = (s, i) => {
    if (!i.paused) s.t = (s.t + H) % 10;                 // idle motion loops every 10 seconds
    s.idle += ((i.paused || i.held >= 0 ? 0 : 1) - s.idle) * (1 - Math.exp(-H / .4));
    step(s, i);
  };
  if (q.has('check')) {
    const blank = { held: -1, over: -1, x: 0, y: 0, dx: 0, dy: 0, near: false, events: [], paused: false };
    const once = () => { const s = make(narrow), log = []; for (let n = 0; n < 1800; n++) { advance(s, { ...blank, ...test.input(n) }); test.watch?.(s, log); } paint(s); return { s, log, pic: canvas.toDataURL() }; };
    const a = once(), b = once(), json = JSON.stringify(a.s);
    const result = { 'same input, same state': json === JSON.stringify(b.s), 'same state, same picture': a.pic === b.pic, 'no broken numbers': !/null/.test(json.replace(/"to":null/g, '')), ...test.expect(a.s, a.log) };
    console.log(JSON.stringify(result));
    document.title = Object.values(result).every(Boolean) ? 'PASS' : 'FAIL ' + Object.keys(result).filter(k => !result[k]);
    return;
  }
  if (q.has('at')) { window.seek = t => { state = make(narrow); for (let n = 0; n < t / H; n++) { advance(state, input); input.events.length = 0; } paint(state); }; seek(+q.get('at')); return; }      // freeze at that second, for checking
  canvas.addEventListener('click', e => { if (far > .12) return; const event = tap?.(pick(e)); if (event !== undefined) input.events.push(event); });   // letting go after a drag is not a tap
  const out = $('output'); let before = 0, debt = 0;
  requestAnimationFrame(function loop(now) {
    debt = Math.min(debt + (now - before) / 1000, 30 * H); before = now;
    while (debt >= H) { advance(state, input); input.events.length = 0; debt -= H; }
    paint(state);
    const text = say(state); if (out.textContent !== text) out.textContent = text;
    requestAnimationFrame(loop);
  });
}
