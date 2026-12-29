import { hero } from './hero.js';
import { tiles } from './tiles.js';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, h = document.getElementById('h3');
/* without 3D the four steps are a plain list, and the buttons still change it */
function plain(h){ const b = [...h.querySelectorAll('.h3__j')], t = h.querySelectorAll('.h3__s b'); b.forEach(q => q.addEventListener('click', () => { b.forEach(o => o.setAttribute('aria-pressed', o === q)); q.dataset.steps.split('|').forEach((w, i) => { t[i].textContent = w; }); })); }
try { if(h) window.__h3 = hero(h, reduce); } catch(e){ h.classList.remove('is-live'); h.classList.add('is-off'); console.warn('3D hero off', e.message); plain(h); }
(window.requestIdleCallback || setTimeout)(() => { try { window.__i3 = tiles(reduce); } catch(e){ console.warn('3D icons off', e.message); } }, { timeout: 900 });
