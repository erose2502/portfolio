/* Three directions for the hero, as still pictures: ?idea=1, 2 or 3 */
import * as T from 'three';
import { room, looks, lights, wash, G } from './look.js';
import { make } from './icons.js';
const PI = Math.PI, SANS = '"Instrument Sans", sans-serif', INK = '#0C1030';

export function idea(box, n){
  const canvas = box.querySelector('canvas'), r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setClearColor(0, 0); r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(27, 1, .1, 80), L = looks(); scene.environment = room(r); lights(scene);
  const sun = new T.DirectionalLight('#dfe4ff', 1.1); sun.position.set(-3.5, 9, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 7; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, far: 30 }); scene.add(sun);
  const all = new T.Group(); scene.add(all);
  const mat = (c, o = {}) => new T.MeshPhysicalMaterial({ color: c, roughness: .3, metalness: .1, clearcoat: .8, clearcoatRoughness: .15, envMapIntensity: .6, ...o });
  L.slab = mat('#141833', { roughness: .22, metalness: .35 }); L.dark = mat('#0b0e22', { roughness: .4, metalness: .3, envMapIntensity: .45 }); L.key = mat('#232a55', { roughness: .45, clearcoat: .3 }); L.metal = mat('#8f9be8', { roughness: .26, metalness: .75 }); L.paper = mat('#eceaff', { roughness: .6, clearcoat: .1, envMapIntensity: .35 });
  const grp = (x = 0, y = 0, z = 0, to = all) => { const g = new T.Group(); g.position.set(x, y, z); to.add(g); return g; };
  const add = (g, m, x = 0, y = 0, z = 0, to = all, rx = 0, ry = 0, rz = 0) => { const o = new T.Mesh(g, typeof m === 'string' ? L[m] : m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; to.add(o); return o; };
  /* soft light that also shows over the page */
  const tex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), q = x.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.3, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
  const glow = (col, s, o, x, y, z, to = all, sy = s) => { const p = new T.Sprite(new T.SpriteMaterial({ map: tex, color: col, opacity: o, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor })); p.scale.set(s, sy, 1); p.position.set(x, y, z); to.add(p); return p; };
  const beam = (pts, w = .03, to = all) => { const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'centripetal'); [[w, 1], [w * 4.6, .22]].forEach(([q, o]) => { const m = new T.Mesh(new T.TubeGeometry(c, 90, q, 12), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor, uniforms: { o: { value: o } }, vertexShader: 'varying vec2 u; varying vec3 n, v; void main(){ u = uv; vec4 q = modelViewMatrix * vec4(position, 1.); v = normalize(-q.xyz); n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * q; }', fragmentShader: 'uniform float o; varying vec2 u; varying vec3 n, v; void main(){ float f = pow(abs(dot(normalize(n), normalize(v))), 1.6); float e = smoothstep(0., .08, u.x) * smoothstep(1., .94, u.x); vec3 c = mix(vec3(.6,.4,1.), vec3(.25,.88,1.), u.x) * f * o * e; gl_FragColor = vec4(c, max(c.r, max(c.g, c.b))); }' })); m.renderOrder = 5; to.add(m); }); return c; };

  /* flat faces with real content on them */
  const face = (w, h, rad, px, draw, o = {}) => {
    const c = document.createElement('canvas'), H = Math.round(px * h / w); c.width = px; c.height = H; const x = c.getContext('2d'); draw(x, px, H);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16;
    const s = new T.Shape(), a = w / 2, b = h / 2, q = rad; s.moveTo(-a + q, -b); s.lineTo(a - q, -b); s.quadraticCurveTo(a, -b, a, -b + q); s.lineTo(a, b - q); s.quadraticCurveTo(a, b, a - q, b); s.lineTo(-a + q, b); s.quadraticCurveTo(-a, b, -a, b - q); s.lineTo(-a, -b + q); s.quadraticCurveTo(-a, -b, -a + q, -b);
    const g = new T.ShapeGeometry(s, 16), p = g.attributes.position, uv = g.attributes.uv; for(let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
    const m = o.lit ? new T.MeshBasicMaterial({ map: t, toneMapped: false }) : new T.MeshPhysicalMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .3, color: '#c9cbe0', roughness: .55, clearcoat: .25, clearcoatRoughness: .3, envMapIntensity: .3 });
    const f = new T.Mesh(g, m); f.receiveShadow = true; return f;
  };
  const rr = (x, a, b, w, h, q, f) => { x.beginPath(); x.roundRect(a, b, w, h, q); x.fillStyle = f; x.fill(); };
  const line = (x, a, b, w, h, f) => rr(x, a, b, w, h, h / 2, f);
  const word = (x, t, a, b, s, f = INK, wt = 600, al = 'left') => { x.font = `${wt} ${s}px ${SANS}`; x.fillStyle = f; x.textAlign = al; x.textBaseline = 'alphabetic'; x.fillText(t, a, b); };
  const grad = (x, a, b, c, d) => { const g = x.createLinearGradient(a, b, c, d); g.addColorStop(0, '#8b46ff'); g.addColorStop(.5, '#4a6bff'); g.addColorStop(1, '#1fc6f2'); return g; };
  const tick = (x, cx, cy, s, f) => { x.beginPath(); x.moveTo(cx - s, cy); x.lineTo(cx - s * .25, cy + s * .7); x.lineTo(cx + s, cy - s * .7); x.strokeStyle = f; x.lineWidth = s * .42; x.lineCap = x.lineJoin = 'round'; x.stroke(); };
  const PAPER = (x, W, H) => { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#FBFAFF'); g.addColorStop(1, '#D9DCFA'); x.fillStyle = g; x.fillRect(0, 0, W, H); };
  /* a client report; flat = bars drawn, otherwise the bars stand on the page in 3D */
  const report = flat => (x, W, H) => {
    const u = W / 100; PAPER(x, W, H); rr(x, 8 * u, 8 * u, 11 * u, 11 * u, 3.4 * u, grad(x, 8 * u, 8 * u, 19 * u, 19 * u)); word(x, 'Client report', 23 * u, 14 * u, 7.4 * u); word(x, 'December', 23 * u, 19.4 * u, 3.9 * u, '#5C6390', 500);
    ['Traffic', 'Leads', 'Spend'].forEach((t, i) => { const a = (8 + i * 29) * u; rr(x, a, 26 * u, 26 * u, 16 * u, 3 * u, '#fff'); word(x, t, a + 3 * u, 31.6 * u, 3.7 * u, '#4A5180', 600); x.beginPath(); [[0, 6], [5, 4.4], [10, 5.2], [15, 2], [20, 0]].forEach(([p, q], k) => x[k ? 'lineTo' : 'moveTo'](a + (3 + p) * u, (33.6 + (i === 2 ? 6 - q : q)) * u)); x.strokeStyle = ['#8b46ff', '#4a6bff', '#18b4de'][i]; x.lineWidth = 1.3 * u; x.lineJoin = x.lineCap = 'round'; x.stroke(); });
    word(x, 'Leads by week', 8 * u, 51.5 * u, 4.4 * u); for(let i = 0; i < 4; i++) line(x, 8 * u, (59 + i * 8) * u, 84 * u, .35 * u, '#B9BEE4');
    if(flat) [10, 15, 13, 20, 24, 29].forEach((h, i) => rr(x, (11 + i * 14) * u, (84 - h) * u, 8 * u, h * u, 2 * u, grad(x, 8 * u, 52 * u, 92 * u, 84 * u)));
    [84, 78, 84, 52].forEach((w, i) => line(x, 8 * u, (92 + i * 5) * u, w * u, 1.9 * u, '#A7ADD6'));
    line(x, 8 * u, 121 * u, 40 * u, .4 * u, '#7178A8'); word(x, 'Approved by', 8 * u, 125.6 * u, 3.4 * u, '#5C6390', 500);
  };
  const seal = (s, to, x, y, z) => { const g = grp(x, y, z, to); add(G.turn([[0, .16], [.62, .16], [.8, .1], [.84, 0], [.8, -.1], [.62, -.16], [0, -.16]].reverse(), 72), 'gloss', 0, 0, 0, g, PI / 2); add(G.tube([[-.36, .02], [-.1, -.24], [.42, .3]], .1), 'pale', 0, 0, .22, g); g.scale.setScalar(s); wash(g, L.gloss, .9); return g; };
  const star = (s, to, x, y, z) => { const g = grp(x, y, z, to); add(G.star(1, .34, 2.8, 200, 60), 'gloss', 0, 0, 0, g); wash(g, L.gloss, .8); g.scale.setScalar(s); return g; };
  const sheet = (w, h, d, draw, px, to, x, y, z, m = 'paper') => { const g = grp(x, y, z, to); add(G.box(w, h, d, .16), m, 0, 0, 0, g); const f = face(w - .02, h - .02, Math.min(.17, w * .05), px, draw); f.position.z = d / 2 + .004; g.add(f); return g; };
  let look = [0, 1.6, 0], el = .12, need = [8.2, 9.2], yaw = 0;

  const ideas = {
    /* 1. the finished work itself, bigger than anything else on the page */
    1(){
      el = .1; look = [0, 0, 0]; need = [8.5, 8.7]; const s = grp(.1, -.1, 0); s.rotation.set(-.1, -.44, .035);
      const W = 5, H = 6.7, u = W / 100, top = H / 2, X = p => -W / 2 + p * u, Y = p => top - p * u;
      const g1 = add(G.box(W, H, .16, .18), 'slab', .34, .16, -.55, s, 0, 0, -.045), g2 = add(G.box(W, H, .16, .18), 'slab', .66, .3, -1.05, s, 0, 0, -.09);
      sheet(W, H, .2, report(false), 1500, s, 0, 0, 0);
      const bars = grp(0, 0, .1, s); [10, 15, 13, 20, 24, 29].forEach((h, i) => add(G.box(8.6 * u, h * u, .62, .13), 'gloss', X(15 + i * 14), Y(84 - h / 2), .3, bars)); wash(bars, L.gloss, 1.9);
      const trend = [[15, 70], [29, 65], [43, 66], [57, 59], [71, 55], [86, 49]].map(([a, b]) => [X(a), Y(b), .82]); add(G.tube(trend, .05), 'pale', 0, 0, 0, s); trend.forEach(p => add(G.ball(.1), 'pale', ...p, s));
      /* the AI fills the page in */
      const a = star(.92, s, X(100) + .15, Y(6), 1.0); glow('#7a5cff', 4, .55, X(100) + .15, Y(6), .5, s); beam([[X(98), Y(14), 1.0], [X(104), Y(28), 1.25], [X(99), Y(42), 1.1], [X(88), Y(48), .9]], .032, s);
      /* the person signs it off */
      add(G.tube([[0, 0], [.16, .3], [.24, .06], [.4, .26], [.5, .02], [.72, .22], [.86, .06], [1.3, .16]].map(([p, q]) => [X(11) + p, Y(120) + q, .125]), .022), 'ink', 0, 0, 0, s);
      const pen = make('pen', L).g; pen.children[1].visible = false; const ph = grp(X(37) + .02, Y(118.4), .16, s); ph.rotation.set(.5, .5, -.2); pen.position.set(.88, .86, 0); pen.scale.set(.95, 1.2, .95); ph.add(pen); pen.traverse(o => { o.castShadow = true; });
      seal(.82, s, X(87), Y(118), .34);
    },
    /* 2. the desk where the work happens */
    2(){
      el = .36; look = [0, .95, 0]; need = [8.5, 8.2]; const d = grp(-.1, 0, 0); d.rotation.y = .2;
      add(G.box(7.7, .22, 4.6, .1), 'slab', .05, -.12, .1, d); [[-3.45, -1.8], [3.5, -1.8], [-3.45, 2.0], [3.5, 2.0]].forEach(([x, z]) => add(new T.CylinderGeometry(.09, .06, 1.7, 20), 'metal', x, -1.05, z, d));
      const lap = grp(-.8, 0, -.3, d); add(G.box(4.5, .17, 3, .08), 'metal', 0, .1, .2, lap); add(G.box(4.1, .03, 1.5, .014), 'dark', 0, .19, -.18, lap);
      for(let j = 0; j < 5; j++) for(let i = 0; i < 13; i++){ if(j === 4 && i > 3 && i < 9){ if(i === 4) add(G.box(1.46, .07, .23, .03), 'key', 0, .215, .42, lap); continue; } add(G.box(.27, .07, .23, .03), 'key', -1.86 + i * .31, .215, -.78 + j * .3, lap); }
      add(G.box(1.35, .02, .84, .009), 'slab', 0, .19, 1.14, lap);
      const lid = grp(0, .16, -1.28, lap); lid.rotation.x = -.24; add(G.box(4.5, 3.05, .12, .055), 'metal', 0, 1.53, 0, lid);
      const f = face(4.28, 2.82, .08, 1600, (x, W, H) => {
        const u = W / 100; const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#2A1C74'); g.addColorStop(.6, '#141C58'); g.addColorStop(1, '#0B4568'); x.fillStyle = g; x.fillRect(0, 0, W, H);
        x.save(); x.translate(23 * u, 5 * u); x.shadowColor = 'rgba(0,0,10,.5)'; x.shadowBlur = 5 * u; rr(x, 0, 0, 54 * u, 90 * u, 2 * u, '#fff'); x.shadowBlur = 0; x.beginPath(); x.roundRect(0, 0, 54 * u, 90 * u, 2 * u); x.clip(); report(true)(x, 54 * u, 90 * u); x.restore();
        line(x, 32 * u, 65 * u, 36 * u, .1, '#fff');
      }, { lit: true }); f.position.set(0, 1.53, .065); lid.add(f); glow('#5a5cff', 7, .34, 0, 1.6, .5, lid, 5);
      /* the AI at work on the screen */
      star(.66, d, 1.42, 3.35, -.5); glow('#7a5cff', 3, .5, 1.42, 3.35, -.7, d);
      /* the phone where a person approves */
      const ph = grp(2.55, .02, 1.05, d); ph.rotation.set(0, -.3, 0); ph.scale.setScalar(1.22); add(G.box(1.1, .16, .8, .07), 'metal', 0, .08, -.16, ph); const p = grp(0, .14, 0, ph); p.rotation.x = -.26; add(G.box(1.36, 2.7, .15, .073), 'metal', 0, 1.35, 0, p);
      const s = face(1.27, 2.61, .17, 760, (x, W, H) => {
        const u = W / 100; const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#F8F7FF'); g.addColorStop(1, '#D5DAFB'); x.fillStyle = g; x.fillRect(0, 0, W, H); rr(x, 34 * u, 5 * u, 32 * u, 8 * u, 4 * u, '#0B0E22');
        word(x, 'Ready for you', 50 * u, 29 * u, 10.4 * u, INK, 600, 'center');
        x.save(); x.translate(21 * u, 37 * u); x.shadowColor = 'rgba(30,30,90,.35)'; x.shadowBlur = 6 * u; rr(x, 0, 0, 58 * u, 78 * u, 4 * u, '#fff'); x.shadowBlur = 0; x.beginPath(); x.roundRect(0, 0, 58 * u, 78 * u, 4 * u); x.clip(); report(true)(x, 58 * u, 78 * u); x.restore();
        rr(x, 9 * u, 128 * u, 82 * u, 27 * u, 13.5 * u, '#1B3BFF'); word(x, 'Approve', 57 * u, 145.6 * u, 12 * u, '#fff', 600, 'center'); tick(x, 22 * u, 141.5 * u, 4.6 * u, '#fff'); word(x, 'Ask for a change', 50 * u, 173 * u, 7.6 * u, '#3B4377', 600, 'center');
      }, { lit: true }); s.position.set(0, 1.35, .079); p.add(s); glow('#8f9bff', 3.4, .3, 0, 1.4, .3, p);
      /* the work travels from one to the other */
      const c = beam([[1.1, 1.7, .1], [1.5, 2.3, .8], [2.0, 2.2, 1.25]], .03, d); const m = sheet(.01, .01, .01, report(true), 20, d, ...c.getPointAt(.5).toArray()); m.visible = false;
      /* a mug, so it is somebody's desk */
      const mug = grp(-3.05, 0, 1.55, d); add(G.turn([[0, 0], [.4, 0], [.46, .05], [.47, .9], [.44, .94], [.4, .9], [.39, .12], [0, .1]]), 'gloss', 0, 0, 0, mug); add(G.ring(.25, .062, PI * 1.15, 40), 'gloss', -.45, .47, 0, mug, 0, 0, PI * .43); add(new T.CylinderGeometry(.395, .395, .02, 40), 'ink', 0, .74, 0, mug); wash(mug, L.gloss, .7);
    },
    /* 3. client work on a production line */
    3(){
      el = .3; look = [0, .75, 0]; need = [9.7, 8.4]; const d = grp(0, 0, 0); d.rotation.y = .3;
      const LN = 9.2; add(G.cut(s => { s.absarc(LN / 2 - .4, 0, .4, -PI / 2, PI / 2); s.lineTo(-LN / 2 + .4, .4); s.absarc(-LN / 2 + .4, 0, .4, PI / 2, PI * 1.5); s.closePath(); }, 1.9, .01, 2), 'dark', 0, 0, 0, d);
      for(let i = 0; i < 26; i++) add(G.box(.05, .035, 1.88, .015), 'key', -LN / 2 + .5 + i * .328, .415, 0, d);
      [-1.06, 1.06].forEach(z => { add(G.box(LN - .5, .34, .14, .06), 'metal', 0, .02, z, d); for(let i = 0; i < 10; i++) add(new T.CylinderGeometry(.1, .1, .05, 24), 'gloss', -4 + i * .89, .02, z + Math.sign(z) * .08, d, PI / 2); }); [-3.4, 0, 3.4].forEach(x => [-.95, .95].forEach(z => { add(G.box(.18, 1.5, .18, .06), 'metal', x, -.85, z, d); add(G.box(.42, .1, .42, .04), 'dark', x, -1.62, z, d); }));
      /* a brief goes in */
      const b = make('brief', L).g; b.scale.setScalar(.92); const bh = grp(-3.65, 1.36, .1, d); bh.rotation.set(-.12, .12, 0); bh.add(b); b.traverse(o => { o.castShadow = true; });
      /* the AI machine */
      const m = grp(-1.35, .4, 0, d); add(G.cut(s => { s.moveTo(-1.5, 0); s.lineTo(-1.5, 2.3); s.quadraticCurveTo(-1.5, 2.7, -1.1, 2.7); s.lineTo(1.1, 2.7); s.quadraticCurveTo(1.5, 2.7, 1.5, 2.3); s.lineTo(1.5, 0); s.lineTo(1.12, 0); s.lineTo(1.12, 1.5); s.quadraticCurveTo(1.12, 1.9, .72, 1.9); s.lineTo(-.72, 1.9); s.quadraticCurveTo(-1.12, 1.9, -1.12, 1.5); s.lineTo(-1.12, 0); s.closePath(); }, 1.7, .07), 'slab', 0, 0, 0, m, 0, PI / 2);
      add(G.box(1.86, .7, .1, .05), 'gloss', 0, 2.28, 0, m).visible = false; const side = grp(0, 1.15, 1.6, m); add(G.box(1.45, 1.9, .12, .05), 'ink', 0, 0, 0, side); star(.56, side, 0, .12, .2); glow('#7a5cff', 2.4, .6, 0, .12, .16, side); [0, 1, 2].forEach(i => add(G.ball(.06), 'hot', -.2 + i * .2, -.74, .08, side)); wash(m, L.gloss, 1.4);
      glow('#59c8ff', 2.6, .5, 1.0, .9, 0, m); add(new T.CylinderGeometry(.05, .05, .5, 16), 'metal', .4, 2.98, 0, m); add(G.ball(.14), 'hot', .4, 3.3, 0, m);
      /* a person checks it */
      const p = grp(1.15, .55, -1.55, d); p.scale.setScalar(1.22); add(G.turn([[0, 0], [.62, 0], [.74, .3], [.72, 1.1], [.52, 1.5], [.2, 1.66], [0, 1.68]]), 'gloss', 0, -.2, 0, p).scale.z = .7; add(G.ball(.4), 'pale', 0, 1.92, 0, p); add(new T.SphereGeometry(.43, 40, 20, 0, PI * 2, 0, PI * .52), 'ink', 0, 1.96, -.03, p, -.22); add(G.tube([[.55, 1.05, .1], [.72, .8, .62], [.3, .86, 1.12]], .15), 'gloss', 0, 0, 0, p); add(G.ball(.18), 'pale', .24, .9, 1.16, p); wash(p, L.gloss, 1);
      const st = grp(1.42, 1.32, -.1, d); add(new T.CylinderGeometry(.1, .13, .62, 24), 'pale', 0, .1, 0, st); add(G.turn([[0, -.42], [.4, -.42], [.42, -.3], [.3, -.18], [0, -.16]]), 'gloss', 0, 0, 0, st); wash(st, L.gloss, .6);
      /* the finished report comes out, approved */
      const o = grp(3.45, 1.78, .1, d); o.rotation.set(-.1, .1, 0); sheet(1.95, 2.55, .12, report(true), 900, o, 0, 0, 0); seal(.42, o, .82, -.98, .2);
      const mid = grp(1.4, .52, .1, d); mid.rotation.set(-1.52, 0, 0); sheet(1.3, 1.72, .1, report(true), 700, mid, 0, 0, 0);
    }
  };
  ideas[n]();
  const v = new T.Vector3();
  const size = () => { const W = canvas.clientWidth, H = canvas.clientHeight; r.setPixelRatio(2); r.setSize(W, H, false); cam.aspect = W / H; const f = Math.tan(cam.fov * PI / 360), d = Math.max(need[1] / (2 * f), need[0] / (2 * f * cam.aspect)) * 1.12; cam.position.set(look[0], look[1] + d * Math.sin(el), d * Math.cos(el)); cam.lookAt(...look); cam.updateProjectionMatrix(); r.render(scene, cam); };
  size(); new ResizeObserver(size).observe(canvas);
  box.classList.add('is-live'); box.querySelectorAll('.h3__f').forEach(e => { e.style.visibility = 'hidden'; });
  return { scene, cam, size, all };
}
