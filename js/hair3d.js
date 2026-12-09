// The hair of the 3D figure: a low ponytail and two short strands that frame the face. The ponytail is a chain
// that hangs down from the tie and rests on the body, the floor and the benches. It follows the head calmly,
// without swinging or bouncing; the strands just move with the head.
import { add, sub, mul, dot, cross, len, unit, rot } from './body3d.js';
import { MARKS } from './body-rig.js';

export const TIE = [0, MARKS.hairBack - 0.012, MARKS.hairTop - 0.118];       // where the ponytail is tied, on the resting head
const front = sg => [sg * (MARKS.hairSide - 0.017), MARKS.hairFront + 0.052, MARKS.hairTop - 0.083];
// base and direction on the resting head, points, length, locks, size of the bundle and of a lock, lightness at the root
const CHAINS = [
  { base: TIE, out: unit([0, 0.8, -0.6]), n: 12, length: 0.37, locks: 12, R: 0.025, r: 0.0125, stiff: 0.1, wave: 0.009, t0: 0, gap: 0.022 },
  ...[-1, 1].map(sg => ({ base: front(sg), out: unit([sg * 0.05, -0.3, -1]), n: 8, length: 0.135, locks: 5, R: 0.0068, r: 0.0042, wave: 0.0025, t0: 0.1, t1: 0.7, still: [sg * 0.016, -0.012, 0] })),
];
const SIDES = 6, RINGS = 22, TOTAL = CHAINS.reduce((s, c) => s + c.locks, 0);
export const HAIR_VERTS = TOTAL * (RINGS + 1) * SIDES, HAIR_INDEX = (() => {
  const ix = [];
  for (let l = 0; l < TOTAL; l++) for (let r = 0; r < RINGS; r++) for (let s = 0; s < SIDES; s++) {
    const a = (l * (RINGS + 1) + r) * SIDES, b = a + SIDES, t = (s + 1) % SIDES;
    ix.push(a + s, b + s, a + t, a + t, b + s, b + t);
  }
  return new Uint16Array(ix);
})();

export const TAIL_INDEX = CHAINS[0].locks * RINGS * SIDES * 6;         // the ponytail alone, without the strands at the face

// Solid things the hair rests on: [a, b, radius] capsules, and boxes from the equipment
function solids(sc) {
  const J = sc.joints, p = (b, v) => sc.point(b, v), caps = [];
  const head = p('head', [0, MARKS.hairFront * 0.3, MARKS.hairTop - 0.115]), jaw = p('head', [0, MARKS.hairFront * 0.45, MARKS.mouth[2] + 0.01]);
  caps.push([head, head, 0.094], [head, jaw, 0.072], [J.N, head, 0.055]);
  for (const x of [-0.065, 0.065]) caps.push([add(J.N, sub(p('spine_03', [x, 0, 1.3]), p('spine_03', [0, 0, 1.3])), 1), p('pelvis', [x, 0.01, 0.95]), 0.088]);
  for (const i of [1, 2]) caps.push([J.N, J['S' + i], 0.06], [J['S' + i], J['E' + i], 0.048], [J['E' + i], J['W' + i], 0.04]);
  return { caps, boxes: sc.props.filter(b => b.k === 'box' && b.size[0] * b.size[1] * b.size[2] > 1e-4) };
}
function pushOut(q, S, r) {
  for (const [a, b, R] of S.caps) {
    const ab = sub(b, a), l2 = dot(ab, ab), t = l2 ? Math.max(0, Math.min(1, dot(sub(q, a), ab) / l2)) : 0, d = sub(q, add(a, ab, t)), l = len(d), m = R + r;
    if (l < m) q = add(q, l > 1e-5 ? mul(d, 1 / l) : [0, 1, 0], m - l);
  }
  for (const b of S.boxes) {
    const d = sub(q, b.c), R = b.R, loc = [0, 1, 2].map(i => R[0][i] * d[0] + R[1][i] * d[1] + R[2][i] * d[2]);
    const gap = loc.map((v, i) => b.size[i] / 2 + r - Math.abs(v));
    if (gap.every(g => g > 0)) { const i = gap.indexOf(Math.min(...gap)), e = [0, 0, 0]; e[i] = Math.sign(loc[i]) || 1; q = add(q, rot(R, e), gap[i]); }
  }
  if (q[2] < r + 0.004) q = [q[0], q[1], r + 0.004];
  return q;
}

// lay: points for a ponytail that is laid somewhere, instead of hanging down
export function makeHair(lay = null) {
  const buf = { pos: new Float32Array(HAIR_VERTS * 3), nor: new Float32Array(HAIR_VERTS * 3), tan: new Float32Array(HAIR_VERTS * 3), info: new Float32Array(HAIR_VERTS * 4) };
  const state = CHAINS.map(() => ({ pts: null }));
  function tick(sc, S, C, X, rounds) {
    const seg = C.length / (C.n - 1), base = sc.point('head', C.base), dir = unit(sub(sc.point('head', add(C.base, C.out)), base));
    if (lay && C === CHAINS[0]) { X.pts = lay; return; }
    if (C.still) {                                   // the strands follow the head; leaning back or face down they fall the way they would
      const o = sc.point('head', [0, 0, 0]), g = [0, 1, 2].map(j => -(sc.point('head', [0, 1, 2].map(i => +(i === j)))[2] - o[2])), sg = Math.sign(C.base[0]), back = Math.max(0, g[1]);
      const fall = unit(add(C.out, [sg * Math.max(0, g[0] * sg) * 0.5 + sg * back * 0.12, g[1] * 1.5, Math.min(0.3, g[2] + 1)]));
      let p = C.base; const d = C.length / (C.n - 1), list = [p];
      for (let i = 1; i < C.n; i++) { const t = i / (C.n - 1); p = add(p, unit(add(mul(C.out, 1 - t ** 0.6), fall, t ** 0.6)), d); list.push(p); }
      X.pts = list.map((q, i) => { const t = i / (C.n - 1); return sc.point('head', add(q, C.still, t * t * 2 - t)); });
      return;
    }
    if (!X.pts) X.pts = Array.from({ length: C.n }, (_, i) => add(base, unit(add(dir, [0, 0, -1], i / C.n * 1.6)), seg * i));
    const p = X.pts, over = Math.max(0, dir[2]), stiff = C.stiff * Math.max(0.1, 1 - 1.6 * over);      // over: upside down, the ponytail falls past the head
    for (let i = 2; i < C.n; i++) p[i] = add(p[i], [0, 0, -0.004 - 0.016 * over]);       // sinks to where it hangs; no speed, so no bounce
    for (let k = 0; k < rounds; k++) {
      p[0] = base; p[1] = add(base, dir, seg);
      for (let i = 2; i < C.n; i++) {
        // hair keeps a little of the direction it leaves the head with, and bends softly
        p[i] = add(p[i], sub(add(p[i - 1], sub(p[i - 1], p[i - 2])), p[i]), i < 4 ? stiff / (i - 1) : 0.02);
        p[i] = pushOut(p[i], S, C.gap);
        p[i] = add(p[i - 1], unit(sub(p[i], p[i - 1])), seg);
      }
    }
  }
  // the locks: each follows the chain at its own place in the bundle, with its own soft wave
  function mesh(sc) {
    const right = unit(sub(sc.point('head', [1, 0, 0]), sc.point('head', [0, 0, 0])));
    let v = 0, id = 0;
    CHAINS.forEach((C, ci) => {
      const pts = state[ci].pts, n = C.n;
      const at = t => { const x = Math.min(n - 1.0001, t * (n - 1)), i = Math.floor(x), f = x - i, g = j => pts[Math.max(0, Math.min(n - 1, j))], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
        return [0, 1, 2].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f)); };
      for (let l = 0; l < C.locks; l++, id++) {
        const inner = C.locks > 5 && l < 3, a0 = l * 2.39996, ph = id * 1.7, end = 1 - (l % 4) * 0.05, line = [];
        let side = right;
        for (let r = 0; r <= RINGS; r++) {
          const t = r / RINGS, tt = t * end, d = unit(sub(at(Math.min(1, tt + 0.02)), at(Math.max(0, tt - 0.02))));
          side = unit(add(side, d, -dot(side, d)));
          const y = cross(d, side), full = Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88) ** 0.62), R = (inner ? 0.35 : 1) * C.R * (0.32 + 0.9 * full), a = a0 + t * 0.9;
          const w = C.wave * Math.min(1, t * 1.6), turns = 30 * C.length;
          line.push([add(add(at(tt), side, Math.cos(a) * R + w * Math.sin(t * turns + ph)), y, Math.sin(a) * R * 0.8 + w * 0.8 * Math.cos(t * turns * 0.9 + ph * 1.3)), side, y, t]);
        }
        line.forEach(([c, x, y, t], r) => {
          const tan = unit(sub(line[Math.min(RINGS, r + 1)][0], line[Math.max(0, r - 1)][0])), k = C.r * (1 - 0.04 * (l % 3)) * Math.min(1, 0.6 + t * 3) * (1 - 0.85 * t ** 2.2);
          for (let s = 0; s < SIDES; s++) {
            const a = s / SIDES * 2 * Math.PI, m = unit(add(mul(x, Math.cos(a)), y, Math.sin(a)));
            let q = add(c, m, k);
            if (q[2] < 0.004) q = [q[0], q[1], 0.004];
            buf.pos.set(q, v * 3); buf.nor.set(m, v * 3); buf.tan.set(tan, v * 3); buf.info.set([C.t0 + ((C.t1 ?? 1) - C.t0) * t, id + s / SIDES, 0, 0], v * 4);
            v++;
          }
        });
      }
    });
    return buf;
  }
  return {
    // dt in seconds; settle = true for a still picture: let it come to rest
    update(sc, dt, settle = false) {
      const S = solids(sc);
      CHAINS.forEach((C, i) => {
        const X = state[i], first = settle || !X.pts;
        if (settle) X.pts = null;
        for (let k = C.still ? 1 : first ? 260 : Math.min(4, Math.max(1, Math.round(dt * 60))); k > 0; k--) tick(sc, S, C, X, first ? 6 : 4);
      });
      return mesh(sc);
    },
  };
}
