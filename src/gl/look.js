/* Shared look for the 3D on this site, taken from the Bell Live bell: glossy
   clear coat, violet running into cyan, smoked dark glass and a thin edge light.
   Built into assets/gl.js with: npx esbuild src/gl/main.js --bundle --minify --format=esm */
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const V = new T.Color('#8b46ff'), B = new T.Color('#4a6bff'), C = new T.Color('#1fd6f2');

/* a dark room with long softboxes, so reflections read as clean streaks */
export function room(renderer){
  const s = new T.Scene(), box = (w, h, x, y, z, c, k) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  s.add(new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.MeshBasicMaterial({ color: '#0b0d1c', side: T.BackSide })));
  box(9, 2.4, -2, 8, 4, '#ffffff', 9);
  box(2, 9, -9, 1.5, 3, '#8f6bff', 6);
  box(1.6, 9, 9, 1, 2, '#45dcff', 7);
  box(8, 1.2, 1, -7, 5, '#3a4cff', 2.4);
  box(3, 3, 3, 4, 9, '#ffffff', 1.1);
  box(10, 2, 0, 4, -10, '#6f7dff', .9);
  const p = new T.PMREMGenerator(renderer), rt = p.fromScene(s, .02);
  p.dispose(); return rt.texture;
}

export function rim(m, color, pow, solid){
  m.onBeforeCompile = s => {
    s.uniforms.uRim = { value: new T.Color(color) }; s.uniforms.uPow = { value: pow };
    s.fragmentShader = 'uniform vec3 uRim; uniform float uPow;\n' + s.fragmentShader.replace('#include <opaque_fragment>',
      'float rf = pow(1.0 - saturate(dot(normalize(normal), normalize(vViewPosition))), uPow); outgoingLight += uRim * rf;' +
      (solid ? '' : ' diffuseColor.a = clamp(diffuseColor.a + rf * .7, 0.0, 1.0);') + '\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'rim' + (solid ? 1 : 0);
  return m;
}

export function looks(){
  return {
    gloss: rim(new T.MeshPhysicalMaterial({ side: T.DoubleSide, vertexColors: true, roughness: .19, metalness: .1, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: .8, iridescence: .25, iridescenceIOR: 1.4 }), '#7a8bff', 3.2, true),
    pale: rim(new T.MeshPhysicalMaterial({ color: '#e9e6ff', roughness: .16, metalness: 0, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: .55, side: T.DoubleSide }), '#8fb2ff', 3, true),
    ink: rim(new T.MeshPhysicalMaterial({ color: '#0a0c1e', roughness: .14, metalness: .3, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: .9 }), '#4d5cff', 3.4, true),
    glass: rim(new T.MeshPhysicalMaterial({ color: '#12152e', roughness: .1, metalness: .2, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1, transparent: true, opacity: .62, side: T.DoubleSide, depthWrite: false }), '#7f93ff', 2.6, false),
    hot: new T.MeshBasicMaterial({ color: new T.Color('#7ff0ff').multiplyScalar(1.15) })
  };
}

/* one gradient across the whole object: violet at the top left, cyan at the bottom right */
export function wash(root, mat, r = 1.15){
  root.updateMatrixWorld(true);
  const p = new T.Vector3(), c = new T.Color(), inv = new T.Matrix4().copy(root.matrixWorld).invert();
  root.traverse(o => {
    if(!o.isMesh || o.material !== mat) return;
    const g = o.geometry, a = g.attributes.position, out = new Float32Array(a.count * 3), m = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld);
    for(let i = 0; i < a.count; i++){
      p.fromBufferAttribute(a, i).applyMatrix4(m);
      const k = Math.min(1, Math.max(0, ((p.x - p.y) / (2 * r) + 1) / 2));
      k < .5 ? c.lerpColors(V, B, k * 2) : c.lerpColors(B, C, k * 2 - 1);
      out[i * 3] = c.r; out[i * 3 + 1] = c.g; out[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new T.BufferAttribute(out, 3));
  });
}

export function lights(scene){
  const k = new T.DirectionalLight('#ffffff', 1.7); k.position.set(-3, 5, 6);
  const r = new T.DirectionalLight('#67e8f9', 1.5); r.position.set(5, -1, 3);
  const b = new T.DirectionalLight('#8b5cf6', 1.8); b.position.set(-4, 2, -4);
  scene.add(k, r, b, new T.AmbientLight('#5560c0', .35));
}

/* shapes */
export const G = {
  box: (w, h, d, r = .2) => new RoundedBoxGeometry(w, h, d, 6, Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001)),
  ball: (r, a = 1, b = 1, c = 1) => { const g = new T.SphereGeometry(r, 40, 28); g.scale(a, b, c); return g; },
  pill: (r, l) => new T.CapsuleGeometry(r, l, 10, 24),
  ring: (R, r, arc = Math.PI * 2, n = 72) => new T.TorusGeometry(R, r, 18, n, arc),
  tube: (pts, r) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], p[2] || 0)), false, 'catmullrom', .2), 60, r, 14, false),
  turn: (pts, n = 72) => new T.LatheGeometry(pts.map(p => new T.Vector2(Math.max(p[0], .0001), p[1])), n),
  cut: (draw, d, b = .08, seg = 6) => { const s = new T.Shape(); draw(s); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: seg, curveSegments: 28 }); g.translate(0, 0, -d / 2); return g; },
  /* a soft four-point star */
  star: (a, z, e = 2.5, nu = 160, nv = 48) => {
    const g = new T.SphereGeometry(1, nu, nv), p = g.attributes.position, f = (x, k) => Math.sign(x) * Math.pow(Math.abs(x), k);
    for(let i = 0; i < p.count; i++){
      const x = p.getX(i), y = p.getZ(i), h = p.getY(i), th = Math.atan2(y, x), c = Math.sqrt(Math.max(0, 1 - h * h));
      p.setXYZ(i, a * c * f(Math.cos(th), e), a * c * f(Math.sin(th), e), -z * h * (1 - .0 * c));
    }
    g.computeVertexNormals(); return g;
  }
};
