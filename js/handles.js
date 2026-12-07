// The handles of a cable machine, drawn in the hands that hold them, and the cable to the pulley.
// Each is a function of q: G (middle of each grip), hand (th: along the grip to the thumb side), p (the pulley) and the
// drawing tools of body3d.js. The shape follows from where the hands are, so a hand is always exactly on its grip.
const len = a => Math.hypot(...a), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const BAR = 0.0135, RUBBER = 0.0155, ROPE = 0.0145;                // radius of a steel bar, of a rubber grip and of the rope

const kit = q => {
  const { cyl, ball, add, sub, mul, unit, G, hand, p, X } = q, mid = mul(add(G[1], G[2]), 0.5), u = unit(sub(p, mid));
  // a bent tube; balls close the corners
  const tube = (pts, r = BAR, m = 'steel') => pts.slice(1).forEach((b, i) => { cyl(pts[i], b, r, m); if (i) ball(pts[i], r, m); });
  // the steel link the cable hooks into, and the cable with its stopper. c: where the link starts, d: towards the pulley
  const hook = (c, d) => {
    const o = unit(cross(d, Math.abs(d[0]) > 0.8 ? [0, 0, 1] : X)), at = i => { const a = i * Math.PI / 4; return add(add(c, d, 0.026 - 0.026 * Math.cos(a)), o, 0.013 * Math.sin(a)); };
    for (let i = 0; i < 8; i++) { cyl(at(i), at(i + 1), 0.0038, 'steel', 10); ball(at(i), 0.0038, 'steel'); }
    const e = add(c, d, 0.05), s = add(e, d, 0.045);
    cyl(e, add(e, d, 0.03), 0.008, 'steel', 14); ball(s, 0.021, 'dark');
    cyl(e, p, 0.0042, 'cable', 8);
  };
  // the eye in the middle of a bar: a sleeve around it and a plate with the hole
  const eye = (c, d = u, ax = X) => { cyl(add(c, ax, -0.03), add(c, ax, 0.03), 0.0185, 'frame'); cyl(c, add(c, d, 0.034), 0.009, 'frame', 14); hook(add(c, d, 0.028), d); };
  const cap = (c, d, r = 0.018, l = 0.022) => cyl(add(c, d, -l), add(c, d, 0.003), r, 'dark');
  const grip = (g, t, l = 0.06, r = RUBBER) => { cyl(add(g, t, -l), add(g, t, l), r, 'rubber'); for (const s of [-l, l]) cyl(add(g, t, s - 0.003), add(g, t, s + 0.003), r + 0.0045, 'steel'); };
  return { ...q, mid, u, tube, hook, eye, cap, grip, ex: s => [s, 0, 0] };
};

// Straight steel bar, half its length to each side of the middle
const bar = half => q => {
  const { cyl, add, mid, X, eye, cap } = kit(q);
  cyl(add(mid, X, -half), add(mid, X, half), BAR, 'steel');
  for (const s of [-1, 1]) { cyl(add(mid, X, s * 0.075), add(mid, X, s * (half - 0.03)), BAR + 0.0004, 'knurl'); cap(add(mid, X, s * half), [s, 0, 0]); }
  eye(mid);
};
// Long bar for the lat pulldown: the ends slope down and have rubber grips
const lat = q => {
  const { cyl, ball, add, mul, G, hand, eye } = kit(q), inn = [1, 2].map(i => add(G[i], hand[i].th, 0.075)), c = mul(add(inn[0], inn[1]), 0.5);
  cyl(inn[0], inn[1], BAR, 'steel'); eye(c);
  for (const i of [1, 2]) { const e = add(G[i], hand[i].th, -0.13), a = inn[i - 1]; ball(a, BAR, 'steel'); cyl(a, e, BAR, 'steel'); cyl(add(G[i], hand[i].th, 0.062), e, RUBBER, 'rubber'); ball(e, RUBBER, 'rubber'); }
};
// EZ bar: bent in a wave, the hands lie on the parts that slope
const ez = q => {
  const { add, mid, X, G, hand, tube, eye, cap, cyl } = kit(q);
  for (const i of [1, 2]) {
    const s = Math.sign(G[i][0]), t = hand[i].th[0] * s > 0 ? hand[i].th : hand[i].th.map(v => -v), a = add(G[i], t, -0.062), b = add(G[i], t, 0.062), end = add(b, X, s * 0.075);
    tube([mid, add(mid, X, s * 0.045), a, b, end]); cyl(add(G[i], t, -0.05), add(G[i], t, 0.05), BAR + 0.0004, 'knurl'); cap(end, [s, 0, 0]);
  }
  eye(mid);
};
// V-bar for pushdowns: two short arms that slope down and out, with a rim at the end
const vbar = q => {
  const { add, G, hand, mul, tube, cyl, eye, ball } = kit(q), top = [1, 2].map(i => add(G[i], hand[i].th, Math.abs(G[i][0] / hand[i].th[0]))), c = mul(add(top[0], top[1]), 0.5);
  for (const i of [1, 2]) { const t = hand[i].th, e = add(G[i], t, -0.062); tube([c, e]); cyl(add(G[i], t, 0.052), e, BAR + 0.0012, 'rubber'); cyl(e, add(e, t, -0.008), 0.026, 'dark'); }
  ball(c, 0.019, 'frame'); eye(c);
};
// Close V-handle: two short grips next to each other, held together by a steel triangle
const close = q => {
  const { add, G, hand, mid, u, grip, cyl, ball, hook, sub } = kit(q), tip = add(mid, u, 0.15);
  for (const i of [1, 2]) { const t = hand[i].th; grip(G[i], t, 0.062); for (const s of [-0.066, 0.066]) { const a = add(G[i], t, s), b = add(tip, sub(a, mid), 0.12); cyl(a, b, 0.0068, 'steel', 14); ball(a, 0.0078, 'steel'); cyl(b, tip, 0.0068, 'steel', 14); } }
  ball(tip, 0.015, 'frame'); hook(add(tip, u, 0.006), u);
};
// Bar with parallel grips at shoulder width, palms facing each other
const parallel = q => {
  const { add, G, hand, mul, u, grip, tube, ball, eye, cyl } = kit(q), top = [1, 2].map(i => add(G[i], u, 0.082)), c = mul(add(top[0], top[1]), 0.5);
  for (const i of [1, 2]) { const t = hand[i].th; grip(G[i], t, 0.06); tube([add(G[i], t, -0.064), add(top[i - 1], t, -0.03), add(top[i - 1], t, 0.03), add(G[i], t, 0.064)], 0.0085); for (const s of [-0.064, 0.064]) ball(add(G[i], t, s), 0.0095, 'steel'); }
  cyl(top[0], top[1], BAR, 'steel'); eye(c);
};
// Rope: from the hook through each hand, with a rubber knob at the end that stops the hand. knob: 1 = at the thumb side
const rope = q => {
  const { add, sub, mul, unit, G, hand, mid, u, cyl, ball, hook, p, knob } = kit(q), hands = q.only ? [q.only] : [1, 2];
  const from = q.only ? G[q.only] : mid, d = unit(sub(p, from)), wide = q.only ? 0 : len(sub(G[1], G[2])) / 2, ring = add(from, d, q.reach ?? Math.sqrt(Math.max(0.0049, 0.235 ** 2 - wide ** 2)));
  for (const i of hands) {
    const t = mul(hand[i].th, -(knob || (dot(hand[i].th, d) > 0 ? -1 : 1))), a = add(G[i], t, 0.045), e = add(G[i], t, -0.062), l = len(sub(a, ring)) * 0.42;      // t: along the rope, from the knob to the hook
    const pts = [ring, add(ring, d, -l), add(a, t, l), a], at = s => [0, 1, 2].map(j => (1 - s) ** 3 * pts[0][j] + 3 * s * (1 - s) ** 2 * pts[1][j] + 3 * s * s * (1 - s) * pts[2][j] + s ** 3 * pts[3][j]), n = 12;
    for (let j = 0; j < n; j++) { cyl(at(j / n), at((j + 1) / n), ROPE - (j % 2) * 0.0012, j % 2 ? 'rope2' : 'rope', 18); if (j) ball(at(j / n), ROPE - 0.0008, 'rope'); }
    for (let j = 0; j < 6; j++) cyl(add(a, t, -j * 0.0178), add(a, t, -(j + 1) * 0.0178), ROPE - (j % 2) * 0.0008, j % 2 ? 'rope2' : 'rope', 18);
    cyl(add(e, t, 0.012), add(e, t, -0.022), 0.0235, 'dark'); ball(add(e, t, -0.02), 0.0225, 'dark');
  }
  cyl(add(ring, d, -0.028), add(ring, d, 0.012), q.only ? 0.0175 : 0.022, 'frame'); hook(add(ring, d, 0.008), d);
};
// Single handle: one grip on two straps that meet in a ring
const single = q => {
  const { add, sub, mul, unit, G, hand, grip, cyl, ball, hook } = kit(q);
  for (const i of q.hands) {
    const p = q.pulley(i), g = q.shared ? mul(add(G[1], G[2]), 0.5) : G[i], t = hand[i].th, l = q.shared ? 0.1 : 0.06, d = unit(sub(p, g)), ring = add(g, d, 0.15), k = kit({ ...q, p });
    grip(g, t, l);
    for (const s of [-1, 1]) { const a = add(g, t, s * (l + 0.003)), b = add(add(ring, t, s * 0.012), d, -0.01); for (const o of [-0.005, 0, 0.005]) { const w = mul(unit(cross(t, d)), o); cyl(add(a, w), add(b, w), 0.0035, 'strap', 8); } ball(a, 0.0075, 'strap'); }
    cyl(add(ring, t, -0.014), add(ring, t, 0.014), 0.0065, 'steel', 12); k.hook(ring, d);
  }
};
// Everything a handle draws is marked, so that a close-up can leave out the machine
const mark = f => q => { const n = q.parts.length; f(q); for (const p of q.parts.slice(n)) p.held = true; };
export const HANDLE = Object.fromEntries(Object.entries({ bar: bar(0.26), long: bar(0.56), lat, ez, vbar, close, parallel, rope, single }).map(([k, f]) => [k, mark(f)]));
// Both hands are on one rigid thing
export const RIGID = new Set(['bar', 'long', 'lat', 'ez', 'vbar', 'close', 'parallel']);
export const RADIUS = { bar: BAR, long: BAR, lat: RUBBER, ez: BAR, vbar: BAR + 0.001, close: RUBBER, parallel: RUBBER, rope: ROPE, single: RUBBER };
