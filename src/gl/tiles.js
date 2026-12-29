/* Every .gt[data-i] on the page is a real 3D icon. One small WebGL canvas draws
   them all and copies each into its own tile, and only while something moves. */
import * as T from 'three';
import { room, looks, lights } from './look.js';
import { make, NAMES } from './icons.js';

export function tiles(reduce){
  const N = 288, r = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(1); r.setSize(N, N, false); r.setClearColor(0, 0); r.toneMapping = T.NeutralToneMapping; r.setScissorTest(true);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .1, 40), L = looks(); cam.position.z = 8.2; scene.environment = room(r); lights(scene);
  const model = {}, all = [], g = window.gsap, get = n => model[n] || (model[n] = make(n, L));
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  let pend = 0, px = null, py = null;

  function paint(o){
    const w = o.cv.clientWidth; if(!w) return false;
    const s = Math.min(N, Math.max(48, Math.round(w * dpr)));
    if(o.cv.width !== s){ o.cv.width = o.cv.height = s; }
    const m = get(o.n); m.act(o.p); m.g.rotation.set(.2 + o.rx, -.42 + o.ry + o.spin, 0); m.g.scale.setScalar(o.k); m.g.position.y = o.y;
    scene.add(m.g); r.setViewport(0, 0, s, s); r.setScissor(0, 0, s, s); r.render(scene, cam); scene.remove(m.g);
    o.c.clearRect(0, 0, s, s); o.c.drawImage(r.domElement, 0, N - s, s, s, 0, 0, s, s);
    return true;
  }
  function frame(){
    pend = 0; let more = false;
    for(const o of all){
      if(!o.seen) continue;
      if(!reduce && px !== null){
        const b = o.box, x = Math.max(-1, Math.min(1, (px - b.x) / 520)), y = Math.max(-1, Math.min(1, (py - b.y) / 520));
        const dx = x * .62 - o.ry, dy = y * .34 - o.rx;
        if(Math.abs(dx) + Math.abs(dy) > .004){ o.ry += dx * .12; o.rx += dy * .12; o.dirty = true; more = true; }
      }
      if(o.dirty){ if(paint(o)){ o.dirty = false; if(!o.ok){ o.ok = true; o.el.classList.add('is-3d'); } } }
    }
    if(more) ask();
  }
  function ask(){ if(!pend) pend = requestAnimationFrame(frame); }
  function where(o){ const b = o.el.getBoundingClientRect(); o.box = { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }
  const io = new IntersectionObserver(es => { es.forEach(e => { const o = e.target._i3; o.seen = e.isIntersecting; if(o.seen){ where(o); o.dirty = true; } }); ask(); }, { rootMargin: '10%' });
  const ro = new ResizeObserver(es => { es.forEach(e => { const o = e.target._i3; o.dirty = true; where(o); }); ask(); });

  document.querySelectorAll('.gt[data-i]').forEach(el => {
    if(NAMES.indexOf(el.dataset.i) < 0) return;
    const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); el.appendChild(cv);
    const o = el._i3 = { el, cv, c: cv.getContext('2d'), n: el.dataset.i, p: 1, rx: 0, ry: 0, spin: 0, k: 1, y: 0, dirty: true, seen: false, box: { x: 0, y: 0 } };
    all.push(o); io.observe(el); ro.observe(el);
    if(reduce || !g) return;
    const host = el.closest('a,button,li,.way,.wkr') || el; let last = 0;
    host.addEventListener('pointerenter', () => { const t = Date.now(); if(t - last > 900){ last = t; play(el); } });
  });
  if(!reduce){
    addEventListener('pointermove', e => { if(e.pointerType === 'touch') return; px = e.clientX; py = e.clientY; ask(); }, { passive: true });
    let t = 0; addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => { all.forEach(o => o.seen && where(o)); ask(); }, 90); }, { passive: true });
  }
  /* one turn, with the icon doing its own thing on the way */
  function play(el, d = 1.15){
    const o = el && el._i3; if(!o || reduce || !g) return;
    const up = () => { o.dirty = true; ask(); };
    if(o.tw) o.tw.kill();
    o.tw = g.timeline({ onUpdate: up }).fromTo(o, { spin: -Math.PI * 2, k: .9 }, { spin: 0, k: 1, duration: d, ease: 'power3.out' }, 0).fromTo(o, { p: 0 }, { p: 1, duration: d, ease: 'none' }, .1).fromTo(o, { y: 0 }, { y: .16, duration: d * .32, yoyo: true, repeat: 1, ease: 'power2.out' }, 0);
  }
  return { play, all };
}
