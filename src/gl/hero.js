/* Hero: one AI workflow at a time, in four steps. What comes in (left), the AI
   (the glass layer and star), a person who approves (front) and what comes out
   (right). It stops at the person until someone presses Approve. The words live
   in the page; the examples are illustrations, not live integrations. */
import * as T from 'three';
import { room, looks, lights, wash, rim, G } from './look.js';
import { make } from './icons.js';

const MODELS = { Reporting: ['chart', 'deck'], Campaigns: ['brief', 'horn'], Content: ['pen', 'pack'], CRM: ['mail', 'crm'] };

/* light is added to the picture without making the canvas itself opaque */
const ADD = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor };
/* light that also has to show outside the models, over the page itself */
const LIT = { ...ADD, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor };
const PI = Math.PI, R = 2.06, TOP = 2.95, SIDE = 1.72;
const smooth = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

export function hero(box, reduce){
  const gs = window.gsap, small = Math.min(innerWidth, screen.width) < 760, canvas = box.querySelector('canvas');
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setClearColor(0, 0); r.transmissionResolutionScale = .6; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.05;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(27, 1, .1, 60), L = looks(); scene.environment = room(r); lights(scene);
  const all = new T.Group(), table = new T.Group(), layer = new T.Group(); scene.add(all); all.add(table, layer);
  const mesh = (g, m, x = 0, y = 0, z = 0, to = table) => { const o = new T.Mesh(g, typeof m === 'string' ? L[m] : m); o.position.set(x, y, z); to.add(o); return o; };

  /* soft light sprite */
  const tex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), q = x.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.25, 'rgba(255,255,255,.42)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
  const glow = (col, s, o, to) => { const p = new T.Sprite(new T.SpriteMaterial({ map: tex, color: col, opacity: o, ...ADD })); p.scale.set(s, s, 1); to.add(p); return p; };

  /* the table: the team's marketing operations */
  const dark = new T.MeshPhysicalMaterial({ color: '#070917', roughness: .34, metalness: .2, clearcoat: .5, clearcoatRoughness: .22, envMapIntensity: .34 });
  mesh(G.turn([[0, -.42], [2.7, -.42], [3.02, -.34], [3.14, -.2], [3.08, -.06], [2.92, 0], [0, 0]], 128), dark);
  const edge = mesh(G.ring(3.02, .022, PI * 2, 160), 'gloss', 0, -.02); edge.rotation.x = PI / 2;
  const inner = mesh(G.ring(.78, .012, PI * 2, 96), 'gloss', 0, .012); inner.rotation.x = PI / 2;
  const track = mesh(G.ring(R, .008, PI * 2, 128), 'pale', 0, .004); track.rotation.x = PI / 2;
  const marks = new T.InstancedMesh(new T.BoxGeometry(.012, .01, .1), new T.MeshBasicMaterial({ color: '#7c8dff', transparent: true, opacity: .6 }), 96), M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(1, 1, 1);
  for(let i = 0; i < 96; i++){ const a = i / 96 * PI * 2; Q.setFromAxisAngle(new T.Vector3(0, 1, 0), a); S.z = i % 8 ? .7 : 1.8; M.compose(new T.Vector3(Math.sin(a) * 2.88, .004, Math.cos(a) * 2.88), Q, S); marks.setMatrixAt(i, M); }
  table.add(marks);

  /* three places on the table: what comes in, the person, what comes out */
  const spots = [-SIDE, 0, SIDE].map((a, i) => {
    const p = new T.Group(); p.position.set(Math.sin(a) * R, 0, Math.cos(a) * R); table.add(p);
    mesh(G.turn([[0, 0], [.84, 0], [.92, .05], [.93, .12], [.87, .19], [0, .2]], 72), 'glass', 0, .005, 0, p);
    const ring = mesh(G.ring(.89, .022, PI * 2, 96), 'gloss', 0, .17, 0, p); ring.rotation.x = PI / 2;
    const hold = new T.Group(); p.add(hold);
    const pool = new T.Mesh(new T.PlaneGeometry(2.5, 2.5), new T.MeshBasicMaterial({ map: tex, color: '#6f86ff', opacity: .3, ...ADD })); pool.rotation.x = -PI / 2; pool.position.y = .215; pool.renderOrder = 2; p.add(pool);
    /* a shaft of light from the layer down onto the place in use */
    const mat = new T.ShaderMaterial({ side: T.DoubleSide, ...ADD, uniforms: { k: { value: 0 }, t: { value: 0 } },
      vertexShader: 'varying vec2 u; varying vec3 n, v; void main(){ u = uv; vec4 q = modelViewMatrix * vec4(position, 1.); v = normalize(-q.xyz); n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * q; }',
      fragmentShader: 'uniform float k, t; varying vec2 u; varying vec3 n, v; void main(){ float f = pow(abs(dot(normalize(n), normalize(v))), 1.6); float s = .75 + .25 * sin(u.x * 50. + t * 1.3) * sin(u.x * 23. - t); float w = smoothstep(.0, .16, u.y) * (.25 + .75 * u.y); vec3 c = mix(vec3(.12,.84,.95), vec3(.52,.36,1.), u.y); gl_FragColor = vec4(c * f * s * w * k, 1.); }' });
    const beam = new T.Mesh(new T.CylinderGeometry(.46, .86, TOP - .3, 64, 1, true), mat); beam.position.y = TOP / 2 + .02; p.add(beam); beam.renderOrder = 3;
    return { a, p, ring, hold, pool, mat, lift: 0, bump: 0 };
  });

  /* the layer: the newest AI */
  const fancy = !small, SY = 1.02;
  const lens = fancy ? rim(new T.MeshPhysicalMaterial({ color: '#b4bcff', roughness: .05, metalness: 0, transmission: 1, thickness: .5, ior: 1.34, attenuationColor: new T.Color('#6a5cff'), attenuationDistance: 6, specularIntensity: .5, envMapIntensity: .3, dispersion: 3 }), '#8f7dff', 5.2, true) : rim(new T.MeshPhysicalMaterial({ color: '#160f3c', roughness: .08, metalness: .1, envMapIntensity: .35, transparent: true, opacity: .72, depthWrite: false }), '#7f6dff', 5, false);
  /* glass looks through to whatever is behind it; the canvas is see-through, so give
     the glass (and only the glass) the dark of the page to look at */
  const behind = new T.Mesh(new T.PlaneGeometry(80, 80), new T.MeshBasicMaterial({ color: '#0b0c22', depthWrite: false })); behind.position.z = -14; behind.renderOrder = -9;
  behind.onBeforeRender = q => { behind.material.colorWrite = q.getRenderTarget() !== null; }; if(fancy) scene.add(behind);
  const disc = mesh(G.turn([[1.0, -.1], [1.06, -.17], [2.42, -.17], [2.56, -.12], [2.6, 0], [2.56, .12], [2.42, .17], [1.06, .17], [1.0, .1], [1.0, -.1]], 144), lens, 0, 0, 0, layer);
  const e1 = mesh(G.ring(2.6, .026, PI * 2, 160), 'gloss', 0, 0, 0, layer), e2 = mesh(G.ring(1.0, .024, PI * 2, 120), 'gloss', 0, 0, 0, layer); e1.rotation.x = e2.rotation.x = PI / 2;
  const star = mesh(G.star(1.12, .36, 2.9, 260, 64), 'gloss', 0, SY, 0, layer), gy = mesh(G.ring(1.34, .016, PI * 2, 128), 'pale', 0, SY, 0, layer), halo = glow('#6a5cff', 6.4, .55, layer); halo.position.set(0, SY + .5, -3.2);
  layer.position.y = TOP;
  layer.position.y = TOP;
  wash(table, L.gloss, 2.6); wash(layer, L.gloss, 1.9); wash(star, L.gloss, .8);

  /* the models: each workflow brings its own start and its own finished work */
  const put = (n, i) => { const m = make(n, L), g = new T.Group(); m.g.rotation.set(.1, -.3, 0); g.add(m.g); g.visible = false; spots[i].hold.add(g); return { act: m.act, g, play: 1, k: 1 }; };
  const tabs = [...box.querySelectorAll('.h3__j')], flows = tabs.map(b => {
    const [a, z] = MODELS[b.dataset.job], src = put(a, 0), out = put(z, 2);
    /* before it is approved, the finished work is only an outline in dark glass */
    const ghost = out.g.children[0].clone(true); ghost.traverse(q => { if(q.isMesh) q.material = L.glass; }); const gg = new T.Group(); gg.add(ghost); gg.visible = false; spots[2].hold.add(gg);
    return { src, out, ghost: gg, say: b.dataset.steps.split('|') };
  });
  const person = put('human', 1); person.g.visible = true;
  /* the draft: a page the AI hands to the person, stamped once it is approved */
  const draft = new T.Group(); table.add(draft); draft.visible = false;
  mesh(G.box(.74, .94, .1, .13), 'pale', 0, 0, 0, draft); [[.46, .27], [.46, .1], [.28, -.07]].forEach(([w, y]) => mesh(G.box(w, .062, .04, .02), 'ink', -.23 + w / 2, y, .055, draft));
  const stamp = new T.Group(); stamp.position.set(.24, -.34, .1); draft.add(stamp); const seal = mesh(G.turn([[0, .06], [.2, .06], [.25, 0], [.2, -.06], [0, -.06]].reverse(), 48), 'gloss', 0, 0, 0, stamp); seal.rotation.x = PI / 2; mesh(G.tube([[-.11, .01], [-.03, -.075], [.125, .095]], .032), 'pale', 0, 0, .085, stamp); wash(stamp, L.gloss, .3);

  /* the glowing paths between them */
  const curve = p => new T.CatmullRomCurve3(p.map(q => new T.Vector3(...q)), false, 'centripetal');
  const paths = [
    curve([[-2.45, 1.7, .3], [-3.05, 2.15, .6], [-3.28, 2.9, .7], [-2.85, 3.6, .7], [-1.9, 3.98, .5], [-1.02, 4.04, .2]]),
    curve([[.5, 3.72, .3], [.95, 3.5, 1.6], [1.1, 3.1, 2.7], [1.0, 2.4, 3.05], [.7, 1.7, 3.1], [.36, 1.02, 3.0]]),
    curve([[.5, 1.1, 3.0], [1.05, 1.52, 2.8], [1.6, 1.72, 2.1], [2.0, 1.62, 1.2], [2.08, 1.3, .5]])
  ].map(c => {
    const u = { p: { value: 0 }, o: { value: 0 }, t: { value: 0 }, run: { value: 0 }, w: { value: 0 } }, vs = 'varying vec2 u; varying vec3 n, v; void main(){ u = uv; vec4 q = modelViewMatrix * vec4(position, 1.); v = normalize(-q.xyz); n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * q; }';
    const fs = 'uniform float p, o, t, run, w; varying vec2 u; varying vec3 n, v; void main(){ float f = pow(abs(dot(normalize(n), normalize(v))), mix(.5, 2.4, w)); float on = 1. - smoothstep(p - .015, p + .002, u.x); float wave = pow(.5 + .5 * sin((u.x * 2.2 - t * .55) * 6.2832), 14.) * run; float head = exp(-pow((u.x - p) * 16., 2.)) * step(.004, p) * step(p, .996); vec3 c = mix(vec3(.56, .36, 1.), vec3(.16, .86, 1.), u.x); float k = mix(.2 + on * (.72 + wave * .9) + head * 1.4, on * (.2 + wave * .34) + head * .7, w); vec3 q = min(mix(c, vec3(1.), clamp(head * .7 + wave * on * .45, 0., 1.) * (1. - w)) * k * f * o, vec3(1.)); gl_FragColor = vec4(q, max(q.r, max(q.g, q.b))); }';
    [[.024, 0], [.13, 1]].forEach(([q, w]) => { const m = new T.Mesh(new T.TubeGeometry(c, 90, q, 12, false), new T.ShaderMaterial({ ...LIT, blendSrc: T.OneFactor, uniforms: { ...u, w: { value: w } }, vertexShader: vs, fragmentShader: fs })); m.renderOrder = 4; table.add(m); });
    const head = glow('#a9e6ff', .62, 0, table); Object.assign(head.material, LIT); head.renderOrder = 5; return { c, u, p: 0, head };
  });

  /* sparks of light falling from the layer onto the place in use */
  const NP = small ? 50 : 110, pg = new T.BufferGeometry(), pp = new Float32Array(NP * 3), pr = [...Array(NP)].map(() => [Math.random() * PI * 2, Math.sqrt(Math.random()), Math.random(), .25 + Math.random() * .5]);
  pg.setAttribute('position', new T.BufferAttribute(pp, 3));
  const dust = new T.Points(pg, new T.PointsMaterial({ map: tex, color: '#9fdcff', size: .085, opacity: .9, ...ADD })); dust.frustumCulled = false; all.add(dust);

  /* the words are real page text; three of them follow their place on the table */
  const li = [...box.querySelectorAll('.h3__s')], txt = li.map(e => e.querySelector('b')), ok = box.querySelector('.h3__ok'), okT = ok.querySelector('span'), live = box.querySelector('[aria-live]');
  const st = { turn: 0, tilt: 0, yaw: 0, in: reduce ? 1 : 0, star: 0, hot: 0, path: 0, words: 1, ride: 0, stamp: 0 };
  const still = reduce || !gs;
  let now_ = 0, phase = '', W = 1, H = 1, on = false, raf = 0, last = 0, drag = null, tl = null, sw = null, intro = null, tx = 0, ty = 0, slow = 0, dpr = Math.min(small ? 2 : 1.6, devicePixelRatio || 1), half = [], heard = false;
  const v = new T.Vector3(), v2 = new T.Vector3();

  function size(){
    W = canvas.clientWidth; H = canvas.clientHeight; if(!W) return;
    r.setPixelRatio(dpr); r.setSize(W, H, false); cam.aspect = W / H;
    const f = Math.tan(cam.fov * PI / 360), d = Math.max(9.35 / (2 * f), 8.05 / (2 * f * cam.aspect));
    cam.position.set(0, 1.78 + d * .4, d * .917); cam.lookAt(0, 1.78, 0); cam.updateProjectionMatrix(); room_();
  }
  /* a label on two lines is only as wide as its words */
  function room_(){ [0, 3].forEach(i => { const b = txt[i], g = document.createRange(); b.style.width = ''; if(b.offsetHeight < 22) return; g.selectNodeContents(b); b.style.width = Math.ceil(Math.max(...[...g.getClientRects()].map(q => q.width))) + 1 + 'px'; }); half = li.map(e => e.offsetWidth / 2); }

  /* which step is lit: 1 to 4, and 5 once everything is done */
  function step(n){ li.forEach((e, i) => { e.classList.toggle('is-on', i === n - 1); e.classList.toggle('is-done', i < n - 1); if(i === n - 1) e.setAttribute('aria-current', 'step'); else e.removeAttribute('aria-current'); }); }
  function mode(m){
    phase = m; const done = m === 'done'; ok.dataset.m = m; okT.textContent = done ? 'Replay' : 'Approve'; ok.setAttribute('aria-disabled', m === 'run' || m === 'send');
    ok.setAttribute('aria-label', done ? 'Replay the ' + tabs[now_].textContent + ' example' : 'Approve: ' + flows[now_].say[2]); room_();
    if(heard) live.textContent = m === 'review' ? `${flows[now_].say[0]}, then ${flows[now_].say[1]}. ${flows[now_].say[2]}: waiting for you to approve.` : done ? `Approved. ${flows[now_].say[3]}.` : '';
  }
  const lift = (i, at, t = tl) => spots.forEach((s, k) => t.to(s, { lift: k === i ? 1 : 0, duration: .8, ease: 'power3.out' }, at));
  function clear(){ const f = flows[now_]; paths.forEach(p => { p.p = 0; }); st.hot = st.ride = st.stamp = 0; draft.visible = false; f.out.g.visible = false; f.ghost.visible = true; f.src.g.visible = true; f.src.play = f.src.k = f.out.play = 1; st.path = 1; }

  /* steps one and two, then stop and wait for the person */
  function play(){
    if(tl) tl.kill(); clear();
    if(still){ paths[0].p = paths[1].p = 1; st.ride = 1; draft.visible = true; spots.forEach((s, k) => { s.lift = k === 1 ? 1 : 0; }); step(3); mode('review'); draw(0); return; }
    const f = flows[now_]; mode('run'); step(1);
    tl = gs.timeline({ paused: !on });
    lift(0, 0); tl.fromTo(f.src, { play: 0 }, { play: 1, duration: 1.1, ease: 'none', immediateRender: false }, .05)
      .fromTo(paths[0], { p: 0 }, { p: 1, duration: 1.15, ease: 'power1.inOut' }, .85)
      .add(() => step(2), 1.8); lift(-1, 1.7);
    tl.to(st, { hot: 1, duration: .5, ease: 'power2.out' }, 1.8).fromTo(st, { star: 0 }, { star: 1, duration: 1.7, ease: 'power2.inOut' }, 1.8)
      .add(() => { draft.visible = true; }, 3.25).fromTo(paths[1], { p: 0 }, { p: 1, duration: 1.1, ease: 'power1.inOut' }, 3.25).fromTo(st, { ride: 0 }, { ride: 1, duration: 1.1, ease: 'power1.inOut' }, 3.25)
      .to(st, { hot: .25, duration: .8 }, 3.7).add(() => step(3), 4.15); lift(1, 4);
    tl.fromTo(person, { play: 0 }, { play: 1, duration: .8, ease: 'none', immediateRender: false }, 4.2).add(() => mode('review'), 4.35);
  }
  /* approved: stamp it, send it on, show the finished work */
  function approve(){
    if(phase !== 'review') return; const f = flows[now_];
    if(still){ paths[2].p = 1; st.stamp = 1; draft.visible = false; f.ghost.visible = false; f.out.g.visible = true; f.out.k = 1; spots.forEach((s, k) => { s.lift = k === 2 ? 1 : 0; }); step(5); mode('done'); draw(0); return; }
    if(tl) tl.kill(); mode('send'); tl = gs.timeline({ paused: !on });
    tl.fromTo(st, { stamp: 0 }, { stamp: 1, duration: .55, ease: 'back.out(2.4)' }, 0).fromTo(person, { play: 0 }, { play: 1, duration: .6, ease: 'none' }, 0).fromTo(spots[1], { bump: 1 }, { bump: 0, duration: .9, ease: 'power2.out' }, 0)
      .add(() => step(4), .7).fromTo(paths[2], { p: 0 }, { p: 1, duration: 1.05, ease: 'power1.inOut' }, .7).to(st, { ride: 2, duration: 1.05, ease: 'power1.inOut' }, .7); lift(2, 1.1);
    tl.add(() => { draft.visible = false; f.ghost.visible = false; f.out.g.visible = true; f.out.k = .01; f.out.play = 0; }, 1.7)
      .to(f.out, { k: 1, duration: .9, ease: 'back.out(1.7)' }, 1.71).to(f.out, { play: 1, duration: 1.2, ease: 'none' }, 1.75).fromTo(spots[2], { bump: 0 }, { bump: 1, duration: .15 }, 1.7).to(spots[2], { bump: 0, duration: 1, ease: 'power2.out' }, 1.86)
      .to(st, { path: .6, duration: .9 }, 2.4).add(() => { step(5); mode('done'); }, 2.6);
  }
  const press = () => { heard = true; if(phase === 'review') approve(); else if(phase === 'done') play(); };

  function words(i){ tabs.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); txt.forEach((e, k) => { e.innerHTML = flows[i].say[k].replace(/\S+-\S+/g, '<span>$&</span>'); }); room_(); }
  /* choose a workflow: the table turns once and comes back with the new pieces */
  function go(i, d = 1.25, dir = 0){
    if(i === now_ && !dir && phase !== 'done'){ if(still) draw(0); return; }
    if(i === now_ && !dir){ play(); return; }
    if(intro){ intro.kill(); intro = null; if(!still) gs.to(st, { in: 1, duration: .6, ease: 'power2.out' }); }
    if(tl) tl.kill(); if(sw) sw.kill(); const was = now_; dir = dir || (i > was ? 1 : -1); now_ = i;
    const swap = () => { flows.forEach(f => { f.src.g.visible = f.out.g.visible = f.ghost.visible = false; }); words(i); clear(); };
    if(still){ st.turn = 0; swap(); play(); return; }
    tabs.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); mode('run'); const from = st.turn;
    sw = gs.timeline({ paused: !on }).to(st, { path: 0, words: 0, hot: 0, duration: d * .3, ease: 'power2.out' }, 0).add(() => { draft.visible = false; }, d * .2).to(spots, { lift: 0, duration: d * .4 }, 0)
      .to(st, { turn: -dir * PI * 2, duration: d, ease: 'power3.inOut' }, 0).add(() => { swap(); st.path = 0; step(1); room_(); }, d * .5).to(st, { path: 1, words: 1, duration: d * .4, ease: 'power2.out' }, d * .66).add(() => { st.turn = 0; play(); }, d + .02);
  }

  function draw(ms){
    const t = ms / 1000, k = reduce ? 1 : st.in, spin = Math.abs(Math.sin(st.turn / 2));
    st.yaw += (tx - st.yaw) * .06; st.tilt += (ty - st.tilt) * .06;
    all.rotation.set(st.tilt * .07, st.yaw * .16, 0); table.rotation.y = st.turn;
    table.position.y = -2.4 * (1 - smooth(k * 1.6)); table.scale.setScalar(.7 + .3 * smooth(k * 1.6));
    const lk = smooth(k * 1.7 - .7), hv = reduce ? 0 : Math.sin(t * .9) * .05;
    layer.position.y = TOP + (1 - lk) * 2.6 + hv; layer.scale.setScalar(.001 + .999 * smooth(k * 2 - .7)); layer.rotation.set(st.tilt * .06, st.turn * .25, reduce ? 0 : Math.sin(t * .7) * .018);
    star.rotation.set(0, -layer.rotation.y - all.rotation.y + st.yaw * .4 + (reduce ? .25 : Math.sin(t * .6) * .35) + st.star * PI * 2, 0); star.scale.setScalar(1 + st.hot * .1);
    gy.rotation.set(1.2 + Math.sin(t * .5) * .16, Math.sin(t * .35) * .5 + st.star * PI * 2, 0); star.position.y = SY + hv * 1.4; gy.position.y = star.position.y; halo.material.opacity = .5 + .12 * Math.sin(t * 1.6) + st.hot * .4;
    spots.forEach((s, i) => {
      const ik = smooth(k * 3 - .9 - i * .22), sz = i === 1 ? .8 : .64;
      s.hold.position.y = (i === 1 ? 1.0 : .9) + s.lift * .05 + (reduce ? 0 : Math.sin(t * 1.1 + i * 1.7) * .03); s.hold.scale.setScalar((sz + s.lift * .07 + s.bump * .05) * Math.max(.001, ik) * (1 - .3 * spin));
      s.hold.rotation.y = -st.turn - all.rotation.y + st.yaw * .38; s.hold.rotation.x = st.tilt * .16;
      s.pool.material.opacity = (.12 + .5 * s.lift + .5 * s.bump) * ik; s.mat.uniforms.k.value = (.06 + .5 * s.lift + .5 * s.bump) * lk; s.mat.uniforms.t.value = t; s.ring.scale.setScalar(1 + .04 * s.lift + .12 * s.bump);
    });
    const f = flows[now_]; f.src.act(f.src.play); f.out.act(f.out.play); f.out.g.scale.setScalar(Math.max(.01, f.out.k)); person.act(person.play); f.ghost.scale.setScalar(.96);
    paths.forEach((p, i) => { const u = p.u; u.p.value = p.p; u.t.value = t; u.run.value = reduce ? 0 : 1; u.o.value = lk * st.path; const m = p.p > .004 && p.p < .996; p.head.material.opacity = m ? .95 : 0; if(m) p.head.position.copy(p.c.getPointAt(p.p)); });
    /* the page rides down to the person, waits beside them, then rides on */
    if(draft.visible){ const q = st.ride, a = paths[1].c, b = paths[2].c; if(q <= 1) a.getPointAt(q, v); else { a.getPointAt(1, v); b.getPointAt(q - 1, v2); v.lerp(v2, smooth((q - 1) * 5)); } draft.position.copy(v); const e = q <= 1 ? smooth(q * 3) : 1 - smooth((q - 1.72) / .28); draft.scale.setScalar(Math.max(.001, e) * (.74 + (reduce ? 0 : Math.sin(t * 2.2) * .012))); draft.rotation.set(-.12, -st.turn - .22 + st.yaw * .2 + (q <= 1 ? (1 - q) * PI * 2 : 0), -.05); stamp.visible = st.stamp > .01; stamp.scale.setScalar(Math.max(.001, st.stamp)); }
    /* labels: under each place, kept inside the picture */
    all.updateMatrixWorld(true); const off = canvas.offsetLeft, full = canvas.parentNode.clientWidth, show = lk * st.words;
    li.forEach((e, i) => {
      if(i === 1) v.set(0, layer.position.y + SY + 1.62, 0).applyMatrix4(all.matrixWorld);
      else { const s = spots[i === 0 ? 0 : i - 1]; s.p.localToWorld(v.set(0, .02, 0)); v.z += i === 2 ? .8 : .95; v.x += i === 0 ? -.22 : i === 3 ? .22 : 0; }
      v.project(cam); let x = (v.x + 1) / 2 * W + off; const y = (1 - v.y) / 2 * H + canvas.offsetTop; x = Math.min(full - half[i], Math.max(half[i], x));
      e.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; e.style.opacity = show.toFixed(2); e.style.visibility = show > .02 ? 'visible' : 'hidden';
    });
    const hs = spots[1].lift >= spots[2].lift && spots[1].lift >= spots[0].lift ? spots[1] : spots[2].lift > spots[0].lift ? spots[2] : spots[0], fa = hs.a + st.turn;
    for(let i = 0; i < NP; i++){ const q = pr[i], y = 1 - ((q[2] + t * q[3] * .5) % 1), rad = (.42 + .42 * (1 - y)) * q[1]; pp[i * 3] = Math.sin(fa) * R + Math.cos(q[0] + t * .3) * rad; pp[i * 3 + 1] = .25 + y * (TOP - .4); pp[i * 3 + 2] = Math.cos(fa) * R + Math.sin(q[0] + t * .3) * rad; }
    pg.attributes.position.needsUpdate = true; dust.material.opacity = reduce ? 0 : .6 * lk * hs.lift;
    r.render(scene, cam);
  }
  function tick(now){
    raf = 0; if(!on) return;
    const dt = Math.min(60, now - last || 16); last = now;
    /* step the sharpness down if this device can't keep up */
    if(dt > 21) slow++; else slow = Math.max(0, slow - .5); if(slow > 30 && dpr > 1){ dpr = Math.max(1, dpr - .3); slow = 0; size(); }
    draw(now); raf = requestAnimationFrame(tick);
  }
  function run(q){ q = q && !document.hidden; if(q === on) return; on = q; [tl, sw, intro].forEach(x => x && x.paused(!on)); if(on && !reduce){ last = 0; raf = requestAnimationFrame(tick); } else if(raf){ cancelAnimationFrame(raf); raf = 0; } }

  /* pointer: lean on move, swipe sideways for the next workflow, press a piece to use it. Vertical swipes still scroll the page. */
  const ray = new T.Raycaster(), m2 = new T.Vector2();
  const hit = e => { const b = canvas.getBoundingClientRect(); m2.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(m2, cam); let best = -1, d = 1e9; spots.forEach((s, i) => { const h = ray.intersectObject(s.hold, true)[0]; if(h && h.distance < d){ d = h.distance; best = i; } }); return best; };
  const can = i => i === 1 && phase === 'review' || phase === 'done' && i >= 0;
  if(!reduce) box.closest('section').addEventListener('pointermove', e => { if(e.pointerType === 'touch') return; tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  canvas.addEventListener('pointerdown', e => { if(sw && sw.isActive()) return; drag = { x: e.clientX, y: e.clientY, moved: false, dx: 0 }; canvas.setPointerCapture(e.pointerId); box.classList.add('is-drag'); });
  canvas.addEventListener('pointermove', e => {
    if(!drag){ if(e.pointerType !== 'touch') canvas.style.cursor = can(hit(e)) ? 'pointer' : 'grab'; return; }
    drag.dx = e.clientX - drag.x; if(Math.abs(drag.dx) > 6) drag.moved = true; if(!still) st.turn = drag.dx / W * 1.5;
  });
  const up = e => {
    if(!drag) return; const d = drag; drag = null; box.classList.remove('is-drag');
    if(!d.moved){ if(e.type === 'pointerup' && can(hit(e))) press(); return; }
    if(e.type === 'pointerup' && Math.abs(d.dx) > Math.min(70, W * .14)){ heard = true; const q = d.dx < 0 ? 1 : -1; go((now_ + q + flows.length) % flows.length, 1.1, -d.dx < 0 ? -1 : 1); }
    else if(!still) gs.to(st, { turn: 0, duration: .8, ease: 'power3.out' });
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  tabs.forEach((b, i) => b.addEventListener('click', () => { heard = true; go(i); }));
  ok.addEventListener('click', press);

  new ResizeObserver(() => { size(); if(!on || reduce) draw(performance.now()); }).observe(canvas); if(document.fonts) document.fonts.ready.then(() => { room_(); if(!on || reduce) draw(0); });
  words(0); clear(); step(1); mode('run'); box.classList.add('is-live'); size(); draw(0);
  canvas.addEventListener('webglcontextlost', () => { run(false); box.classList.remove('is-live'); box.classList.add('is-off'); });
  const api = { go, st, press, get phase(){ return phase; }, get at(){ return now_; } };
  if(still){ st.in = 1; play(); if(reduce) return api; }
  new IntersectionObserver(es => run(es[es.length - 1].isIntersecting), { threshold: .05 }).observe(box);
  document.addEventListener('visibilitychange', () => { const b = box.getBoundingClientRect(); run(b.bottom > 0 && b.top < innerHeight); });
  if(gs) intro = gs.timeline({ paused: !on }).to(st, { in: 1, duration: 2.4, ease: 'power2.out' }, .1).fromTo(st, { turn: -2.4 }, { turn: 0, duration: 2.3, ease: 'power3.out', immediateRender: false }, .1).add(() => { if(!sw && phase === 'run' && !tl) play(); }, 2.1);
  return api;
}
