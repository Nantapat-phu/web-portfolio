// ขน วัสดุ และไอคอนของแนว D ทุกชิ้นปั้นจากรูปทรงในโค้ด ไม่มีไฟล์โมเดลจากที่อื่น
import { THREE, mesh, renderer, scene, clamp } from './kit.js';
export const BLUE = '#1b5cff', YELLOW = '#ffcf24', NAVY = '#0b1f5c', WHITE = '#ffffff';
const V2 = (x, y) => new THREE.Vector2(x, y), V3 = (x, y, z = 0) => new THREE.Vector3(x, y, z);

// ท้องฟ้าจำลองให้ผิววาวสะท้อน: ฟ้าด้านบน เมฆตรงกลาง น้ำเงินเข้มเป็นขอบ
const sky = new THREE.Scene(); sky.background = new THREE.Color('#bcd8ff');
for (const [x, y, z, w, h, color, power] of [[0, 6, 0, 14, 14, '#3f8dff', 1.3], [-5, 2, 3, 3, 5, WHITE, 6], [5, 1, 4, 1.2, 6, WHITE, 5], [0, -5, 0, 14, 14, '#eef4ff', 1.6], [2, 0, -6, 8, 2, NAVY, 1], [-2, -1.6, 7, 12, 2.6, NAVY, 1], [3, 2.6, 6, 9, 1.4, '#1746c4', 1], [4, 4, 5, 3, 1, YELLOW, 2]]) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
  m.position.set(x, y, z); m.lookAt(0, 0, 0); sky.add(m);
}
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(sky, .02).texture; scene.environmentIntensity = .45;

const soft = color => new THREE.MeshPhysicalMaterial({ color, roughness: .42, clearcoat: .7, clearcoatRoughness: .25 });
const blue = soft(BLUE), ink = new THREE.MeshPhysicalMaterial({ color: '#0a1230', roughness: .12, clearcoat: 1 }), yellow = soft(YELLOW), navy = soft(NAVY), white = soft(WHITE);
// โครเมียมสะท้อนห้องของตัวเอง: แถบไฟขาวคมด้านบน กลางเป็นเงินเทาฟ้า เส้นขอบฟ้าเข้ม แล้วมีแสงฟ้าสะท้อนจากพื้น จึงเห็นความกลม
const room = new THREE.Scene(); room.background = new THREE.Color('#a6b4d2');
for (const [x, y, z, w, h, color, power] of [[0, 6, 1, 18, 6, '#dfe9ff', 1.3], [-1, 4, 5, 13, 1.5, WHITE, 7], [-6, 1.5, 3, 1.6, 6, WHITE, 5], [6, 1, 3, 1, 5, WHITE, 4], [0, -2, 6, 20, 1.9, '#0b1738', 1], [0, -4.6, 4, 18, 3, '#cfe0ff', 1.6], [0, -7, 0, 18, 8, '#33426b', 1]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); }
export const chrome = new THREE.MeshStandardMaterial({ color: '#ffffff', metalness: 1, roughness: .1, envMap: new THREE.PMREMGenerator(renderer).fromScene(room, .015).texture, envMapIntensity: 1.1 });
const add = (g, geometry, material, x = 0, y = 0, z = 0) => { const m = mesh(geometry, material); m.position.set(x, y, z); g.add(m); return m; };
const ball = new THREE.SphereGeometry(1, 48, 32), blob = (g, m, x, y, z, sx, sy = sx, sz = sx) => { const o = add(g, ball, m, x, y, z); o.scale.set(sx, sy, sz); return o; };
const puff = (points, depth, bevel, closed = true) => {
  const shape = Array.isArray(points) ? new THREE.Shape(points.map(p => V2(...p))) : points;
  return new THREE.ExtrudeGeometry(shape, { depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 6, curveSegments: 24 }).translate(0, 0, -depth / 2);
};
const tube = (points, r, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => V3(...p)), closed), 90, r, 16, closed);
const round = (w, h, r) => { const s = new THREE.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s; };

// ขนนุ่ม: วางเปลือกซ้อนกันออกจากผิว แต่ละชั้นเหลือแค่ปลายเส้นขนที่เรียวลง
const LAYERS = 26;
export function fur(g, geometry, color, x = 0, y = 0, z = 0, len = .1, dense = 40, root = [.62, .68, .82]) {
  const base = add(g, geometry, new THREE.MeshStandardMaterial({ color, roughness: 1, side: THREE.DoubleSide }), x, y, z), m = new THREE.MeshStandardMaterial({ color, roughness: 1 });
  m.onBeforeCompile = s => {
    s.vertexShader = 'varying float vK; varying vec3 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vK = float(gl_InstanceID + 1) / ${LAYERS}.; vP = position; transformed += normal * vK * ${len.toFixed(3)} - vec3(0., vK * vK * ${(len * .45).toFixed(3)}, 0.);`);
    s.fragmentShader = 'varying float vK; varying vec3 vP;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec3 q = vP * ${dense.toFixed(1)} + 1.6 * sin(vP.yzx * 23.) + .9 * sin(vP.zxy * 51.), c = floor(q); float h = fract(sin(dot(c, vec3(12.99, 78.23, 37.72))) * 43758.55), h2 = fract(h * 91.7);
      if (length(fract(q) - .5 + .35 * vec3(h - .5, h2 - .5, .5 - h)) > .78 * (1. - vK / (.45 + .55 * h))) discard;
      diffuseColor.rgb *= mix(vec3(${root.join()}), vec3(1.12), vK);          // โคนขนอมฟ้า ปลายขนสว่าง`);
  };
  m.customProgramCacheKey = () => `fur${len}-${dense}-${root}`;
  const shells = new THREE.InstancedMesh(geometry, m, LAYERS); for (let i = 0; i < LAYERS; i++) shells.setMatrixAt(i, new THREE.Matrix4());
  shells.raycast = () => {}; shells.frustumCulled = false; base.add(shells); return base;
}
const TAU = Math.PI * 2;

// ประกายสี่แฉกแบบพองลม: กลางหนา ปลายเรียวแหลม
export const sparkle = r => {
  const N = 96, R = 14, g = new THREE.SphereGeometry(1, N, R * 2).rotateX(Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), a = Math.atan2(y, x), c = Math.abs(Math.cos(a)) ** .5 + Math.abs(Math.sin(a)) ** .5, k = Math.min(1, Math.hypot(x, y)) * r / c ** 1.9; p.setXYZ(i, k * Math.cos(a), k * Math.sin(a), p.getZ(i) * r * .24); }
  g.computeVertexNormals(); return mesh(g, chrome);
};
// ตัวเขียนเส้นเดียวตามภาพฟอนต์ใน Inspire: เส้นฐาน y 0, ตัวเล็กสูง 1, ตัวใหญ่สูง 2
const M = [[0, 1], [0, .5], [0, 0], [.04, .5], [.22, .92], [.45, .9], [.52, .5], [.52, 0], [.56, .5], [.74, .92], [.97, .9], [1.04, .5], [1.08, .12], [1.26, 0], [1.45, .16]], put = (p, x) => p.map(([a, b]) => [a * 1.16 + x, b]);
const WORDS = {
  hi: [[[.12, 2.05], [.06, 1.4], [0, .7], [0, 0]], [[1.12, 2.05], [1.08, 1.4], [1.03, .7], [1.05, 0]], [[-.02, .98], [.5, 1.08], [1.08, 1.02]], [[1.62, 1], [1.58, .5], [1.64, .1], [1.84, 0], [2.02, .18]], [[1.66, 1.52], [1.67, 1.56]], [[2.42, .08], [2.38, -.16], [2.22, -.4]], [[3.22, 2.05], [3.17, 1.4], [3.12, .7], [3.12, 0]], [[3.66, 2.1], [3.62, 1.86], [3.5, 1.66]], put(M, 3.92)],
  frame: [[[.14, 1.95], [.1, 1.3], [.04, .6], [0, 0]], [[-.28, 1.8], [.14, 1.98], [.7, 1.96], [1.24, 2.1]], [[.08, 1.02], [.5, 1.1], [.95, 1.08]], [[1.4, 1], [1.38, .5], [1.38, 0], [1.42, .5], [1.6, .9], [1.92, .92]], [[2.9, .82], [2.6, 1], [2.24, .8], [2.14, .4], [2.34, .02], [2.66, .12], [2.86, .5], [2.94, .96], [2.9, .5], [2.98, .08], [3.22, .08]], put(M, 3.5), [[5.38, .46], [5.76, .52], [6.02, .76], [5.82, 1.02], [5.5, .86], [5.35, .42], [5.56, .03], [5.92, .03], [6.2, .26]]],
};
// write(k) เขียนถึงสัดส่วน k แล้วคืนตำแหน่งปลายปากกา
const bead = new THREE.SphereGeometry(1, 24, 16);
export const shell = new THREE.MeshPhysicalMaterial({ color: '#062a9c', roughness: .35, clearcoat: .8 });
export function script(name, r = .205) {
  const g = new THREE.Group(), pen = new THREE.Vector3(), a = new THREE.Vector3(); let at = 0;
  const lines = WORDS[name].map((p, n) => { const c = new THREE.CatmullRomCurve3(p.map(([x, y]) => V3(x + .3 * y, y, n * .02)), false, 'centripetal'), size = c.getLength(), seg = Math.max(8, Math.ceil(size * 18)), from = at; at += size + .35;
    const geo = new THREE.TubeGeometry(c, seg, r, 20), P = geo.attributes.position, N = geo.attributes.normal, fat = u => 1 + .2 * Math.exp(-(((u * size) / .22) ** 2)) + .2 * Math.exp(-((((1 - u) * size) / .22) ** 2));      // ปลายเส้นพองเป็นหยดเหมือนลูกโป่งฟอยล์
    for (let i = 0; i < P.count; i++) { const e = r * (fat(Math.floor(i / 21) / seg) - 1); P.setXYZ(i, P.getX(i) + N.getX(i) * e, P.getY(i) + N.getY(i) * e, P.getZ(i) + N.getZ(i) * e); }
    const line = add(g, geo, chrome), ends = [blob(g, chrome, 0, 0, 0, r * 1.2), blob(g, chrome, 0, 0, 0, r * 1.2)]; ends[0].position.copy(c.getPointAt(0));
    const back = add(g, new THREE.TubeGeometry(c, seg, r * 1.42, 14), shell, .07, -.12, -.34), caps = [blob(g, shell, 0, 0, 0, r * 1.42), blob(g, shell, 0, 0, 0, r * 1.42)];      // ตัวรองสีน้ำเงินด้านหลังให้ตัวหนังสือมีความหนา
    const turns = c.points.slice(1, -1).flatMap((q, i) => { if (q.clone().sub(c.points[i]).normalize().dot(c.points[i + 2].clone().sub(q).normalize()) > -.4) return []; let u = 0; for (let k = 0; k <= seg; k++) if (c.getPointAt(k / seg).distanceTo(q) < c.getPointAt(u).distanceTo(q)) u = k / seg; return [[u, blob(g, chrome, q.x, q.y, q.z, r)]]; });      // จุดที่เส้นหักกลับ ท่อบีบ จึงใส่ลูกกลมปิด
    return { c, size, seg, from, line, ends, turns, back, caps }; });
  g.traverse(o => { o.castShadow = o.receiveShadow = false; if (o.geometry === ball) o.geometry = bead; });
  return { root: g, write(k) {
    const d = k * (at - .35); let last;
    for (const l of lines) { const p = clamp((d - l.from) / l.size, 0, 1), n = Math.floor(p * l.seg), on = d > l.from; for (const o of [l.line, l.back, ...l.ends, ...l.caps]) o.visible = on; for (const [u, b] of l.turns) b.visible = on && p >= u; if (d >= l.from - .35) last = [l, clamp((d - l.from + .35) / .35, 0, 1)]; if (!on) continue; l.line.geometry.setDrawRange(0, n * 120); l.back.geometry.setDrawRange(0, n * 84); l.c.getPointAt(n / l.seg, l.ends[1].position); l.caps.forEach((o, i) => o.position.copy(l.ends[i].position).add(l.back.position)); }
    const [l, hop] = last ?? [lines[0], 1], prev = lines[lines.indexOf(l) - 1];
    if (d < l.from && prev) prev.c.getPointAt(1, pen).lerp(l.c.getPointAt(0, a), hop); else l.c.getPointAt(clamp((d - l.from) / l.size, 0, 1), pen);
    return pen;
  } };
}
export { blob, tube, puff, ink, add, soft };
