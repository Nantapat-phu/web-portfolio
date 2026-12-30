// The sky behind every page. Each page asks for an hour of the day; scrolling flies there through the clouds.
// The clouds, sun, stars and rain clouds are all drawn in one fragment shader, so there are no pictures to load.
import { THREE, renderer, scene, clamp, lerp } from './kit.js';
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
// edge, deep: the blue. mid, low: the horizon. lit, body, shade: the clouds
// shape: [how much cloud, 0 clouds below .. 1 clouds above, 0 a bank .. 1 scattered, horizon strength]
// feel: [thin streaks, stars, sun, storm]. sun: where it stands, as a share of the screen
const MOODS = {
  morning: { edge: '#99def7', deep: '#409cf2', mid: '#dcecff', low: '#dcecff', lit: '#fffef9', body: '#dbf0ff', shade: '#80baf0', shape: [0, 0, 0, 0], feel: [.6, 0, 0, 0] },
  noon:    { edge: '#d9f0ff', deep: '#a9d6ff', mid: '#eaf5ff', low: '#ffffff', lit: '#ffffff', body: '#f1f8ff', shade: '#b4d6f8', shape: [.02, 0, .75, .5], feel: [.25, 0, .75, 0], sun: [.965, .93], disc: '#ffdc5c' },
  high:    { edge: '#a4d8ff', deep: '#62b0fb', mid: '#d3eaff', low: '#ffffff', lit: '#ffffff', body: '#e4f2ff', shade: '#8fc3f6', shape: [.12, 0, -.35, .3], feel: [0, 0, 0, 0] },
  // milk is behind a project up close, where people read
  milk:    { edge: '#f4f9ff', deep: '#c3dfff', mid: '#ffffff', low: '#ffffff', lit: '#ffffff', body: '#ffffff', shade: '#9fc6f2', shape: [-.02, 0, .8, .4], feel: [.4, 0, 0, 0] },
  matinee: { edge: '#8fdcff', deep: '#54b4ff', mid: '#8ed3ff', low: '#dff4ff', lit: '#ffffff', body: '#eefaff', shade: '#8accf7', shape: [-.03, 0, .5, 1], feel: [0, 0, .75, 0], sun: [.27, .62], disc: '#ffdc5c' },
  jet:     { edge: '#c4e5ff', deep: '#8cc9ff', mid: '#c9e6ff', low: '#e6f4ff', lit: '#ffffff', body: '#e4f2ff', shade: '#a3cdf6', shape: [-.12, 0, 0, .5], feel: [1.5, 0, 0, 0] },
  night:   { edge: '#1b3f9c', deep: '#0b1f5c', mid: '#16348a', low: '#2148ad', lit: '#3a62c6', body: '#254aa8', shade: '#14307e', shape: [-.03, 0, 0, .7], feel: [0, 1, 0, 0] },
  sunset:  { edge: '#ffe79a', deep: '#ffd84f', mid: '#ffd84f', low: '#ffc414', lit: '#fffbe6', body: '#fff0b0', shade: '#f2b212', shape: [0, 0, .1, 1], feel: [.5, 0, .8, 0], sun: [.62, .66] },
  shower:  { edge: '#c9e2fb', deep: '#8fbdf0', mid: '#cfe5fc', low: '#f1f8ff', lit: '#ffffff', body: '#e3effc', shade: '#86b0e4', shape: [.03, 1, .8, .35], feel: [0, 0, 0, 1] },
  evening: { edge: '#2a63e6', deep: '#1746c4', mid: '#5f97f5', low: '#ffe9a6', lit: '#fff8dc', body: '#ffe694', shade: '#7da6ee', shape: [-.2, 0, 0, .1], feel: [0, .55, 0, 0] },
};
const PROJECTS = ['high', 'matinee', 'jet', 'night', 'sunset'], PAGES = ['morning', 'noon', null, 'shower', 'evening', 'morning'];      // null: Projects, where the chosen project decides
const COLOURS = ['disc', 'edge', 'deep', 'mid', 'low', 'lit', 'body', 'shade'], KEYS = [...COLOURS, 'shape', 'feel', 'sun'];
const flat = m => KEYS.map(k => COLOURS.includes(k) ? rgb(m[k] ?? '#fffdea') : m[k] ?? [.5, 1.35]);      // no sun: it waits above the screen
const MOOD = Object.fromEntries(Object.entries(MOODS).map(([k, m]) => [k, flat(m)]));
// Blue mixed straight into yellow turns to mud, so every change passes through a white cloud
const CLOUD = ['#ffffff', '#cfe8ff', '#a4d2ff', '#e6f3ff', '#ffffff', '#ffffff', '#eef6ff', '#b5d6f8'].map(rgb), through = f => Math.min(1, 4.6 * f * (1 - f));
const cloud = (now, white) => now.map((v, i) => CLOUD[i] ? v.map((x, j) => lerp(x, CLOUD[i][j], white)) : v);
const mix = (a, b, f) => a.map((v, i) => v.map((x, j) => lerp(x, b[i][j], f)));

const dots = new Uint8Array(256 * 256); for (let i = 0, r = 7; i < dots.length; i++) { r = Math.imul(r ^ r >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; dots[i] = (r ^ r >>> 13) & 255; }      // seeded, so always the same clouds
const grit = new THREE.DataTexture(dots, 256, 256, THREE.RedFormat); grit.wrapS = grit.wrapT = THREE.RepeatWrapping; grit.minFilter = grit.magFilter = THREE.LinearFilter; grit.needsUpdate = true;
const FRAG = `varying vec2 v; uniform sampler2D grit; uniform float t, ratio, climb, fly; uniform vec3 disc, hand, edge, deep, mid, low, lit, body, shade, tap; uniform vec4 shape, feel; uniform vec2 sun;
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return texture2D(grit, (i + f + .5) / 256.).r; }
const mat2 R = mat2(1.6, 1.2, -1.2, 1.6);
float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * n(p); p = R * p + 7.3; a *= .5; } return s; }
float puffs(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 6; i++) { s += a * abs(2. * n(p) - 1.); p = R * p + 3.7 + t * .02; a *= .52; } return s; }
float puffs3(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 3; i++) { s += a * abs(2. * n(p) - 1.); p = R * p + 3.7 + t * .02; a *= .52; } return s; }
// A tap grows a cloud that slowly melts away
float grown(vec2 p) { vec2 q = (p - tap.xy) * vec2(1., 1.55); float k = smoothstep(0., .7, tap.z) * (1. - smoothstep(3.5, 7., tap.z)) * (1. - feel.y) * (1. - feel.w); return k * .62 * exp(-dot(q, q) * 34.); }
float want(vec2 p) {
  float y = mix(p.y, 1. - p.y, shape.y), bank = mix(-.30, .16, smoothstep(.66, .04, y - .1 * smoothstep(.2, .8, abs(p.x)))), loose = -.085 + .10 * smoothstep(.2, .9, abs(p.x)) - .02 * y;
  return mix(bank, loose, shape.z) + shape.x + fly * .30 + grown(p);
}
float heap(vec2 p) { vec2 q = p * vec2(1.5, 2.1) + vec2(t * .02, climb); return fbm(q * 1.4 + 11.) - .44 + want(p) + .55 * (puffs(q * 2.3) - .36); }
float soft(vec2 p) { vec2 q = p * vec2(1.5, 2.1) + vec2(t * .02, climb); return fbm(q * 1.4 + 11.) - .44 + want(p) + .55 * (puffs3(q * 2.3) - .36); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float twinkle(vec2 p, float size) {      // four-point stars, brighter near the pointer
  vec2 g = p * size, i = floor(g), f = fract(g) - .5; float r = hash(i); if (r < .62) return 0.;
  f -= (vec2(hash(i + 3.1), hash(i + 7.7)) - .5) * .6; float near = hand.z * exp(-dot(p - hand.xy, p - hand.xy) * 14.);
  float s = (.024 + .06 * hash(i + 1.3)) * (1. + 1.6 * near), d = abs(f.x) * abs(f.y) * 60. + length(f);
  return smoothstep(s * 1.9, s * .4, d) * (.55 + .45 * sin(t * (1. + 2. * r) + r * 40.));
}
void main() {
  vec2 p = vec2((v.x - .5) * ratio, v.y), at = p, away = p - hand.xy; float hole = hand.z * exp(-dot(away, away) * 22.);
  vec3 c = mix(edge, deep, smoothstep(.95, .1, length((p - vec2(.12, .82)) * vec2(.75, 1.05))));
  float rise = smoothstep(.95, .45, p.y) * shape.w; c = mix(c, mid, rise); c = mix(c, low, smoothstep(.5, .0, p.y) * shape.w);
  vec2 s = vec2((sun.x - .5) * ratio, sun.y); float far = length(p - s);
  c = mix(c, vec3(1., .99, .93), feel.z * .6 * exp(-far * 4.2)); c = mix(c, disc, smoothstep(0., .5, feel.z) * smoothstep(.155, .150, far));
  c = mix(c, vec3(1.), feel.y * max(twinkle(p, 9.), .8 * twinkle(p + 4.7, 17.)));
  // Night: a tap calls a shooting star, and one passes by itself now and then
  vec2 dir = normalize(vec2(-1., -.42)); float lone = mod(t, 9.); vec3 shot = tap.z < 1.3 ? vec3(tap.xy, tap.z) : vec3(.42 * ratio, .93, lone);
  { vec2 h = p - (shot.xy + dir * shot.z * .95); float along = dot(h, -dir), side = abs(dot(h, vec2(-dir.y, dir.x))), life = smoothstep(0., .12, shot.z) * smoothstep(1.2, .6, shot.z);
    c = mix(c, vec3(1., .87, .35), feel.y * life * clamp(step(0., along) * smoothstep(.42, 0., along) * smoothstep(.006, 0., side - .001) + smoothstep(.016, .008, length(h)), 0., 1.)); }
  p -= away * hole * .55;
  vec2 w = mat2(.94, .34, -.34, .94) * p; w += .16 * vec2(n(w * 3. + 4.), n(w * 3.));
  float thin = fbm(w * vec2(2.2, 7.) + vec2(t * (.008 + .10 * max(feel.x - 1., 0.)), climb)) * smoothstep(.35, .75, fbm(w * 2.1 + 30.) * 1.35);
  c = mix(c, lit, smoothstep(.2, .62, thin) * min(feel.x, 1.) * (1. - hole));
  float d = heap(p) - hole * .3, a = smoothstep(0., .13, d);
  if (a > 0.) {
    float dark = max(soft(p + vec2(-.018, .03)), 0.) + max(soft(p + vec2(-.045, .075)), 0.) * .9, k = exp(-2.6 * dark) * (.72 + .55 * smoothstep(.0, .3, d));
    vec3 m = mix(shade, body, smoothstep(.12, .5, k)); m = mix(m, lit, smoothstep(.42, .85, k));
    // Storm: a tap warms the cloud from inside, once and slowly, never a strobe
    float glow = feel.w * smoothstep(0., .25, tap.z) * exp(-1.5 * tap.z) * exp(-dot(at - tap.xy, at - tap.xy) * 9.); glow *= smoothstep(.1, .7, k); m = mix(m, vec3(.60, .74, 1.), smoothstep(0., .5, glow)); m = mix(m, vec3(1., .95, .76), smoothstep(.4, .9, glow));
    c = mix(c, m, a);
  }
  c += (texture2D(grit, (floor(gl_FragCoord.xy) + floor(t * 10.) * vec2(37., 71.) + .5) / 256.).r - .5) * .04;
  gl_FragColor = vec4(c, 1.);
}`;
const screen = (uniforms, fragmentShader) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader })); m.frustumCulled = false; return m; };
const uniforms = Object.fromEntries([['grit', grit], ['t', 0], ['ratio', 1], ['climb', 0], ['fly', 0], ['hand', new THREE.Vector3()], ['tap', new THREE.Vector3(0, 0, 99)], ...KEYS.map(k => [k, COLOURS.includes(k) ? new THREE.Vector3() : k === 'sun' ? new THREE.Vector2() : new THREE.Vector4()])].map(([k, value]) => [k, { value }]));
// Clouds are soft, so they are drawn at one dot per pixel whatever the screen, then stretched behind the scene. This is what keeps phones quick.
const off = new THREE.Scene(), eye = new THREE.Camera(), sheet = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false });
off.add(screen(uniforms, FRAG));
const backdrop = screen({ map: { value: sheet.texture } }, 'varying vec2 v; uniform sampler2D map; void main() { gl_FragColor = vec4(texture2D(map, v).rgb, 1.); }'); backdrop.renderOrder = -1; scene.add(backdrop);

// c: page 0..5 with the way between two pages, air: how much of each project's sky, hand and tap: [x, y, strength or age]
// Returns the colour near the bottom of the screen, for the parts of the page that must match it
export function drawSky({ c, air, t, hand, tap, read, W, HGT }) {
  const top = Math.max(...air), project = cloud(air.reduce((sum, w, i) => sum.map((v, k) => v.map((x, j) => x + w * MOOD[PROJECTS[i]][k][j])), MOOD.night.map(v => v.map(() => 0))), through(top));
  const i = Math.min(4, Math.floor(c)), way = clamp(c - i, 0, 1), f = way * way * (3 - 2 * way), of = n => PAGES[n] ? MOOD[PAGES[n]] : project, page = cloud(mix(of(i), of(i + 1), f), through(f)), now = read ? cloud(mix(page, MOOD.milk, read), .6 * through(read)) : page;
  KEYS.forEach((k, n) => uniforms[k].value.fromArray(now[n]));
  uniforms.t.value = t; uniforms.ratio.value = W / HGT; uniforms.climb.value = 1.6 * (i + f) + .8 * air.reduce((sum, w, n) => sum + w * n, 0); uniforms.fly.value = Math.max(Math.sin(Math.PI * f) ** 2, i + f > 1.5 && i + f < 2.5 ? 4 * top * (1 - top) : 0);
  uniforms.hand.value.fromArray(hand); uniforms.tap.value.fromArray(tap);
  if (sheet.width !== W || sheet.height !== HGT) sheet.setSize(W, HGT);
  renderer.setRenderTarget(sheet); renderer.render(off, eye); renderer.setRenderTarget(null);
  return now[KEYS.indexOf('body')];
}
