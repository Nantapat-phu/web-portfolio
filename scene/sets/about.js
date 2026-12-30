// About: the star on its own stand, beside the pass that hangs in css/about.css.
import { THREE } from '../kit.js';
import { BLUE, YELLOW, WHITE } from '../cast.js';
import { podium, pop } from './parts.js';
const FLOOR = -1.75, SIZE = 1.3;
const root = new THREE.Group(), base = podium(root, 2.6, 1.45, { floor: WHITE, rim: BLUE, line: YELLOW, stripe: BLUE }); base.position.y = FLOOR; base.rotation.x = .1;

export const about = {
  root, targets: [],
  look: () => ({ area: 'beside', box: { w: 6.1, h: 5.4 }, hero: { x: -.1, y: FLOOR + 1.5 * SIZE, s: SIZE }, badge: { x: 2.35, y: .9, z: .5, s: 1.05 } }),
  make: () => ({}),
  step() {},
  draw(q, { show }) { base.scale.set(2.6 * pop(show), 1, 1.45 * pop(show)); },
};
