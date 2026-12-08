// Shared by the moves of flex.js and pilates.js: directions, hands, and the things in the picture.
// Points in the room are in metres: x away from the middle of the body, -y in front of her, z up.
const STANDING = { s: { P: [110, 80], t: -90, A1: [114, 158], A2: [110, 158], W1: ['S', 3, 53] }, e: {} };
const U = [0, 0, 1], F = [0, -1, 0], FLAT = { h: 'flat', fingers: [0, -1, 0], palm: [0, 0, -1] }, OPEN = { h: 0, curl: 0.12 };
const rad = a => a * Math.PI / 180;
// ---- things in the picture
const mat = (y0, y1, w = 0.7, x = 0) => ({ box }) => box([x, (y0 + y1) / 2, -0.001], [w, y1 - y0, 0.012], 'mat', 0.004);
const wall = (y, w = 1.1, h = 1.5, x = 0) => ({ box }) => { box([x, y + Math.sign(y) * 0.03, h / 2], [w, 0.06, h], 'wall', 0.008).hold = true; };
const block = (x, y, z = 0.2, w = 0.12, l = 0.2) => ({ box }) => { box([x, y, z / 2], [w, l, z], 'foam', 0.014).hold = true; };
const all = (...f) => q => f.forEach(g => g(q));
const stick = q => { const u = q.unit(q.sub(q.G[2], q.G[1])); q.cyl(q.add(q.G[1], u, -0.16), q.add(q.G[2], u, 0.16), 0.0125, 'wood'); };
const strap = q => { const f = q.point('ball_r', [-0.177, -0.1, -0.004]); for (const i of [1, 2]) q.cyl(f, q.G[i], 0.007, 'band'); };
const bars = (x, y, z) => ({ cyl }) => { for (const s of [-x, x]) { cyl([s, y - 0.17, z], [s, y + 0.17, z], 0.0165, 'wood'); for (const e of [-0.13, 0.13]) { cyl([s, y + e, z], [s, y + e, 0.02], 0.014, 'frame'); cyl([s - 0.08, y + e, 0.016], [s + 0.08, y + e, 0.016], 0.015, 'frame'); } } };
const KNEES = { kpole: [0, -1, -0.3], pt: 78 };                      // kneeling: shins on the floor, toes back
const swing = s => k => { const t = k * 2 - 1, a = t * (t * s > 0 ? 1.22 : 1.5); return [Math.sin(a), -0.1, Math.cos(a)]; };
const tag = (list, kind) => list.map(m => ({ ...m, kind, fig: STANDING, hold: !m.reps }));
export { U, F, FLAT, OPEN, KNEES, rad, mat, wall, block, all, stick, strap, bars, swing, tag };
