// Walking and stepping: where the feet go, and the marks on the floor that show it. The figure stays in the middle of
// the picture and the floor moves under it, so a walk can go on without end. Lengths in the drawing's units (see data.js).
import { floorArrow } from './machines.js';
const U = 0.01032, F = 164, TURN = Math.PI * 2, clamp = x => Math.max(0, Math.min(1, x)), soft = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const curve = (list, u) => { let i = 1; while (i < list.length - 1 && u > list[i][0]) i++; const [a, p] = list[i - 1], [b, q] = list[i]; return p + (q - p) * soft((u - a) / (b - a)); };

// Each of these gives, for a moment k on the way there or back: dx, how far the drawing moves; go, how far the floor has
// moved; and feet, per leg { a: [x, y] of the ankle } or { b: [x, y] of the ball of the foot }, with the foot angle ft
// and up = true while it is in the air.

// Walking lunge from ankle a with steps of d: down into the lunge, then the back foot comes forward beside the front one
export const lunge = (a, d) => (k, back) => {
  const u = 1 - k, s = soft(u / 0.96);
  return back ? { dx: -d / 2 * k, go: d / 2 * (1 + u), feet: [{ a: [a + d / 2 * k, F - 6], ft: 0 }, { b: [a + 10 + d * s - d / 2 * (1 + u), F - 11 * Math.sin(Math.PI * s) ** 0.8], ft: curve([[0, 50], [0.3, 62], [0.8, 4], [1, 0]], u), up: s > 0.01 && s < 0.99 }] }
    : { dx: -d / 2 * k, go: d / 2 * k };
};
// Steps to the side (front view, to the figure's right): one foot steps out, the other follows
export const sidestep = (a1, a2, d) => (k, back) => {
  const e = soft(back ? 1 - k : k), go = -d / 2 * (back ? 2 - k : k), y = F - 6, air = y - 5 * Math.sin(Math.PI * e), up = e > 0.01 && e < 0.99;
  return { dx: 0, go, feet: back ? [{ a: [a1 - d - go, y] }, { a: [a2 - d * e - go, air], up }] : [{ a: [a1 - d * e - go, air], up }, { a: [a2 - go, y] }] };
};
// Normal walking: a foot lands at ball position b, goes back with the floor for 60% of the time and swings forward again.
// l: how far it goes back; floor: height of what she walks on; lift: how high the foot swings
export const gait = (b, l, { floor = F, lift = 5 } = {}) => (k, back, theta) => {
  const t = ((theta / TURN) % 1 + 1) % 1, foot = p => {
    p %= 1; const s = (p - 0.6) / 0.4;
    return s < 0 ? { b: [b - l * p / 0.6, floor], ft: 34 * clamp((p - 0.3) / 0.3) ** 1.6 } : { b: [b - l * (1 - soft(s)), floor - lift * Math.sin(Math.PI * s) ** 0.9], ft: curve([[0, 34], [0.25, 48], [0.8, -8], [1, 0]], s), up: s < 0.98 };
  };
  return { dx: 0, go: l / 0.6 * t, feet: [foot(t), foot(t + 0.5)] };
};

// Hands that walk along the floor from a to b in four steps each, one after the other
// p, q: the hips at the start and the end. They go in an arc around the feet (ankle o), so the legs stay long
export const handWalk = (a, b, g, p, q, o) => {
  const at = [p, q].map(v => [Math.atan2(v[1] - o[1], v[0] - o[0]), Math.hypot(v[0] - o[0], v[1] - o[1])]);
  const walk = k => { const w = at[0][0] + (at[1][0] - at[0][0]) * k, r = at[0][1] + (at[1][1] - at[0][1]) * k; return { go: 0, dx: o[0] + Math.cos(w) * r - p[0] - (q[0] - p[0]) * k, dy: o[1] + Math.sin(w) * r - p[1] - (q[1] - p[1]) * k }; };
  const hand = (s, o) => k => { const x = clamp(k) * 8, n = [0, 1, 2, 3].map(j => clamp(x - (2 * j + o))), u = n.reduce((t, v) => t + soft(v), 0), air = n.find(v => v > 0 && v < 1) || 0; return [s * g, (120 - (a + (b - a) * u / 4)) * U, 0.017 + 0.045 * Math.sin(Math.PI * air)]; };
  return { walk, arm1: { grab: hand(-1, 0) }, arm2: { grab: hand(1, 1) }, extra: q => { const A = [-0.42, (120 - a) * U], B = [-0.42, (120 - b) * U]; arrow(...((q.back ? q.k > 0.001 : q.k > 0.999) ? [B, A] : [A, B]), 0.05)(q); } };
};

// What the steps are, in a sentence, for the pages of these exercises
export const HOW = {
  'walking-lunge': 'Keep walking forward. Every step is a lunge: right leg, left leg, right leg.',
  'farmers-carry': 'Keep walking forward in short, quick steps until the distance or time is done.',
  'band-walk': 'Keep stepping to the same side in small steps. Then do the same number back the other way, still facing the same wall.',
  'step-up': 'Step up onto the box, then back down the way you came. The front foot stays on the box until all reps of that leg are done.',
  'bulgarian-split-squat': 'No steps: both feet stay where they are. You only go down and up.',
  treadmill: 'You walk forward and the belt brings you back, so you stay in the same place.',
  'stair-climber': 'You keep stepping up while the stairs move down, so you stay at the same height.',
  'wu-cardio': 'The figure marches on the spot: one knee up, then the other.',
  'wu-inchworm': 'Your feet stay in place. Your hands walk forward to a plank, then back to your feet.',
};
export const howHTML = m => { const t = HOW[m.use || m.id.split('@')[0]]; return t ? `<p class="how"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg><span>${t}</span></p>` : ''; };

// ---------- on the floor ----------
const fade = y => clamp((1.9 - Math.abs(y)) / 0.3);
const print = (q, x, y, s) => {                        // the mark of a bare foot; x to the left, y = its ball, s = -1 right, 1 left
  const w = fade(y); if (w <= 0) return;
  for (const [o, dy, r] of [[-0.008, -0.035, 0.034], [0, 0.005, 0.042], [0.013, 0.06, 0.028], [0.011, 0.105, 0.026], [0.003, 0.15, 0.031]]) q.cyl([x + s * o * w, y + dy * w, 0.001], [x + s * o * w, y + dy * w, 0.004], r * w, 'print', 18);
};
// footprints for steps of d (drawing units) that start at ball position b. pair: both feet beside each other, else in turn
export const prints = (b, d, st, pair) => q => {
  for (let n = -6; n < 7; n++) { const y = (120 - (b + n * d - q.walk.go)) * U; for (const s of [-1, 1]) if (pair || (n % 2 === 0) === (s < 0)) print(q, s * (st + 0.005), y, s); }
};
// steps to the side: a line on the floor for every step of d, the first one at a
export const sideLines = (a, d) => q => { for (let n = -9; n < 10; n++) { const x = (a - n * d - q.walk.go - 120) * U, w = fade(x); if (w > 0) q.box([x, -0.08, 0.002], [0.012, 0.42 * w, 0.004], 'print', 0.001).hold = true; } };
// lines across the belt of a treadmill, moving with it
export const beltLines = (gap, y0, y1, z) => q => { for (let n = -20; n < 20; n++) { const y = (n * gap + q.walk.go % gap) * U; if (y > y0 && y < y1) q.box([0, y, z], [0.4, 0.014, 0.003], 'print', 0.001).hold = true; } };
// a straight arrow on the floor from one point [x, y] to another
export const arrow = (a, b, w) => q => floorArrow(q, u => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 0.006], w);
export const all = (...f) => q => f.forEach(x => x(q));
