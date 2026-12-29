/* The finished work: a client report, a campaign plan, a content pack and a CRM
   record, each as a thing you would recognise on a desk. write(p) fills a piece
   in from the top, p going from 0 to 1. */
import * as T from 'three';
import { G, wash } from './look.js';
import { make } from './icons.js';
const PI = Math.PI, SANS = '"Instrument Sans", ui-sans-serif, sans-serif', INK = '#0C1030', SOFT = '#5C6390', LINES = '#A7ADD6';
const seg = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a))), pop = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);

/* drawing on a page */
const rr = (x, a, b, w, h, q, f) => { x.beginPath(); x.roundRect(a, b, w, h, q); x.fillStyle = f; x.fill(); };
const line = (x, a, b, w, h, f = LINES) => rr(x, a, b, w, h, h / 2, f);
const word = (x, t, a, b, s, f = INK, wt = 600, al = 'left') => { x.font = `${wt} ${s}px ${SANS}`; x.fillStyle = f; x.textAlign = al; x.textBaseline = 'alphabetic'; x.fillText(t, a, b); };
const grad = (x, a, b, c, d) => { const g = x.createLinearGradient(a, b, c, d); g.addColorStop(0, '#8b46ff'); g.addColorStop(.5, '#4a6bff'); g.addColorStop(1, '#1fc6f2'); return g; };
const paper = (x, W, H) => { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#FBFAFF'); g.addColorStop(1, '#D6DAFA'); x.fillStyle = g; x.fillRect(0, 0, W, H); };
const mark = (x, a, b, s) => rr(x, a, b, s, s, s * .3, grad(x, a, b, a + s, b + s));

export function kit(L, small){
  const px = small ? .62 : 1, redraw = [];
  const face = (w, h, rad, size, draw, wipe) => {
    const c = document.createElement('canvas'); c.width = Math.round(size * px); c.height = Math.round(size * px * h / w); const x = c.getContext('2d');
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const paint = () => { x.clearRect(0, 0, c.width, c.height); draw(x, c.width, c.height, c.width / 100); t.needsUpdate = true; }; paint(); redraw.push(paint);
    const s = new T.Shape(), a = w / 2, b = h / 2, q = rad; s.moveTo(-a + q, -b); s.lineTo(a - q, -b); s.quadraticCurveTo(a, -b, a, -b + q); s.lineTo(a, b - q); s.quadraticCurveTo(a, b, a - q, b); s.lineTo(-a + q, b); s.quadraticCurveTo(-a, b, -a, b - q); s.lineTo(-a, -b + q); s.quadraticCurveTo(-a, -b, -a + q, -b);
    const g = new T.ShapeGeometry(s, 12), p = g.attributes.position, uv = g.attributes.uv; for(let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
    const m = new T.MeshPhysicalMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .3, color: '#c9cbe0', roughness: .55, clearcoat: .25, clearcoatRoughness: .3, envMapIntensity: .3 }), u = { value: 1 };
    if(wipe){ m.onBeforeCompile = k => { k.uniforms.uP = u; k.fragmentShader = 'uniform float uP;\n' + k.fragmentShader.replace('#include <map_fragment>', 'if(vMapUv.y < 1. - uP) discard;\n#include <map_fragment>').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(.22, .5, 1.) * smoothstep(.1, 0., vMapUv.y - 1. + uP) * step(uP, .999);'); }; m.customProgramCacheKey = () => 'wipe'; }
    const f = new T.Mesh(g, m); f.receiveShadow = true; f.userData.u = u; return f;
  };
  const grp = (x = 0, y = 0, z = 0, to) => { const g = new T.Group(); g.position.set(x, y, z); if(to) to.add(g); return g; };
  const add = (g, m, x, y, z, to, rx = 0, ry = 0, rz = 0) => { const o = new T.Mesh(g, L[m]); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; to.add(o); return o; };
  /* dark glass frame, a blank page in it, and the written page that wipes in over it */
  const sheet = (w, h, size, blank, full, to, x = 0, y = 0, z = 0) => {
    const g = grp(x, y, z, to); add(G.box(w + .22, h + .22, .2, .098), 'slab', 0, 0, -.02, g);
    const a = face(w, h, .13, size * .5, blank), b = face(w, h, .13, size, full, true); a.position.z = .084; b.position.z = .088; g.add(a, b); g.u = b.userData.u; return g;
  };
  const sign = (s, to) => { const g = grp(0, 0, 0, to); add(G.turn([[0, .16], [.62, .16], [.8, .1], [.84, 0], [.8, -.1], [.62, -.16], [0, -.16]].reverse(), 72), 'gloss', 0, 0, 0, g, PI / 2); add(G.tube([[-.36, .02], [-.1, -.24], [.42, .3]], .1), 'pale', 0, 0, .22, g); wash(g, L.gloss, .9); return g; };

  const P = {
    Reporting(){
      const w = 4.55, h = 5.85, g = grp(), u = w / 100, X = p => -w / 2 + p * u, Y = p => h / 2 - p * u;
      const head = (x, k) => { mark(x, 8 * k, 8 * k, 11 * k); };
      const s = sheet(w, h, 1400, (x, W, H, k) => { paper(x, W, H); [[8, 8, 11, 11], [23, 9, 42, 5], [23, 16, 20, 3], [8, 26, 26, 16], [37, 26, 26, 16], [66, 26, 26, 16], [8, 49, 30, 3.4], [8, 57, 84, 32]].forEach(q => rr(x, ...q.map(n => n * k), 2 * k, 'rgba(120,130,200,.16)')); }, (x, W, H, k) => {
        paper(x, W, H); head(x, k); word(x, 'Client report', 23 * k, 14.4 * k, 8 * k); word(x, 'December', 23 * k, 20 * k, 4.2 * k, SOFT, 500);
        ['Traffic', 'Leads', 'Spend'].forEach((t, i) => { const a = 8 + i * 29; rr(x, a * k, 26 * k, 26 * k, 16 * k, 3 * k, '#fff'); word(x, t, (a + 3) * k, 31.8 * k, 4.2 * k, '#4A5180'); x.beginPath(); [6, 4.4, 5.2, 2, 0].forEach((q, j) => x[j ? 'lineTo' : 'moveTo']((a + 3 + j * 5) * k, (33.8 + (i === 2 ? 6 - q : q)) * k)); x.strokeStyle = ['#8b46ff', '#4a6bff', '#18b4de'][i]; x.lineWidth = 1.4 * k; x.lineJoin = x.lineCap = 'round'; x.stroke(); });
        if(!small) word(x, 'Leads by week', 8 * k, 51.8 * k, 4.8 * k); for(let i = 0; i < 4; i++) line(x, 8 * k, (59 + i * 8) * k, 84 * k, .35 * k, '#B9BEE4'); [84, 76, 52].forEach((q, i) => line(x, 8 * k, (91 + i * 5) * k, q * k, 2 * k));
      }, g);
      const bars = [10, 15, 13, 20, 24, 29].map((q, i) => { const b = grp(X(15 + i * 14), Y(84), .38, g); add(G.box(8.8 * u, q * u, .58, .12), 'gloss', 0, q * u / 2, 0, b); return b; }); wash(g, L.gloss, 2);
      const pts = [[15, 70], [29, 65], [43, 66], [57, 59], [71, 55], [86, 49]].map(([a, b]) => [X(a), Y(b), .82]), tr = add(G.tube(pts, .045), 'pale', 0, 0, 0, g), dots = pts.map(p => add(G.ball(.09), 'pale', ...p, g)), N = tr.geometry.index.count;
      return { g, w, h, write: p => { s.u.value = p; bars.forEach((b, i) => { b.scale.y = Math.max(.001, pop(seg(p, .42 + i * .06, .72 + i * .06))); b.visible = b.scale.y > .01; }); const k = seg(p, .7, 1); tr.geometry.setDrawRange(0, Math.floor(N * k / 3) * 3); dots.forEach((d, i) => d.scale.setScalar(Math.max(.001, pop(seg(k, i / 6, i / 6 + .2))))); } };
    },
    Campaigns(){
      const w = 5.3, h = 5.2, g = grp(), u = w / 100, X = p => -w / 2 + p * u, Y = p => h / 2 - p * u, D = 12.4, x0 = 6.6, y0 = 34, R = 12.3;
      const days = (x, k, on) => { for(let r = 0; r < 5; r++) for(let c = 0; c < 7; c++){ const n = r * 7 + c - 3; rr(x, (x0 + c * D) * k, (y0 + r * R) * k, (D - 1.1) * k, (R - 1.1) * k, 1.8 * k, on && n > 0 && n < 32 ? '#fff' : 'rgba(120,130,200,.13)'); if(on && n > 0 && n < 32) word(x, n, (x0 + c * D + 1.5) * k, (y0 + r * R + 4.1) * k, 3.1 * k, SOFT, 600); } };
      const s = sheet(w, h, 1400, (x, W, H, k) => { paper(x, W, H); rr(x, 0, 0, W, 23 * k, 0, '#9AA4E8'); days(x, k); }, (x, W, H, k) => {
        paper(x, W, H); x.fillStyle = grad(x, 0, 0, W, 26 * k); x.fillRect(0, 0, W, 23 * k); word(x, 'Campaign plan', 6.6 * k, 16.4 * k, 8 * k, '#fff'); word(x, 'January', 93 * k, 16.2 * k, 5 * k, '#fff', 500, 'right');
        ['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach((t, i) => word(x, t, (x0 + i * D + 5.6) * k, 30.6 * k, 3.6 * k, SOFT, 600, 'center')); days(x, k, true);
      }, g);
      for(let i = 0; i < 7; i++) add(G.ring(.2, .05), 'metal', X(14 + i * 12), h / 2 + .1, 0, g, 0, PI / 2, 0);
      const ev = [['Email', 0, 4, 3], ['Social posts', 1, 0, 5], ['Video', 2, 1, 2], ['Follow-up', 3, 0, 3]].map(([t, r, c, n]) => { const W = (n * D - 1.6) * u, b = grp(X(x0 + c * D + .3), Y(y0 + r * R + 8.1), .17, g); add(G.box(W, .32, .26, .1), 'gloss', W / 2, 0, .06, b); const f = label(t, W, .3); f.position.set(W / 2, 0, .196); b.add(f); return b; });
      const fl = grp(X(x0 + 3.8 * D + 5.4), Y(y0 + 3 * R + 9), .1, g); add(new T.CylinderGeometry(.045, .045, 1.5, 16), 'metal', 0, .55, .5, fl, .35); add(G.cut(q => { q.moveTo(0, 0); q.lineTo(.95, .3); q.lineTo(0, .62); q.closePath(); }, .1, .05), 'gloss', .05, .68, .72, fl, .35); add(G.ball(.11), 'pale', 0, 1.28, .77, fl); add(G.turn([[0, 0], [.24, 0], [.26, .05], [.2, .1], [0, .12]]), 'gloss', 0, -.17, .1, fl, PI / 2 * .8); wash(g, L.gloss, 2);
      return { g, w, h, write: p => { s.u.value = p; ev.forEach((b, i) => { const k = pop(seg(p, .4 + i * .13, .62 + i * .13)); b.scale.set(Math.max(.001, k), 1, 1); b.visible = k > .01; }); const k = pop(seg(p, .8, 1)); fl.scale.setScalar(Math.max(.001, k)); } };
    },
    Content(){
      const g = grp(), w = 5.2, h = 5.7;
      /* a video and a story behind the main post */
      const vid = sheet(3.3, 2.2, 700, (x, W, H) => { paper(x, W, H); }, (x, W, H, k) => { x.fillStyle = grad(x, 0, 0, W, H); x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(8,10,40,.3)'; x.beginPath(); x.moveTo(0, H); x.lineTo(0, H * .7); x.lineTo(W * .3, H * .42); x.lineTo(W * .55, H * .72); x.lineTo(W * .75, H * .52); x.lineTo(W, H * .8); x.lineTo(W, H); x.fill(); rr(x, 6 * k, 57 * k, 88 * k, 2 * k, k, 'rgba(255,255,255,.4)'); rr(x, 6 * k, 57 * k, 36 * k, 2 * k, k, '#fff'); }, g, -1.35, 2.0, -.75); vid.rotation.z = .1;
      const play = grp(0, .1, .22, vid); add(G.turn([[0, .1], [.36, .1], [.44, 0], [.36, -.1], [0, -.1]].reverse(), 48), 'pale', 0, 0, 0, play, PI / 2); add(G.cut(q => { q.moveTo(-.12, -.2); q.lineTo(.22, 0); q.lineTo(-.12, .2); q.closePath(); }, .06, .04), 'gloss', 0, 0, .12, play);
      const sto = sheet(1.95, 3.45, 520, (x, W, H) => { paper(x, W, H); }, (x, W, H, k) => { const q = x.createLinearGradient(0, 0, W, H); q.addColorStop(0, '#3b1fae'); q.addColorStop(1, '#16a5dc'); x.fillStyle = q; x.fillRect(0, 0, W, H); for(let i = 0; i < 3; i++) rr(x, (7 + i * 29.5) * k, 7 * k, 27 * k, 2.6 * k, 1.3 * k, i ? 'rgba(255,255,255,.4)' : '#fff'); word(x, 'New', 10 * k, 60 * k, 27 * k, '#fff'); word(x, 'this week', 10 * k, 78 * k, 15 * k, '#fff', 500); rr(x, 10 * k, 145 * k, 52 * k, 18 * k, 9 * k, '#fff'); word(x, 'See more', 36 * k, 157 * k, 9.6 * k, INK, 600, 'center'); }, g, 1.95, .95, -.6); sto.rotation.z = -.09;
      const pw = 3.75, ph = 4.7, post = grp(-.18, -.22, .12, g), u = pw / 100, X = p => -pw / 2 + p * u, Y = p => ph / 2 - p * u;
      const heart = x => { x.moveTo(0, -.34); x.bezierCurveTo(-.56, .02, -.42, .4, -.18, .4); x.bezierCurveTo(-.06, .4, 0, .3, 0, .22); x.bezierCurveTo(0, .3, .06, .4, .18, .4); x.bezierCurveTo(.42, .4, .56, .02, 0, -.34); };
      const s = sheet(pw, ph, 1100, (x, W, H, k) => { paper(x, W, H); [[7, 6, 12, 12], [23, 8, 36, 4], [23, 14, 20, 3], [0, 23, 100, 66]].forEach(q => rr(x, ...q.map(n => n * k), 2 * k, 'rgba(120,130,200,.16)')); }, (x, W, H, k) => {
        paper(x, W, H); x.beginPath(); x.arc(13.5 * k, 12 * k, 6.6 * k, 0, 7); x.fillStyle = grad(x, 7 * k, 6 * k, 20 * k, 18 * k); x.fill(); word(x, 'Your client', 24 * k, 11.6 * k, 5.6 * k); word(x, 'Just now', 24 * k, 17.2 * k, 4.2 * k, SOFT, 500); [86, 90, 94].forEach(a => { x.beginPath(); x.arc(a * k, 12 * k, .95 * k, 0, 7); x.fillStyle = SOFT; x.fill(); });
        const q = x.createLinearGradient(0, 23 * k, W, 89 * k); q.addColorStop(0, '#24126e'); q.addColorStop(.6, '#2c3fd0'); q.addColorStop(1, '#1d9fe0'); x.fillStyle = q; x.fillRect(0, 23 * k, W, 66 * k);
        x.lineWidth = 1.5 * k; x.strokeStyle = INK; x.lineJoin = x.lineCap = 'round'; rr(x, 27 * k, 94.6 * k, 9.6 * k, 7.6 * k, 3.4 * k, 'rgba(0,0,0,0)'); x.stroke(); x.beginPath(); x.moveTo(45 * k, 98 * k); x.lineTo(55 * k, 94 * k); x.lineTo(51 * k, 103.4 * k); x.lineTo(49.4 * k, 99.4 * k); x.closePath(); x.stroke();
        [[8, 109, 84], [8, 115, 58]].forEach(([a, b, c]) => line(x, a * k, b * k, c * k, 2.5 * k));
      }, post);
      const hill = grp(0, Y(88.6), .14, post); add(G.cut(q => { q.moveTo(-1.7, 0); q.lineTo(-.82, 1.22); q.quadraticCurveTo(-.68, 1.38, -.54, 1.2); q.lineTo(-.02, .52); q.lineTo(.36, .98); q.quadraticCurveTo(.5, 1.12, .64, .96); q.lineTo(1.7, 0); q.closePath(); }, .22, .06), 'gloss', 0, .06, .1, hill); const sun = add(G.ball(.3), 'pale', .92, Y(40), .32, post);
      const hr = grp(X(14), Y(98.4), .2, post); add(G.cut(heart, .12, .06), 'gloss', 0, 0, 0, hr); hr.scale.setScalar(.62); wash(post, L.gloss, 1.7); wash(vid, L.gloss, .5);
      return { g, w, h, write: p => { const k = seg(p, 0, .8); s.u.value = k; vid.u.value = seg(p, .1, .6); sto.u.value = seg(p, .2, .8); hill.scale.y = Math.max(.001, pop(seg(p, .45, .8))); sun.scale.setScalar(Math.max(.001, pop(seg(p, .5, .75)))); play.scale.setScalar(Math.max(.001, pop(seg(p, .4, .65)))); hr.scale.setScalar(Math.max(.001, .62 * pop(seg(p, .8, 1)))); } };
    },
    CRM(){
      const w = 5.5, h = 4.7, g = grp(), u = w / 100, X = p => -w / 2 + p * u, Y = p => h / 2 - p * u;
      const s = sheet(w, h, 1400, (x, W, H, k) => { paper(x, W, H); [[6, 7, 26, 28], [37, 10, 34, 6], [37, 19, 24, 4], [37, 28, 50, 4], [6, 42, 88, 12], [6, 60, 88, 20]].forEach(q => rr(x, ...q.map(n => n * k), 2 * k, 'rgba(120,130,200,.16)')); }, (x, W, H, k) => {
        paper(x, W, H); rr(x, 6 * k, 6.5 * k, 27 * k, 29 * k, 4 * k, '#C9CFF8'); word(x, 'Maya', 38 * k, 14.6 * k, 8.6 * k); rr(x, 71 * k, 7.6 * k, 23 * k, 8.4 * k, 4.2 * k, '#DCE0FF'); word(x, 'Contact', 82.5 * k, 13.3 * k, 4.3 * k, '#3340B8', 600, 'center');
        x.strokeStyle = '#4a5cf0'; x.lineWidth = 1 * k; x.lineJoin = x.lineCap = 'round'; x.beginPath(); x.roundRect(38 * k, 20 * k, 6.4 * k, 4.8 * k, 1 * k); x.moveTo(38.3 * k, 20.6 * k); x.lineTo(41.2 * k, 23 * k); x.lineTo(44.1 * k, 20.6 * k); x.stroke(); line(x, 48 * k, 21.4 * k, 38 * k, 2.2 * k);
        x.beginPath(); x.roundRect(39.3 * k, 28 * k, 3.8 * k, 6.4 * k, 1 * k); x.moveTo(40.7 * k, 32.9 * k); x.lineTo(41.7 * k, 32.9 * k); x.stroke(); line(x, 48 * k, 30.2 * k, 28 * k, 2.2 * k);
        word(x, 'Stage', 6 * k, 43.6 * k, 4.2 * k, SOFT); rr(x, 6 * k, 46 * k, 88 * k, 10 * k, 5 * k, '#fff'); ['New', 'Qualified', 'Meeting', 'Client'].forEach((t, i) => word(x, t, (17 + i * 22) * k, 52.7 * k, 4 * k, SOFT, 600, 'center'));
        word(x, 'Reply drafted', 6 * k, 64 * k, 4.2 * k, SOFT); [[6, 67.5, 36], [6, 73, 30], [6, 78.5, 22]].forEach(([a, b, c]) => line(x, a * k, b * k, c * k, 2.2 * k));
      }, g);
      const who = make('crm', L).g; who.children.slice(2).forEach(o => { o.visible = false; }); const av = grp(X(19.5) + .16, Y(22.6), .34, g); who.scale.set(.6, .6, .5); av.add(who); const f = av.children[0]; f.position.set(.02, .06, 0);
      const st = grp(X(39), Y(51), .16, g); add(G.box(1.26, .54, .28, .13), 'gloss', 0, 0, .06, st); const sl = label('Qualified', 1.22, .4); sl.position.z = .206; st.add(sl);
      const bub = grp(X(61), Y(73), .3, g); add(G.box(1.35, .86, .34, .16), 'gloss', 0, 0, 0, bub); add(G.ball(.14), 'gloss', -.45, -.46, 0, bub); [-.3, 0, .3].forEach(x => add(G.ball(.09), 'pale', x, 0, .2, bub)); wash(st, L.gloss, .8); wash(bub, L.gloss, .8);
      return { g, w, h, write: p => { s.u.value = p; av.scale.setScalar(Math.max(.001, pop(seg(p, .2, .5)))); const k = seg(p, .55, .85), e = 1 - Math.pow(1 - k, 3); st.position.x = X(17 + 22 * e); st.scale.setScalar(Math.max(.001, pop(seg(p, .5, .62)))); bub.scale.setScalar(Math.max(.001, pop(seg(p, .78, 1)))); } };
    }
  };
  /* white words on a glossy bar */
  function label(t, w, h){ const f = face(w, h, .04, 260 * w / .9, (x, W, H) => word(x, t, W / 2, H * .7, H * .58, '#fff', 600, 'center')); f.material = new T.MeshBasicMaterial({ map: f.material.map, transparent: true, depthWrite: false, toneMapped: false }); f.receiveShadow = false; return f; }
  return { P, face, grp, add, sheet, sign, redraw: () => redraw.forEach(f => f()), word };
}
