/* The icon family. Every icon is a small model about two units wide; act(p) is
   its own movement, with p going from 0 to 1 and resting at 1. */
import * as T from 'three';
import { G, wash } from './look.js';
const PI = Math.PI, out = x => 1 - Math.pow(1 - x, 3), pop = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);
const seg = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));

export function make(name, L){
  const g = new T.Group();
  const add = (geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, to = g) => { const o = new T.Mesh(geo, L[m]); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); to.add(o); return o; };
  const grp = (x = 0, y = 0, z = 0, to = g) => { const o = new T.Group(); o.position.set(x, y, z); to.add(o); return o; };
  const tick = (x, y, z, k, m = 'pale') => add(G.tube([[-.3 * k, .02 * k], [-.08 * k, -.2 * k], [.34 * k, .26 * k]], .085 * k), m, x, y, z);
  let act = () => {};
  const K = {
    horn(){
      const h = grp(-.24, .02); h.rotation.set(.12, -.5, .2);
      const a = grp(0, 0, 0, h); a.rotation.z = -PI / 2;
      add(G.turn([[.24, -.62], [.27, -.5], [.31, -.1], [.45, .3], [.72, .6], [.8, .68], [.77, .74], [.68, .68]]), 'gloss', 0, 0, 0, 0, 0, 0, a);
      add(G.turn([[.7, .69], [.42, .34], [.2, .05], [0, .02]]), 'gloss', 0, 0, 0, 0, 0, 0, a);
      add(G.ball(.2), 'pale', 0, .3, 0, 0, 0, 0, a);
      add(G.box(.52, .74, .74, .24), 'pale', -.78, 0, 0, 0, 0, 0, h);
      add(G.pill(.13, .42), 'gloss', -.52, -.55, 0, 0, 0, .3, h);
      const w = [.42, .68].map((r, i) => add(G.ring(r, .06, 1.5, 32), 'pale', .98, 0, 0, 0, 0, -.75, h));
      act = p => w.forEach((o, i) => { const k = pop(seg(p, .15 + i * .2, .65 + i * .2)); o.scale.setScalar(.4 + .6 * k); o.visible = k > .02; });
    },
    image(){
      add(G.box(2, 1.56, .3, .32), 'gloss'); add(G.box(1.72, 1.28, .12, .2), 'ink', 0, 0, .13);
      const m = add(G.cut(s => { s.moveTo(-.74, -.46); s.lineTo(-.34, .12); s.quadraticCurveTo(-.24, .24, -.13, .11); s.lineTo(.06, -.1); s.lineTo(.2, .06); s.quadraticCurveTo(.3, .16, .4, .05); s.lineTo(.74, -.46); s.closePath(); }, .1, .06), 'gloss', 0, -.04, .28);
      const sun = add(G.ball(.19), 'pale', .42, .32, .34);
      act = p => { m.scale.y = .2 + .8 * pop(seg(p, 0, .7)); sun.position.y = -.2 + .52 * out(seg(p, .2, 1)); };
    },
    chart(){
      add(G.box(2.1, .2, .84, .1), 'ink', 0, -.86, 0);
      const b = [[-.62, .8], [0, 1.22], [.62, 1.72]].map(([x, h]) => { const q = grp(x, -.76); add(G.box(.46, h, .46, .15), 'gloss', 0, h / 2, 0, 0, 0, 0, q); return q; });
      const d = add(G.ball(.15), 'pale', -.62, .34, 0);
      act = p => { b.forEach((o, i) => o.scale.y = .12 + .88 * pop(seg(p, i * .14, .6 + i * .14))); const k = seg(p, .3, 1), x = -.62 + 1.24 * out(k); d.position.set(x, .34 + .92 * out(k) + Math.sin(k * PI) * .25, 0); };
      act(1);
    },
    crm(){
      add(G.ball(.46), 'gloss', -.3, .42, 0); add(G.turn([[0, -.44], [.66, -.44], [.76, -.38], [.8, -.26], [.76, -.02], [.6, .22], [.36, .36], [0, .42]]), 'gloss', -.3, -.5, 0).scale.z = .62;
      const b = grp(.7, .74, .34); add(G.box(.92, .64, .32, .26), 'pale', 0, 0, 0, 0, 0, 0, b); add(G.ball(.13), 'pale', -.34, -.34, 0, 0, 0, 0, b);
      const d = [-.24, 0, .24].map(x => add(G.ball(.075), 'ink', x, 0, .18, 0, 0, 0, b));
      act = p => { b.scale.setScalar(Math.max(.01, pop(seg(p, 0, .5)))); d.forEach((o, i) => o.position.y = Math.sin(seg(p, .4 + i * .1, .8 + i * .1) * PI) * .13); };
    },
    /* a written brief: a page with a few lines and a clip */
    brief(){
      add(G.box(1.5, 1.92, .24, .24), 'gloss', 0, -.04, 0); add(G.box(1.24, 1.62, .1, .14), 'ink', 0, -.08, .11); add(G.box(.66, .26, .26, .12), 'pale', 0, .9, .06);
      const l = [[.84, .38], [.84, .06], [.54, -.26]].map(([w, y], i) => { const q = grp(-.42, y, .2); add(G.box(w, .13, .1, .05), i ? 'gloss' : 'pale', w / 2, 0, 0, 0, 0, 0, q); return q; });
      act = p => l.forEach((o, i) => o.scale.x = Math.max(.01, out(seg(p, i * .22, .5 + i * .22))));
    },
    /* the same picture made for several channels */
    pack(){
      const back = [[-.3, .3, -.52, .13], [.26, .2, -.27, -.09]].map(([x, y, z, r], i) => add(G.box(1.7, 1.32, .16, .26), i ? 'gloss' : 'pale', x, y, z, 0, 0, r)), h = grp(0, -.16, 0); h.scale.setScalar(.88);
      add(G.box(2, 1.56, .3, .32), 'gloss', 0, 0, 0, 0, 0, 0, h); add(G.box(1.72, 1.28, .12, .2), 'ink', 0, 0, .13, 0, 0, 0, h);
      const m = add(G.cut(s => { s.moveTo(-.74, -.46); s.lineTo(-.34, .12); s.quadraticCurveTo(-.24, .24, -.13, .11); s.lineTo(.06, -.1); s.lineTo(.2, .06); s.quadraticCurveTo(.3, .16, .4, .05); s.lineTo(.74, -.46); s.closePath(); }, .1, .06), 'gloss', 0, -.04, .28, 0, 0, 0, h), sun = add(G.ball(.19), 'pale', .42, .32, .34, 0, 0, 0, h);
      act = p => { back.forEach((o, i) => { const k = out(seg(p, .2 + i * .1, .9)); o.rotation.z = (i ? -.09 : .13) * k; o.position.x = (i ? .26 : -.3) * k; }); m.scale.y = .2 + .8 * pop(seg(p, 0, .7)); sun.position.y = -.2 + .52 * out(seg(p, .2, 1)); };
    },
    /* the person who has the last word */
    human(){
      add(G.ball(.47), 'pale', 0, .5, 0); add(G.turn([[0, -.44], [.72, -.44], [.84, -.38], [.88, -.24], [.82, .0], [.64, .24], [.36, .37], [0, .42]]), 'gloss', 0, -.5, 0).scale.z = .62;
      act = p => { g.children[0].position.y = .5 + Math.sin(p * PI) * .09; };
    },
    spark(){
      const a = add(G.star(1.12, .42), 'gloss', -.1, -.08, 0), b = add(G.star(.36, .15), 'pale', .74, .72, .1);
      act = p => { a.rotation.y = -PI * (1 - out(p)); b.scale.setScalar(Math.max(.01, pop(seg(p, .3, .9)))); };
    },
    nodes(){
      add(G.ball(.46), 'gloss'); add(G.ring(.9, .035), 'pale', 0, 0, 0, 1.25, .2, 0);
      const s = grp(); [PI / 2, PI / 2 + 2.094, PI / 2 + 4.189].forEach((t, i) => { const x = Math.cos(t), y = Math.sin(t); add(G.pill(.07, .5), 'ink', x * .5, y * .5, 0, 0, 0, t - PI / 2, s); add(G.ball(.27), i ? 'gloss' : 'pale', x * .88, y * .88, 0, 0, 0, 0, s); });
      act = p => { s.rotation.z = -PI * 2 / 3 * (1 - out(p)); };
    },
    live(){
      add(G.box(1.42, 1.14, .66, .32), 'gloss', -.26, 0, 0);
      add(G.cut(s => { s.moveTo(0, -.2); s.lineTo(.5, -.44); s.lineTo(.5, .44); s.lineTo(0, .2); s.closePath(); }, .26, .1), 'pale', .6, 0, 0);
      add(G.ring(.3, .07), 'pale', -.32, 0, .34); add(G.ball(.24, 1, 1, .5), 'ink', -.32, 0, .33); const d = add(G.ball(.075), 'hot', .2, .34, .34);
      act = p => d.scale.setScalar(1 + Math.sin(p * PI * 3) * .5 * (1 - p));
    },
    app(){
      add(G.box(1.76, 1.76, .5, .5), 'gloss');
      const a = add(G.tube([[.16, .36], [-.18, 0], [.16, -.36]], .1), 'pale', -.36, 0, .33), b = add(G.tube([[-.16, .36], [.18, 0], [-.16, -.36]], .1), 'pale', .36, 0, .33);
      act = p => { const k = Math.sin(p * PI) * .16; a.position.x = -.36 - k; b.position.x = .36 + k; };
    },
    web(){
      add(G.box(2.04, 1.6, .3, .32), 'gloss'); add(G.box(1.78, 1.04, .12, .18), 'ink', 0, -.14, .13);
      [-.72, -.52, -.32].forEach(x => add(G.ball(.065), 'pale', x, .58, .16));
      const a = add(G.box(.74, .62, .16, .12), 'gloss', -.4, -.14, .26), b = add(G.box(.62, .16, .14, .07), 'pale', .42, .04, .26), c = add(G.box(.62, .16, .14, .07), 'pale', .42, -.3, .26);
      act = p => { [a, b, c].forEach((o, i) => { const k = pop(seg(p, i * .18, .6 + i * .18)); o.scale.setScalar(Math.max(.01, k)); }); };
    },
    search(){
      const h = grp(); add(G.ring(.62, .15), 'gloss', -.2, .2, 0, 0, 0, 0, h); add(G.ball(.56, 1, 1, .16), 'glass', -.2, .2, 0, 0, 0, 0, h); add(G.pill(.15, .52), 'pale', .56, -.56, 0, 0, 0, PI / 4, h);
      act = p => { const k = (1 - out(p)) * PI * 2; h.position.set(Math.sin(k) * .16, (1 - Math.cos(k)) * .1, 0); };
    },
    pen(){
      const h = grp(.06, .06); h.rotation.z = -PI / 4;
      add(new T.CylinderGeometry(.27, .27, 1.16, 40), 'gloss', 0, .16, 0, 0, 0, 0, h); add(G.ball(.27, 1, .8, 1), 'pale', 0, .78, 0, 0, 0, 0, h); add(G.ring(.275, .045), 'pale', 0, .56, 0, PI / 2, 0, 0, h);
      add(G.turn([[.27, -.42], [.1, -.8], [.05, -.88], [0, -.92]]), 'pale', 0, 0, 0, 0, 0, 0, h); add(G.ball(.075), 'ink', 0, -.88, 0, 0, 0, 0, h);
      add(G.tube([[-.7, -.86], [-.3, -.72], [.05, -.9], [.4, -.74], [.72, -.86]], .055), 'gloss');
      act = p => { const k = 1 - out(p); h.position.set(.06 + k * .9 + Math.sin(p * PI * 4) * .06 * k, .06 + Math.abs(Math.sin(p * PI * 4)) * .08 * k, 0); };
    },
    shield(){
      add(G.cut(s => { s.moveTo(0, .92); s.bezierCurveTo(.25, .74, .52, .66, .76, .64); s.bezierCurveTo(.82, -.1, .56, -.66, 0, -.94); s.bezierCurveTo(-.56, -.66, -.82, -.1, -.76, .64); s.bezierCurveTo(-.52, .66, -.25, .74, 0, .92); }, .24, .13, 8), 'gloss');
      const t = tick(0, 0, .3, 1.35); act = p => t.scale.setScalar(Math.max(.01, pop(seg(p, .1, .8))));
    },
    ok(){
      add(G.turn([[0, .24], [.6, .24], [.82, .18], [.92, 0], [.82, -.18], [.6, -.24], [0, -.24]].reverse()), 'gloss', 0, 0, 0, PI / 2, 0, 0); add(G.ring(.92, .04), 'pale');
      const t = tick(0, 0, .3, 1.45); act = p => t.scale.setScalar(Math.max(.01, pop(seg(p, .1, .8))));
    },
    deck(){
      add(G.box(2.04, 1.3, .26, .26), 'gloss', 0, .26, 0); add(G.box(1.78, 1.04, .12, .16), 'ink', 0, .26, .1); add(G.pill(.07, .5), 'pale', 0, -.66, -.02); add(G.pill(.08, .7), 'pale', 0, -.94, 0, 0, 0, PI / 2);
      const b = [[-.4, .34], [0, .62], [.4, .48]].map(([x, h]) => { const q = grp(x, -.08, .24); add(G.box(.26, h, .16, .07), 'gloss', 0, h / 2, 0, 0, 0, 0, q); return q; });
      act = p => b.forEach((o, i) => o.scale.y = .1 + .9 * pop(seg(p, i * .14, .6 + i * .14)));
    },
    vote(){
      const h = grp(.06, -.06); h.rotation.z = -.08;
      add(G.box(.46, 1.1, .62, .16), 'pale', -.8, -.22, 0, 0, 0, 0, h); add(G.box(.92, 1, .56, .24), 'gloss', -.12, -.2, 0, 0, 0, 0, h);
      [.2, -.08, -.36, -.62].forEach((y, i) => add(G.pill(.155, .42 - i * .05), 'gloss', .38 - i * .03, y, .1, 0, 0, PI / 2, h));
      add(G.pill(.2, .56), 'gloss', -.02, .56, 0, 0, 0, -.26, h);
      act = p => { h.rotation.z = -.08 + Math.sin(p * PI * 2) * .34 * (1 - p); h.position.y = -.06 + Math.sin(p * PI) * .16; };
    },
    cal(){
      add(G.box(1.76, 1.66, .42, .34), 'gloss', 0, -.06, 0); add(G.box(1.5, 1.02, .14, .2), 'ink', 0, -.26, .17); [-.42, .42].forEach(x => add(G.pill(.085, .3), 'pale', x, .78, .06));
      const t = tick(0, -.24, .32, 1.15); act = p => t.scale.setScalar(Math.max(.01, pop(seg(p, .1, .8))));
    },
    idea(){
      add(G.turn([[0, -.42], [.3, -.42], [.34, -.3], [.44, -.08], [.66, .2], [.72, .5], [.6, .82], [.34, 1.02], [0, 1.08]]), 'gloss', 0, -.04, 0); [-.5, -.64, -.78].forEach((y, i) => add(G.ring(.3 - i * .035, .07), 'pale', 0, y, 0, PI / 2)); add(G.ball(.18), 'ink', 0, -.86, 0);
      const s = add(G.star(.42, .18), 'pale', 0, .46, .62); act = p => { s.rotation.z = (1 - out(p)) * PI; s.scale.setScalar(.4 + .6 * pop(p)); };
    },
    draw(){
      add(G.tube([[-.82, -.62, 0], [-.66, .1, 0], [0, .52, 0], [.66, .1, 0], [.82, -.62, 0]], .1), 'gloss'); add(G.pill(.045, 1.36), 'pale', 0, .52, 0, 0, 0, PI / 2); add(G.box(.46, .46, .4, .12), 'pale', 0, .52, .04);
      [-.82, .82].forEach(x => { add(G.ball(.14), 'pale', x, .52, 0); add(G.ball(.25), 'gloss', x, -.64, 0); }); act = p => { g.children[0].scale.y = .7 + .3 * pop(p); };
    },
    rocket(){
      const h = grp(); h.rotation.z = -.62; const r = grp(0, .1, 0, h);
      add(G.turn([[0, -.62], [.3, -.62], [.42, -.4], [.47, 0], [.42, .4], [.28, .74], [.1, .98], [0, 1.02]]), 'pale', 0, 0, 0, 0, 0, 0, r); add(G.turn([[.395, .47], [.29, .75], [.11, 1.0], [0, 1.05]]), 'gloss', 0, .01, 0, 0, 0, 0, r).scale.set(1.04, 1, 1.04);
      add(G.ring(.19, .06), 'gloss', 0, .16, .44, 0, 0, 0, r); add(G.ball(.17, 1, 1, .5), 'ink', 0, .16, .42, 0, 0, 0, r);
      [-1, 1].forEach(k => add(G.cut(s => { s.moveTo(0, .18); s.quadraticCurveTo(k * .42, -.02, k * .42, -.52); s.quadraticCurveTo(k * .2, -.34, 0, -.34); s.closePath(); }, .1, .06), 'gloss', k * .4, -.3, 0, 0, 0, 0, r));
      const f = add(G.turn([[0, -.62], [.12, -.3], [.2, .02], [0, .1]]), 'hot', 0, -.74, 0, 0, 0, 0, r);
      act = p => { const k = Math.sin(p * PI); r.position.y = .1 + k * .26; f.scale.set(1, .75 + k * .8 + Math.sin(p * 40) * .08 * k, 1); };
    },
    mail(){
      add(G.box(2.04, 1.42, .4, .3), 'gloss'); const f = add(G.cut(s => { s.moveTo(-.74, .42); s.lineTo(.74, .42); s.lineTo(.12, -.12); s.quadraticCurveTo(0, -.22, -.12, -.12); s.closePath(); }, .06, .07), 'ink', 0, .04, .23); const d = add(G.ball(.16, 1, 1, .7), 'pale', 0, -.12, .32);
      act = p => { f.rotation.x = -(1 - out(p)) * .9; d.scale.setScalar(Math.max(.01, pop(seg(p, .4, 1)))); };
    },
    social(){
      add(G.box(1.94, 1.42, .52, .6), 'gloss', 0, .12, 0); add(G.cut(s => { s.moveTo(-.1, .3); s.lineTo(.42, .3); s.quadraticCurveTo(.1, 0, -.2, -.28); s.quadraticCurveTo(-.08, 0, -.1, .3); }, .24, .08), 'gloss', -.5, -.62, 0);
      const h = add(G.cut(s => { s.moveTo(0, -.34); s.bezierCurveTo(-.56, .02, -.42, .4, -.18, .4); s.bezierCurveTo(-.06, .4, 0, .3, 0, .22); s.bezierCurveTo(0, .3, .06, .4, .18, .4); s.bezierCurveTo(.42, .4, .56, .02, 0, -.34); }, .1, .07), 'pale', 0, .1, .36);
      act = p => h.scale.setScalar(1 + Math.sin(p * PI * 2) * .28 * (1 - p));
    }
  };
  K[name](); wash(g, L.gloss); act(1);
  return { g, act, name };
}
export const NAMES = ['horn', 'image', 'chart', 'crm', 'spark', 'nodes', 'live', 'app', 'web', 'search', 'pen', 'shield', 'ok', 'deck', 'vote', 'cal', 'idea', 'draw', 'rocket', 'mail', 'social', 'brief', 'pack', 'human'];
