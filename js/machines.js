// The gym machines around the 3D figure: frames, seats, weights and the arms that move with the body.
// Each machine is a function of q, the drawing tools body3d.js gives to `extra`. Metres; x = the figure's left,
// -y = in front of it, z = up. Seats and back rests stand still, so a back that leaves the pad can be seen.
const U = 0.01032, yOf = x => (120 - x) * U, zOf = y => (164 - y) * U;      // from the drawing's coordinates

const kit = q => {
  const { box, cyl, ball, add, sub, mul, unit, frameRot, X, Y, Z, R, G, hand, k } = q;
  const hold = (c, size, m = 'dark', b = 0.02, rot) => { const o = box(c, size, m, b, rot); o.hold = true; return o; };
  // a bent steel tube through all points; the picture always shows all of it
  const pipe = (pts, r = 0.026, m = 'frame') => pts.slice(1).forEach((p, i) => { cyl(pts[i], p, r, m); q.parts[q.parts.length - 1].show = m !== 'cable'; if (i) hold(pts[i], [r * 1.7, r * 1.7, r * 1.7], m, r * 0.8); });
  const both = f => { f(-1, 1); f(1, 2); };                                   // right side, left side
  // seat below hips at [y, z], from f in front of them to b behind
  const seat = (y, z, f = 0.3, b = 0.13, w = 0.36) => box([0, y + (b - f) / 2, z - 0.125], [w, f + b, 0.08], 'dark', 0.028);
  // pad whose front follows the line a-b ([y, z] each), with the body on the side of `face` (1 = in front of it)
  const pad = (a, b, w = 0.32, face = 1, t = 0.075) => {
    const d = unit([0, b[0] - a[0], b[1] - a[1]]), n = [0, d[2] * face, -d[1] * face], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return box(add([0, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n, t / 2 - 0.012), [w, l, t], 'dark', 0.028, frameRot(Y, X, d, X));
  };
  // two rigid pieces from pivot p to the hand: the long arm, and the link the handle hangs on. side: which way they bend
  const lever = (p, g, l1, l2, side = 1, r = 0.02, m = 'frame') => {
    const dy = g[1] - p[1], dz = g[2] - p[2], d = Math.min(Math.hypot(dy, dz), l1 + l2 - 0.001), a = Math.atan2(dz, dy) + side * Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
    const e = [p[0], p[1] + Math.cos(a) * l1, p[2] + Math.sin(a) * l1];
    cyl([p[0] - 0.035, p[1], p[2]], [p[0] + 0.035, p[1], p[2]], 0.034, 'metal');
    pipe([p, e, g], r, m);
    return e;
  };
  const roll = (c, half, r = 0.055, x = 0) => cyl([x - half, c[1], c[2]], [x + half, c[1], c[2]], r, 'pad');
  // point on the shin (u: 0 knee, 1 ankle), o in front of it (behind it when negative)
  const shin = (u, o, i = 1) => { const K = R['K' + i], A = R['A' + i], s = i === 1 ? 'r' : 'l', b = unit(sub(q.point('calf_' + s, [0, 1, 0.3]), q.point('calf_' + s, [0, 0, 0.3]))), c = add(add(K, sub(A, K), u), b, -o); return c; };
  return { ...q, hold, pipe, both, seat, pad, lever, roll, shin };
};

// A red arrow flat on the floor along p(0) … p(1), w wide
export const floorArrow = (q, p, w = 0.034, n = 12) => {
  const { add, mul, frameRot, X, Z } = q, bit = (a, b, more) => { const l = add(b, mul(a, -1)), o = q.box(mul(add(a, b), 0.5), [Math.hypot(...l) + more, w, 0.004], 'arrow', 0.001, frameRot(X, Z, l, Z)); o.hold = true; o.show = w; return o; };
  for (let j = 0; j < n; j++) bit(p(j / n * 0.84), p((j + 1) / n * 0.84), 0.003);
  const tip = p(1), l = mul(add(tip, mul(p(0.98), -1)), 50), k = 0.2 * Math.hypot(...l), u = Math.max(w * 3.2, k) / Math.hypot(...l), back = add(tip, l, -u), side = [-l[1] * u, l[0] * u, 0];
  for (const e of [-0.6, 0.6]) bit(tip, add(back, side, e), w * 0.47);
};
// A stack of weights in its frame; the chosen plates go up by `up`. along: 'x' wide from side to side, 'y' from front to back
export const tower = (q, { x = 0, y, h = 1.36, up = 0.03 + 0.24 * q.k, along = 'y', n = 14, pick = 8, show = 0.1 }) => {
  const { box, cyl } = q, w = along === 'x', H = 0.034, at = (o, z, d = 0) => (w ? [x + o, y + d, z] : [x + d, y + o, z]), size = (a, b, c) => (w ? [a, b, c] : [b, a, c]);
  const hold = (...p) => Object.assign(box(...p), { hold: true });
  for (const e of [-0.19, 0.19]) cyl(at(e, 0.03), at(e, h - 0.01), 0.026, 'frame');
  hold(at(0, h), size(0.46, 0.14, 0.09), 'dark', 0.025).show = show;
  hold(at(0, 0.07), size(0.42, 0.16, 0.06), 'dark', 0.012).show = 0.06;
  for (const e of [-0.1, 0.1]) cyl(at(e, 0.08), at(e, h - 0.03), 0.009, 'metal');
  for (let j = 0; j < n; j++) hold(at(0, 0.12 + j * H + (j >= pick ? up : 0)), size(0.29, 0.13, H - 0.001), 'weight', 0.007);
  const top = 0.12 + n * H + up, pin = 0.12 + pick * H + up;
  cyl(at(0, 0.12 + (pick - 0.5) * H), at(0, top + 0.02), 0.011, 'metal'); cyl(at(0, top + 0.02), at(0, h - 0.05), 0.005, 'cable', 8);
  cyl(at(0, pin, -0.06), at(0, pin, -0.1), 0.011, 'arrow');
};

// Cable machine: a post with the pulley on it and the weights behind. y: the post, away: the side of the weights (-1 = further in front)
export const cableStack = (q, y, h, away) => {
  const { pipe, hold } = kit(q);
  tower(q, { y: y + away * 0.27, h });
  pipe([[0, y, 0.03], [0, y, h]], 0.024, 'metal');
  hold([0, y + away * 0.1, h], [0.1, 0.3, 0.08], 'dark', 0.02);
  pipe([[-0.3, y + away * 0.02, 0.03], [0.3, y + away * 0.02, 0.03]], 0.03); pipe([[-0.3, y + away * 0.48, 0.03], [0.3, y + away * 0.48, 0.03]], 0.03); pipe([[0, y, 0.03], [0, y + away * 0.48, 0.03]], 0.03);
};

// The same machine beside the figure, with the weights on the outside. z: height of the pulley. Gives back where the cable comes out
export const sideStack = (q, x, y, z, h = Math.max(1.69, z + 0.13)) => {
  const { pipe, hold } = kit(q), s = Math.sign(x), far = x + s * 0.54;
  tower(q, { x: x + s * 0.3, y, h, along: 'x' });
  pipe([[x, y, 0.03], [x, y, h]], 0.024, 'metal'); hold([x + s * 0.08, y, h], [0.24, 0.1, 0.08], 'dark', 0.02);
  pipe([[x + s * 0.02, y - 0.28, 0.03], [x + s * 0.02, y + 0.28, 0.03]], 0.03); pipe([[far, y - 0.28, 0.03], [far, y + 0.28, 0.03]], 0.03); pipe([[x, y, 0.03], [far, y, 0.03]], 0.03);
  q.cyl([x, y, z - 0.07], [x, y, z + 0.07], 0.042, 'dark');
  return [x - s * 0.075, y, z];
};

// ---------- legs ----------
const legSeat = (k, f = 0.31) => {                                   // shared by leg extension and seated leg curl
  const { seat, pad, pipe, both, grip } = k;
  seat(0.21, 0.475, f, 0.14); pad([0.36, 0.5], [0.37, 1.02]);
  pipe([[0, 0.5, 0.035], [0, 0.5, 0.98]], 0.032); pipe([[0, 0.5, 0.66], [0, 0.42, 0.66]], 0.022); pipe([[0, 0.5, 0.92], [0, 0.42, 0.92]], 0.022);
  pipe([[0, 0.98, 0.035], [0, 0.06, 0.035]], 0.034); pipe([[0, 0.1, 0.035], [0, 0.1, 0.33]], 0.034);
  pipe([[-0.3, 0.06, 0.035], [0.3, 0.06, 0.035]], 0.03); pipe([[-0.3, 0.56, 0.035], [0.3, 0.56, 0.035]], 0.03);
  both((s, i) => { grip(i, [s * 0.2, 0.17, 0.34]); pipe([[s * 0.12, 0.04, 0.33], [s * 0.235, 0, 0.36], [s * 0.235, k.R.K1[1], k.R.K1[2]]], 0.018); });
};
const legArm = (k, c, half = 0.2) => {                     // turns around the knees and pushes the roller
  const { both, pipe, cyl, roll, R } = k;
  both(s => { const K = [s * 0.235, R.K1[1], R.K1[2]]; cyl([s * 0.2, K[1], K[2]], [s * 0.265, K[1], K[2]], 0.04, 'metal'); pipe([K, [s * 0.235, c[1], c[2]], [s * half, c[1], c[2]]], 0.019); });
  roll(c, half);
};
const legExtension = q => { const k = kit(q); legSeat(k); legArm(k, k.shin(0.84, 0.1)); tower(q, { y: 0.79 }); };
const seatedCurl = q => {
  const k = kit(q), { R, add, sub, hold, both, pipe, unit, frameRot, X, Y } = k; legSeat(k, 0.26); legArm(k, k.shin(0.86, -0.1)); tower(q, { y: 0.79 });
  const z = 0.672, y = -0.07;                             // holds the thighs down
  hold([0, y, z], [0.4, 0.13, 0.065], 'dark', 0.028, frameRot(Y, X, [0, -1, 0.14], X)); both(s => pipe([[s * 0.19, y, z + 0.02], [s * 0.235, y, z], [s * 0.235, 0, 0.36]], 0.016));
};
const lyingCurl = q => {
  const k = kit(q), { box, pipe, both, grip } = k;
  box([0, -0.12, 0.445], [0.31, 1.06, 0.08], 'dark', 0.03);
  legArm(k, k.shin(0.87, -0.1));
  pipe([[0, 0.3, 0.035], [0, 0.3, 0.4]], 0.034); pipe([[0, -0.5, 0.035], [0, -0.5, 0.4]], 0.034); pipe([[0, 0.46, 0.035], [0, -0.64, 0.035]], 0.034); pipe([[0, 0.4, 0.385], [0, -0.6, 0.385]], 0.026);
  pipe([[-0.32, 0.46, 0.035], [0.84, 0.46, 0.035]], 0.032); pipe([[-0.32, -0.62, 0.035], [0.32, -0.62, 0.035]], 0.03);
  both((s, i) => { pipe([[0, 0.3, 0.385], [s * 0.235, 0.3, 0.385], [s * 0.235, k.R.K1[1], k.R.K1[2]]], 0.019); grip(i, [k.G[i][0], k.G[i][1], 0.3]); pipe([[k.G[i][0], k.G[i][1], 0.3], [0, -0.5, 0.3]], 0.014); });
  tower(q, { x: 0.68, y: 0.46, along: 'x', h: 1.3 });
};
const plates = (k, c, x0, x1, r = 0.2, n = 2) => { const { both, cyl } = k; both(s => { cyl([s * x0, c[1], c[2]], [s * x1, c[1], c[2]], 0.021, 'metal'); for (let j = 0; j < n; j++) cyl([s * (x0 + 0.04 + j * 0.05), c[1], c[2]], [s * (x0 + 0.082 + j * 0.05), c[1], c[2]], r - j * 0.02, 'plate', 40); }); };
const legPress = seat => q => {
  q.parts.forEach(p => { if (p.k === 'cyl' && p.m === 'frame') p.show = true; });             // the rails
  seat(q); const k = kit(q), { R, pipe } = k, a = R.A1, c = [0, a[1] - 0.42, a[2] + 0.14];
  plates(k, c, 0.31, 0.46, 0.15); pipe([[-0.28, c[1], c[2]], [0.28, c[1], c[2]]], 0.024);
  pipe([[-0.36, 0.5, 0.035], [0.36, 0.5, 0.035]], 0.03); pipe([[-0.36, yOf(176), 0.035], [0.36, yOf(176), 0.035]], 0.03);
};
const hackSquat = pads => q => {
  pads(q); const k = kit(q), { pipe, both, G, hand, add, point, hold } = k;
  for (const i of [1, 2]) k.cyl(add(G[i], hand[i].th, 0.08), add(G[i], hand[i].th, -0.08), 0.016, 'metal');
  const at = z => yOf(29 + (79 * z) / (160 * U)), c = point('spine_02', [0, 0.16, 1.1]);       // the sled runs on the two rails
  for (const o of [-0.16, 0.16]) pipe([[-0.31, at(c[2] + o), c[2] + o], [-0.22, at(c[2] + o) + 0.08, c[2] + o], [0.22, at(c[2] + o) + 0.08, c[2] + o], [0.31, at(c[2] + o), c[2] + o]], 0.022);
  pipe([[0, at(c[2] + 0.16) + 0.08, c[2] + 0.16], [0, at(c[2] - 0.16) + 0.08, c[2] - 0.16]], 0.03); both(s => hold([s * 0.31, at(c[2]), c[2]], [0.075, 0.08, 0.42], 'dark', 0.02, k.frameRot(k.Z, k.X, [0, at(1) - at(0), 1], k.X)));
  plates(k, [0, at(c[2]), c[2]], 0.34, 0.5, 0.19);
  both(s => { pipe([[s * 0.31, at(0) + 0.1, 0.035], [s * 0.31, yOf(150), 0.035]], 0.03); pipe([[s * 0.31, at(1.58), 1.58], [s * 0.31, 0.86, 1.0], [s * 0.31, at(0) + 0.1, 0.035]], 0.026); });
  for (const [y, z] of [[at(0) + 0.1, 0.035], [yOf(150), 0.035], [at(1.6), 1.6]]) pipe([[-0.31, y, z], [0.31, y, z]], 0.028);
  hold([0, at(1.62), 1.62], [0.6, 0.06, 0.05], 'dark', 0.02).show = 0.06;
};
const standingCalf = pads => q => {
  pads(q); const k = kit(q), { both, pipe, point, grip, add, hold } = k, c = point('spine_03', [0.13, 0.02, 1.46]), z = c[2], Y0 = 0.4;
  both((s, i) => { const x = s * 0.13; pipe([[x, -0.02, z], [x, 0.3, z], [s * 0.2, Y0, z]], 0.02); grip(i, add([x, -0.08, z], [s * 0.04, 0, -0.01])); pipe([[s * 0.2, Y0, 0.035], [s * 0.2, Y0, 1.72]], 0.026); k.cyl([s * 0.2, Y0, z - 0.06], [s * 0.2, Y0, z + 0.06], 0.04, 'dark'); pipe([[s * 0.2, 0.9, 0.035], [s * 0.2, -0.12, 0.035]], 0.03); });
  pipe([[-0.2, Y0, 1.72], [0.2, Y0, 1.72]], 0.028); pipe([[-0.2, Y0, z], [0.2, Y0, z]], 0.02); pipe([[-0.2, 0.9, 0.035], [0.2, 0.9, 0.035]], 0.03); pipe([[0, Y0, 1.7], [0, 0.5, 1.7]], 0.024);
  tower(q, { y: 0.68, h: 1.7, up: 0.03 + (z - 1.45) * 1.2, show: 0.06 });
};
const seatedCalf = q => {
  const k = kit(q), { R, mul, add, sub, unit, hold, box, frameRot, X, Y, pipe, seat } = k;
  const m = mul(add(R.K1, R.K2), 0.5), d = unit(sub(m, mul(add(R.P1, R.P2), 0.5))), up = [0, d[2], -d[1]], c = add(add(m, d, -0.1), up, 0.096);
  seat(0.25, 0.6, 0.22, 0.15); box(c, [0.42, 0.2, 0.06], 'dark', 0.02, frameRot(Y, X, d, X));
  const p = [0, -0.8, 0.42], w = add(p, sub(c, p), 0.42), e = add(w, [0, 0, 0.06], 1);
  pipe([p, e, add(c, up, 0.035)], 0.026); k.cyl([-0.05, p[1], p[2]], [0.05, p[1], p[2]], 0.038, 'metal'); plates(k, e, 0.03, 0.17, 0.16);
  pipe([[0, 0.3, 0.035], [0, 0.3, 0.45]], 0.034); pipe([[0, 0.42, 0.035], [0, -0.8, 0.035]], 0.034); pipe([[0, -0.8, 0.035], p], 0.032);
  for (const y of [0.4, -0.8]) pipe([[-0.3, y, 0.035], [0.3, y, 0.035]], 0.03);
};
const smith = q => {
  const k = kit(q), { both, pipe, hold, G } = k, g = yOf(105), b = 0.62, T = 1.8;
  both(s => {
    const x = s * 0.62; pipe([[x, -0.5, 0.035], [x, b + 0.08, 0.035]], 0.034); pipe([[x, b, 0.035], [x, b, T], [x, g, T]], 0.034); k.cyl([x, g, 0.04], [x, g, T], 0.015, 'metal');
    for (let j = 0; j < 8; j++) k.cyl([x - s * 0.02, b, 0.4 + j * 0.15], [x - s * 0.07, b, 0.4 + j * 0.15], 0.01, 'metal');
    k.cyl([x, g, G[1][2] - 0.07], [x, g, G[1][2] + 0.07], 0.034, 'dark');                        // slides up and down with the bar
    hold([x, g, T + 0.02], [0.08, 0.1, 0.06], 'dark', 0.015).show = 0.05;
  });
  for (const z of [0.035, T]) pipe([[-0.62, b, z], [0.62, b, z]], 0.032);
};
const kickbackMachine = q => {
  const k = kit(q), { pipe, shin, cyl, grip, both, add, hold, R } = k, c = shin(1.06, -0.085), h = [-0.3, R.P1[1], R.P1[2]];
  cyl([-0.21, c[1], c[2]], [0.01, c[1], c[2]], 0.052, 'pad'); pipe([h, [-0.25, c[1], c[2]], [-0.21, c[1], c[2]]], 0.019); cyl([-0.33, h[1], h[2]], [-0.265, h[1], h[2]], 0.04, 'metal');
  const F = -0.5;                                        // the column in front
  pipe([[0, F, 0.035], [0, F, 0.98]], 0.034); pipe([[0, F, 0.9], [0, -0.24, 0.86]], 0.026); pipe([[-0.34, F, 0.62], [0.2, F, 0.62]], 0.024); pipe([[-0.34, F, 0.62], [-0.34, h[1], h[2]]], 0.02);
  both((s, i) => grip(i, [k.G[i][0], F, 0.88])); pipe([[-0.22, F, 0.88], [0.22, F, 0.88]], 0.018);
  pipe([[0, -1.05, 0.035], [0, 0.2, 0.035]], 0.034); pipe([[-0.3, F, 0.035], [0.3, F, 0.035]], 0.03); pipe([[-0.3, 0.2, 0.035], [0.3, 0.2, 0.035]], 0.03);
  tower(q, { y: -0.8 });
};

// ---------- chest, shoulders, arms ----------
// the seat and back rest of the pressing machines, with the weights behind. d: how far back the hips are from 0.25 m
const pressSeat = (k, d = 0, h = 1.36) => {
  const { seat, pad, pipe } = k;
  seat(0.25 + d, 0.475, 0.29, 0.14); pad([0.385 + d, 0.5], [0.4 + d, 1.06]);
  pipe([[0, 0.54 + d, 0.035], [0, 0.54 + d, h]], 0.034); for (const z of [0.68, 0.96]) pipe([[0, 0.54 + d, z], [0, 0.45 + d, z]], 0.022);
  pipe([[0, 1.02 + d, 0.035], [0, -0.06 + d, 0.035]], 0.034); pipe([[0, 0.12 + d, 0.035], [0, 0.12 + d, 0.34]], 0.034);
  pipe([[-0.32, -0.06 + d, 0.035], [0.32, -0.06 + d, 0.035]], 0.03); pipe([[-0.32, 0.62 + d, 0.035], [0.32, 0.62 + d, 0.035]], 0.03);
  tower(k, { y: 0.83 + d, h });
};
const chestPress = q => {
  const k = kit(q), { both, pipe, lever, G } = k, T = 1.58, B = 0.64;
  pressSeat(k, 0.1, T);
  pipe([[-0.42, B, T - 0.04], [0.42, B, T - 0.04]], 0.03);
  both((s, i) => { pipe([[s * 0.42, B, T - 0.04], [s * 0.42, 0.06, T - 0.04]], 0.028); const g = [G[i][0] + s * 0.07, G[i][1], G[i][2]]; lever([s * 0.42, 0.06, T - 0.04], g, 0.6, 0.15, 1); });
};
const shoulderPress = q => {
  const k = kit(q), { both, pipe, lever, G } = k;
  pressSeat(k, 0, 1.5); pipe([[-0.42, 0.54, 1.16], [0.42, 0.54, 1.16]], 0.03);
  both((s, i) => { pipe([[s * 0.42, 0.54, 1.16], [s * 0.42, 0.64, 1.16]], 0.028); lever([s * 0.42, 0.64, 1.16], [G[i][0] + s * 0.07, G[i][1], G[i][2]], 0.5, 0.26, -1); });
};
const dipMachine = q => {
  const k = kit(q), { both, pipe, lever, G } = k;
  pressSeat(k); pipe([[-0.36, 0.54, 0.5], [0.36, 0.54, 0.5]], 0.028);
  both((s, i) => { pipe([[s * 0.36, 0.54, 0.5], [s * 0.36, 0.66, 0.56]], 0.026); const g = G[i], e = [s * 0.36, g[1] + 0.075, g[2]]; lever([s * 0.36, 0.66, 0.56], e, 0.36, 0.17, 1); pipe([e, [g[0], g[1] + 0.075, g[2]]], 0.018); });
};
const rowMachine = q => {
  const k = kit(q), { both, pipe, lever, seat, pad, G, hand, add } = k;
  seat(0.29, 0.475, 0.2, 0.16); pad([0.145, 0.72], [0.13, 1.02], 0.28, -1, 0.09);
  pipe([[0, 0.34, 0.035], [0, 0.34, 0.34]], 0.034); pipe([[0, 0.5, 0.035], [0, -1.0, 0.035]], 0.034); pipe([[0, -0.36, 0.035], [0, -0.3, 0.86], [0, 0.06, 0.86]], 0.03);
  both((s, i) => { pipe([[0, -0.36, 0.2], [s * 0.33, -0.36, 0.2]], 0.026); const g = add(G[i], hand[i].th, -0.08); lever([s * 0.33, -0.36, 0.2], g, 0.46, 0.16, -1); });
  pipe([[-0.34, 0.5, 0.035], [0.34, 0.5, 0.035]], 0.03); pipe([[-0.36, -0.36, 0.035], [0.36, -0.36, 0.035]], 0.03); pipe([[0, -0.36, 0.2], [0, -0.6, 0.2]], 0.026);
  tower(q, { y: -0.78 });
};
// The arms hang from above and swing on slanting axles, so the handles move apart on the way back
const lowRow = q => {
  const k = kit(q), { both, pipe, seat, pad, G, hand, add, cyl, hold, grip } = k, T = 1.74, A = -0.22;
  seat(0.29, 0.475, 0.2, 0.16); pad([0.145, 0.74], [0.13, 1.06], 0.26, -1, 0.09);
  pipe([[0, 0.34, 0.035], [0, 0.34, 0.34]], 0.034); pipe([[0, 0.52, 0.035], [0, -1.12, 0.035]], 0.034); pipe([[0, -0.46, 0.035], [0, -0.4, 0.9], [0, 0.06, 0.9]], 0.03);
  pipe([[-0.34, 0.5, 0.035], [0.34, 0.5, 0.035]], 0.03); pipe([[-0.38, -0.7, 0.035], [0.38, -0.7, 0.035]], 0.03);
  pipe([[0, -0.7, 0.035], [0, -0.7, T], [0, A, T]], 0.036); pipe([[-0.3, A, T], [0.3, A, T]], 0.032);
  both((s, i) => {
    const p = [s * 0.2, A, T - 0.02], g = add(G[i], hand[i].th, 0.085), out = Math.max(0.1, Math.abs(g[0]));
    cyl(add(p, [s * 0.05, 0.02, 0.02]), add(p, [-s * 0.05, -0.02, -0.02]), 0.042, 'metal');
    const l1 = 0.88, l2 = 0.2, dy = g[1] - p[1], dz = g[2] - p[2], d = Math.min(Math.hypot(dy, dz), l1 + l2 - 0.001), a = Math.atan2(dz, dy) + Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
    const e = [s * (out * 0.8 + 0.1), p[1] + Math.cos(a) * l1, p[2] + Math.sin(a) * l1];
    pipe([p, e, g], 0.021); grip(i, g);
  });
  tower(q, { y: -0.93, h: 1.5 }); pipe([[0, -0.93, 1.5], [0, -0.7, 1.5]], 0.026);
};
const latPulldown = q => {
  const k = kit(q), { both, pipe, seat, cyl, hold } = k, C = -0.58, T = zOf(-13) + 0.06;
  seat(0.25, 0.475, 0.26, 0.16); pipe([[0, 0.28, 0.035], [0, 0.28, 0.34]], 0.034); pipe([[0, 0.42, 0.035], [0, -1.05, 0.035]], 0.034);
  pipe([[0, C, 0.035], [0, C, T], [0, yOf(112) + 0.02, T]], 0.034); cyl([-0.02, C, T], [0.02, C, T], 0.06, 'metal'); hold([0, yOf(112), T], [0.06, 0.16, 0.07], 'dark', 0.02).show = 0.05;
  pipe([[0, C, 0.62], [0, -0.03, 0.64]], 0.024); cyl([-0.25, -0.03, 0.64], [0.25, -0.03, 0.64], 0.016, 'metal'); both(s => cyl([s * 0.05, -0.03, 0.64], [s * 0.24, -0.03, 0.64], 0.056, 'pad'));   // holds the thighs down
  pipe([[0, yOf(112), T + 0.03], [0, C - 0.22, T + 0.03]], 0.005, 'cable'); for (const y of [0.42, C]) pipe([[-0.32, y, 0.035], [0.32, y, 0.035]], 0.03);
  tower(q, { y: C - 0.27, h: T, up: 0.03 + 0.34 * q.k });
};
const cableRow = q => {
  const k = kit(q), { pipe, both, hold } = k;
  pipe([[0, yOf(80), 0.035], [0, yOf(80), 0.26]], 0.034); pipe([[0, 0.7, 0.035], [0, yOf(206), 0.035]], 0.034); pipe([[0, yOf(80), 0.24], [0, yOf(150), 0.24]], 0.03);
  both(s => pipe([[0, yOf(172), 0.035], [s * 0.1, yOf(172), 0.06], [s * 0.1, yOf(163), 0.3]], 0.022)); pipe([[-0.32, 0.68, 0.035], [0.32, 0.68, 0.035]], 0.03);
};
// Pec deck, also used facing the other way: the arms turn around the line through each shoulder
const flyMachine = (f = 1) => q => {
  const k = kit(q), { both, pipe, pad, cyl, hold, G } = k, T = 1.5, B = f > 0 ? 0.45 : -0.66;
  k.box([0, f * 0.02, 0.375], [0.36, 0.4, 0.08], 'dark', 0.028);
  if (f > 0) pad([0.135, 0.52], [0.135, 1.12]); else pad([-0.15, 0.82], [-0.15, 1.16], 0.28, -1, 0.09);
  const c = f > 0 ? 0.3 : -0.34;
  pipe([[0, c, 0.035], [0, c, T], [0, 0, T]], 0.034); for (const z of f > 0 ? [0.66, 1.0] : [0.98]) pipe([[0, c, z], [0, c - Math.sign(c) * 0.1, z]], 0.022);
  pipe([[0, 0.04 * f, 0.035], [0, 0.04 * f, 0.34]], 0.034); pipe([[0, B, 0.035], [0, -f * 0.12, 0.035]], 0.034); pipe([[-0.34, B, 0.035], [0.84, B, 0.035]], 0.034); pipe([[-0.28, -f * 0.12, 0.035], [0.28, -f * 0.12, 0.035]], 0.03);
  pipe([[-0.16, 0, T], [0.16, 0, T]], 0.03);
  both((s, i) => { const g = G[i], z = T - 0.06; cyl([s * 0.16, 0, T + 0.04], [s * 0.16, 0, z - 0.04], 0.036, 'metal'); pipe([[s * 0.16, 0, z], [g[0], g[1], z], [g[0], g[1], g[2] + 0.1]], 0.021); cyl([g[0], g[1], g[2] - 0.09], [g[0], g[1], g[2] + 0.1], 0.017, 'dark'); });
  hold([0, c, T + 0.02], [0.1, 0.1, 0.08], 'dark', 0.02).show = 0.06;
  tower(q, { x: 0.68, y: B, along: 'x', h: 1.3 });
};
const lateralMachine = q => {
  const k = kit(q), { both, pipe, pad, box, cyl, R, sub, add, unit } = k;
  box([0, 0.02, 0.375], [0.36, 0.4, 0.08], 'dark', 0.028); pad([0.135, 0.52], [0.135, 1.12], 0.28);
  pipe([[0, 0.36, 0.035], [0, 0.36, 1.1]], 0.034); for (const z of [0.66, 1.0]) pipe([[0, 0.36, z], [0, 0.21, z]], 0.022);
  pipe([[-0.17, 0.36, 0.95], [0.17, 0.36, 0.95]], 0.028);
  both((s, i) => {                                         // the arms turn around a line through each shoulder, from front to back
    const S = R['S' + i], E = R['E' + i], u = unit(sub(E, S)), v = [s, 0, 1], d = v[0] * u[0] + v[2] * u[2], n = unit([v[0] - d * u[0], 0, v[2] - d * u[2]]), c = add(add(S, sub(E, S), 0.82), n, 0.1);
    cyl([s * 0.17, 0.3, 0.95], [s * 0.17, 0.42, 0.95], 0.036, 'metal'); pipe([[s * 0.17, 0.31, 0.95], [c[0], 0.31, c[2]], [c[0], c[1] + 0.09, c[2]]], 0.02); cyl([c[0], c[1] - 0.1, c[2]], [c[0], c[1] + 0.1, c[2]], 0.052, 'pad');
  });
  pipe([[0, 0.04, 0.035], [0, 0.04, 0.34]], 0.034); pipe([[0, 0.45, 0.035], [0, -0.12, 0.035]], 0.034); pipe([[-0.34, 0.45, 0.035], [0.84, 0.45, 0.035]], 0.034); pipe([[-0.28, -0.12, 0.035], [0.28, -0.12, 0.035]], 0.03);
  tower(q, { x: 0.68, y: 0.45, along: 'x', h: 1.3 });
};
const assisted = q => {
  const k = kit(q), { both, pipe, R, hold } = k, F = -0.5, T = 1.94, y = yOf(118), kz = R.K1[2] - 0.12, ky = R.K1[1];
  both(s => { pipe([[s * 0.6, 0.55, 0.035], [s * 0.6, F, 0.035], [s * 0.6, F, T], [s * 0.6, y, T]], 0.034); pipe([[s * 0.12, F + 0.06, 0.74], [s * 0.12, ky + 0.06, kz]], 0.022); k.cyl([s * 0.12 - 0.03, F + 0.06, 0.74], [s * 0.12 + 0.03, F + 0.06, 0.74], 0.036, 'metal'); hold([s * 0.5, 0.06, 0.3], [0.2, 0.16, 0.035], 'dark', 0.01); pipe([[s * 0.6, 0.06, 0.3], [s * 0.6, 0.06, 0.035]], 0.024); });
  for (const z of [0.035, 0.74, T]) pipe([[-0.6, F, z], [0.6, F, z]], 0.032);
  hold([0, F, T + 0.02], [0.3, 0.07, 0.07], 'dark', 0.02).show = 0.05;
  tower(q, { y: F - 0.14, along: 'x', h: 1.5, up: 0.03 + 0.3 * (1 - q.k) });       // these weights help: they go down when the body goes up
};

// ---------- abs, back ----------
const crunchMachine = q => {
  const k = kit(q), { seat, pad, pipe, both, grip, point, cyl, roll, G } = k;
  seat(0.25, 0.475, 0.28, 0.14); pad([0.385, 0.5], [0.4, 0.8]);
  pipe([[0, 0.54, 0.035], [0, 0.54, 0.86]], 0.034); pipe([[0, 0.54, 0.66], [0, 0.45, 0.66]], 0.022); pipe([[0, 1.02, 0.035], [0, -0.46, 0.035]], 0.034); pipe([[0, 0.12, 0.035], [0, 0.12, 0.34]], 0.034);
  for (const y of [0.62, -0.46]) pipe([[-0.3, y, 0.035], [0.3, y, 0.035]], 0.03);
  const c = point('spine_03', [0, -0.215, 1.36]), p = [0, 0.27, 0.6];                     // the arms turn around the waist
  roll(c, 0.19, 0.056); pipe([[-0.3, 0.54, 0.6], [0.3, 0.54, 0.6]], 0.026);
  both((s, i) => { const x = s * 0.31; pipe([[x, 0.54, 0.6], [x, p[1], p[2]]], 0.022); cyl([x - 0.03, p[1], p[2]], [x + 0.03, p[1], p[2]], 0.036, 'metal'); pipe([[x, p[1], p[2]], [x, c[1], c[2]], [s * 0.19, c[1], c[2]]], 0.018); grip(i, [x, c[1], c[2]]); });
  const a = k.shin(0.82, 0.095); roll(a, 0.22, 0.05); pipe([[0, -0.44, 0.035], [0, a[1] - 0.02, a[2]]], 0.026);           // holds the feet
  tower(q, { y: 0.83 });
};
const captain = q => {
  const k = kit(q), { both, pipe, hold, pad, R, cyl } = k, B = 0.46;
  pad([0.315, 0.86], [0.315, 1.4], 0.3); for (const z of [0.98, 1.3]) pipe([[-0.24, B, z], [0.24, B, z]], 0.024); pipe([[0, B, 0.98], [0, 0.36, 0.98]], 0.022); pipe([[0, B, 1.3], [0, 0.36, 1.3]], 0.022);
  both((s, i) => {
    const e = R['E' + i], w = R['W' + i], x = (e[0] + w[0]) / 2, z = Math.min(e[2], w[2]) - 0.062; hold([x, (e[1] + w[1]) / 2 + 0.05, z], [0.11, 0.3, 0.05], 'dark', 0.02);
    cyl([x, w[1] - 0.085, z], [x, w[1] - 0.085, w[2] + 0.09], 0.016, 'metal'); pipe([[x, w[1] - 0.085, z], [x, w[1] - 0.085, z - 0.05], [x, B, z - 0.05]], 0.022);
    pipe([[s * 0.24, B, 1.42], [s * 0.24, B, 0.035], [s * 0.3, -0.42, 0.035]], 0.032); pipe([[x, 0.1, z - 0.05], [s * 0.24, B, 0.6]], 0.022);
    hold([s * 0.24, 0.16, 0.2], [0.14, 0.2, 0.03], 'dark', 0.01); pipe([[s * 0.24, 0.16, 0.19], [s * 0.262, 0.16, 0.035]], 0.02);      // steps to climb up
  });
  pipe([[-0.34, B, 0.035], [0.34, B, 0.035]], 0.032); pipe([[-0.34, -0.42, 0.035], [0.34, -0.42, 0.035]], 0.032); hold([0, B, 0.035], [0.1, 0.06, 0.05], 'dark', 0.015).show = 0.05;
};
const romanChair = q => {
  const k = kit(q), { both, pipe, cyl } = k, hip = [yOf(108), zOf(114)], foot = [yOf(62), zOf(150)];
  for (const [x, y] of [[124, 160], [62, 160]]) pipe([[-0.3, yOf(x), 0.035], [0.3, yOf(x), 0.035]], 0.03); pipe([[0, yOf(124), 0.035], [0, yOf(62), 0.035]], 0.03);
  both(s => { pipe([[0, hip[0], hip[1] - 0.09], [s * 0.26, hip[0] - 0.02, hip[1] - 0.08], [s * 0.26, hip[0] - 0.16, hip[1] - 0.02]], 0.018); cyl([s * 0.26, hip[0] - 0.14, hip[1] - 0.028], [s * 0.26, hip[0] - 0.25, hip[1] + 0.02], 0.021, 'dark'); });
  pipe([[0, foot[0] + 0.02, 0.13], [0, yOf(63), zOf(148)]], 0.02);
};
const preacher = q => {
  const { pipe } = kit(q), s = yOf(90), f = yOf(128);
  pipe([[0, s + 0.12, 0.035], [0, f - 0.06, 0.035]], 0.032); pipe([[-0.28, s + 0.12, 0.035], [0.28, s + 0.12, 0.035]], 0.03); pipe([[-0.12, f - 0.06, 0.035], [0.12, f - 0.06, 0.035]], 0.03);
};
const tbar = q => { const { hold, cyl } = kit(q), y = yOf(40); hold([0, y, 0.02], [0.34, 0.3, 0.035], 'frame', 0.012); cyl([-0.06, y, 0.05], [0.06, y, 0.05], 0.04, 'metal'); };

// ---------- cardio ----------
const screen = (k, c, w = 0.34, h = 0.22, tilt = 0.5) => { const { hold, frameRot, X, Z, add, unit } = k, n = unit([0, 1, tilt]), R = frameRot([0, 1, 0], X, n, X); hold(c, [w, 0.045, h], 'dark', 0.02, R).show = 0.1; hold(add(c, n, 0.022), [w - 0.07, 0.008, h - 0.07], 'screen', 0.003, R); };
const treadmill = q => {
  const k = kit(q), { both, pipe, hold } = k, f = yOf(188), b = yOf(56), top = 1.12;
  hold([0, yOf(182), 0.1], [0.72, 0.24, 0.16], 'dark', 0.05).show = 0.12; hold([0, yOf(118), 0.0832], [0.46, 1.2, 0.004], 'belt', 0.001);
  both(s => { hold([s * 0.3, yOf(118), 0.075], [0.12, 1.36, 0.05], 'frame', 0.015); pipe([[s * 0.36, yOf(184), 0.1], [s * 0.36, f - 0.06, top]], 0.034); pipe([[s * 0.36, f - 0.05, 0.94], [s * 0.36, yOf(150), 0.92]], 0.021, 'dark'); });
  pipe([[-0.36, f - 0.06, top], [0.36, f - 0.06, top]], 0.028); screen(k, [0, f - 0.05, top + 0.07], 0.56, 0.28); pipe([[-0.36, f - 0.03, 0.94], [0.36, f - 0.03, 0.94]], 0.021, 'dark');
};
const bike = old => q => { old(q); const k = kit(q), { pipe, hold, cyl } = k; for (const x of [70, 172]) pipe([[-0.26, yOf(x), 0.035], [0.26, yOf(x), 0.035]], 0.032); screen(k, [0, yOf(156), 1.12], 0.2, 0.15); pipe([[0, yOf(149), 0.95], [0, yOf(156), 1.08]], 0.016); hold([0, yOf(138), 0.33], [0.05, 0.34, 0.15], 'dark', 0.03); cyl([-0.035, yOf(154), zOf(130)], [0.035, yOf(154), zOf(130)], 0.06, 'metal'); };
const elliptical = old => q => {
  old(q); const k = kit(q), { pipe, hold, cyl } = k, c = [0, yOf(186), 0.3];
  cyl([-0.07, c[1], c[2]], [0.07, c[1], c[2]], 0.25, 'dark'); cyl([-0.08, c[1], c[2]], [0.08, c[1], c[2]], 0.08, 'metal'); hold(c, [0.1, 0.2, 0.1], 'dark', 0.02).show = 0.26;
  for (const x of [66, 196]) pipe([[-0.3, yOf(x), 0.035], [0.3, yOf(x), 0.035]], 0.032); pipe([[0, yOf(180), 0.035], [0, yOf(196), 0.035]], 0.03); pipe([[0, yOf(166), zOf(60)], [0, yOf(169), 1.2]], 0.022); screen(k, [0, yOf(169), 1.24], 0.26, 0.2);
};
const rower = old => q => {
  old(q); const k = kit(q), { pipe, hold, cyl } = k, c = [0, yOf(176), zOf(130)];
  cyl([-0.09, c[1], c[2]], [0.09, c[1], c[2]], 0.21, 'dark'); cyl([-0.1, c[1], c[2]], [0.1, c[1], c[2]], 0.06, 'metal'); hold(c, [0.12, 0.2, 0.1], 'dark', 0.02).show = 0.22;
  for (const x of [34, 182]) pipe([[-0.26, yOf(x), 0.03], [0.26, yOf(x), 0.03]], 0.028); hold([0, yOf(30), 0.08], [0.1, 0.06, 0.06], 'dark', 0.015).show = 0.05;
  pipe([[0, yOf(178), 0.5], [0, yOf(172), 0.8]], 0.018); screen(k, [0, yOf(171), 0.84], 0.2, 0.15, 0.2);
};
const climber = old => q => {
  old(q); const k = kit(q), { both, pipe, hold } = k, f = yOf(184);
  both(s => { pipe([[s * 0.29, 0.3, 0.04], [s * 0.29, -0.06, 0.04], [s * 0.29, f - 0.06, 0.47]], 0.034); pipe([[s * 0.29, -0.06, 0.04], [s * 0.29, f - 0.1, 0.04]], 0.034); });      // low sides, so the feet can be seen
  pipe([[-0.29, 0.3, 0.04], [0.29, 0.3, 0.04]], 0.034);
  hold([0, f - 0.12, 0.34], [0.56, 0.12, 0.66], 'dark', 0.03); pipe([[-0.3, yOf(182), zOf(46)], [0.3, yOf(182), zOf(46)]], 0.028); screen(k, [0, yOf(182), zOf(46) + 0.1], 0.4, 0.26);
};

export const MACHINES = { legExtension, seatedCurl, lyingCurl, legPress, hackSquat, standingCalf, seatedCalf, smith, kickbackMachine, chestPress, shoulderPress, dipMachine, rowMachine, lowRow, latPulldown, cableRow, flyMachine, lateralMachine, assisted, crunchMachine, captain, romanChair, preacher, tbar, treadmill, bike, elliptical, rower, climber };
