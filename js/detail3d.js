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
//   grab hand at a fixed point in the room [x, y, z]
//   hands both hands together along a curve through 3 points    plant  hands stay exactly where drawn (bar on the floor)
//   crank / gait / cycle  pedals, steps, and movements that run on without a pause
//   extra draws equipment the drawing doesn't have    noprops  leaves out parts of the drawing's equipment
//   bad  what changes in the "avoid" picture, where the drawing's mistake isn't enough
//   arm1 / arm2 / leg1 / leg2  different values for one side (1 = right)
//   yaw / pitch  camera (0 = front, 90 = right side, 180 = behind)
const SQUAT = { st: 0.17, to: 20 };
const DB = { g: 0.25 };                              // dumbbells hanging beside the thighs
const HANG = { hang: true, fix: true, h: 'pro', g: 0.3, fl: 60, st: 0.07, yaw: 140 };
const SUPINE = { st: 0.2, to: 12 };                  // feet planted beside a bench
const ALL4 = { h: 'flat', g: 0.19, fl: 8, st: 0.1, to: 0 };

const LYING = { P: [120, 116], t: 180, h: 4, A1: [160, 158], A2: [156, 158], W1: ['S', 2, 52, 'l'] };
// two pads resting on the shoulders, with a bar behind (calf raise, hack squat)
const shoulderPads = ({ box, point }) => { for (const x of [-0.13, 0.13]) box(point('spine_03', [x, 0.0, 1.425]), [0.1, 0.2, 0.06], 'dark', 0.02); };
const bars = half => ({ cyl, box, G }) => {               // parallel bars, front to back
  for (const i of [1, 2]) { const [x, y, z] = G[i]; cyl([x, y - 0.42, z], [x, y + 0.34, z], 0.02, 'metal'); for (const d of [-0.38, 0.3]) cyl([x, y + d, z], [x, y + d, 0], 0.022, 'frame'); }
};

const D = {
  // ---- glutes and legs
  'hip-thrust': { bar: 'hips', g: 0.32, h: 'pro', st: 0.17, to: 12, pole: [0.6, 0.6, -0.4] },
  'hip-thrust-machine': { g: 0.26, h: 'pro', st: 0.17, to: 12, pole: [0.6, 0.6, -0.4] },
  'glute-bridge': { h: 'flat', g: 0.27, st: 0.13 },
  'cable-kickback': { g: 0.14, h: 'neu' },
  'bulgarian-split-squat': { ...DB, st: 0.1, to: 4 },
  'pull-through': { g: 0.045, st: 0.19, to: 14 },
  'step-up': { ...DB, st: 0.1 },
  'donkey-kick': ALL4,
  'kb-swing': { g: 0.045, h: 'pro', st: 0.2, to: 16 },
  'back-squat': { ...SQUAT, bar: 'back', g: 0.36, h: 'pro', pole: [0.25, 0.6, -1] },
  'smith-squat': { ...SQUAT, bar: 'back', g: 0.36, h: 'pro', pole: [0.25, 0.6, -1], linex: 0.62 },
  'good-morning': { st: 0.14, to: 10, bar: 'back', g: 0.36, h: 'pro', pole: [0.25, 0.6, -1] },
  'front-squat': { ...SQUAT, bar: 'front', g: -0.12, off: [0, 0, 0.02], h: 'flat', fingers: [-1, 0.25, 0.1], palm: [0, 0.15, -1], curl: 0.4, tpole: [0.5, 1, -0.1] },
  'goblet-squat': { ...SQUAT, g: 0.06, h: 'neu', goblet: -0.06, fl: 14 },
  'bw-squat': { ...SQUAT, g: [0.23, 0.12], curl: 0.15 },
  'wall-sit': { st: 0.13, h: 'flat', g: 0.12 },
  'leg-press': { padoff: [-0.085, 0.066], padw: 0.5, st: 0.17, to: 12, g: 0.27, h: 'neu' },
  'leg-extension': { g: 0.24, st: 0.1, to: 0 },
  'hack-squat': { st: 0.16, to: 14, g: 0.24, h: 'neu', fl: 20, curl: 1, extra: p => { shoulderPads(p); for (const i of [1, 2]) p.cyl(p.add(p.G[i], p.hand[i].th, 0.08), p.add(p.G[i], p.hand[i].th, -0.08), 0.016, 'metal'); } },
  'walking-lunge': { ...DB, st: 0.1, to: 2 },
  rdl: { g: 0.25, h: 'pro', st: 0.12, to: 8, fl: 0 },
  deadlift: { g: 0.25, h: 'pro', st: 0.12, to: 8, fl: 0, plant: true },
  'lying-leg-curl': { g: 0.2, h: 'neu', st: 0.09, to: 0 },
  'seated-leg-curl': { g: 0.24, st: 0.1, to: 0 },
  'single-leg-rdl': { ...DB, st: 0.06, to: 0 },
  'nordic-curl': { g: [0.08, 0.22], fl: [10, 30], h: [0, 60], st: 0.1, to: 0 },
  'standing-calf-raise': { st: 0.11, g: 0.2, h: 'neu', noprops: ['line', 'circ'], extra: shoulderPads },
  'seated-calf-raise': { st: 0.11, g: 0.12, h: 'pro' },
  // ---- chest
  'bench-press': { ...SUPINE, g: 0.36, h: 'pro', fl: 62, pro: -8 },
  'incline-db-press': { ...SUPINE, g: [0.2, 0.36], h: 'pro', fl: 55, pro: -8 },
  dips: { g: 0.27, h: 'neu', fl: 28, fix: true, st: 0.06, noprops: ['line', 'circ'], extra: bars() },
  'push-up': { h: 'flat', g: 0.26, fl: 45, st: 0.09, to: 0 },
  'machine-chest-press': { g: [0.33, 0.22], h: 'pro', fl: 62, st: 0.15 },
  // ---- back
  'pull-up': { ...HANG, g: 0.36, fl: 72 },
  'negative-pull-up': { ...HANG, g: 0.36, fl: 72 },
  'assisted-pull-up': { ...HANG, g: 0.36, fl: 72 },
  'chin-up': { ...HANG, g: 0.19, h: 'sup', fl: 14 },
  'scapular-pull-up': HANG,
  'dead-hang': { ...HANG, g: 0.26 },
  'hanging-leg-raise': { ...HANG, yaw: 62, g: 0.26 },
  'hanging-knee-raise': { ...HANG, yaw: 62, g: 0.26 },
  'toes-to-bar': { ...HANG, yaw: 62, g: 0.28 },
  'lat-pulldown': { g: 0.4, h: 'pro', fl: 72, barhalf: 0.55, st: 0.14, yaw: 125 },
  'bb-row': { g: 0.28, h: 'pro', fl: 30, st: 0.13, to: 8, yaw: 70 },
  'tbar-row': { g: 0.14, h: 'neu', fl: 25, st: 0.18, to: 10, yaw: 70 },
  'db-row': { one: 1, arm1: { g: 0.21, h: 'neu', fl: 10 }, arm2: { g: 0.17, h: 'flat' }, st: 0.12, to: 4 },
  'seated-cable-row': { g: 0.06, h: 'neu', fl: 14, st: 0.12, to: 0, pro: [8, -14] },
  'machine-row': { g: 0.2, h: 'neu', fl: 22, st: 0.14, pro: [8, -14] },
  'face-pull': { g: [0.06, 0.24], h: 'neu', fl: [10, 80], rope: true, two: true, pro: [6, -12] },
  'back-extension': { g: -0.07, fl: 50, h: 60, st: 0.1, to: 0 },
  'straight-arm-pulldown': { g: 0.22, h: 'pro', fl: 10, barhalf: 0.35, st: 0.1 },
  // ---- shoulders and arms
  ohp: { g: 0.25, h: 'pro', fl: 22, st: 0.12 },
  'machine-shoulder-press': { g: [0.3, 0.22], h: 'pro', fl: 62, st: 0.14 },
  'front-raise': { g: [0.16, 0.2], h: 'pro', fl: 10 },
  'bb-curl': { g: 0.22, h: 'sup', fl: 6 },
  'cable-curl': { g: 0.2, h: 'sup', fl: 6, barhalf: 0.3 },
  'hammer-curl': { g: 0.23, h: 'neu', fl: 6 },
  'preacher-curl': { g: 0.19, h: 'sup', fl: 4, st: 0.15 },
  'triceps-pushdown': { g: 0.17, h: 'pro', fl: 8, barhalf: 0.25 },
  'overhead-extension': { g: 0.05, h: 'neu', fl: 14, goblet: -0.04 },
  'cable-overhead-extension': { g: 0.07, h: 'neu', fl: 14, rope: true, two: true, st: 0.1 },
  'skull-crusher': { ...SUPINE, g: 0.17, h: 'pro', fl: 10 },
  'bench-dip': { g: 0.2, h: 'flat', fl: 6, fix: true, st: 0.09 },
  'machine-dip': { g: 0.27, h: 'neu', fl: 14, st: 0.14 },
  'farmers-carry': { ...DB, st: 0.07, to: 3, gait: 0.06, cycle: true, sec: 1.5 },
  // ---- core
  plank: { g: 0.17, h: 'neu', fl: 0, st: 0.09, to: 0 },
  'side-plank': { arm1: { grab: [[-0.62, -0.27, 0.06], [-0.62, -0.27, 0.06]], pole: [0, 0.1, -1], h: 0, curl: 0.6 }, yaw: 14, pitch: 12 },
  crunch: { g: 0.1, fl: 70, st: 0.13 },
  'cable-crunch': { g: 0.09, rope: true, fl: 25, st: 0.12, to: 0 },
  'dead-bug': { g: 0.17, st: 0.1, to: 0, curl: 0.1 },
  'lying-leg-raise': { h: 'flat', g: 0.27, st: 0.05, to: 0 },
  'ab-wheel': { g: 0.14, h: 'pro', fl: 8, st: 0.1, to: 0 },
  'ab-crunch-machine': { g: 0.2, fl: 30, st: 0.13 },
  'knee-raise-station': { g: 0.24, h: 'neu', fl: 0, st: 0.06 },
  'glute-kickback-machine': { g: 0.22, h: 'neu', st: 0.1 },
  // ---- cardio
  treadmill: { gait: 0.1, cycle: true, sec: 1, g: 0.22, st: 0.07, to: 4, linex: 0.36 },
  'stationary-bike': { crank: { c: [118, 130], r: [14, 14] }, cycle: true, sec: 1, g: 0.2, h: 'pro', st: 0.1, to: 0, extra: ({ box, cyl, R, map }) => { const c = map([126, 136]); cyl([-0.06, c[1], c[2]], [0.06, c[1], c[2]], 0.05, 'metal'); for (const i of [1, 2]) { const t = R['T' + i], a = R['A' + i], p = [a[0], (t[1] + a[1]) / 2, Math.min(t[2], a[2]) - 0.035]; box(p, [0.1, 0.1, 0.025], 'dark', 0.008); cyl([Math.sign(a[0]) * 0.055, p[1], p[2]], [Math.sign(a[0]) * 0.055, c[1], c[2]], 0.012, 'metal'); } } },
  elliptical: { crank: { c: [118, 141], r: [20, 6] }, cycle: true, sec: 1.4, g: 0.24, h: 'neu', st: 0.13, to: 0 },
  'rowing-machine': { g: 0.17, h: 'pro', fl: 14, st: 0.1, to: 0 },
  'stair-climber': { gait: 0.05, cycle: true, sec: 1.8, g: 0.3, h: 'neu', st: 0.1, to: 2, linex: 0.34 },
  'band-walk': { yaw: 25 },
  'sumo-deadlift': { h: 'pro', plant: true },
  'sumo-squat': { goblet: -0.1, h: 'neu' },
  'db-fly': { ...SUPINE, fig: { s: LYING, props: [{ k: 'bench', x: 30, y: 126, w: 110 }, { k: 'db', at: 'W1' }] }, sweep: { az: [98, 2], el: 0, ext: [0.96, 0.93] }, h: 0, pitch: 16, bad: { sweep: { az: 30, el: -6, ext: 0.5 } } },
  'cable-crossover': { sweep: { az: [8, 108], el: [12, -38], ext: [0.94, 0.94] }, h: 40, leg1: { aoff: [0, -0.16, 0] }, leg2: { aoff: [0, 0.14, 0] } },
  shrug: { h: 'pro' },
  'upright-row': { h: 'pro', pole: [[0.4, 1, 0], [1, 0, 0.75]], yaw: 22 },
  'lateral-raise': { sweep: { az: [40, 12], el: [-84, -2], ext: 0.95 }, h: [0, 10] },
  'machine-lateral-raise': { sweep: { az: [45, 10], el: [-80, -2], ext: 0.84 }, h: 60 },
  'cable-lateral-raise': { arm1: { pole: [0.2, 0.6, -1] }, arm2: { sweep: { az: [100, 14], el: [-78, -2], ext: 0.96 } }, h: 0 },
  'cable-hip-abduction': { arm1: { pole: [0.2, 0.6, -1] } },
  'pec-deck': { sweep: { az: [0, 102], el: -4, ext: 0.88 }, thumb: [0, 0, 1] },
  'reverse-pec-deck': { sweep: { az: [98, 0], el: -2, ext: 0.92 }, thumb: [0, 0, 1], yaw: 158, extra: ({ box, point }) => box(point('spine_03', [0, -0.2, 1.2]), [0.3, 0.1, 0.42], 'dark', 0.03) },
  'db-reverse-fly': { sweep: { az: [88, 4], el: [0, 4], ext: 0.95 }, h: 0, yaw: 35, pitch: 14 },
  'cable-woodchop': { hands: [[-0.5, -0.12, 1.62], [-0.08, -0.5, 1.2], [0.36, -0.22, 0.74]], g: 0.045, tw: [-28, 30], h: 0, pole: [0.7, 0.2, -1], yaw: 10, bad: { tw: -14, hands: [[0.3, -0.26, 0.98], [0.3, -0.26, 0.98], [0.3, -0.26, 0.98]] } },
  'jump-rope': { cycle: true, sec: 0.75, h: 0, noprops: ['cable'], extra: ({ cyl, G, theta }) => { const a = theta, dir = [0, Math.sin(a) * 0.95, Math.cos(a) * 0.98], at = t => { const b = Math.sin(Math.PI * t) ** 0.55; return [G[1][0] + (G[2][0] - G[1][0]) * t + (t - 0.5) * b * 0.25, G[1][1] + dir[1] * b, Math.max(0.012, G[1][2] + dir[2] * b)]; }; for (let i = 0; i < 18; i++) cyl(at(i / 18), at((i + 1) / 18), 0.007, 'cable', 8); } },
  'wu-jacks': { sweep: { az: 12, el: [-80, 72], ext: 0.95 }, h: 40, sec: 1.4, cycle: true },
  'wu-arm-circles': { sweep: t => ({ az: 4 + 13 * Math.sin(t), el: 2 - 13 * Math.cos(t), ext: 0.98 }), h: 60, cycle: true, sec: 1.6 },
  'wu-pull-apart': { sweep: { az: [84, 2], el: 0, ext: 0.97 }, h: 70, yaw: 22 },
  'st-figure-4': { st: 0.13, leg1: { st: -0.06, kn: 75, to: 0 }, g: 0.1, fl: 30 },
  'st-butterfly': { dz: -0.12, aoff: [0.0, -0.3, -0.02], kpole: [1, -0.35, 0.12], foot: [0.12, -1, 0], footUp: [1, 0.12, 0.25], off: [0.02, -0.36, 0.0], pitch: 18 },
  'st-chest': { arm1: { g: 0.28, h: 90 }, arm2: { g: 0.22 } },
  'st-side-bend': { yaw: 18 },
  'st-neck': { yaw: 18 },
  'st-knees-chest': { st: 0.08, to: 0, arm1: { grab: [[-0.11, 0.17, 0.5], [-0.11, 0.21, 0.46]] }, arm2: { grab: [[0.11, 0.17, 0.5], [0.11, 0.21, 0.46]] }, pole: [0.9, 0, -0.5], h: 90, curl: 0.5 },
  'st-cross-body': { arm2: { sweep: { az: [142, 150], el: -8, ext: 0.95 }, tpole: [0.2, -0.3, -1], h: 60 }, arm1: { grab: [[-0.02, -0.24, 1.23], [-0.03, -0.21, 1.24]], pole: [0.5, 0, -1], h: 0 }, yaw: -12 },
  'st-triceps': { arm1: { grab: [[-0.04, 0.13, 1.3], [-0.02, 0.14, 1.24]], pole: [0.3, 0.1, 1], h: 60 }, arm2: { grab: [[-0.16, 0.02, 1.63], [-0.12, 0.05, 1.62]], pole: [1, -0.2, 0.5], h: 60 }, yaw: 150 },
  'hanging-oblique-raise': { kpole: [[0, -1, 0.1], [0.1, -1, 0.5]], foot: [[0, -0.5, -1], [0, -0.6, -0.8]], footUp: [0, -1, 0.5], h: 'pro', fix: true, aoff: [[0, 0, 0], [0, -0.1, 0]] },
  // ---- warm-up and stretching
  'wu-cardio': { g: 0.2, st: 0.09, cycle: true, sec: 1 },
  'wu-cat-cow': ALL4,
  'wu-leg-swings': { st: 0.09, noprops: ['rect'], arm1: { grab: [[-0.24, 0.12, 0.98], [-0.24, 0.12, 0.98]], pole: [0.6, 1, 0] }, arm2: { grab: [[0.46, 0.02, 1.08], [0.46, 0.02, 1.08]], pole: [0.3, 0.5, -1], curl: 1 }, extra: ({ cyl }) => { cyl([0.5, -0.5, 1.06], [0.5, 0.5, 1.06], 0.02, 'metal'); for (const y of [-0.45, 0.45]) cyl([0.5, y, 1.06], [0.5, y, 0], 0.022, 'frame'); } },
  'wu-inchworm': { h: 'flat', g: 0.2, st: 0.1, to: 0 },
  'wu-scap-push-up': { h: 'flat', g: 0.2, st: 0.09, to: 0 },
  'st-childs-pose': { ...ALL4, st: 0.14, g: 0.25, fl: 25 },
  'st-cobra': { ...ALL4, st: 0.08 },
};
const NONE = {};
// Focus options ("hip-thrust@hams") start from the exercise's details
export function detailFor(ex) {
  const own = D[ex.id], base = D[ex.id.split('@')[0]];
  return own || base || NONE;
}
