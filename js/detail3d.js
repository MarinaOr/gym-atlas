// What the flat poses (data.js) can't say: grip width, hand position, elbow flare, stance and equipment details
// for the 3D figure (see body3d.js). Compared with reference photos where there are any.
//
// A number can be [start, end]. Distances in metres, angles in degrees, vectors as [out, back, up]
// (out = away from the middle of the body, -back = forward).
//   g    half the distance between the hands          fl   elbow flare to the side (0 = tucked, 90 = straight out)
//   h    'pro' palms away/down, 'sup' palms up/toward you, 'neu' facing each other, 'flat' on a surface,
//        or degrees from neutral (+ palm down)         pole direction the elbow points, instead of fl
//   st   half the distance between the feet           to   toes turned out           kn  knees out (default = toes)
//   bar  'back' | 'front' | 'hips': the bar rests there and the hands hold it
//   hang / fix  hands stay on a fixed bar, the body moves    off  moves the hand target
//   pro  shoulder blades forward (+) or squeezed (-)  lift shoulders up                tw  chest turned against the hips
//   sweep arm direction from the shoulder: az 0 = out to the side, 90 = in front; el = above shoulder height; ext = how straight
//   on   hand on a point of the body: [bone, how far along it, offset]      away  the way the hands move when the body is in between
//   over the way a foot goes around something        grab hand at a fixed point in the room [x, y, z]
//   hands both hands together along a curve through 3 points    plant  hands stay exactly where drawn (bar on the floor)
//   hoff moves one hand on that thing (one above the other)
//   crank / gait / cycle  pedals, steps, and movements that run on without a pause
//   extra draws equipment the drawing doesn't have    noprops  leaves out parts of the drawing's equipment
//   rest the foot rests on this height, or on top of the drawing's bench / box ('bench', 'rect')      pin  the ball of the foot stays on this point of the drawing
//   way  path of a foot: [x, y, foot angle] in the drawing        plate  parts that lie exactly against the soles        hop  both feet leave the floor in between
//   climb  stairs that move down under the feet, between two points        nofit  parts of the drawing that stay exactly where they are
//   bad  what changes in the "avoid" picture, where the drawing's mistake isn't enough
//   fit  shows more around the figure (1.2 = 20% more)        hip  where a hand with h: 'hip' rests, on the resting body
//   arm1 / arm2 / leg1 / leg2  different values for one side (1 = right)
//   yaw / pitch  camera (0 = front, 90 = right side, 180 = behind)
const SQUAT = { st: 0.17, to: 20 };
const DB = { g: 0.25 };                              // dumbbells hanging beside the thighs
const HANG = { dz: -0.08, linex: 0.58, hang: true, fix: true, h: 'pro', g: 0.3, fl: 60, st: 0.07, yaw: 140 };
const SUPINE = { st: 0.2, to: 12 };                  // feet planted beside a bench
const ALL4 = { h: 'flat', g: 0.19, fl: 8, st: 0.1, to: 0 };

const LYING = { P: [120, 116], t: 180, h: 4, A1: [160, 158], A2: [156, 158], W1: ['S', 2, 52, 'l'] };
// two pads resting on the shoulders, with a bar behind (calf raise, hack squat)
const shoulderPads = ({ box, point }) => { for (const x of [-0.13, 0.13]) box(point('spine_03', [x, 0.0, 1.425]), [0.1, 0.2, 0.06], 'dark', 0.02); };
const bars = half => ({ cyl, box, G }) => {               // parallel bars, front to back
  for (const i of [1, 2]) { const [x, y, z] = G[i]; cyl([x, y - 0.42, z], [x, y + 0.34, z], 0.02, 'metal'); for (const d of [-0.38, 0.3]) cyl([x, y + d, z], [x, y + d, 0], 0.022, 'frame'); }
};

// Cable column beside the figure, with the pulley at height z. side: 1 = on the figure's left, -1 = on the right
const column = ({ cyl, box, ball, add }, POLE, y, z) => {
  const s = POLE > 0 ? -1 : 1;
  cyl([POLE, y, 0], [POLE, y, 2.2], 0.026, 'metal');
  box([POLE - s * 0.2, y, 0.03], [0.5, 0.42, 0.06], 'frame', 0.015); box([POLE - s * 0.27, y, 1.12], [0.2, 0.26, 2.16], 'frame', 0.02); box([POLE - s * 0.14, y, 2.2], [0.34, 0.1, 0.07], 'frame', 0.015);
  cyl([POLE, y, z - 0.07], [POLE, y, z + 0.07], 0.042, 'frame');
  const p = [POLE + s * 0.075, y, z]; ball(p, 0.018, 'metal');
  cyl(add(p, [0, 1, 0], -0.014), add(p, [0, 1, 0], 0.014), 0.048, 'frame');
  return p;
};
// Strap around the ankle or just above the knee of leg i, and the cable from point p to it
const strap = ({ cyl, ball, R, add, sub, mul, unit }, i, knee, p) => {
  const a = R[(knee ? 'P' : 'K') + i], b = R[(knee ? 'K' : 'A') + i], u = unit(sub(b, a)), c = add(a, sub(b, a), knee ? 0.8 : 0.88), rad = knee ? 0.068 : 0.045;
  cyl(add(c, u, -0.026), add(c, u, 0.026), rad, 'strap', 32);
  const d = sub(p, c), o = unit(add(d, u, -(d[0] * u[0] + d[1] * u[1] + d[2] * u[2]))), e = add(c, o, rad + 0.012);
  ball(e, 0.013, 'metal'); cyl(e, p, 0.004, 'cable', 8);
};
// The low pulley of a machine in front of the figure
const lowPulley = (q, y, x = 0, z = 0.13) => { const p = [x, y, z]; q.cyl([x - 0.016, y, z], [x + 0.016, y, z], 0.048, 'frame'); q.ball(p, 0.018, 'metal'); return p; };
const kick = (more = {}, y = -0.45) => ({ g: 0.235, h: 'neu', yaw: 112, pitch: 10, noprops: ['cable'], ...more, extra: q => strap(q, 1, more.knee, lowPulley(q, y, more.px ?? -0.05, more.pulley)) });
const abduct = (more = {}) => {
  const y = more.py ?? -0.3, x = -0.64;
  return { arm1: { grab: [x, y, more.gz ?? 1.1], pole: [0.2, 0.8, -1], thumb: [0, 0, 1], curl: 1 }, arm2: { h: 'hip', pole: [1, 0.5, 0] }, yaw: 152, pitch: 8, noprops: ['line', 'cable'], ...more, extra: q => strap(q, 2, false, column(q, x, y, 0.13)) };
};
// with the pulley at height z and a handle in hand i (0 = both hands)
const tower = (POLE, z, i, y = 0) => q => {
  const { cyl, ball, G, hand, add, sub, mul, unit } = q, p = column(q, POLE, y, z);
  const g = i ? G[i] : mul(add(G[1], G[2]), 0.5), ax = i ? hand[i].th : [0, 0, 1], u = unit(sub(p, g)), ring = add(g, u, 0.15), w = i ? 0.065 : 0.1;
  cyl(add(g, ax, -w), add(g, ax, w), 0.015, 'dark');
  for (const s of [-w, w]) cyl(add(g, ax, s), ring, 0.006, 'metal', 10);
  ball(ring, 0.014, 'metal');
  cyl(ring, p, 0.004, 'cable', 8);
};
const sideCrunch = (h, b) => {
  const up = { kneel: -0.41, stand: 0, sit: -0.33 }[b], z = { high: { kneel: 1.78, stand: 2.08, sit: 1.82 }[b], mid: 1.24 + up, low: 0.14 }[h], x = h !== 'high' ? -0.74 : b === 'kneel' ? -0.445 : -0.6, i = { high: 2, mid: 0, low: 1 }[h];
  const draw = tower(x, z, i, h === 'mid' ? -0.3 : 0);
  const legs = { kneel: { aoff: [0, 0.42, 0.01], kpole: [0, -1, -0.3], foot: [0, 1, -0.56], footUp: [0, -0.56, -1], rest: 0 }, stand: { to: 14 }, sit: { aoff: [0, -0.4, 0], kpole: [0.12, -0.5, 1], to: 14 } }[b];
  const rest = b === 'sit' ? { h: 'flat', on: ['thigh_*', 0.5, [0, -0.085, 0]], fingers: [0.15, -1, 0], palm: [0, 0, -1], pole: [1, 0.6, 0] } : { h: 'hip', pole: [1, 0.5, 0] };      // the free hand
  const arms = {
    high: { tw: [0, 10], arm2: { on: ['head', 0, [0.1, -0.03, 1.735]], pole: [[1, -0.35, 0], [0.8, -0.45, -0.8]], thumb: [-0.6, -0.8, 0.2], curl: 1 }, arm1: b === 'kneel' ? { grab: [x, 0, 1.0], pole: [0, 1, -0.35], thumb: [0, 0, 1], curl: 1 } : rest },
    mid: { hands: [[-0.33, -0.4, 1.22 + up], [0, -0.53, 1.22 + up], [0.33, -0.4, 1.22 + up]], g: 0, tw: [-34, 34], thumb: [0, 0, 1], pole: [0.6, 0.1, -1], curl: 1, arm1: { hoff: [0, 0, 0.045] }, arm2: { hoff: [0, 0, -0.045] } },
    low: { arm1: { pole: [0.2, 1, 0], h: 0, curl: 1 }, arm2: rest },
  }[h];
  return { ...legs, ...arms, yaw: h === 'mid' ? -18 : 12, pitch: 8, extra: p => {
    draw(p);
    if (b === 'sit') { p.box([0, 0.05, 0.44], [0.36, 0.42, 0.075], 'dark', 0.022); for (const x of [-0.13, 0.13]) for (const y of [-0.1, 0.2]) p.cyl([x, y, 0.4], [x, y, 0], 0.018, 'frame'); }
    if (b === 'kneel') p.box([0, 0.2, -0.001], [0.62, 0.95, 0.012], 'mat', 0.004);
  } };
};
// Plate-loaded hip thrust machine: the seat with the belt swings up on two arms, the back pad tilts with the body
const thrustMachine = ({ box, cyl, point, add, sub, unit, frameRot, X, Y, Z, R, G }) => {
  const pv = v => point('pelvis', v), up = unit(sub(pv([0, 0, 1]), pv([0, 0, 0]))), back = unit(sub(pv([0, 1, 0]), pv([0, 0, 0])));
  // back pad under the shoulder blades
  const bp = point('spine_03', [0, 0.105, 1.19]), bn = unit(sub(point('spine_03', [0, 1, 1.25]), point('spine_03', [0, 0, 1.25])));
  box(bp, [0.5, 0.075, 0.24], 'dark', 0.025, frameRot(Y, X, bn, X));
  const post = [0, 0.64, 0.6];
  for (const x of [-0.27, 0.27]) { cyl([x, post[1], post[2]], [x, post[1] + 0.06, 0.05], 0.028, 'frame'); cyl([x * 0.6, post[1], post[2]], add(add(bp, bn, 0.05), [x * 0.6, 0, 0]), 0.02, 'frame'); }
  cyl([-0.27, post[1], post[2]], [0.27, post[1], post[2]], 0.022, 'frame');
  // seat behind the hips
  const seat = pv([0, 0.135, 0.9]);
  box(seat, [0.34, 0.07, 0.26], 'dark', 0.025, frameRot(Y, X, back, X)).rides = true;
  const under = add(seat, back, 0.06);
  for (const s of [-1, 1]) {
    const x = s * 0.3, a = [x, under[1], under[2]];
    cyl([s * 0.36, post[1] - 0.02, 0.34], a, 0.024, 'frame');                       // swinging arm
    cyl(a, G[s < 0 ? 1 : 2], 0.014, 'metal');
    cyl([s * 0.3, a[1], a[2]], [s * 0.62, a[1], a[2]], 0.022, 'metal');                // plates
    cyl([s * 0.46, a[1], a[2]], [s * 0.5, a[1], a[2]], 0.17, 'plate', 40);
    cyl([s * 0.36, post[1] - 0.02, 0.34], [s * 0.36, post[1] - 0.02, 0.05], 0.026, 'frame');
  }
  cyl([-0.3, under[1], under[2]], [0.3, under[1], under[2]], 0.02, 'frame');
  // belt across the hip crease
  const ring = [[0.2, 0.12], [0.195, 0.04], [0.182, -0.035], [0.15, -0.092], [0.1, -0.126], [0.045, -0.137], [0, -0.139]], half = [...ring, ...ring.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
  half.slice(1).forEach(([x, y], i) => { const a = pv([...half[i], 0.91]), b = pv([x, y, 0.91]), l = sub(b, a); box(add(a, l, 0.5), [Math.hypot(...l) + 0.008, 0.01, 0.062], 'strap', 0.003, frameRot(X, Z, l, up)).rides = true; });
  // raised foot plate and base
  const f = add(R.A1, [0, 0, 0]), c = [0, f[1] - 0.07, 0], n = unit([0, Math.sin(18 * Math.PI / 180), Math.cos(18 * Math.PI / 180)]);
  const pc = add([0, c[1], f[2]], n, -0.0635);
  box(pc, [0.66, 0.5, 0.03], 'dark', 0.008, frameRot(Z, X, n, X)).show = 0.38;
  for (const x of [-0.27, 0.27]) { cyl([x, pc[1], pc[2] - 0.02], [x, pc[1] + 0.1, 0.05], 0.028, 'frame'); cyl([x, pc[1] - 0.12, pc[2]], [x, pc[1] - 0.22, 0.05], 0.024, 'frame'); cyl([x, 0.78, 0.04], [x, pc[1] - 0.26, 0.04], 0.03, 'frame'); }
  for (const y of [0.76, pc[1] - 0.24]) cyl([-0.36, y, 0.04], [0.36, y, 0.04], 0.03, 'frame');
};

// The machines for the outer thigh (side 1: pads outside the knees) and the inner thigh (side -1: pads between them).
// Each leg lies on an arm that turns around an upright axle below the hip, so pad, foot rest and leg move as one piece;
// a cable from the arms lifts the weights. The arrows on the floor show which way the knees go.
const thighMachine = (side, turn) => ({ pedal, grip, box, cyl, ball, R, G, k, frameRot, point, add, mul, X, Y, Z }) => {
  const hold = (...p) => Object.assign(box(...p), { hold: true }), SEAT = 0.5, ARM = 0.36;
  // seat and back rest, on a post each, and the base
  box([0, -0.02, SEAT], [0.36, 0.38, 0.08], 'dark', 0.028);
  box([0, 0.17, 0.96], [0.34, 0.08, 0.66], 'dark', 0.03);
  cyl([0, 0.06, 0.04], [0, 0.06, SEAT - 0.04], 0.034, 'frame');
  cyl([0, 0.27, 0.04], [0, 0.27, 1.12], 0.03, 'frame');
  for (const z of [0.78, 1.08]) cyl([0, 0.27, z], [0, 0.2, z], 0.022, 'frame');
  cyl([0, 0.42, 0.035], [0, -0.16, 0.035], 0.034, 'frame');
  cyl([-0.34, 0.42, 0.035], [0.84, 0.42, 0.035], 0.034, 'frame');
  cyl([-0.26, -0.16, 0.035], [0.26, -0.16, 0.035], 0.03, 'frame');
  // handles beside the seat
  for (const i of [1, 2]) { const s = Math.sign(G[i][0]); grip(i, [G[i][0], G[i][1] + 0.1, G[i][2] - 0.02], 0.065); cyl([G[i][0], G[i][1] + 0.1, G[i][2] - 0.02], [s * 0.12, 0.1, SEAT - 0.05], 0.014, 'frame'); }
  // the two swinging arms
  for (const i of [1, 2]) {
    const s = i === 1 ? -1 : 1, hip = R['P' + i], q = turn(k) * Math.PI / 180, f = [s * Math.sin(q), -Math.cos(q), 0], n = [s * Math.cos(q), Math.sin(q), 0];
    const at = (fw, out, z) => [hip[0] + f[0] * fw + n[0] * out, hip[1] + f[1] * fw + n[1] * out, z], o = side * 0.128, zk = (hip[2] + R['K' + i][2]) / 2;
    cyl([hip[0], hip[1], ARM - 0.07], [hip[0], hip[1], SEAT - 0.04], 0.03, 'metal');                            // axle
    cyl([hip[0], hip[1], ARM - 0.05], [0, 0.06, ARM - 0.05], 0.026, 'frame');
    cyl(at(0, 0, ARM), at(0.25, 0, ARM), 0.022, 'frame'); cyl(at(0.25, 0, ARM), at(0.31, o * 1.28, ARM), 0.022, 'frame'); ball(at(0.25, 0, ARM), 0.022, 'frame'); ball(at(0.31, o * 1.28, ARM), 0.022, 'frame');
    cyl(at(0.31, o * 1.28, ARM), at(0.31, o * 1.28, zk), 0.018, 'frame');
    hold(at(0.31, o * 0.92, zk), [0.055, 0.2, 0.15], 'dark', 0.024, frameRot(Y, Z, f, Z));                      // pad at the knee
    const c = pedal(i, 0.25, 0.12, -0.06), low = at(0.31, o * 1.28, c[2] - 0.02);                                  // foot rest
    cyl(at(0.31, o * 1.28, ARM), low, 0.018, 'frame'); ball(low, 0.018, 'frame'); cyl(low, add(c, Z, -0.02), 0.016, 'frame');
    // arrow on the floor in front of the foot
    const A = [0, 1].map(turn), r = 0.74, p = u => { const w = (A[0] + (A[1] - A[0]) * u) * Math.PI / 180; return [hip[0] + s * Math.sin(w) * r, hip[1] - Math.cos(w) * r, 0.004]; };
    for (let j = 0; j < 12; j++) { const a = p(j / 12 * 0.84), b = p((j + 1) / 12 * 0.84), l = add(b, mul(a, -1)); hold(mul(add(a, b), 0.5), [Math.hypot(...l) + 0.003, 0.034, 0.004], 'arrow', 0.001, frameRot(X, Z, l, Z)).show = 0.03; }
    const tip = p(1), back = p(0.8), l = add(tip, mul(back, -1)), w = [-l[1], l[0], 0];
    for (const e of [-0.6, 0.6]) { const b = add(back, w, e), m = add(tip, mul(b, -1)); hold(mul(add(tip, b), 0.5), [Math.hypot(...m) + 0.016, 0.034, 0.004], 'arrow', 0.001, frameRot(X, Z, m, Z)).show = 0.05; }
  }
  // weights: the chosen ones go up with the legs
  const x = 0.68, y = 0.42, up = 0.03 + 0.24 * k, N = 14, H = 0.034;
  for (const e of [-0.19, 0.19]) cyl([x + e, y, 0.03], [x + e, y, 1.32], 0.026, 'frame');
  hold([x, y, 1.33], [0.46, 0.14, 0.09], 'dark', 0.025).show = 0.1;
  hold([x, y, 0.07], [0.42, 0.16, 0.06], 'dark', 0.012);
  for (const e of [-0.1, 0.1]) cyl([x + e, y, 0.08], [x + e, y, 1.3], 0.009, 'metal');
  for (let j = 0; j < N; j++) hold([x, y, 0.12 + j * H + (j > 7 ? up : 0)], [0.29, 0.13, H - 0.001], 'weight', 0.007);
  const top = 0.12 + N * H + up;
  cyl([x, y, 0.12 + 7.5 * H], [x, y, top + 0.02], 0.011, 'metal'); cyl([x, y, top + 0.02], [x, y, 1.28], 0.005, 'cable', 8);
  cyl([x, y - 0.06, 0.12 + 8 * H + up], [x, y - 0.1, 0.12 + 8 * H + up], 0.011, 'arrow');                          // the pin
};
const thighs = (side, a, b) => ({ swing: [a, b], noprops: ['rect', 'line', 'pad'], yaw: 19, pitch: 17, fit: 0.96, arm1: { grab: [-0.3, 0.03, 0.62] }, arm2: { grab: [0.3, 0.03, 0.62] }, thumb: [0, -1, 0.1], pole: [0.35, 1, -0.2], curl: 1, extra: thighMachine(side, k => a + (b - a) * k) });
// Moving stairs: each step lies under the foot that rides down, and the others follow at the same distance
const stairs = ({ box, cyl, map, R, back }) => {
  const i = back ? 2 : 1, f = R['A' + i], t = [f[1] - 0.085, f[2] - 0.0701], dy = -0.289, dz = 0.2064;
  for (let j = -3; j < 4; j++) { const y = t[0] + j * dy, z = t[1] + j * dz; if (z < 0.02 || z > 0.85) continue; box([0, y, z - 0.015], [0.5, 0.3, 0.03], 'dark', 0.006).hold = true; box([0, y + 0.145, z - 0.11], [0.5, 0.012, 0.19], 'frame', 0.003).hold = true; }
};

// Leg press: the seat under the hips and a handle on each side of it
const pressSeat = ({ box, cyl, point, G, add, sub, unit, hand, frameRot, X, Y }) => {
  const p = point('pelvis', [0, 0.06, 0.83]), d = unit([0, -1, 0.22]);
  box(add(p, d, 0.06), [0.4, 0.34, 0.07], 'dark', 0.022, frameRot(Y, X, d, X));
  for (const i of [1, 2]) { const a = add(G[i], hand[i].th, 0.075), b = add(G[i], hand[i].th, -0.075), s = Math.sign(G[i][0]); cyl(a, b, 0.016, 'dark'); cyl(b, [s * 0.12, b[1], b[2] - 0.05], 0.014, 'frame'); }
};

// handles on both sides of a seat
const seatGrips = ({ grip, G }) => { for (const i of [1, 2]) grip(i, [Math.sign(G[i][0]) * 0.15, G[i][1] + 0.03, 0.35]); };

const D = {
  'hip-abduction': thighs(1, 3, 40),
  'hip-abduction@lean': thighs(1, 3, 40),
  'hip-adduction': thighs(-1, 40, 12),
  'st-hamstring': { on: ['calf_*', 0.5, [0.01, -0.07, 0]], h: 'flat', fingers: [0.1, -0.1, -1], palm: [0, 1, 0], pole: [1, 0.1, 0.2], curl: 0.4, st: 0.11 },
  // ---- glutes and legs
  'hip-thrust': { bar: 'hips', g: 0.32, h: 'pro', st: 0.17, to: 12, pole: [0.6, 0.6, -0.4] },
  'hip-thrust-machine': { on: ['pelvis', 0, [0.3, -0.03, 0.9]], curl: 1, h: 'pro', st: 0.15, to: 10, pole: [0.6, 0.6, -0.4], yaw: 58, nofit: ['extra'], extra: thrustMachine },
  'glute-bridge': { h: 'flat', g: 0.27, st: 0.13 },
  'cable-kickback': kick(),
  'cable-kickback@out': kick({ yaw: 186, pitch: 18, leg1: { aoff: [[0, 0, 0], [0.3, 0, 0]], to: [6, 24], kn: [6, 24] } }),
  'cable-kickback@high': kick({ pulley: 0.86, px: 0.03 }),
  'cable-kickback@bent': kick(),
  'cable-kickback@knee': kick({ knee: true }),
  'cable-kickback@floor': kick({ ...ALL4, g: 0.19 }, -0.66),
  'bulgarian-split-squat': { ...DB, st: 0.1, to: 4, nofit: ['bench'], leg2: { rest: 'bench' } },
  'pull-through@wide': { g: 0.045, st: 0.37, to: 34, away: [[0, -0.3, -1], [0, -1, 0]], yaw: 48 },
  'pull-through@hams': { g: 0.045, st: 0.17, to: 8, away: [[0, -0.3, -1], [0, -1, 0]] },
  'pull-through': { g: 0.045, st: 0.23, to: 14, away: [[0, -0.3, -1], [0, -1, 0]] },
  'step-up': { ...DB, st: 0.1, nofit: ['rect'], leg1: { rest: 'rect' }, leg2: { way: [[94, 158, 0], [93, 152, 32], [97, 136, 52], [104, 118, 46], [124, 113, 20], [138, 126, 0]] } },
  'donkey-kick': ALL4,
  'kb-swing': { g: 0.045, h: 'pro', st: 0.23, to: 16, away: [[0, -0.3, -1], [0, -1, 0]] },
  'back-squat': { ...SQUAT, bar: 'back', g: 0.36, h: 'pro', pole: [0.25, 0.6, -1] },
  'smith-squat': { ...SQUAT, bar: 'back', g: 0.36, h: 'pro', pole: [0.25, 0.6, -1], linex: 0.62 },
  'good-morning': { st: 0.14, to: 10, bar: 'back', g: 0.36, h: 'pro', pole: [0.25, 0.6, -1] },
  'front-squat': { ...SQUAT, bar: 'front', g: 0.23, off: [0, -0.07, -0.012], h: 'flat', fingers: [0.1, 1, 0.15], palm: [0, -0.1, 1], curl: 0.45, tpole: [0.45, 1, 0.1] },
  'goblet-squat': { ...SQUAT, g: 0.06, h: 'neu', goblet: 0, fl: 14 },
  'bw-squat': { ...SQUAT, g: [0.23, 0.12], curl: 0.15 },
  'wall-sit': { st: 0.13, h: 'flat', on: ['thigh_*', 0.55, [0, -0.085, 0]], fingers: [0, -1, 0], palm: [0, 0, -1] },
  'leg-press': { plate: ['pad'], padw: 0.54, linex: 0.3, fit: 1.12, st: 0.17, to: 12, arm1: { grab: [-0.29, 0.385, 0.33] }, arm2: { grab: [0.29, 0.385, 0.33] }, thumb: [0, -0.75, 0.66], pole: [0.35, 1, -0.2], curl: 1, extra: pressSeat },
  'leg-extension': { g: 0.24, st: 0.1, to: 0, thumb: [0, -0.5, 1], curl: 1, extra: seatGrips },
  'hack-squat': { linex: 0.27, plate: ['pad'], st: 0.16, to: 14, g: 0.24, h: 'neu', fl: 20, curl: 1, extra: p => { shoulderPads(p); for (const i of [1, 2]) p.cyl(p.add(p.G[i], p.hand[i].th, 0.08), p.add(p.G[i], p.hand[i].th, -0.08), 0.016, 'metal'); } },
  'walking-lunge': { ...DB, st: 0.1, to: 2, leg1: { way: [[74, 158, 0], [87, 146, 16], [116, 143, 0], [138, 150, -10], [146, 158, 0]] }, leg2: { pin: [84, 164] } },
  rdl: { g: 0.25, h: 'pro', st: 0.12, to: 8, fl: 0 },
  deadlift: { g: 0.25, h: 'pro', st: 0.12, to: 8, fl: 0, plant: true },
  'lying-leg-curl': { g: 0.225, h: 'neu', st: 0.09, to: 0 },
  'seated-leg-curl': { g: 0.24, st: 0.1, to: 0, thumb: [0, -0.5, 1], curl: 1, extra: seatGrips },
  'single-leg-rdl': { ...DB, st: 0.06, to: 0 },
  'nordic-curl': { g: [0.08, 0.22], fl: [10, 30], h: [0, 60], st: 0.1, to: 0, away: [0, -1, 0.2] },
  'standing-calf-raise': { st: 0.11, pin: [133, 151], nofit: ['rect'], g: 0.2, h: 'neu', curl: 1, noprops: ['line', 'circ'], extra: p => { shoulderPads(p); for (const i of [1, 2]) { const s = i === 1 ? -1 : 1, c = p.point('spine_03', [s * 0.13, 0, 1.45]), e = [s * 0.13, 0.36, c[2]]; p.cyl(c, e, 0.018, 'frame'); p.grip(i, p.add(c, [s * 0.04, -0.09, -0.01])); } } },
  'seated-calf-raise': { st: 0.11, pin: [147, 151], plate: ['rect'], h: 'flat', on: ['thigh_*', 0.78, [0.01, -0.17, 0.02]], fingers: [0, -1, 0], palm: [0, 0, -1], noprops: ['pad'], extra: ({ box, R, mul, add, sub, unit, frameRot, X, Y }) => { const k = mul(add(R.K1, R.K2), 0.5), d = unit(sub(k, mul(add(R.P1, R.P2), 0.5))), up = [0, d[2], -d[1]]; box(add(add(k, d, -0.1), up, 0.096), [0.42, 0.2, 0.06], 'dark', 0.02, frameRot(Y, X, d, X)); } },
  // ---- chest
  'bench-press': { ...SUPINE, g: 0.36, h: 'pro', fl: 62, pro: -8 },
  'incline-db-press': { ...SUPINE, g: [0.2, 0.36], h: 'pro', fl: 55, pro: -8 },
  dips: { g: 0.27, h: 'neu', fl: 28, fix: true, st: 0.06, noprops: ['line', 'circ'], extra: bars() },
  'push-up': { h: 'flat', g: 0.26, fl: 45, st: 0.09, to: 0 },
  'machine-chest-press': { g: [0.33, 0.22], h: 'pro', fl: 62, st: 0.15 },
  // ---- back
  'pull-up': { ...HANG, g: 0.36, fl: 72, dz: [-0.08, 0] },
  'negative-pull-up': { ...HANG, g: 0.36, fl: 72, dz: [0, -0.08] },
  'assisted-pull-up': { ...HANG, g: 0.36, fl: 72, dz: [-0.08, 0] },
  'chin-up': { ...HANG, g: 0.19, h: 'sup', fl: 14, dz: [-0.08, 0] },
  'scapular-pull-up': HANG,
  'dead-hang': { ...HANG, g: 0.26 },
  'hanging-leg-raise': { ...HANG, yaw: 62, g: 0.26 },
  'hanging-knee-raise': { ...HANG, yaw: 62, g: 0.26 },
  'toes-to-bar': { ...HANG, yaw: 62, g: 0.28 },
  'lat-pulldown': { g: 0.4, h: 'pro', fl: 72, barhalf: 0.55, st: 0.14, yaw: 125 },
  'bb-row': { g: 0.28, h: 'pro', fl: 30, st: 0.13, to: 8, yaw: 70 },
  'tbar-row': { g: 0.14, h: 'neu', fl: 25, st: 0.18, to: 10, yaw: 70 },
  'db-row': { one: 1, arm1: { g: 0.21, h: 'neu', fl: 10 }, arm2: { g: 0.14, h: 'flat' }, benchx: 0.1, leg1: { st: 0.16 }, leg2: { st: 0.08, rest: 'bench' }, to: 4 },
  'seated-cable-row': { g: 0.06, h: 'neu', fl: 14, st: 0.12, to: 0, pro: [8, -14], plate: ['pad'] },
  'machine-row': { g: 0.2, h: 'neu', fl: 22, st: 0.14, pro: [8, -14] },
  'face-pull': { g: [0.06, 0.24], h: 'neu', fl: [10, 80], rope: true, two: true, pro: [6, -12] },
  'back-extension': { g: -0.07, fl: 50, h: 60, st: 0.1, to: 0 },
  'straight-arm-pulldown': { g: 0.22, h: 'pro', fl: 10, barhalf: 0.35, st: 0.1 },
  // ---- shoulders and arms
  ohp: { g: 0.25, h: 'pro', fl: 22, st: 0.12 },
  'machine-shoulder-press': { g: [0.3, 0.22], h: 'pro', fl: 62, st: 0.14 },
  'front-raise': { g: [0.16, 0.2], h: 'pro', fl: 10, away: [0, -1, 0] },
  'bb-curl': { g: 0.22, h: 'sup', fl: 6 },
  'cable-curl': { g: 0.2, h: 'sup', fl: 6, barhalf: 0.3 },
  'hammer-curl': { g: 0.23, h: 'neu', fl: 6 },
  'preacher-curl': { g: 0.19, h: 'sup', fl: 4, st: 0.2, kn: 15, nofit: ['pad'] },
  'triceps-pushdown': { g: 0.17, h: 'pro', fl: 8, barhalf: 0.25, away: [0, -1, 0] },
  'overhead-extension': { g: 0.05, h: 'neu', fl: 14, goblet: 0, away: [0, 1, 0.5] },
  'cable-overhead-extension': { g: 0.07, h: 'neu', fl: 14, rope: true, two: true, st: 0.1 },
  'skull-crusher': { ...SUPINE, g: 0.17, h: 'pro', fl: 10 },
  'bench-dip': { nofit: ['bench'], g: 0.235, h: 'flat', fl: 6, fix: true, st: 0.09, rest: 0 },
  'machine-dip': { g: 0.27, h: 'neu', fl: 14, st: 0.14 },
  'farmers-carry': { ...DB, st: 0.07, to: 3, gait: 0.06, cycle: true, sec: 1.5, rest: 0 },
  // ---- core
  plank: { g: 0.17, h: 'neu', fl: 0, st: 0.09, to: 0 },
  'side-plank': { aoff: [0, 0, -0.034], arm1: { grab: [[-0.62, -0.27, 0.06], [-0.62, -0.27, 0.06]], pole: [0, 0.1, -1], h: 0, curl: 0.6 }, yaw: 14, pitch: 12 },
  crunch: { g: 0.1, fl: 70, st: 0.13 },
  'cable-crunch': { g: 0.09, rope: true, fl: 25, st: 0.12, to: 0 },
  'dead-bug': { g: 0.17, st: 0.1, to: 0, curl: 0.1 },
  'lying-leg-raise': { h: 'flat', g: 0.27, st: 0.05, to: 0 },
  'ab-wheel': { g: 0.14, h: 'pro', fl: 8, st: 0.1, to: 0 },
  'ab-crunch-machine': { g: 0.2, fl: 30, st: 0.13, rest: 0, curl: 1, extra: ({ grip, parts, G }) => { const r = parts.find(p => p.roll); for (const i of [1, 2]) grip(i, i === 1 ? r.a : r.b); } },
  'knee-raise-station': { g: 0.24, h: 'neu', fl: 0, st: 0.06, noprops: ['pad', 'line'], extra: ({ box, cyl, map, R }) => { for (const i of [1, 2]) { const e = R['E' + i], w = R['W' + i], x = (e[0] + w[0]) / 2; box([x, (e[1] + w[1]) / 2 + 0.05, Math.min(e[2], w[2]) - 0.062], [0.11, 0.28, 0.05], 'dark', 0.02); cyl([x, w[1] - 0.085, w[2] - 0.06], [x, w[1] - 0.085, w[2] + 0.09], 0.016, 'metal'); cyl([x, e[1], e[2] - 0.08], [x, 0.36, e[2] - 0.08], 0.022, 'frame'); cyl([x, 0.36, e[2] - 0.08], [x, 0.36, 0], 0.024, 'frame'); } } },
  'glute-kickback-machine': { g: 0.22, h: 'neu', st: 0.1, curl: 1, extra: ({ grip, cyl, G, hand, add, map }) => { const p = map([142, 98]); for (const i of [1, 2]) grip(i, [G[i][0], p[1], p[2]]); cyl([-0.22, p[1], p[2]], [0.22, p[1], p[2]], 0.016, 'frame'); } },
  // ---- cardio
  treadmill: { gait: 0.1, rest: 'rect', nofit: ['rect'], cycle: true, sec: 1, g: 0.22, st: 0.07, to: 4, linex: 0.36 },
  'stationary-bike': { crank: { c: [118, 130], r: [14, 14] }, cycle: true, sec: 1, g: 0.2, h: 'pro', st: 0.1, to: 0, curl: 1, extra: ({ pedal, cyl, R, map, G, add, X }) => { const c = map([126, 136]), h = map([149, 74]); cyl(add(G[1], X, -0.07), add(G[2], X, 0.07), 0.016, 'dark'); cyl([0, G[1][1], G[1][2]], h, 0.016, 'frame'); cyl([-0.06, c[1], c[2]], [0.06, c[1], c[2]], 0.05, 'metal'); for (const i of [1, 2]) { const a = R['A' + i], p = pedal(i, 0.11, 0.1, -0.12); cyl([Math.sign(a[0]) * 0.055, p[1], p[2]], [Math.sign(a[0]) * 0.055, c[1], c[2]], 0.012, 'metal'); } }, roller: 0.03, seatw: 0.15 },
  'elliptical': { crank: { c: [118, 141], r: [20, 6] }, cycle: true, sec: 1.4, g: 0.24, h: 'neu', st: 0.13, to: 0, curl: 1, armlines: true, noprops: ['pad'], extra: ({ pedal, cyl, map }) => { for (const i of [1, 2]) { const c = pedal(i, 0.34, 0.15, -0.06), x = c[0]; cyl([x, c[1] + 0.14, c[2] - 0.03], [x, map([172, 150])[1], map([172, 150])[2]], 0.018, 'frame'); } } },
  'rowing-machine': { curl: 1, extra: ({ cyl, G, add, X }) => cyl(add(G[1], X, -0.08), add(G[2], X, 0.08), 0.015, 'dark'), g: 0.17, h: 'pro', fl: 14, st: 0.1, to: 0, plate: ['pad'] },
  'stair-climber': { climb: [[108, 150], [136, 130]], cycle: true, sec: 1.8, thumb: [0, -1, 0.1], curl: 1, arm1: { grab: [-0.3, -0.2, 0.98] }, arm2: { grab: [0.3, -0.2, 0.98] }, st: 0.1, to: 2, linex: 0.3, noprops: ['rect'], extra: stairs },
  'band-walk': { yaw: 25, h: 'hip', pole: [1, 0.5, 0], leg1: { over: [0, 0, 0.05] } },
  'sumo-deadlift': { h: 'pro', plant: true, away: [0, -1, 0] },
  'sumo-squat': { goblet: -0.068, g: 0.1, h: 'flat', fingers: [-0.9, 0, -0.35], palm: [-0.3, 0, 1], curl: 0.2, off: [0.06, 0, 0], away: [0, -1, 0] },
  'db-fly': { ...SUPINE, fig: { s: LYING, props: [{ k: 'bench', x: 30, y: 126, w: 110 }, { k: 'db', at: 'W1' }] }, sweep: { az: [98, 2], el: 0, ext: [0.96, 0.93] }, h: 0, pitch: 16, bad: { sweep: { az: 30, el: -6, ext: 0.5 } } },
  'cable-crossover': { sweep: { az: [8, 108], el: [12, -38], ext: [0.94, 0.94] }, h: 40, leg1: { aoff: [0, -0.16, 0] }, leg2: { aoff: [0, 0.14, 0] } },
  'shrug': { h: 'pro', away: [0, -1, 0] },
  'upright-row': { h: 'pro', pole: [[0.4, 1, 0], [1, 0, 0.75]], yaw: 22 },
  'lateral-raise': { sweep: { az: [26, 12], el: [-74, -2], ext: 0.95 }, h: [0, 10] },
  'machine-lateral-raise': { sweep: { az: [45, 10], el: [-80, -2], ext: 0.84 }, h: 60 },
  'cable-lateral-raise': { arm1: { pole: [0.2, 0.6, -1] }, arm2: { sweep: { az: [100, 14], el: [-70, -2], ext: 0.96 } }, h: 0 },
  'cable-hip-abduction': abduct({ leg2: { aoff: [[0, -0.2, 0], [0, -0.06, 0]], to: 2 } }),
  'cable-hip-abduction@back': abduct({ py: 0.24, leg2: { aoff: [[0, 0.16, 0.02], [0, 0.3, 0]], to: 2 } }),
  'cable-hip-abduction@in': abduct({ yaw: 24, leg2: { aoff: [[0, -0.2, 0], [0, -0.08, 0]], to: -26, kn: -26 } }),
  'cable-hip-abduction@bent': abduct({ py: -0.42, gz: 0.98, arm2: { h: 'hip', hip: [0.168, -0.005, 1.03], pole: [1, 0.5, 0] }, aoff: [0, -0.1, 0], leg2: { aoff: [[0, -0.28, 0], [0, -0.12, 0]], to: 2 } }),
  'cable-hip-abduction@floor': { ...ALL4, yaw: 156, pitch: 16, fit: 1.22, leg1: { aoff: [[0, 0, 0.01], [0.33, 0, 0.25]], kpole: [[0, -0.2, -0.2], [0.16, -0.2, -0.11]] }, extra: q => strap(q, 1, true, column(q, 0.72, -0.35, 0.13)) },
  'pec-deck': { sweep: { az: [0, 102], el: -4, ext: 0.88 }, thumb: [0, 0, 1], noprops: ['pad'], extra: p => { for (const i of [1, 2]) { const g = p.G[i]; p.cyl([g[0], g[1], g[2] - 0.1], [g[0], g[1], g[2] + 0.1], 0.017, 'dark'); p.cyl([g[0], g[1], g[2] + 0.1], [g[0], g[1], 1.75], 0.018, 'frame'); p.cyl([g[0], g[1], 1.75], [Math.sign(g[0]) * 0.17, 0.14, 1.75], 0.02, 'frame'); } } },
  'reverse-pec-deck': { sweep: { az: [98, 0], el: -2, ext: 0.92 }, thumb: [0, 0, 1], yaw: 158, noprops: ['pad'], extra: p => { for (const i of [1, 2]) { const g = p.G[i]; p.cyl([g[0], g[1], g[2] - 0.1], [g[0], g[1], g[2] + 0.1], 0.017, 'dark'); p.cyl([g[0], g[1], g[2] + 0.1], [g[0], g[1], 1.75], 0.018, 'frame'); p.cyl([g[0], g[1], 1.75], [Math.sign(g[0]) * 0.17, 0.14, 1.75], 0.02, 'frame'); } p.box(p.point('spine_03', [0, -0.2, 1.2]), [0.3, 0.1, 0.42], 'dark', 0.03); } },
  'db-reverse-fly': { sweep: { az: [88, 4], el: [0, 4], ext: 0.95 }, h: 0, yaw: 35, pitch: 14 },
  'cable-woodchop': { hands: [[-0.5, -0.12, 1.62], [-0.08, -0.5, 1.2], [0.36, -0.22, 0.74]], g: 0.045, tw: [-28, 30], h: 0, pole: [0.7, 0.2, -1], yaw: 10, bad: { tw: -14, hands: [[0.3, -0.26, 0.98], [0.3, -0.26, 0.98], [0.3, -0.26, 0.98]] } },
  'jump-rope': { cycle: true, sec: 0.75, h: 0, noprops: ['cable'], extra: ({ cyl, G, theta }) => { const a = theta, dir = [0, Math.sin(a) * 0.95, Math.cos(a) * 0.98], at = t => { const b = Math.sin(Math.PI * t) ** 0.55; return [G[1][0] + (G[2][0] - G[1][0]) * t + (t - 0.5) * b * 0.25, G[1][1] + dir[1] * b, Math.max(0.012, G[1][2] + dir[2] * b)]; }; for (let i = 0; i < 18; i++) cyl(at(i / 18), at((i + 1) / 18), 0.007, 'cable', 8); } },
  'wu-jacks': { sweep: { az: 12, el: [-80, 72], ext: 0.95 }, h: 40, sec: 1.4, cycle: true, hop: 0.07 },
  'wu-arm-circles': { sweep: t => ({ az: 4 + 13 * Math.sin(t), el: 2 - 13 * Math.cos(t), ext: 0.98 }), h: 60, cycle: true, sec: 1.6 },
  'wu-pull-apart': { sweep: { az: [84, 2], el: 0, ext: 0.97 }, h: 70, yaw: 22 },
  'st-figure-4': { st: 0.13, leg1: { st: -0.06, kn: 75, to: 0 }, arm1: { on: ['thigh_l', 0.62, [0.085, 0.05, 0]] }, arm2: { on: ['thigh_*', 0.5, [0.075, 0.06, 0]] }, pole: [1, 0.2, -0.3], curl: 0.7 },
  'st-butterfly': { dz: -0.12, aoff: [0.0, -0.3, -0.02], kpole: [1, -0.35, 0.12], foot: [0.12, -1, 0], footUp: [1, 0.12, 0.25], arm1: { grab: [[-0.12, -0.33, 0.12], [-0.12, -0.39, 0.11]] }, arm2: { grab: [[0.016, -0.33, 0.12], [0.016, -0.39, 0.11]] }, h: 'pro', curl: 0.8, pole: [1, 0.2, -0.2], pitch: 18, under: true },
  'st-chest': { arm1: { grab: [-0.25, 0.625, 1.34], h: 'flat', fingers: [-0.2, 0, 1], palm: [0, 1, 0], pole: [0.4, 0, -1] }, arm2: { g: 0.22 } },
  'st-side-bend': { yaw: 18, arm2: { h: 'hip', pole: [1, 0.5, 0] } },
  'st-neck': { yaw: 18, arm2: { grab: [[0.035, -0.04, 1.715], [0.055, -0.04, 1.71]], pole: [1, -0.15, 0.35], h: 'flat', fingers: [-1, 0, -0.3], palm: [-0.2, 0, -1], curl: 0.2 } },
  'st-knees-chest': { st: 0.08, to: 0, arm1: { grab: [[-0.11, 0.17, 0.5], [-0.11, 0.21, 0.46]] }, arm2: { grab: [[0.11, 0.17, 0.5], [0.11, 0.21, 0.46]] }, pole: [0.9, 0, -0.5], h: 90, curl: 0.5 },
  'st-cross-body': { arm2: { sweep: { az: [130, 137], el: [-2, 0], ext: 0.95 }, tpole: [0.2, -0.3, -1], h: 60 }, arm1: { grab: [[-0.02, -0.24, 1.23], [-0.03, -0.21, 1.24]], pole: [0.5, 0, -1], h: 0 }, yaw: -12 },
  'st-triceps': { arm1: { grab: [[-0.04, 0.13, 1.3], [-0.02, 0.14, 1.24]], pole: [0.3, 0.1, 1], h: 60 }, arm2: { grab: [[-0.16, 0.02, 1.63], [-0.12, 0.05, 1.62]], pole: [1, -0.2, 0.5], h: 60 }, yaw: 150 },
  'hanging-oblique-raise': { kpole: [[0, -1, 0.1], [0.1, -1, 0.5]], foot: [[0, -0.5, -1], [0, -0.6, -0.8]], footUp: [0, -1, 0.5], h: 'pro', fix: true, aoff: [[0, 0, 0], [0, -0.1, 0]] },
  // ---- warm-up and stretching
  'wu-cardio': { g: 0.2, st: 0.09, leg1: { way: [[114, 158, 0], [114, 158, 0], [126, 120, 30]] }, leg2: { way: [[124, 120, 30], [114, 158, 0], [114, 158, 0]] }, cycle: true, sec: 1 },
  'wu-cat-cow': ALL4,
  'wu-leg-swings': { st: 0.09, noprops: ['rect'], arm1: { grab: [[-0.24, 0.12, 0.98], [-0.24, 0.12, 0.98]], pole: [0.6, 1, 0] }, arm2: { grab: [[0.46, 0.02, 1.08], [0.46, 0.02, 1.08]], pole: [0.3, 0.5, -1], curl: 1 }, extra: ({ cyl }) => { cyl([0.5, -0.5, 1.06], [0.5, 0.5, 1.06], 0.02, 'metal'); for (const y of [-0.45, 0.45]) cyl([0.5, y, 1.06], [0.5, y, 0], 0.022, 'frame'); } },
  'wu-inchworm': { h: 'flat', g: 0.2, st: 0.1, to: 0, pin: [71, 164] },
  'wu-scap-push-up': { h: 'flat', g: 0.2, st: 0.09, to: 0 },
  'st-childs-pose': { ...ALL4, st: 0.14, g: 0.25, fl: 25 },
  'st-cobra': { ...ALL4, st: 0.08 },
  'wu-side-swings': { h: 'hip', pole: [1, 0.5, 0], leg2: { aoff: [[0, -0.16, 0], [0, 0, 0]] } },
  'side-lying-abduction': { leg1: { aoff: [0, 0, -0.034] }, arm1: { off: [0, 0, -0.034] }, arm2: { h: 'hip', pole: [0, 0.4, 1] } },
  'seated-db-press': { pole: [[0.5, -0.1, -1], [1, -0.1, -0.3]] },
  'scapular-pull-up': HANG,
  'walking-lunge@quads': { ...DB, st: 0.1, to: 2, leg1: { way: [[84, 158, 0], [97, 146, 16], [118, 143, 0], [132, 150, -10], [140, 158, 0]] }, leg2: { pin: [94, 164] } },
  'walking-lunge@glutes': { ...DB, st: 0.1, to: 2, leg1: { way: [[70, 158, 0], [83, 146, 16], [117, 143, 0], [144, 150, -10], [152, 158, 0]] }, leg2: { pin: [80, 164] } },
};
for (const h of ['high', 'mid', 'low']) for (const b of ['kneel', 'stand', 'sit']) D[h + b === 'highkneel' ? 'cable-side-crunch' : `cable-side-crunch@${h}-${b}`] = sideCrunch(h, b);
const NONE = {};
// Focus options ("hip-thrust@hams") start from the exercise's details
export function detailFor(ex) {
  const own = D[ex.id.split('#')[0]], base = D[ex.id.split(/[@#]/)[0]];
  return own || base || NONE;
}
