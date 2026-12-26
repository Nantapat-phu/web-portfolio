// ฉากคือฟังก์ชันของ p (0..1): p เดิมได้ภาพเดิมเสมอ ห้ามใช้เวลาหรือค่าสุ่มไม่มี seed ใน renderAt
//   ?p=0.5  หยุดที่จุดนั้น     ?check  ชื่อแท็บเป็น PASS ถ้า p เดิมได้ภาพเดิมทุกพิกเซล
import * as THREE from 'three';

const canvas = document.querySelector('canvas'), stage = document.querySelector('.stage');
const lines = [...document.querySelectorAll('.line')].map(el => ({ el, w: el.dataset.w.split(' ').map(Number) }));
const q = new URLSearchParams(location.search);
const { clamp, smoothstep, lerp, degToRad, seededRandom } = THREE.MathUtils;

// ถ้าไม่มี WebGL บรรทัดนี้ throw ก่อนใส่คลาส js หน้าเว็บจึงยังอ่านได้เป็นข้อความปกติ
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: q.has('check') });
document.documentElement.classList.add('js');
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, .1, 100);
scene.background = new THREE.Color('#12372a');
scene.add(new THREE.HemisphereLight('#ffffff', '#12372a', 1.4));
const key = new THREE.DirectionalLight('#fff0dc', 2.6);
key.position.set(-3, 4, 6);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.normalBias = .02;
Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 });
scene.add(key);

// บอร์ดงาน 4 คอลัมน์ x 3 แถว ใบสุดท้ายที่เข้าที่เป็นสีเน้น
seededRandom(7);
const spread = r => (seededRandom() - .5) * 2 * r;
const board = new THREE.Group(), geometry = new THREE.BoxGeometry(1.15, .78, .1);
scene.add(board);
const cards = Array.from({ length: 12 }, (_, i) => {
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: i === 11 ? '#ffb627' : '#f2efe6', roughness: .7 }));
  mesh.castShadow = mesh.receiveShadow = true;
  board.add(mesh);
  return { mesh, start: .2 + i * .03,
    from: [spread(2.5), spread(1.9), spread(1.6)], turn: [spread(1.2), spread(1.2), spread(1.4)],
    to: [(i % 4 - 1.5) * 1.35, (1 - Math.floor(i / 4)) * .98, 0] };
});

const stacked = matchMedia('(max-width: 767px), (max-aspect-ratio: 11/10)');
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight, narrow = stacked.matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.setViewOffset(w, h, narrow ? 0 : -w * .22, narrow ? h * .18 : 0, w, h);
  // ถอยกล้องให้ฉากกว้าง 7 สูง 5.6 หน่วยพอดีกับพื้นที่ที่ข้อความไม่ได้ใช้
  camera.position.z = Math.max(7 / (camera.aspect * (narrow ? 1 : .52)), 5.6 / (narrow ? .6 : .9)) / (2 * Math.tan(degToRad(camera.fov / 2)));
}

window.renderAt = p => {
  p = clamp(p, 0, 1);
  for (const { mesh, start, from, turn, to } of cards) {
    const k = smoothstep(p, start, start + .3);
    mesh.position.set(...from.map((v, a) => lerp(v, to[a], k)));
    mesh.rotation.set(...turn.map(v => v * (1 - k)));
  }
  board.rotation.set(-.12, lerp(-.5, .28, smoothstep(p, 0, .9)), 0);
  for (const { el, w } of lines) el.style.opacity = smoothstep(p, w[0], w[1]) * (1 - smoothstep(p, w[2], w[3]));
  renderer.render(scene, camera);
};
resize();

const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
const target = () => clamp(-stage.getBoundingClientRect().top / (stage.offsetHeight - innerHeight), 0, 1);
let p = q.has('p') ? +q.get('p') || 0 : target(), drawn = -1, before = 0;
addEventListener('resize', () => { resize(); drawn = -1; });

if (q.has('check')) {
  const shot = x => { renderAt(x); return canvas.toDataURL(); };
  const a = shot(.4); shot(.9); shot(.1);
  document.title = shot(.4) === a && shot(.7) !== a ? 'PASS' : 'FAIL';
} else requestAnimationFrame(function loop(now) {
  const dt = now - before; before = now;
  if (!q.has('p')) { const goal = target(); p = smooth ? p + (goal - p) * (1 - Math.exp(-dt / 120)) : goal; }
  if (Math.abs(p - drawn) > 1e-5) { renderAt(p); drawn = p; } // หน้าไม่ขยับก็ไม่กินการ์ดจอ
  requestAnimationFrame(loop);
});
