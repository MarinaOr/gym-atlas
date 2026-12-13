// Warm-up drills and stretches, and the routine recommended for a workout's muscle groups.
import { EX, MUSCLES, withFocus } from './data.js';
import { FLEX_MOVES } from './flex.js';
import { STUDIO_MOVES } from './pilates.js';
import { patternOf } from './moves.js';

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
  {
    id: 'wu-roller-thoracic', kind: 'warmup', name: 'Upper back on the foam roller', dose: '8 slow reps', sec: 60, eq: 'roller',
    pri: ['traps_mid', 'lower_back'], sec_m: ['lats', 'abs_upper'],
    steps: ['Lie back with a foam roller across your upper back, just under the shoulder blades. Hips on the floor, knees bent.', 'Hands behind your head, elbows in. Let your upper back bend back over the roller and breathe out.', 'Come back up a little and repeat. Move the roller one hand higher halfway through. Not on the lower back.'],
    fig: {
      s: { ...SUPINE, P: [124, 152], t: 190, sp: 3, h: 6, W1: ['H', -2, -6, 'l'] },
      e: { t: 172, sp: -7, h: -8 },
      props: [{ k: 'mat', x: 30, w: 160 }, { k: 'circ', at: [100, 156.7], r: 7.3 }],
    },
  },
  { id: 'wu-squat', kind: 'warmup', use: 'bw-squat', name: 'Bodyweight squats', dose: '10 reps', sec: 45, steps: ['Feet shoulder-width, sit down and back as low as is comfortable.', 'Reach your arms forward for balance and stand back up.', 'Go a little deeper each rep.'] },
  { id: 'wu-bridge', kind: 'warmup', use: 'glute-bridge', name: 'Glute bridge (activation)', dose: '12 reps, 2 s squeeze', sec: 50, steps: ['Lie on your back, knees bent, feet flat.', 'Lift your hips and squeeze your glutes hard for 2 seconds.', 'Lower slowly. This "switches on" the glutes before heavy work.'] },
  { id: 'wu-band-walk', kind: 'warmup', use: 'band-walk', name: 'Banded side steps', dose: '10 steps each way', sec: 45, steps: ['Mini band above the knees, quarter squat.', 'Step sideways keeping tension on the band.', 'Go 10 steps one way, then back.'] },
  { id: 'wu-push-up', kind: 'warmup', use: 'push-up', name: 'Push-ups (easy)', dose: '8 reps', sec: 40, steps: ['Hands a little wider than your shoulders, on the floor or on a bench to make it easier.', 'Lower your chest slowly with your body in one line, then push back up.', 'Stop well before it gets hard: this only gets the chest, shoulders and arms ready.'] },
  { id: 'wu-donkey', kind: 'warmup', use: 'donkey-kick', name: 'Donkey kicks (activation)', dose: '10 each leg', sec: 60, steps: ['On hands and knees, pull your belly in.', 'Push one bent leg up until the thigh is level with your back, and squeeze the glute.', 'Lower slowly. Do all reps, then change legs.'] },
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
    id: 'st-roller-chest', kind: 'stretch', name: 'Chest opener on the foam roller', dose: '45–60 s', sec: 60, eq: 'roller',
    pri: ['chest_mid', 'delt_front'], sec_m: ['chest_upper', 'biceps'],
    steps: ['Lie along a long foam roller from your head to your tailbone, knees bent and feet flat.', 'Open your arms out to the sides, palms up, and let them sink toward the floor.', 'Breathe slowly into your chest. Bend the elbows if you feel tingling in the hands.'],
    fig: {
      s: { ...SUPINE, P: [124, 143], A1: [164, 158], A2: [160, 158], W1: ['S', 2, -53] },
      e: {},
      props: [{ k: 'mat', x: 22, w: 190 }],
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

// Which drills and stretches suit each muscle group, best first. Mobility drills and longer stretches (flex.js)
// are in the lists too, so the warm-up moves the joints the workout needs and the stretching reaches every big area.
const WARM = {
  glutes: ['wu-bridge', 'wu-band-walk', 'mo-90-90', 'wu-leg-swings'],
  quads: ['wu-squat', 'mo-lunge-turn', 'wu-leg-swings', 'mo-ankle-wall'],
  hamstrings: ['wu-leg-swings', 'wu-inchworm'],
  thighs: ['wu-side-swings', 'mo-cossack', 'wu-band-walk'],
  calves: ['mo-ankle-wall', 'wu-jacks'],
  chest: ['wu-scap-push-up', 'mo-open-book', 'wu-arm-circles'],
  back: ['wu-cat-cow', 'mo-thread-needle', 'wu-pull-apart', 'wu-roller-thoracic'],
  shoulders: ['wu-arm-circles', 'mo-wall-slide', 'wu-pull-apart'],
  biceps: ['wu-arm-circles'],
  triceps: ['wu-arm-circles'],
  core: ['wu-dead-bug', 'wu-cat-cow'],
};
const STRETCH = {
  glutes: ['st-figure-4', 'fl-pigeon'],
  quads: ['st-hip-flexor', 'st-quad'],
  hamstrings: ['fl-half-split', 'st-hamstring', 'fl-strap'],
  thighs: ['st-butterfly', 'fl-frog'],
  calves: ['st-calf', 'fl-down-dog'],
  chest: ['st-chest', 'st-roller-chest'],
  back: ['st-childs-pose', 'fl-twist', 'st-knees-chest'],
  shoulders: ['st-cross-body', 'mo-thread-needle'],
  biceps: ['st-chest'],
  triceps: ['st-triceps'],
  core: ['st-cobra', 'st-side-bend'],
};
// The movement of the first lifts, done with the body's own weight: it takes the place of light warm-up sets
const PREP = {
  squat: 'wu-squat', 'knee-ext': 'wu-squat', lunge: 'mo-lunge-turn', hinge: 'wu-inchworm', bridge: 'wu-bridge', kickback: 'wu-donkey',
  abduct: 'wu-band-walk', adduct: 'wu-side-swings', 'leg-curl': 'wu-leg-swings', calf: 'wu-jacks',
  'h-press': 'wu-push-up', fly: 'wu-push-up', 'v-pull': 'wu-pull-apart', row: 'wu-pull-apart', 'rear-delt': 'wu-pull-apart',
  'v-press': 'mo-wall-slide', raise: 'wu-arm-circles', triceps: 'wu-push-up',
};
const LOWER = new Set(['glutes', 'quads', 'hamstrings', 'thighs', 'calves']);

// The order of a warm-up, after the RAMP idea (Jeffreys 2007): 1 raise the pulse, 2 mobility and activation
// on the floor, 3 dynamic drills standing, 4 the movements of the first lifts with the body's own weight.
// So you go down to the floor once and come up once.
const PHASE = {
  'wu-cardio': 1, 'wu-jacks': 1,
  // on the floor: on your back, on your side, sitting, on hands and knees, in a plank, then up
  'wu-dead-bug': 2.1, 'wu-bridge': 2.1, 'wu-donkey': 2.4, 'wu-roller-thoracic': 2.1, 'mo-open-book': 2.2, 'mo-90-90': 2.3, 'wu-cat-cow': 2.4, 'mo-thread-needle': 2.4, 'wu-scap-push-up': 2.5,
  'wu-leg-swings': 3, 'wu-side-swings': 3, 'wu-arm-circles': 3, 'wu-pull-apart': 3, 'mo-wall-slide': 3, 'mo-ankle-wall': 3, 'wu-band-walk': 3, 'mo-lunge-turn': 3,
  'wu-squat': 4, 'mo-cossack': 4, 'wu-inchworm': 4, 'wu-push-up': 4.1,
};
// The order of the stretching: standing first, then kneeling or on hands and knees, sitting, face down, and lying
// on your back to end calm. You go down step by step and never have to get up again.
const POS = {
  'st-quad': 0, 'st-hamstring': 0, 'st-calf': 0, 'st-chest': 0, 'st-cross-body': 0, 'st-triceps': 0, 'st-side-bend': 0, 'st-neck': 0,
  'fl-down-dog': 1, 'st-hip-flexor': 1.2, 'fl-lizard': 1.2, 'fl-couch': 1.2, 'fl-half-split': 1.3, 'fl-frog': 1.4, 'fl-puppy': 1.5, 'mo-thread-needle': 1.5, 'st-childs-pose': 1.6,
  'fl-pigeon': 2, 'st-butterfly': 2, 'fl-seated-fold': 2, 'fl-twist': 2, 'fl-pancake': 2,
  'st-cobra': 3,
  'st-roller-chest': 4, 'st-figure-4': 4, 'fl-strap': 4, 'st-knees-chest': 4,
};
const ORDER = { warmup: id => PHASE[id] ?? 3, stretch: id => POS[id] ?? 2 };
export const POS_NAME = ['Standing', 'Kneeling', 'Sitting', 'Face down', 'Lying on your back'];
export const posOf = id => Math.floor(POS[id] ?? 2);

// Combinations: moves for one side, one after the other, then the same moves for the other side. One move
// prepares the next (the hip flexor stretch opens the hip for the half split) and you change sides only once.
// Pairs next to each other join up into a longer chain: kneeling lunge → lizard → half split → pigeon on one leg,
// then all of it on the other. chain: only joins moves that are already there, never brings its partner along.
export const COMBOS = [
  { id: 'cb-lunge-lizard', moves: ['st-hip-flexor', 'fl-lizard'], name: 'Kneeling lunge, then lizard lunge', why: 'Sink deeper from the same lunge', chain: true },
  { id: 'cb-lizard-split', moves: ['fl-lizard', 'fl-half-split'], name: 'Lizard lunge, then half split', why: 'Rock back from the lunge into the half split, the same leg in front' },
  { id: 'cb-lunge', moves: ['st-hip-flexor', 'fl-half-split'], name: 'Kneeling lunge, then half split', why: 'Front of the hip, then the back of the same leg, without getting up' },
  { id: 'cb-split-pigeon', moves: ['fl-half-split', 'fl-pigeon'], name: 'Half split, then pigeon', why: 'Bend the front leg in and lower into pigeon, the same leg', chain: true },
  { id: 'cb-wall-leg', moves: ['st-quad', 'st-calf'], name: 'Front of the thigh, then the calf', why: 'Both at the wall, the same leg' },
  { id: 'cb-arm', moves: ['st-cross-body', 'st-triceps'], name: 'Shoulder, then triceps', why: 'The same arm, then the other' },
  { id: 'cb-lying-leg', moves: ['st-figure-4', 'fl-strap'], name: 'Glute, then the back of the leg', why: 'Lying on your back, the same leg' },
  { id: 'cb-pigeon', moves: ['fl-pigeon', 'fl-twist'], name: 'Pigeon, then a seated twist', why: 'Glute, then the side of the back, the same side' },
  { id: 'cb-swings', moves: ['wu-leg-swings', 'wu-side-swings'], name: 'Leg swings front to back, then side to side', why: 'One leg, then the other' },
];
// one side after the other, so the timer says when to switch (not for moves that change sides with every rep)
const EVERY_REP = new Set(['mo-90-90', 'mo-cossack', 'wu-dead-bug', 'co-dead-bug', 'co-bird-dog']);
export const twoSided = m => /each (side|leg|way|arm)/i.test(m.dose) && !EVERY_REP.has(m.id) && !m.every;
const twoSidedM = twoSided;
// Moves in their order, then grouped: [{ moves: [m] } | { moves: [a, b, ...], combo, keys }]. own: the user's links and
// unlinks ({ 'a+b': true | false }); a link joins two moves next to each other that both have two sides, and links in a
// row make one chain. key: the link to the next move (to add it), keys: the links inside a chain (to undo it).
const pairKey = (a, b) => `${a.id}+${b.id}`;
const linked = (a, b, own) => !!b && twoSidedM(a) && twoSidedM(b) && (own[pairKey(a, b)] ?? COMBOS.some(c => c.moves[0] === a.id && c.moves[1] === b.id));
export function blocks(moves, own = {}) {
  const out = [];
  for (let i = 0; i < moves.length; i++) {
    const L = [moves[i]];
    while (linked(L[L.length - 1], moves[i + 1], own)) L.push(moves[++i]);
    const last = L[L.length - 1], nx = moves[i + 1], key = nx && twoSidedM(last) && twoSidedM(nx) ? pairKey(last, nx) : null;
    if (L.length === 1) { out.push({ moves: L, key }); continue; }
    const keys = L.slice(1).map((m, j) => pairKey(L[j], m)), auto = L.length === 2 && COMBOS.find(c => c.moves[0] === L[0].id && c.moves[1] === L[1].id);
    const own2 = keys.some(k => own[k] && !COMBOS.some(c => c.moves.join('+') === k));
    const name = auto ? auto.name : `${L.map((m, j) => (j ? m.name.toLowerCase() : m.name)).slice(0, -1).join(', ')}, then ${last.name.toLowerCase()}`;
    out.push({ moves: L, combo: { id: keys.join(','), moves: L.map(m => m.id), name, own: own2 }, keys, key });
  }
  return out;
}
// The steps the timer walks through: a combination does each move on the first side, then each on the second.
export function steps(moves, own) {
  const out = [];
  for (const b of blocks(moves, own)) {
    if (!b.combo) { out.push({ id: b.moves[0].id, sec: b.moves[0].sec }); continue; }
    for (const side of [1, 2]) for (const m of b.moves) out.push({ id: m.id, sec: Math.round(m.sec / 2), side, combo: b.combo, last: side === 2 });
  }
  return out;
}
// Sort by phase or position, and keep the moves of a combination together: after each move comes its partner, if
// it is there (the first combination in COMBOS wins), and the partner's partner after that.
function arrange(ids, kind) {
  const L = ids.map((id, i) => [id, i]).sort((x, y) => ORDER[kind](x[0]) - ORDER[kind](y[0]) || x[1] - y[1]).map(x => x[0]);
  const left = new Set(L), out = [];
  const startsChain = id => !COMBOS.some(c => c.moves[1] === id && left.has(c.moves[0]));
  while (left.size) {
    let id = L.find(x => left.has(x) && startsChain(x)) ?? L.find(x => left.has(x));
    while (id) {
      out.push(id); left.delete(id);
      id = COMBOS.find(c => c.moves[0] === id && left.has(c.moves[1]))?.moves[1];
    }
  }
  return out;
}
export const arrangeMoves = (moves, kind) => arrange(moves.map(m => m.id), kind).map(id => MOVE[id]);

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

// The recommended warm-up or stretching routine for a workout, in the order to do it.
export function routine(items, kind) {
  const groups = groupScores(items);
  if (!groups.length) return [];
  // groups that did real work (as a main target, or a lot as a helper)
  const main = groups.filter(([, s]) => s >= (kind === 'stretch' ? 1.5 : 2)).map(([g]) => g);
  const picks = [];
  const roller = items.some(it => EX[it.ex]?.eq.includes('roller'));          // the foam roller is out already
  const ok = id => MOVE[id] && (roller || MOVE[id].eq !== 'roller');
  const used = () => picks.reduce((n, id) => n + MOVE[id].sec, 0);
  // stretching stays at about 10 minutes: long holds come in only while there is time for them
  const take = id => { if (id && ok(id) && !picks.includes(id) && (kind !== 'stretch' || used() + MOVE[id].sec <= 600)) picks.push(id); };
  if (kind === 'warmup') {
    const cardio = !!EX[items[0]?.ex]?.rec.cardio;
    if (!cardio) take('wu-cardio');
    // the first two lifts, done first without weight
    items.filter(it => EX[it.ex] && !EX[it.ex].rec.cardio).slice(0, 2).forEach(it => take(PREP[patternOf(it.ex)]));
    const lower = main.filter(g => LOWER.has(g)).length, upper = main.length - lower;
    // the most-worked group gets two drills, the next ones one each
    main.slice(0, 4).forEach((g, i) => (WARM[g] || []).filter(id => ok(id) && !picks.includes(id)).slice(0, i === 0 ? 2 : 1).forEach(take));
    take(lower >= upper ? 'wu-leg-swings' : 'wu-arm-circles');
    if (lower >= upper && picks.includes('wu-leg-swings') && main.some(g => g === 'glutes' || g === 'thighs')) take('wu-side-swings');
    if (main.includes('core') || main.includes('back')) take('wu-cat-cow');
    return arrange(picks.slice(0, 7), kind).map(id => MOVE[id]);
  }
  // stretch every group that was worked; the two most-worked groups get a second stretch
  main.forEach((g, i) => (STRETCH[g] || []).filter(ok).slice(0, i < 2 ? 2 : 1).forEach(take));
  if (items.some(it => (EX[it.ex] && withFocus(EX[it.ex], it.focus).pri.includes('traps_upper')))) take('st-neck');
  // a combination's partner comes along when there is room
  for (const c of COMBOS) if (!c.chain && picks.includes(c.moves[0]) && !picks.includes(c.moves[1]) && picks.length < 7 && MOVE[c.moves[1]].kind !== 'warmup') take(c.moves[1]);
  return arrange(picks.slice(0, 8), kind).map(id => MOVE[id]);
}

export const totalMin = moves => Math.max(1, Math.round(moves.reduce((s, m) => s + m.sec, 0) / 60));
