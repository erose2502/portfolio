import { tiles } from './tiles.js';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
(window.requestIdleCallback || setTimeout)(() => { try { window.__i3 = tiles(reduce); } catch(e){ console.warn('3D icons off', e.message); } }, { timeout: 900 });
