/* Hero: one piece of agency work at a time. What came in floats beside it, the AI
   star writes the page, a person signs it off with the pen, and the seal says it
   is finished. It stops at the person until someone presses Approve. The words
   live in the page; the examples are illustrations, not live integrations. */
import * as T from 'three';
import { room, looks, lights, wash, G } from './look.js';
import { make } from './icons.js';
import { kit } from './pieces.js';

const SOURCE = { Reporting: 'chart', Campaigns: 'brief', Content: 'brief', CRM: 'mail' };
/* light that also has to show outside the models, over the page itself */
const LIT = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor };
const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;

export function hero(box, reduce){
  const gs = window.gsap, small = Math.min(innerWidth, screen.width) < 760, canvas = box.querySelector('canvas');
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setClearColor(0, 0); r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(27, 1, .1, 60), L = looks(); scene.environment = room(r); lights(scene);
  const key = new T.DirectionalLight('#dfe4ff', 1.1); key.position.set(-3.5, 6, 9); key.castShadow = true; key.shadow.mapSize.setScalar(small ? 1024 : 2048); key.shadow.radius = 6; key.shadow.bias = -.0006; key.shadow.normalBias = .03; Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 2, far: 20 }); scene.add(key);
  L.slab = new T.MeshPhysicalMaterial({ color: '#141833', roughness: .22, metalness: .35, clearcoat: .8, clearcoatRoughness: .15, envMapIntensity: .6 }); L.metal = new T.MeshPhysicalMaterial({ color: '#8f9be8', roughness: .26, metalness: .75, envMapIntensity: .6 });
  const K = kit(L, small), { grp, add } = K;
  const all = new T.Group(); scene.add(all); const desk = grp(.42, -.1, 0, all), flip = grp(0, 0, 0, desk);

  const tex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), q = x.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.25, 'rgba(255,255,255,.42)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
  const glow = (col, sx, sy, to) => { const p = new T.Sprite(new T.SpriteMaterial({ map: tex, color: col, opacity: 0, ...LIT })); p.scale.set(sx, sy, 1); to.add(p); return p; };

  /* the pieces, and what each one starts from */
  const tabs = [...box.querySelectorAll('.h3__j')], flows = tabs.map(b => {
    const n = b.dataset.job, piece = K.P[n](), m = make(SOURCE[n], L), src = grp(0, 0, 0, all); piece.g.visible = src.visible = false; flip.add(piece.g); m.g.rotation.set(.08, .34, 0); src.add(m.g); m.g.traverse(q => { q.castShadow = true; });
    /* two sheets of dark glass behind it, the rest of the pile */
    if(n !== 'Content') [[.3, .14, -.42, -.035], [.56, .26, -.8, -.07]].forEach(([x, y, z, a]) => add(G.box(piece.w + .1, piece.h + .1, .14, .068), 'slab', x, y, z, piece.g, 0, 0, a));
    return { n, piece, src, act: m.act, say: b.dataset.steps.split('|') };
  });

  /* the slip a person signs, their pen, and the seal */
  const slip = grp(0, 0, 0, flip); add(G.box(2.95, 1.12, .16, .078), 'slab', 0, 0, 0, slip);
  const sf = K.face(2.81, .98, .1, 620, (x, W, H, k) => { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#fff'); g.addColorStop(1, '#DDE0FC'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#8A91C2'; x.fillRect(7 * k, 23.4 * k, 60 * k, .7 * k); K.word(x, 'Approved by', 7 * k, 30.2 * k, 5.4 * k, '#5C6390', 500); }); sf.position.z = .084; slip.add(sf);
  const ink = [[0, 0], [.13, .3], [.2, .05], [.34, .27], [.43, .02], [.6, .24], [.7, .05], [.86, .2], [.98, .04], [1.28, .16]].map(([a, b]) => new T.Vector3(-1.08 + a, -.1 + b, .1)), sig = add(new T.TubeGeometry(new T.CatmullRomCurve3(ink, false, 'catmullrom', .5), 120, .024, 8), 'ink', 0, 0, 0, slip), sigC = new T.CatmullRomCurve3(ink, false, 'catmullrom', .5), sigN = sig.geometry.index.count;
  const pen = grp(0, 0, 0, slip); { const p = make('pen', L).g; p.children[1].visible = false; const h = p.children[0]; h.position.set(0, 0, 0); h.rotation.set(0, 0, 0); p.position.y = .94; p.scale.set(.62, 1, .62); pen.add(p); p.traverse(q => { q.castShadow = true; }); }
  const seal = K.sign(.62, flip), ring = add(G.ring(.62, .02, PI * 2, 80), 'hot', 0, 0, 0, flip); ring.material = new T.MeshBasicMaterial({ color: '#8fe6ff', ...LIT, opacity: 0 }); ring.castShadow = false;

  /* the AI: a star that writes the page */
  const star = grp(0, 0, 0, desk); { const m = add(G.star(1, .34, 2.8, small ? 130 : 200, small ? 40 : 60), 'gloss', 0, 0, 0, star); m.receiveShadow = false; wash(star, L.gloss, .8); }
  const halo = glow('#7a5cff', 3.6, 3.6, desk), scan = glow('#6fb4ff', 6.4, .7, desk);

  /* the path of light from what came in to the AI */
  const U = { p: { value: 0 }, o: { value: 0 }, t: { value: 0 }, run: { value: reduce ? 0 : 1 } }, curve = new T.CatmullRomCurve3([[-2.95, 2.3, .9], [-2.7, 3.15, .95], [-1.5, 3.72, .9], [.3, 3.86, .8], [1.55, 3.6, .75], [2.1, 3.2, .7]].map(q => new T.Vector3(...q)), false, 'centripetal');
  [[.024, 0], [.12, 1]].forEach(([q, w]) => { const m = new T.Mesh(new T.TubeGeometry(curve, 90, q, 12), new T.ShaderMaterial({ ...LIT, blendSrc: T.OneFactor, uniforms: { ...U, w: { value: w } }, vertexShader: 'varying vec2 u; varying vec3 n, v; void main(){ u = uv; vec4 q = modelViewMatrix * vec4(position, 1.); v = normalize(-q.xyz); n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * q; }',
    fragmentShader: 'uniform float p, o, t, run, w; varying vec2 u; varying vec3 n, v; void main(){ float f = pow(abs(dot(normalize(n), normalize(v))), mix(.5, 2.4, w)); float on = 1. - smoothstep(p - .015, p + .002, u.x); float wave = pow(.5 + .5 * sin((u.x * 2.2 - t * .55) * 6.2832), 14.) * run; float head = exp(-pow((u.x - p) * 16., 2.)) * step(.004, p) * step(p, .996); vec3 c = mix(vec3(.56, .36, 1.), vec3(.16, .86, 1.), u.x); float k = mix(on * (.7 + wave * .9) + head * 1.4, on * (.18 + wave * .34) + head * .7, w) * smoothstep(0., .05, u.x) * smoothstep(1., .96, u.x); vec3 q = min(mix(c, vec3(1.), clamp(head * .7 + wave * on * .45, 0., 1.) * (1. - w)) * k * f * o, vec3(1.)); gl_FragColor = vec4(q, max(q.r, max(q.g, q.b))); }' })); m.renderOrder = 4; all.add(m); });

  /* the words are real page text; they follow the piece they belong to */
  const li = [...box.querySelectorAll('.h3__s')], txt = li.map(e => e.querySelector('b')), ok = box.querySelector('.h3__ok'), okT = ok.querySelector('span'), live = box.querySelector('[aria-live]');
  const st = { turn: 0, drag: 0, tilt: 0, yaw: 0, in: reduce ? 1 : 0, star: 0, hot: 0, path: 0, lit: 1, words: 1, write: 0, pen: 0, sig: 0, seal: 0, burst: 1, src: 1, play: 1, bump: 0 };
  const still = reduce || !gs;
  let now_ = 0, phase = '', W = 1, H = 1, on = false, raf = 0, last = 0, drag = null, tl = null, sw = null, intro = null, tx = 0, ty = 0, slow = 0, dpr = Math.min(small ? 2 : 1.6, devicePixelRatio || 1), half = [], heard = false;
  const v = new T.Vector3();

  function size(){
    W = canvas.clientWidth; H = canvas.clientHeight; if(!W) return;
    r.setPixelRatio(dpr); r.setSize(W, H, false); cam.aspect = W / H;
    const f = Math.tan(cam.fov * PI / 360), d = Math.max(9.7 / (2 * f), 9.5 / (2 * f * cam.aspect));
    cam.position.set(0, d * .09, d * .996); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); room_();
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
  function clear(){ Object.assign(st, { path: 0, lit: 1, write: 0, pen: 0, sig: 0, seal: 0, burst: 1, hot: 0, src: 1, play: 1, bump: 0 }); flows.forEach((f, i) => { f.piece.g.visible = f.src.visible = i === now_; }); }

  /* steps one and two, then stop and wait for the person */
  function play(){
    if(tl) tl.kill(); clear();
    if(still){ st.path = st.write = st.pen = 1; step(3); mode('review'); draw(0); return; }
    mode('run'); step(1); tl = gs.timeline({ paused: !on });
    tl.fromTo(st, { play: 0 }, { play: 1, duration: 1, ease: 'none' }, .05).fromTo(st, { bump: 1 }, { bump: 0, duration: 1.1, ease: 'power2.out' }, .05).to(st, { path: 1, duration: 1.05, ease: 'power1.inOut' }, .6)
      .add(() => step(2), 1.5).to(st, { hot: 1, duration: .4 }, 1.45).fromTo(st, { star: 0 }, { star: 1, duration: 2.3, ease: 'power2.inOut' }, 1.5).to(st, { write: 1, duration: 2.1, ease: 'power1.inOut' }, 1.6).to(st, { hot: .2, duration: .7 }, 3.6)
      .to(st, { pen: 1, duration: .9, ease: 'power3.out' }, 3.45).add(() => step(3), 3.7).add(() => mode('review'), 3.95);
  }
  /* approved: sign it, seal it */
  function approve(){
    if(phase !== 'review') return;
    if(still){ st.sig = st.seal = 1; st.pen = .001; step(5); mode('done'); draw(0); return; }
    if(tl) tl.kill(); mode('send'); tl = gs.timeline({ paused: !on });
    tl.to(st, { sig: 1, duration: .95, ease: 'power1.inOut' }, .05).to(st, { pen: 0, duration: .7, ease: 'power2.in' }, 1.05).add(() => step(4), 1.05)
      .to(st, { seal: 1, duration: .42, ease: 'power3.in' }, 1.15).fromTo(st, { burst: 0 }, { burst: 1, duration: .9, ease: 'power2.out', immediateRender: false }, 1.56).fromTo(st, { bump: 0 }, { bump: -1, duration: .1, immediateRender: false }, 1.55).to(st, { bump: 0, duration: 1, ease: 'elastic.out(1,.45)' }, 1.66)
      .to(st, { lit: .5, duration: .8 }, 1.6).add(() => { step(5); mode('done'); }, 1.95);
  }
  const press = () => { heard = true; if(phase === 'review') approve(); else if(phase === 'done') play(); };

  function words(i){ tabs.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); txt.forEach((e, k) => { e.innerHTML = flows[i].say[k].replace(/\S+-\S+/g, '<span>$&</span>'); }); room_(); }
  /* choose another: the page turns over and comes back as the next one */
  function go(i, dir = 0){
    if(i === now_ && !dir){ if(phase === 'done') play(); return; }
    if(intro){ intro.kill(); intro = null; if(!still) gs.to(st, { in: 1, duration: .6, ease: 'power2.out' }); }
    if(tl) tl.kill(); if(sw) sw.kill(); dir = dir || (i > now_ ? 1 : -1); now_ = i;
    if(still){ st.turn = 0; words(i); play(); return; }
    tabs.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); mode('run');
    sw = gs.timeline({ paused: !on }).to(st, { words: 0, lit: 0, hot: 0, src: 0, duration: .32, ease: 'power2.out' }, 0).to(st, { turn: -dir * PI / 2, drag: 0, duration: .42, ease: 'power2.in' }, 0)
      .add(() => { words(i); clear(); st.src = 0; st.turn = dir * PI / 2; step(1); }, .43).to(st, { turn: 0, duration: .85, ease: 'power3.out' }, .45).to(st, { words: 1, src: 1, duration: .6, ease: 'back.out(1.5)' }, .7).add(play, 1.3);
  }

  function draw(ms){
    const t = ms / 1000, k = reduce ? 1 : st.in, f = flows[now_], n = f.n, w = f.piece.w, h = f.piece.h, idle = reduce ? 0 : 1, a = smooth(k * 1.4), b = smooth(k * 2 - 1);
    st.yaw += (tx - st.yaw) * .06; st.tilt += (ty - st.tilt) * .06;
    all.position.y = Math.sin(t * .9) * .045 * idle;
    desk.rotation.set(-.08 + st.tilt * .07, -.42 + st.yaw * .16 - (1 - a) * 1.5, .03 + Math.sin(t * .6) * .008 * idle); desk.scale.setScalar(.6 + .4 * a + st.bump * (st.bump < 0 ? .025 : 0)); desk.position.y = -.1 - (1 - a) * 2.4;
    flip.rotation.y = st.turn + st.drag;
    f.piece.write(st.write);
    f.src.position.set(-2.9, 1.42 + Math.sin(t * 1.3) * .06 * idle, .95); f.src.scale.setScalar(Math.max(.001, (.74 + Math.max(0, st.bump) * .08) * st.src * b)); f.src.rotation.set(st.tilt * .12, st.yaw * .3, 0); f.act(st.play);
    /* the star rests at the top corner and runs down the edge while it writes */
    const wr = st.write > 0 && st.write < 1 ? Math.sin(st.write * PI) : 0, sy = mix(h / 2 - .1, mix(h / 2, -h / 2, st.write), clamp(wr * 1.6)), sx = w / 2 + .12 + Math.sin(t * 1.1) * .03 * idle;
    star.position.set(sx, sy + Math.sin(t * 1.5) * .04 * idle, .85); star.scale.setScalar((.8 + st.hot * .1) * Math.max(.001, b)); star.rotation.set(0, .42 + Math.sin(t * .6) * .3 * idle + st.star * PI * 4, 0);
    halo.position.set(sx, star.position.y, .3); halo.material.opacity = (.42 + st.hot * .4) * b; scan.position.set(0, mix(h / 2, -h / 2, st.write), .5); scan.scale.set(w * 1.35, .8, 1); scan.material.opacity = clamp(wr * 3) * .75;
    /* the slip, the pen and the seal sit on the lower edge of whatever piece is up */
    slip.position.set(-w / 2 + (n === 'Content' ? 1.2 : 1.35), -h / 2 + (n === 'Content' ? 0 : .22), .42); sig.visible = st.sig > .005; sig.geometry.setDrawRange(0, Math.floor(sigN * st.sig / 3) * 3);
    pen.visible = st.pen > .002; sigC.getPoint(st.sig, v); const up = 1 - st.pen; pen.position.set(v.x + up * 1.5 + (st.sig > 0 && st.sig < 1 ? 0 : .02), v.y + up * 1.1 + (1 - Math.min(1, st.sig * 30)) * .05 + Math.sin(t * 2) * .02 * idle, v.z + .02 + up * 1.6); pen.rotation.set(.6, .1, -.98 - up * .3); pen.scale.setScalar(clamp(st.pen * 2, .001));
    const s = st.seal; seal.visible = s > .01; seal.position.set(w / 2 - .55, -h / 2 + .55, .46 + (1 - s) * 2.2); seal.scale.setScalar(.72 * (1 + (1 - s) * .9) * clamp(s * 4, .001)); seal.rotation.set(0, 0, (1 - s) * -1.1);
    ring.position.set(seal.position.x, seal.position.y, .62); ring.scale.setScalar(1 + st.burst * 2.6); ring.material.opacity = (1 - st.burst) * .8;
    U.p.value = st.path; U.t.value = t; U.o.value = b * st.lit;
    /* labels: each beside its own object, kept inside the picture */
    all.updateMatrixWorld(true); const off = canvas.offsetLeft, full = canvas.parentNode.clientWidth, show = b * clamp(st.words);
    li.forEach((e, i) => {
      if(i === 0) v.set(-2.75, .3, .95).applyMatrix4(all.matrixWorld); else if(i === 1) v.set(.75, 4.02, 0).applyMatrix4(all.matrixWorld);
      else if(i === 2) v.set(.12, small ? -3.74 : -3.56, .4).applyMatrix4(all.matrixWorld); else v.set(3.1, -h / 2 + 1.55, .4).applyMatrix4(all.matrixWorld);
      v.project(cam); let x = (v.x + 1) / 2 * W + off; const y = (1 - v.y) / 2 * H + canvas.offsetTop; x = Math.min(full - half[i], Math.max(half[i], x));
      e.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; e.style.opacity = show.toFixed(2); e.style.visibility = show > .02 ? 'visible' : 'hidden';
    });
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

  /* pointer: lean on move, swipe sideways for the next piece, press the piece to use it. Vertical swipes still scroll the page. */
  const ray = new T.Raycaster(), m2 = new T.Vector2();
  const hit = e => { const b = canvas.getBoundingClientRect(); m2.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(m2, cam); return ray.intersectObjects([flows[now_].piece.g, slip], true).length > 0; };
  const can = e => (phase === 'review' || phase === 'done') && hit(e);
  if(!reduce) box.closest('section').addEventListener('pointermove', e => { if(e.pointerType === 'touch') return; tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  canvas.addEventListener('pointerdown', e => { if(sw && sw.isActive()) return; drag = { x: e.clientX, moved: false, dx: 0 }; canvas.setPointerCapture(e.pointerId); box.classList.add('is-drag'); });
  canvas.addEventListener('pointermove', e => {
    if(!drag){ if(e.pointerType !== 'touch') canvas.style.cursor = can(e) ? 'pointer' : 'grab'; return; }
    drag.dx = e.clientX - drag.x; if(Math.abs(drag.dx) > 6) drag.moved = true; if(!still) st.drag = clamp(drag.dx / W * 1.6, -1, 1);
  });
  const up = e => {
    if(!drag) return; const d = drag; drag = null; box.classList.remove('is-drag');
    if(!d.moved){ if(e.type === 'pointerup' && can(e)) press(); return; }
    if(e.type === 'pointerup' && Math.abs(d.dx) > Math.min(70, W * .14)){ heard = true; const q = d.dx < 0 ? 1 : -1; go((now_ + q + flows.length) % flows.length, q); }
    else if(!still) gs.to(st, { drag: 0, duration: .8, ease: 'power3.out' });
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  tabs.forEach((b, i) => b.addEventListener('click', () => { heard = true; go(i); }));
  ok.addEventListener('click', press);

  new ResizeObserver(() => { size(); if(!on || reduce) draw(performance.now()); }).observe(canvas);
  if(document.fonts) Promise.all(['500', '600'].map(q => document.fonts.load(q + ' 20px "Instrument Sans"'))).catch(() => {}).then(() => { K.redraw(); room_(); if(!on || reduce) draw(0); });
  words(0); clear(); step(1); mode('run'); box.classList.add('is-live'); size(); r.compile(scene, cam); draw(0);
  canvas.addEventListener('webglcontextlost', () => { run(false); box.classList.remove('is-live'); box.classList.add('is-off'); });
  const api = { go, st, press, draw, get phase(){ return phase; }, get at(){ return now_; } };
  if(still){ st.in = 1; play(); if(reduce) return api; }
  new IntersectionObserver(es => run(es[es.length - 1].isIntersecting), { threshold: .05 }).observe(box);
  document.addEventListener('visibilitychange', () => { const b = box.getBoundingClientRect(); run(b.bottom > 0 && b.top < innerHeight); });
  if(gs) intro = gs.timeline({ paused: !on }).to(st, { in: 1, duration: 1.8, ease: 'power2.out' }, .1).add(() => { if(!sw && phase === 'run' && !tl) play(); }, 1.3);
  return api;
}
