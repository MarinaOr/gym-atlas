// Warm-up drills and stretches, and the routine recommended for a workout's muscle groups.
import { EX, MUSCLES, withFocus } from './data.js';
import { FLEX_MOVES } from './flex.js';
import { STUDIO_MOVES } from './pilates.js';

const STAND = { P: [110, 80], t: -90, A1: [114, 158], A2: [110, 158], W1: ['S', 3, 53] };
const SUPINE = { P: [118, 152], t: 181, h: 4, A1: [160, 158], A2: [156, 158] };

// kind: 'warmup' (dynamic, done before) or 'stretch' (static, held after).
// sec = rough duration used for the routine's total time. `use` borrows an exercise's illustration.
export const MOVES = [
  // ---------------- WARM-UP ----------------
  {
    id: 'wu-cardio', kind: 'warmup', name: 'Light cardio', dose: '5 min', sec: 300,
    pri: ['quad_rf', 'hip_flexors'], sec_m: ['calves_gastroc'],
    steps: ['Bike, rower, cross-trainer or brisk walk on the treadmill.', 'Easy pace: you should still be able to talk.', 'Aim to feel warm and slightly out of breath.'],
    fig: {
      s: { ...STAND, W1: ['S', 14, 48], W2: ['S', -10, 50] },
      e: { A1: [126, 120], ft1: 30, ft2: 0, W1: ['S', -10, 50], W2: ['S', 14, 48] },
    },
  },
  {
    id: 'wu-jacks', kind: 'warmup', name: 'Jumping jacks', dose: '30–45 s', sec: 45,
    pri: ['calves_gastroc', 'delt_side'], sec_m: ['glute_med'],
    steps: ['Stand with feet together and arms by your sides.', 'Jump your feet wide while raising your arms overhead.', 'Jump back to the start and keep a steady rhythm.'],
    fig: {
      v: 'front',
      s: { P: [115, 80], t: -90, A1: [108, 158], A2: [122, 158], W1: ['S1', -6, 52], W2: ['S2', 6, 52] },
      e: { P: [115, 84], A1: [88, 158], A2: [142, 158], W1: ['S1', -22, -48], W2: ['S2', 22, -48] },
    },
  },
  {
    id: 'wu-arm-circles', kind: 'warmup', name: 'Arm circles', dose: '10 forward + 10 back', sec: 40,
    pri: ['delt_side', 'delt_front', 'delt_rear'], sec_m: ['traps_upper'],
    steps: ['Stand tall with your arms straight out to the sides.', 'Make small circles, gradually getting bigger.', 'Switch direction halfway.'],
    fig: {
      v: 'front',
      s: { P: [115, 80], t: -90, A1: [108, 158], A2: [122, 158], W1: ['S1', -52, 6], W2: ['S2', 52, 6] },
      e: { W1: ['S1', -48, -20], W2: ['S2', 48, -20] },
    },
  },
  {
    id: 'wu-pull-apart', kind: 'warmup', name: 'Band pull-apart', dose: '15 reps', sec: 45,
    pri: ['delt_rear', 'traps_mid'], sec_m: ['delt_side'],
    steps: ['Hold a light band in front of your chest with straight arms.', 'Pull the band apart until it touches your chest, squeezing your shoulder blades.', 'Return slowly.'],
    fig: {
      v: 'front',
      vb: [0, -16, 240, 196],
      s: { P: [115, 80], t: -90, A1: [108, 158], A2: [122, 158], W1: [111, 44], W2: [119, 44], sc: { ua: 0.75, fa: 0.6 } },
      e: { W1: ['S1', -52, 4], W2: ['S2', 52, 4], sc: {} },
      props: [{ k: 'band', a: 'W1', b: 'W2' }],
    },
  },
  {
    id: 'wu-cat-cow', kind: 'warmup', name: 'Cat-cow', dose: '8–10 slow reps', sec: 60,
    pri: ['lower_back', 'abs_upper'], sec_m: ['traps_mid'],
    steps: ['Start on hands and knees.', 'Round your back up toward the ceiling, tucking your chin (cat).', 'Then let your belly drop and lift your chest and head (cow). Move slowly with your breath.'],
    fig: {
      s: { P: [82, 112], t: -2, h: 22, sp: 12, A1: [44, 156], A2: [46, 156], ft1: 180, ft2: 180, W1: [128, 160] },
      e: { sp: -9, h: -22 },
      props: [{ k: 'mat', x: 24, w: 130 }],
    },
  },
  {
    id: 'wu-leg-swings', kind: 'warmup', name: 'Leg swings (front to back)', dose: '10 each leg', sec: 60,
    pri: ['hams_bf', 'hip_flexors', 'glute_max'], sec_m: ['quad_rf'],
    steps: ['Hold a wall or rack for balance.', 'Swing one leg forward and back like a pendulum, keeping your torso tall.', 'Gradually increase the range, then switch legs.'],
    fig: {
      s: { P: [110, 80], t: -90, A1: [80, 146], A2: [110, 158], W1: [152, 62], ft1: 40, ft2: 0 },
      e: { A1: [168, 126], ft1: -50 },
      props: [{ k: 'rect', x: 158, y: 0, w: 10, h: 164, rx: 0, c: 'p2' }],
    },
  },
  {
    id: 'wu-side-swings', kind: 'warmup', name: 'Leg swings (side to side)', dose: '10 each leg', sec: 60,
    pri: ['adductors', 'glute_med'], sec_m: ['abductors'],
    steps: ['Face a wall or rack and hold it with both hands.', 'Swing one leg across in front of you, then out to the side.', 'Keep your hips facing forward, then switch legs.'],
    fig: {
      v: 'front',
      s: { P: [112, 80], t: -90, A1: [104, 158], A2: [100, 150], W1: ['P1', -8, -6], W2: ['P2', 8, -6], ft2: 120 },
      e: { A2: [166, 136], ft2: 60 },
    },
  },
  {
    id: 'wu-inchworm', kind: 'warmup', name: 'Inchworm', dose: '5 reps', sec: 60,
    pri: ['hams_st', 'abs_upper', 'delt_front'], sec_m: ['hams_bf', 'chest_mid'],
    steps: ['Stand tall, then fold forward and put your hands on the floor (bend the knees if needed).', 'Walk your hands out to a plank.', 'Walk the hands back toward your feet and stand up.'],
    fig: {
      s: { P: [50, 82], t: 52, h: 14, A1: [60, 158], A2: [58, 158], W1: [84, 160] },
      e: { P: [135.5, 122.5], t: -18, h: 0, W1: [179, 160], ft1: 30, ft2: 30 },
    },
  },
  {
    id: 'wu-scap-push-up', kind: 'warmup', name: 'Scapular push-ups', dose: '10 reps', sec: 40,
    pri: ['delt_front', 'traps_mid'], sec_m: ['chest_mid', 'abs_upper'],
    steps: ['Start in a high plank with straight arms.', 'Without bending your elbows, let your chest sink between your shoulder blades.', 'Then push the floor away so your upper back rounds slightly.'],
    fig: {
      s: { P: [100.2, 124.8], t: -25.3, T1: [40, 162], T2: [42, 162], ft1: 30, ft2: 30, W1: [146, 160], sp: -3 },
      e: { P: [100.2, 121.5], sp: 4 },
    },
  },
  { id: 'wu-squat', kind: 'warmup', use: 'bw-squat', name: 'Bodyweight squats', dose: '10 reps', sec: 45, steps: ['Feet shoulder-width, sit down and back as low as is comfortable.', 'Reach your arms forward for balance and stand back up.', 'Go a little deeper each rep.'] },
  { id: 'wu-bridge', kind: 'warmup', use: 'glute-bridge', name: 'Glute bridge (activation)', dose: '12 reps, 2 s squeeze', sec: 50, steps: ['Lie on your back, knees bent, feet flat.', 'Lift your hips and squeeze your glutes hard for 2 seconds.', 'Lower slowly. This "switches on" the glutes before heavy work.'] },
  { id: 'wu-band-walk', kind: 'warmup', use: 'band-walk', name: 'Banded side steps', dose: '10 steps each way', sec: 45, steps: ['Mini band above the knees, quarter squat.', 'Step sideways keeping tension on the band.', 'Go 10 steps one way, then back.'] },
  { id: 'wu-dead-bug', kind: 'warmup', use: 'dead-bug', name: 'Dead bug', dose: '6 each side', sec: 50, steps: ['Lie on your back, arms up, hips and knees at 90°.', 'Lower the opposite arm and leg slowly while keeping your lower back on the floor.', 'Return and switch sides.'] },

  // ---------------- STRETCHES ----------------
  {
    id: 'st-quad', kind: 'stretch', name: 'Standing quad stretch', dose: '30–45 s each leg', sec: 80,
    pri: ['quad_rf', 'quad_vl'], sec_m: ['hip_flexors'],
    steps: ['Hold a wall for balance and grab one ankle behind you.', 'Pull your heel toward your glute, knees close together.', 'Tuck your pelvis slightly to feel it more in the front of the thigh.'],
    fig: {
      s: { P: [110, 80], t: -90, A1: [98, 88], A2: [110, 158], ft1: -100, ft2: 0, W1: [100, 94], W2: [150, 60] },
      e: { A1: [95, 86], W1: [97, 92] },
      props: [{ k: 'rect', x: 156, y: 0, w: 10, h: 164, rx: 0, c: 'p2' }],
    },
  },
  {
    id: 'st-hip-flexor', kind: 'stretch', name: 'Kneeling hip flexor stretch', dose: '30–45 s each side', sec: 80,
    pri: ['hip_flexors', 'quad_rf'], sec_m: ['abs_lower'],
    steps: ['Kneel on one knee with the other foot flat in front.', 'Squeeze the glute of the kneeling leg and shift your hips forward.', 'Keep your torso upright. You should feel it at the front of the back hip.'],
    fig: {
      s: { P: [104, 120], t: -92, A1: [146, 158], A2: [66, 156], ft2: 180, W1: [134, 116] },
      e: { P: [112, 122], t: -94, W1: [138, 116] },
      props: [{ k: 'mat', x: 50, w: 120 }],
    },
  },
  {
    id: 'st-hamstring', kind: 'stretch', name: 'Standing forward fold', dose: '30–45 s', sec: 45,
    pri: ['hams_st', 'hams_bf'], sec_m: ['lower_back', 'calves_gastroc'],
    steps: ['Stand with feet hip-width apart and knees soft.', 'Hinge forward from the hips and let your hands hang toward your shins or the floor.', 'Relax your neck and breathe out slowly to sink a little lower.'],
    fig: {
      s: { P: [100, 80], t: 50, h: 14, A1: [112, 158], A2: [108, 158], W1: [128, 138] },
      e: { P: [98, 81], t: 60, W1: [130, 146] },
    },
  },
  {
    id: 'st-figure-4', kind: 'stretch', name: 'Lying figure-4 glute stretch', dose: '30–45 s each side', sec: 80,
    pri: ['glute_max', 'glute_med'], sec_m: ['abductors'],
    steps: ['Lie on your back with knees bent.', 'Cross one ankle over the opposite knee.', 'Pull the bottom thigh toward your chest until you feel it in the glute of the crossed leg.'],
    fig: {
      s: { ...SUPINE, A1: [140, 120], A2: [156, 158], W1: [136, 128] },
      e: { A1: [134, 112], A2: [146, 140], W1: [130, 122] },
      props: [{ k: 'mat', x: 30, w: 160 }],
    },
  },
  {
    id: 'st-butterfly', kind: 'stretch', name: 'Butterfly stretch', dose: '30–45 s', sec: 45,
    pri: ['adductors'], sec_m: ['glute_med'],
    steps: ['Sit tall and put the soles of your feet together.', 'Hold your feet and let your knees drop out to the sides.', 'Lean forward slightly from the hips to deepen it.'],
    fig: {
      v: 'front',
      s: { P: [115, 140], t: -90, A1: [111, 158], A2: [119, 158], ft1: 90, W1: [110, 152], W2: [120, 152] },
      e: { sc: { t: 0.85 }, W1: [111, 154], W2: [119, 154] },
      props: [{ k: 'mat', x: 40, w: 150 }],
    },
  },
  {
    id: 'st-calf', kind: 'stretch', name: 'Wall calf stretch', dose: '30–45 s each leg', sec: 80,
    pri: ['calves_gastroc', 'calves_soleus'], sec_m: [],
    steps: ['Hands on a wall, one foot forward and the other stepped back.', 'Keep the back leg straight and the heel on the floor.', 'Lean into the wall until you feel the calf stretch. Bend the back knee slightly to reach the lower calf.'],
    fig: {
      s: { P: [118, 88], t: -66, A1: [136, 158], A2: [70, 158], W1: [178, 64] },
      e: { P: [124, 92], t: -62 },
      props: [{ k: 'rect', x: 184, y: 0, w: 10, h: 164, rx: 0, c: 'p2' }],
    },
  },
  {
    id: 'st-chest', kind: 'stretch', name: 'Doorway chest stretch', dose: '30–45 s each side', sec: 80,
    pri: ['chest_mid', 'delt_front'], sec_m: ['biceps', 'chest_upper'],
    steps: ['Place your forearm or hand on a door frame or rack at shoulder height.', 'Step forward with the same-side foot and turn your chest away.', 'Keep your shoulder down, away from your ear.'],
    fig: {
      s: { P: [103, 80], t: -90, A1: [119, 158], A2: [95, 158], W1: ['S', -50, -2], W2: ['S', 3, 53] },
      e: { P: [105, 81], t: -89, W1: ['S', -50, 4] },
      props: [{ k: 'rect', x: 50, y: 0, w: 10, h: 164, rx: 0, c: 'p2' }],
    },
  },
  {
    id: 'st-cross-body', kind: 'stretch', name: 'Cross-body shoulder stretch', dose: '30 s each arm', sec: 60,
    pri: ['delt_rear'], sec_m: ['traps_mid', 'delt_side'],
    steps: ['Bring one straight arm across your chest.', 'Hold it just above the elbow with the other hand and pull gently.', 'Keep the shoulder down and relaxed.'],
    fig: {
      v: 'front',
      s: { P: [115, 80], t: -90, A1: [108, 158], A2: [122, 158], W2: [78, 42], W1: [100, 48] },
      e: { W2: [74, 44], W1: [97, 50] },
    },
  },
  {
    id: 'st-triceps', kind: 'stretch', name: 'Overhead triceps stretch', dose: '30 s each arm', sec: 60,
    pri: ['triceps_long'], sec_m: ['lats'],
    steps: ['Raise one arm and bend the elbow so your hand drops behind your head.', 'With the other hand, gently push the elbow back.', 'Keep your ribs down; don\'t arch your back.'],
    fig: {
      vb: [0, -20, 240, 200],
      s: { ...STAND, W1: ['S', -10, -4], W2: ['S', 4, -30] },
      e: { W1: ['S', -12, 0] },
    },
  },
  {
    id: 'st-childs-pose', kind: 'stretch', name: "Child's pose (lat stretch)", dose: '45–60 s', sec: 60,
    pri: ['lats', 'lower_back'], sec_m: ['glute_max', 'delt_rear'],
    steps: ['Kneel and sit your hips back toward your heels.', 'Walk your hands forward on the floor and let your chest sink.', 'Walk the hands to one side, then the other, to stretch each lat.'],
    fig: {
      s: { P: [74, 141], t: -12, sp: 9, h: 14, A1: [60, 158], A2: [62, 158], ft1: 180, ft2: 180, W1: [160, 160] },
      e: { P: [70, 143], t: -8, sp: 10 },
      props: [{ k: 'mat', x: 40, w: 180 }],
    },
  },
  {
    id: 'st-cobra', kind: 'stretch', name: 'Cobra stretch', dose: '20–30 s, 2×', sec: 60,
    pri: ['abs_upper', 'abs_lower'], sec_m: ['hip_flexors'],
    steps: ['Lie face down with your hands under your shoulders.', 'Press up gently, keeping your hips on the floor.', 'Stop where it feels comfortable in your lower back.'],
    fig: {
      s: { P: [100, 154], t: -16, h: -6, A1: [24, 158], A2: [26, 158], ft1: 180, ft2: 180, W1: [148, 160] },
      e: { t: -32, h: -14 },
      props: [{ k: 'mat', x: 14, w: 170 }],
    },
  },
  {
    id: 'st-side-bend', kind: 'stretch', name: 'Standing side bend', dose: '30 s each side', sec: 60,
    pri: ['obliques', 'lats'], sec_m: [],
    steps: ['Stand tall with feet hip-width apart.', 'Reach one arm overhead and lean to the opposite side.', 'Keep your hips square and breathe into the side of your ribs.'],
    fig: {
      v: 'front',
      s: { P: [115, 80], t: -86, A1: [106, 158], A2: [124, 158], W1: ['S1', 14, -50], W2: ['P2', 10, -4] },
      e: { t: -76, W1: ['S1', 30, -44] },
    },
  },
  {
    id: 'st-knees-chest', kind: 'stretch', name: 'Knees-to-chest', dose: '30–45 s', sec: 45,
    pri: ['lower_back', 'glute_max'], sec_m: ['hams_st'],
    steps: ['Lie on your back and pull both knees toward your chest.', 'Hold just below the knees and relax your lower back into the floor.', 'Rock gently side to side if it feels good.'],
    fig: {
      s: { ...SUPINE, A1: [134, 124], A2: [132, 126], ft1: -20, ft2: -20, W1: [112, 118] },
      e: { A1: [128, 120], A2: [126, 122], W1: [108, 114] },
      props: [{ k: 'mat', x: 30, w: 160 }],
    },
  },
  {
    id: 'st-neck', kind: 'stretch', name: 'Upper trap / neck stretch', dose: '20–30 s each side', sec: 50,
    pri: ['traps_upper'], sec_m: [],
    steps: ['Sit or stand tall and let one ear drop toward the shoulder.', 'Rest the hand of that side gently on your head; don\'t pull hard.', 'Reach the other hand down toward the floor.'],
    fig: {
      v: 'front',
      s: { P: [115, 80], t: -90, h: 16, A1: [108, 158], A2: [122, 158], W1: ['S1', -6, 52], W2: ['H', -4, -8] },
      e: { h: 26, W1: ['S1', -8, 53] },
    },
  },
  // ---------------- CORE (for the guided routines) ----------------
  { id: 'co-vacuum', kind: 'core', use: 'stomach-vacuum', name: 'Stomach vacuum', dose: '3 × 20 s', sec: 90, steps: ['Stand tall and breathe out through your mouth until your lungs feel empty.', 'Pull your belly button in toward your spine and hold it for 20 seconds with small breaths.', 'Take two normal breaths and repeat.'] },
  { id: 'co-dead-bug', kind: 'core', use: 'dead-bug', name: 'Dead bug', dose: '8 each side', sec: 60, steps: ['Lie on your back, arms up, hips and knees at 90°.', 'Lower the opposite arm and leg slowly while your lower back stays on the floor.', 'Return and change sides with every rep.'] },
  { id: 'co-bird-dog', kind: 'core', use: 'bird-dog', name: 'Bird dog', dose: '8 each side', sec: 70, steps: ['On hands and knees, pull your belly in so your back is flat.', 'Stretch one arm forward and the opposite leg back, level with your body.', 'Hold for 2 seconds and change sides with every rep.'] },
  { id: 'co-side-plank', kind: 'core', use: 'side-plank', name: 'Side plank', dose: '30 s each side', sec: 60, steps: ['Lie on your side, elbow under your shoulder.', 'Lift your hips until your body is one straight line.', 'Too hard? Keep the lower knee on the floor.'] },
  { id: 'co-plank', kind: 'core', use: 'plank', name: 'Plank', dose: '40 s', sec: 40, steps: ['Elbows under your shoulders, body in one straight line.', 'Squeeze your glutes and belly and keep breathing.', 'Put your knees down when your lower back starts to sink.'] },
  { id: 'co-hollow', kind: 'core', use: 'hollow-hold', name: 'Hollow hold', dose: '2 × 20 s', sec: 60, steps: ['Lie on your back and press your lower back into the floor.', 'Lift your head, shoulders and legs. Arms past your ears, or forward to make it easier.', 'Hold for 20 seconds, rest for 20 and repeat.'] },
  { id: 'co-abduction', kind: 'core', use: 'side-lying-abduction', name: 'Side leg lifts', dose: '12 each side', sec: 80, steps: ['Lie on your side in a straight line, hips stacked.', 'Lift the top leg with the toes pointing forward or a little down.', 'Lower it slowly without dropping it. Do all reps, then change sides.'] },
  { id: 'co-donkey', kind: 'core', use: 'donkey-kick', name: 'Donkey kicks', dose: '12 each leg', sec: 80, steps: ['On hands and knees, pull your belly in.', 'Push one bent leg up until the thigh is level with your back.', 'Lower it slowly. Your lower back doesn\'t move. Do all reps, then change sides.'] },
  // ---------------- MOBILITY, FLEXIBILITY, POSITIONS ----------------
  ...FLEX_MOVES,
  // ---------------- PILATES AND YOGA ----------------
  ...STUDIO_MOVES,
];

// Fill in borrowed illustrations and the muscle fields the figure engine expects.
for (const m of MOVES) {
  if (m.use) {
    const src = EX[m.use];
    m.fig = src.fig; m.pri = m.pri || src.pri; m.sec_m = m.sec_m || src.sec;
  }
  m.sec = m.sec || 45;
  m.sec_m = m.sec_m || [];
}
export const MOVE = Object.fromEntries(MOVES.map(m => [m.id, m]));

// Which drills and stretches suit each muscle group, best first.
const WARM = {
  glutes: ['wu-bridge', 'wu-band-walk', 'wu-leg-swings'],
  quads: ['wu-squat', 'wu-leg-swings'],
  hamstrings: ['wu-leg-swings', 'wu-inchworm'],
  thighs: ['wu-side-swings', 'wu-band-walk'],
  calves: ['wu-jacks', 'wu-leg-swings'],
  chest: ['wu-scap-push-up', 'wu-arm-circles'],
  back: ['wu-pull-apart', 'wu-cat-cow'],
  shoulders: ['wu-arm-circles', 'wu-pull-apart'],
  biceps: ['wu-arm-circles'],
  triceps: ['wu-arm-circles'],
  core: ['wu-cat-cow', 'wu-dead-bug'],
};
const STRETCH = {
  glutes: ['st-figure-4'],
  quads: ['st-quad', 'st-hip-flexor'],
  hamstrings: ['st-hamstring'],
  thighs: ['st-butterfly'],
  calves: ['st-calf'],
  chest: ['st-chest'],
  back: ['st-childs-pose', 'st-knees-chest'],
  shoulders: ['st-cross-body'],
  biceps: ['st-chest'],
  triceps: ['st-triceps'],
  core: ['st-cobra', 'st-side-bend'],
};
const LOWER = new Set(['glutes', 'quads', 'hamstrings', 'thighs', 'calves']);

// Muscle groups a list of workout items trains, most-worked first.
export function groupScores(items) {
  const score = {};
  const add = (m, w) => { const g = MUSCLES[m]?.group; if (g) score[g] = (score[g] || 0) + w; };
  for (const it of items) {
    const ex = EX[it.ex] && withFocus(EX[it.ex], it.focus);
    if (!ex) continue;
    ex.pri.forEach(m => add(m, 2));
    ex.sec.forEach(m => add(m, 0.6));
  }
  return Object.entries(score).sort((a, b) => b[1] - a[1]);
}

// The recommended warm-up or stretching routine for a workout.
export function routine(items, kind) {
  const groups = groupScores(items);
  if (!groups.length) return [];
  // groups that did real work (as a main target, or a lot as a helper)
  const main = groups.filter(([, s]) => s >= (kind === 'stretch' ? 1.5 : 2)).map(([g]) => g);
  const picks = [];
  const take = id => { if (id && !picks.includes(id)) picks.push(id); };
  if (kind === 'warmup') {
    if (!EX[items[0]?.ex]?.rec.cardio) take('wu-cardio');
    const lower = main.filter(g => LOWER.has(g)).length, upper = main.length - lower;
    take(lower >= upper ? 'wu-leg-swings' : 'wu-arm-circles');
    // the most-worked group gets two drills, the next ones one each
    main.slice(0, 4).forEach((g, i) => (WARM[g] || []).filter(id => !picks.includes(id)).slice(0, i === 0 ? 2 : 1).forEach(take));
    if (main.includes('core') || main.includes('back')) take('wu-cat-cow');
    return picks.slice(0, 6).map(id => MOVE[id]);
  }
  // stretch every group that was worked; the two most-worked groups get a second stretch
  main.forEach((g, i) => (STRETCH[g] || []).slice(0, i < 2 ? 2 : 1).forEach(take));
  if (items.some(it => (EX[it.ex] && withFocus(EX[it.ex], it.focus).pri.includes('traps_upper')))) take('st-neck');
  return picks.slice(0, 7).map(id => MOVE[id]);
}

export const totalMin = moves => Math.max(1, Math.round(moves.reduce((s, m) => s + m.sec, 0) / 60));
