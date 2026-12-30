// Entry point. The page works as plain HTML first; the 3D scene is added on top when the browser can run it.
import { picker } from './picker.js';
import { postcard } from './postcard.js';
import { logo } from './logo.js';
import { nav } from './nav.js';
import { caseStudies } from './case.js';
import { pass } from './pass.js';
import { anchors } from './stops.js';
const sections = [...document.querySelectorAll('main > section')];
pass(); picker(); caseStudies(); postcard(); logo(); nav();
import('../scene/main.js').then(() => { document.body.dataset.scene = 'on'; }, e => { console.warn('3D scene unavailable, showing the plain page.', e); document.body.classList.add('flat'); document.body.classList.remove('opening'); }).then(() => anchors(sections));
