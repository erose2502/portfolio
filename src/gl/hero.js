/* Hero: the newest AI as a glass layer over the four jobs of a marketing team.
   Drag or swipe sideways to turn the table, or press a job to bring it to the front. */
import * as T from 'three';
import { room, looks, lights, wash, rim, G } from './look.js';
import { make } from './icons.js';

/* light is added to the picture without making the canvas itself opaque */
const ADD = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor };
const PI = Math.PI, R = 2.06, TOP = 2.95, REST = .24;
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

  /* four jobs */
  const jobs = [['horn'], ['image'], ['chart'], ['crm']].map(([n], i) => {
    const a = i * PI / 2, p = new T.Group(); p.position.set(Math.sin(a) * R, 0, Math.cos(a) * R); table.add(p);
    mesh(G.turn([[0, 0], [.84, 0], [.92, .05], [.93, .12], [.87, .19], [0, .2]], 72), 'glass', 0, .005, 0, p);
    const ring = mesh(G.ring(.89, .022, PI * 2, 96), 'gloss', 0, .17, 0, p); ring.rotation.x = PI / 2;
    const m = make(n, L), hold = new T.Group(); hold.position.y = 1.12; hold.add(m.g); p.add(hold); m.g.rotation.set(.1, -.3, 0);
    const pool = new T.Mesh(new T.PlaneGeometry(2.5, 2.5), new T.MeshBasicMaterial({ map: tex, color: '#6f86ff', opacity: .3, ...ADD })); pool.rotation.x = -PI / 2; pool.position.y = .215; pool.renderOrder = 2; p.add(pool);
    /* a shaft of light from the layer down onto the job */
    const mat = new T.ShaderMaterial({ side: T.DoubleSide, ...ADD, uniforms: { k: { value: 0 }, t: { value: 0 } },
      vertexShader: 'varying vec2 u; varying vec3 n, v; void main(){ u = uv; vec4 q = modelViewMatrix * vec4(position, 1.); v = normalize(-q.xyz); n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * q; }',
      fragmentShader: 'uniform float k, t; varying vec2 u; varying vec3 n, v; void main(){ float f = pow(abs(dot(normalize(n), normalize(v))), 1.6); float s = .75 + .25 * sin(u.x * 50. + t * 1.3) * sin(u.x * 23. - t); float w = smoothstep(.0, .16, u.y) * (.25 + .75 * u.y); vec3 c = mix(vec3(.12,.84,.95), vec3(.52,.36,1.), u.y); gl_FragColor = vec4(c * f * s * w * k, 1.); }' });
    const beam = new T.Mesh(new T.CylinderGeometry(.46, .86, TOP - .3, 64, 1, true), mat); beam.position.y = TOP / 2 + .02; p.add(beam); beam.renderOrder = 3;
    return { a, p, ring, m, hold, pool, mat, lift: 0, play: 1, spin: 0 };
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
  wash(table, L.gloss, 2.6); jobs.forEach(j => wash(j.m.g, L.gloss)); wash(layer, L.gloss, 1.9); wash(star, L.gloss, .8);

  /* sparks of light falling from the layer onto the job in front */
  const NP = small ? 50 : 110, pg = new T.BufferGeometry(), pp = new Float32Array(NP * 3), pr = [...Array(NP)].map(() => [Math.random() * PI * 2, Math.sqrt(Math.random()), Math.random(), .25 + Math.random() * .5]);
  pg.setAttribute('position', new T.BufferAttribute(pp, 3));
  const dust = new T.Points(pg, new T.PointsMaterial({ map: tex, color: '#9fdcff', size: .085, opacity: .9, ...ADD })); dust.frustumCulled = false; all.add(dust);

  /* names stay in the page as real buttons and follow the models */
  const names = [...box.querySelectorAll('[data-job]')], pill = box.querySelector('.h3__say'), say = box.querySelector('.h3__say b'), st = { turn: 0, tilt: 0, yaw: 0, in: reduce ? 1 : 0, star: 0 };
  let front = 0, W = 1, H = 1, live = false, raf = 0, last = 0, auto = 0, drag = null, vel = 0, tw = null, tx = 0, ty = 0, slow = 0, dpr = Math.min(small ? 2 : 1.6, devicePixelRatio || 1);
  const v = new T.Vector3();

  function size(){
    W = canvas.clientWidth; H = canvas.clientHeight; if(!W) return;
    r.setPixelRatio(dpr); r.setSize(W, H, false); cam.aspect = W / H;
    const f = Math.tan(cam.fov * PI / 360), d = Math.max(8.95 / (2 * f), 8.05 / (2 * f * cam.aspect));
    cam.position.set(0, 1.66 + d * .4, d * .917); cam.lookAt(0, 1.66, 0); cam.updateProjectionMatrix();
  }
  function setFront(i, quiet){
    if(i === front && !quiet) return; front = i;
    names.forEach((n, j) => n.setAttribute('aria-pressed', j === i));
    if(say) { const t = names[i].dataset.job; if(gs && !reduce && !quiet) gs.timeline().to(say, { yPercent: -60, opacity: 0, duration: .18, ease: 'power2.in' }).add(() => { say.textContent = t; }).fromTo(say, { yPercent: 60 }, { yPercent: 0, opacity: 1, duration: .5, ease: 'expo.out' }); else say.textContent = t; }
    jobs.forEach((j, k) => { if(gs && !reduce){ gs.to(j, { lift: k === i ? 1 : 0, duration: .9, ease: 'power3.out', overwrite: 'auto' }); if(k === i && !quiet) act(k); } else j.lift = k === i ? 1 : 0; });
    if(gs && !reduce && !quiet) gs.fromTo(st, { star: 0 }, { star: 1, duration: 1.3, ease: 'power3.inOut' });
  }
  function act(k){ const j = jobs[k]; if(!gs || reduce) return; if(j.tw) j.tw.kill(); j.tw = gs.timeline().fromTo(j, { spin: -PI * 2 }, { spin: 0, duration: 1.4, ease: 'power3.out' }, 0).fromTo(j, { play: 0 }, { play: 1, duration: 1.2, ease: 'none' }, .25); }
  const near = () => { let b = 0, m = -9; jobs.forEach((j, i) => { const c = Math.cos(j.a + st.turn); if(c > m){ m = c; b = i; } }); return b; };
  function go(i, d = 1.25){
    let to = -jobs[i].a; to += Math.round((st.turn - to) / (PI * 2)) * PI * 2;
    if(tw) tw.kill(); if(!gs || reduce){ st.turn = to; setFront(i); draw(0); return; }
    tw = gs.to(st, { turn: to, duration: d, ease: 'power3.inOut' }); gs.delayedCall(d * .45, () => setFront(i));
  }
  const wait = s => { auto = performance.now() + s * 1000; };

  function draw(now){
    const t = now / 1000, k = reduce ? 1 : st.in;
    st.yaw += (tx - st.yaw) * .06; st.tilt += (ty - st.tilt) * .06;
    all.rotation.set(st.tilt * .07, st.yaw * .22, 0); table.rotation.y = st.turn + REST;
    table.position.y = -2.4 * (1 - smooth(k * 1.6)); table.scale.setScalar(.7 + .3 * smooth(k * 1.6));
    const lk = smooth(k * 1.7 - .7), hv = reduce ? 0 : Math.sin(t * .9) * .05;
    layer.position.y = TOP + (1 - lk) * 2.6 + hv; layer.scale.setScalar(.001 + .999 * smooth(k * 2 - .7)); layer.rotation.set(st.tilt * .06, st.turn * .25, reduce ? 0 : Math.sin(t * .7) * .018);
    star.rotation.set(0, -layer.rotation.y - all.rotation.y + st.yaw * .4 + (reduce ? .25 : Math.sin(t * .6) * .35) + st.star * PI * 2, 0);
    gy.rotation.set(1.2 + Math.sin(t * .5) * .16, t * .4, 0); star.position.y = SY + hv * 1.4; gy.position.y = star.position.y; halo.material.opacity = .5 + .12 * Math.sin(t * 1.6);
    jobs.forEach((j, i) => {
      const c = Math.cos(j.a + st.turn + REST), ik = smooth(k * 3 - .9 - i * .22);
      j.hold.position.y = 1.12 + j.lift * .16 + (reduce ? 0 : Math.sin(t * 1.1 + i * 1.7) * .035); j.hold.scale.setScalar((.7 + j.lift * .22) * Math.max(.001, ik));
      j.hold.rotation.y = -st.turn - REST - all.rotation.y + st.yaw * .38 + j.spin; j.hold.rotation.x = st.tilt * .16; j.m.act(j.play);
      j.pool.material.opacity = (.12 + .5 * j.lift) * ik; j.mat.uniforms.k.value = (.1 + .62 * j.lift) * lk; j.mat.uniforms.t.value = t; j.ring.scale.setScalar(1 + .04 * j.lift);
      /* every name stays readable: at the back it slides out to the left of the job in front */
      v.set(0, .02, 0); j.p.localToWorld(v); v.z += .8; v.x -= .62 * smooth((-c - .45) / .5); v.project(cam);
      const n = names[i], z = .5 + .5 * c; n.style.transform = `translate(-50%,-50%) translate(${((v.x + 1) / 2 * W).toFixed(1)}px,${((1 - v.y) / 2 * H).toFixed(1)}px) scale(${(.88 + .12 * z).toFixed(3)})`; n.style.opacity = lk.toFixed(2); n.style.zIndex = c > 0 ? 2 : 1;
    });
    v.set(0, layer.position.y + SY + 1.62, 0); v.applyMatrix4(all.matrixWorld).project(cam); pill.style.transform = `translate(-50%,-50%) translate(${((v.x + 1) / 2 * W).toFixed(1)}px,${((1 - v.y) / 2 * H).toFixed(1)}px)`; pill.style.opacity = lk.toFixed(2);
    const f = jobs[front], fa = f.a + st.turn + REST;
    for(let i = 0; i < NP; i++){ const q = pr[i], y = 1 - ((q[2] + t * q[3] * .5) % 1), rad = (.42 + .42 * (1 - y)) * q[1]; pp[i * 3] = Math.sin(fa) * R + Math.cos(q[0] + t * .3) * rad; pp[i * 3 + 1] = .25 + y * (TOP - .4); pp[i * 3 + 2] = Math.cos(fa) * R + Math.sin(q[0] + t * .3) * rad; }
    pg.attributes.position.needsUpdate = true; dust.material.opacity = .75 * lk * f.lift;
    r.render(scene, cam);
  }
  function tick(now){
    raf = 0; if(!live) return;
    const dt = Math.min(60, now - last || 16); last = now;
    /* step the sharpness down if this device can't keep up */
    if(dt > 21) slow++; else slow = Math.max(0, slow - .5); if(slow > 30 && dpr > 1){ dpr = Math.max(1, dpr - .3); slow = 0; size(); }
    if(!drag && Math.abs(vel) > .0006){ st.turn += vel * dt; vel *= Math.pow(.994, dt); if(Math.abs(vel) <= .0009){ vel = 0; go(near(), .8); } }
    if(!drag && !vel && now > auto){ wait(4.6); go((front + 1) % 4, 1.5); }
    draw(now); raf = requestAnimationFrame(tick);
  }
  function run(on){ on = on && !document.hidden; if(on === live) return; live = on; if(live && !reduce){ last = 0; if(performance.now() > auto - 1500) wait(3); raf = requestAnimationFrame(tick); } else if(raf){ cancelAnimationFrame(raf); raf = 0; } }

  /* pointer: lean on move, turn on drag, press to choose. Vertical swipes still scroll the page. */
  const ray = new T.Raycaster(), m2 = new T.Vector2();
  const hit = e => { const b = canvas.getBoundingClientRect(); m2.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(m2, cam); let best = -1, d = 1e9; jobs.forEach((j, i) => { const h = ray.intersectObject(j.p, true).filter(x => x.object.isMesh && x.object.material !== j.mat)[0]; if(h && h.distance < d){ d = h.distance; best = i; } }); return best; };
  if(!reduce) box.closest('section').addEventListener('pointermove', e => { if(e.pointerType === 'touch') return; tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, x0: e.clientX, t: performance.now(), moved: false }; vel = 0; if(tw) tw.kill(); canvas.setPointerCapture(e.pointerId); box.classList.add('is-drag'); });
  canvas.addEventListener('pointermove', e => {
    if(!drag){ if(e.pointerType !== 'touch') canvas.style.cursor = hit(e) >= 0 ? 'pointer' : 'grab'; return; }
    const dx = e.clientX - drag.x, now = performance.now(), dt = Math.max(1, now - drag.t); if(Math.abs(e.clientX - drag.x0) > 6){ drag.moved = true; box.classList.add('did'); }
    st.turn += dx / W * 3.4; vel = .7 * (dx / W * 3.4 / dt) + .3 * vel; drag.x = e.clientX; drag.t = now; wait(9); const n = near(); if(n !== front) setFront(n); if(reduce) draw(0);
  });
  const up = e => { if(!drag) return; const d = drag; drag = null; box.classList.remove('is-drag'); wait(9); if(performance.now() - d.t > 90) vel = 0; vel = Math.max(-.009, Math.min(.009, vel)); if(!d.moved){ vel = 0; const i = e.type === 'pointerup' ? hit(e) : -1; if(i < 0) go(near(), .6); else if(i === front){ go(i, .4); act(i); } else go(i); } else if(Math.abs(vel) < .0009 || reduce){ vel = 0; go(near(), .8); } };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  names.forEach((n, i) => n.addEventListener('click', () => { wait(9); if(i === front) act(i); else go(i); }));

  new ResizeObserver(() => { size(); if(!live || reduce) draw(performance.now()); }).observe(canvas);
  size(); setFront(0, true); jobs[0].lift = 1; draw(0); box.classList.add('is-live');
  canvas.addEventListener('webglcontextlost', () => { run(false); box.classList.remove('is-live'); });
  if(reduce) return;
  new IntersectionObserver(es => run(es[es.length - 1].isIntersecting), { threshold: .05 }).observe(box);
  document.addEventListener('visibilitychange', () => { const b = box.getBoundingClientRect(); run(b.bottom > 0 && b.top < innerHeight); });
  st.turn = -2.4; wait(6.5);
  if(gs) gs.timeline().to(st, { in: 1, duration: 2.6, ease: 'power2.out' }, .1).to(st, { turn: 0, duration: 2.5, ease: 'power3.out' }, .1).add(() => act(0), 1.1); else { st.in = 1; st.turn = 0; }
  return { go, st };
}
