import { hero } from './hero.js';
import { tiles } from './tiles.js';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, h = document.getElementById('h3');
try { if(h) window.__h3 = hero(h, reduce); } catch(e){ h.classList.remove('is-live'); h.classList.add('is-off'); console.warn('3D hero off', e.message); }
(window.requestIdleCallback || setTimeout)(() => { try { window.__i3 = tiles(reduce); } catch(e){ console.warn('3D icons off', e.message); } }, { timeout: 900 });
