// Mobility drills, flexibility stretches and cool positions. Each move brings its own 3D pose (d3, see D.body in body3d.js).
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

const MOBILITY = [
  {
    id: 'mo-90-90', name: '90/90 hip switches', area: 'hips', dose: '8 each side', sec: 70, reps: true, pri: ['glute_med', 'adductors'], sec_m: ['hip_flexors'],
    steps: ['Sit with your knees bent, feet wide and hands on the floor behind you.', 'Let both knees fall to one side until they touch the floor, or as far as they go.', 'Lift them and go to the other side. Keep your chest tall and your feet in place.'],
    d3: { body: { at: [0, 0, 0.11], up: [0, 0.9, 1], flex: 24, tw: [-5, 5], nod: 4, down: 1 }, legs: { at: [0.27, -0.5, 0.07], pt: 24 }, leg1: { kdir: swing(-1) }, leg2: { kdir: swing(1) }, arms: { ...FLAT, hand: [0.23, 0.38, 0.02], fingers: [0.5, 1, 0], pole: [0.4, 1, 0] }, extra: mat(-0.7, 0.5, 1), yaw: 28, pitch: 16, sec: 5 },
  },
  {
    id: 'mo-squat-hold', name: 'Deep squat hold', area: 'hips', dose: '30–60 s', sec: 50, pri: ['adductors', 'glute_max'], sec_m: ['calves_soleus', 'quad_vm'],
    steps: ['Stand a bit wider than your shoulders, toes turned out.', 'Sink as low as you can with your heels on the floor. Hold on to something if you need to.', 'Press your knees out with your elbows and lengthen your back.'],
    d3: { body: { at: [[0, 0.02, 0.83], [0, 0.2, 0.28]], up: [[0, 0, 1], [0, -0.5, 1]], flex: [0, 14], nod: [0, -18] }, legs: { at: [0.23, 0, 0.07], kpole: [0.62, -1, 0.1], foot: [0.42, -1, 0] }, arms: { hand: [[0.014, -0.24, 1.12], [0.014, -0.3, 0.62]], h: 'flat', fingers: [0, -0.35, 1], palm: [-1, 0, 0], pole: [1, 0.1, -0.5] }, yaw: 30, sec: 5 },
  },
  {
    id: 'mo-lunge-turn', name: 'Lunge with a turn', area: 'hips', dose: '5 each side', sec: 80, reps: true, pri: ['hip_flexors', 'obliques'], sec_m: ['hams_st', 'traps_mid'],
    steps: ['Take a long step into a deep lunge and put both hands on the floor inside your front foot.', 'Turn your chest toward the front leg and reach that arm up to the ceiling.', 'Follow your hand with your eyes, come back down and repeat. Then change sides.'],
    d3: { body: { at: [0, 0.1, 0.36], up: [0, -1, 0.16], flex: [12, 0], tw: [0, -78], nod: -14, turn: [0, -20] }, leg1: { at: [0.25, -0.36, 0.07], foot: [0.1, -1, 0], kpole: [0.4, -1, 0.5] }, leg2: { at: [0.09, 0.82, 0.13], kpole: [0, 0, -1], foot: [0, -0.62, -0.78], footUp: [0, -0.78, 0.62] }, arm2: { ...FLAT, hand: [0.1, -0.4, 0.02], pole: [0.3, 1, 0] }, arm1: { hand: [[-0.02, -0.5, 0.085], [0.3, -0.78, 0.5], [0.17, -0.36, 1.1]], ...OPEN, curl: 0.05, pole: [0.2, 1, 0.1] }, yaw: 62, pitch: 12, sec: 4.6 },
  },
  {
    id: 'mo-open-book', name: 'Open book', area: 'spine', dose: '6 each side', sec: 80, reps: true, pri: ['obliques', 'chest_mid'], sec_m: ['traps_mid'],
    steps: ['Lie on your side with hips and knees bent and both arms straight in front of you.', 'Lift the top arm and open it like the page of a book, turning your upper back.', 'Let your head follow the hand. Keep your knees together on the floor.'],
    d3: { body: { at: [0, 0, 0.16], up: [1, 0, 0], fr: F, tw: [0, -78], turn: [0, -14], down: 1 }, leg1: { j: [88, -12, 0, 88], pt: 20 }, leg2: { j: [88, 0, 0, 88], pt: 20 }, arm2: { hand: [0.44, -0.46, 0.06], ...OPEN, pole: [-0.2, -0.2, 1] }, arm1: { sweep: { az: [96, -4], el: 0, ext: 0.96 }, ...OPEN }, extra: all(mat(-0.62, 0.5, 1.7, 0.25), ({ box }) => { box([0.72, 0.02, 0.055], [0.26, 0.36, 0.11], 'foam', 0.045).hold = true; }), yaw: 8, pitch: 26, sec: 5 },
  },
  {
    id: 'mo-thread-needle', name: 'Thread the needle', area: 'spine', dose: '6 each side', sec: 80, reps: true, pri: ['traps_mid', 'delt_rear'], sec_m: ['obliques'],
    steps: ['Start on hands and knees.', 'Open one arm up to the ceiling and look at your hand.', 'Then slide it under your body until that shoulder and the side of your head rest on the floor.'],
    d3: { body: { at: [0, 0.2, 0.44], up: [[0, -1, 0.04], [0, -1, -0.3]], tw: [-64, 46], flex: [0, 10], turn: [-16, 20] }, legs: { at: [0.1, 0.62, 0.06], ...KNEES }, arm2: { ...FLAT, hand: [0.2, -0.36, 0.02], pole: [1, 0.5, 0.2] }, arm1: { hand: [[0.3, -0.26, 0.98], [0.5, -0.4, 0.5], [0.1, -0.24, 0.14], [-0.42, -0.2, 0.05]], ...OPEN, pole: [0.5, 0.6, 0.2] }, extra: mat(-0.62, 0.8, 0.9), yaw: 40, pitch: 14, sec: 5 },
  },
  {
    id: 'mo-roll-down', name: 'Standing roll-down', area: 'spine', dose: '6 slow reps', sec: 60, reps: true, pri: ['lower_back', 'hams_st'], sec_m: ['abs_upper'],
    steps: ['Stand tall with your feet hip-width apart.', 'Tuck your chin and roll down one vertebra at a time, letting your arms hang.', 'Stop when you feel the back of your legs, breathe, and roll up slowly the same way.'],
    d3: { body: { at: [[0, 0.02, 0.87], [0, 0.08, 0.85]], up: [[0, 0, 1], [0, -0.35, 1], [0, -1, 0.1]], flex: k => 78 * Math.sin(Math.min(1, k * 1.35) * Math.PI / 2), nod: [0, 26] }, legs: { at: [0.1, 0.02, 0.07], foot: [0.1, -1, 0], kpole: F }, arms: { hand: [[0.26, 0, 0.84], [0.18, -0.34, 0.55], [0.12, -0.14, 0.1]], ...OPEN, pole: [0.4, 1, 0] }, yaw: 70, sec: 6 },
  },
  {
    id: 'mo-ankle-wall', name: 'Knee to wall', area: 'ankles', dose: '10 each side', sec: 70, reps: true, pri: ['calves_soleus'], sec_m: ['calves_gastroc'],
    steps: ['Kneel facing a wall with one foot about a hand away from it.', 'Push the knee forward until it touches the wall. The heel stays on the floor.', 'Too easy? Move the foot back a little. Keep the knee in line with your toes.'],
    d3: { body: { at: [[0, 0.07, 0.45], [0, -0.07, 0.41]], up: [[0, -0.16, 1], [0, -0.06, 1]] }, leg1: { at: [0.1, -0.26, 0.07], foot: [0.02, -1, 0], kpole: [0.05, -1, 0.3] }, leg2: { at: [0.1, 0.5, 0.06], ...KNEES }, arms: { h: 'flat', hand: [0.17, -0.505, 0.98], fingers: U, palm: F, pole: [0.5, 0.4, -1] }, extra: all(mat(-0.5, 0.75, 0.6), wall(-0.52, 0.9, 1.3)), yaw: 100, pitch: 10, sec: 3.6 },
  },
  {
    id: 'mo-pass-through', name: 'Shoulder pass-through', area: 'shoulders', dose: '10 slow reps', sec: 60, reps: true, pri: ['delt_front', 'chest_upper'], sec_m: ['delt_rear', 'lats'],
    steps: ['Hold a stick, towel or band with your hands very wide.', 'Lift it over your head with straight arms and take it behind you.', 'Go back the same way. Bring the hands closer only when it feels easy.'],
    d3: { body: { at: [0, 0.02, 0.87] }, legs: { at: [0.12, 0.02, 0.07], foot: [0.15, -1, 0], kpole: F }, arms: { hand: k => { const a = rad(-58 + 270 * k); return [0.47, 0.045 - Math.cos(a) * 0.375, 1.33 + 0.07 * Math.max(0, Math.sin(a)) + Math.sin(a) * 0.375]; }, h: 'pro', curl: 1, r: 0.0125, pole: k => { const a = rad(-58 + 270 * k); return [0.15, Math.sin(a), Math.cos(a) - 0.6]; } }, extra: stick, yaw: 48, pitch: 8, sec: 5 },
  },
  {
    id: 'mo-wall-slide', name: 'Wall slides', area: 'shoulders', dose: '10 slow reps', sec: 60, reps: true, pri: ['traps_mid', 'delt_side'], sec_m: ['delt_front'],
    steps: ['Stand with your back and head against a wall, feet a small step away.', 'Put your elbows and the back of your hands on the wall, like a goalpost.', 'Slide them up as far as they stay on the wall, then down. Keep your ribs down.'],
    d3: { body: { at: [0, 0.02, 0.83], up: [0, 0.02, 1] }, legs: { at: [0.12, -0.18, 0.07], foot: [0.12, -1, 0], kpole: F }, arms: { hand: [[0.4, 0.075, 1.49], [0.2, 0.075, 1.78]], h: 'flat', fingers: [[0.1, 0, 1], [0, 0, 1]], palm: F, pole: [[1, 0.14, -0.9], [1, 0.1, -0.3]] }, extra: wall(0.135, 1.2, 1.95), yaw: 24, pitch: 6, sec: 4.4 },
  },
  {
    id: 'mo-cossack', name: 'Cossack squat', area: 'hips', dose: '6 each side', sec: 70, reps: true, pri: ['adductors', 'glute_max'], sec_m: ['quad_vm', 'hams_st'],
    steps: ['Stand with your feet very wide.', 'Sit down over one leg with its heel on the floor. The other leg stays straight with the toes up.', 'Push back up and go to the other side. Hold on to something if you lose your balance.'],
    d3: { body: { at: [[0, 0.04, 0.72], [-0.36, 0.14, 0.31]], up: [[0, -0.05, 1], [0.05, -0.5, 1]], flex: [0, 12], nod: [0, -16] }, leg1: { at: [0.5, 0, 0.07], foot: [0.45, -1, 0], kpole: [[0.6, -1, 0], [0.75, -1, 0.1]] }, leg2: { at: [0.5, 0, 0.07], kpole: [[0.4, -1, 0], [0.1, -0.6, 1]], foot: [[0.45, -1, 0], [0.45, -0.62, 0.65]], footUp: [[0, 0, 1], [0.62, 0.6, 0.5]] }, arms: { h: 'flat', fingers: [0, -0.5, 1], palm: [-1, 0, 0], pole: [1, 0.1, -0.5] }, arm1: { hand: [[0.014, -0.24, 1.02], [0.35, -0.36, 0.68]] }, arm2: { hand: [[0.014, -0.24, 1.02], [-0.322, -0.36, 0.68]] }, yaw: 14, pitch: 10, sec: 4.6 },
  },
];

const FLEX = [
  {
    id: 'fl-pigeon', name: 'Pigeon', area: 'hips', dose: '60 s each side', sec: 130, pri: ['glute_max', 'glute_med'], sec_m: ['hip_flexors'],
    steps: ['Bring one knee forward on the floor with the shin across in front of you. The other leg is straight behind.', 'Keep your hips level. Put a cushion under the front hip if it doesn\'t reach the floor.', 'Walk your hands forward and fold over the front leg.'],
    easier: 'Do the lying figure-4 stretch instead.', care: 'You should feel it in the glute, not in the knee. Bring the front heel closer to you if the knee hurts.',
    d3: { body: { at: [0, 0.02, 0.15], up: [[0, 0.02, 1], [0, -1, 0.44]], flex: [-8, 16], nod: [0, 4], down: 1 }, leg1: { at: [-0.1, -0.4, 0.06], kpole: [1, -0.35, 0], pt: 40 }, leg2: { at: [0.1, 0.81, 0.06], kpole: [0, 0, -1], pt: 80 }, arms: { ...FLAT, hand: [[0.38, -0.1, 0.18], [0.36, -0.5, 0.2], [0.2, -0.88, 0.02]], pole: [1, 0.6, 0.3] }, extra: all(mat(-0.95, 1, 0.9), block(-0.39, -0.08, 0.16), block(0.39, -0.08, 0.16)), yaw: 52, pitch: 18, sec: 6 },
  },
  {
    id: 'fl-couch', name: 'Couch stretch', area: 'hips', dose: '60 s each side', sec: 130, pri: ['hip_flexors', 'quad_rf'], sec_m: ['quad_vl'],
    steps: ['Kneel with your back to a wall or a sofa, one knee close to it and the shin up against it.', 'Put the other foot flat in front of you.', 'Squeeze the glute of the kneeling leg and slowly lift your chest until you are upright.'],
    easier: 'Move the knee away from the wall, or keep your hands on the floor.', care: 'Put a cushion under the knee. Don\'t arch your lower back.',
    d3: { body: { at: [[0, -0.02, 0.4], [0, 0, 0.43]], up: [[0, -1, 0.16], [0, 0.02, 1]], flex: [6, -8], nod: [-14, 0] }, leg2: { at: [0.1, 0.185, 0.47], kpole: [0, -0.4, -1], pt: 60 }, leg1: { at: [0.22, -0.43, 0.07], foot: [0.12, -1, 0], kpole: [0.36, -1, 1] }, arms: { pole: [0.5, 1, 0.3] }, arm1: { hand: [[0.28, -0.36, 0.02], [0.31, -0.42, 0.5], [0.2, -0.24, 0.575]], h: 'flat', fingers: [0, -1, -0.1], palm: [0, 0, -1] }, arm2: { hand: [[0.1, -0.38, 0.02], [0.16, -0.5, 0.3], [0.185, -0.04, 0.5]], h: 'flat', fingers: [[-0.1, -1, 0], [0, -0.9, -0.6], [0, -0.5, -1]], palm: [[0, 0, -1], [-0.6, 0, -0.6], [-1, 0, 0]] }, extra: all(mat(-0.6, 0.27, 0.7), wall(0.28, 0.9, 1.1)), yaw: 68, pitch: 12, sec: 6 },
  },
  {
    id: 'fl-half-split', name: 'Half split', area: 'legs', dose: '60 s each side', sec: 130, pri: ['hams_st', 'hams_bf'], sec_m: ['calves_gastroc'],
    steps: ['From a kneeling lunge, move your hips back over the back knee.', 'Straighten the front leg with the heel on the floor and the toes up.', 'Fold forward from your hips with a long back. Hands on the floor or on two blocks.'],
    easier: 'Keep a small bend in the front knee.', care: 'A pull in the back of the thigh is fine. Sharp pain near the sit bone is not.',
    d3: { body: { at: [0, 0.12, 0.45], up: [[0, -0.25, 1], [0, -1, 0.3]], flex: [0, 16], nod: [0, -6] }, leg1: { at: [0.09, -0.56, 0.075], kpole: [0.05, -0.3, 1], pt: -8 }, leg2: { at: [0.1, 0.52, 0.06], ...KNEES }, arms: { ...FLAT, hand: [[0.24, -0.16, 0.42], [0.23, -0.42, 0.02]], pole: [0.8, 1, 0.1] }, extra: mat(-0.75, 0.8, 0.8), yaw: 66, pitch: 12, sec: 6 },
  },
  {
    id: 'fl-lizard', name: 'Lizard lunge', area: 'hips', dose: '60 s each side', sec: 130, pri: ['hip_flexors', 'adductors'], sec_m: ['glute_max', 'hams_st'],
    steps: ['Take a long lunge with both hands on the floor inside the front foot.', 'Lower the back knee to the floor and let your hips sink forward.', 'If it feels good, come down onto your forearms.'],
    easier: 'Stay on your hands, or put them on two blocks.', care: 'The front heel stays on the floor and the knee points the same way as the toes.',
    d3: { body: { at: [[0, 0.08, 0.38], [0, 0, 0.27]], up: [[0, -1, 0.3], [0, -1, 0.15]], flex: [0, 8], nod: -12 }, leg1: { at: [0.25, -0.34, 0.07], foot: [0.3, -1, 0], kpole: [0.45, -1, 1] }, leg2: { at: [[0.1, 0.78, 0.06], [0.1, 0.76, 0.06]], kpole: [0, 0, -1], pt: 80 }, arms: { ...FLAT, hand: [[0.12, -0.44, 0.02], [0.12, -0.68, 0.02]], pole: [[0.2, 1, 0], [0.1, 0.4, -1]] }, extra: mat(-0.85, 1, 0.9), yaw: 60, pitch: 14, sec: 6 },
  },
  {
    id: 'fl-frog', name: 'Frog stretch', area: 'hips', dose: '60–90 s', sec: 90, pri: ['adductors'], sec_m: ['glute_med'],
    steps: ['Start on hands and knees on something soft. Slide your knees wide apart.', 'Keep your shins parallel and turn your feet out.', 'Come down onto your forearms and gently push your hips back toward your heels.'],
    easier: 'Keep the knees closer and stay on your hands.', care: 'Slide out slowly. You should feel the inside of the thighs, never the knees.',
    d3: { body: { at: [[0, 0.06, 0.38], [0, 0.12, 0.25]], up: [[0, -1, 0.04], [0, -1, 0.2]], flex: 4, nod: -18 }, legs: { at: [[0.3, 0.48, 0.06], [0.44, 0.5, 0.06]], kpole: [1, -0.5, -0.6], foot: [1, 0.2, 0], footUp: [0, -1, 0.1] }, arms: { ...FLAT, hand: [[0.17, -0.46, 0.02], [0.14, -0.6, 0.02]], pole: [[0.2, 1, 0], [0.2, 0.3, -1]] }, extra: mat(-0.75, 0.7, 1.3), yaw: 24, pitch: 24, sec: 6 },
  },
  {
    id: 'fl-pancake', name: 'Pancake (straddle fold)', area: 'legs', dose: '60–90 s', sec: 90, pri: ['adductors', 'hams_st'], sec_m: ['hams_bf', 'lower_back'],
    steps: ['Sit with your legs wide apart, knees and toes pointing to the ceiling.', 'Sit on a cushion if your lower back rounds.', 'Tilt your hips and walk your hands forward. Lead with your chest, not with your head.'],
    easier: 'Bend the knees a little and keep your hands behind you.', care: 'Keep the kneecaps up. Don\'t bounce.',
    d3: { body: { at: [0, 0, 0.1], up: [[0, -0.7, 1], [0, -1, 0.34]], flex: [6, 12], nod: [0, -14], down: 1 }, legs: { at: [0.75, -0.42, 0.06], kpole: U, pt: 14 }, arms: { ...FLAT, hand: [[0.16, -0.4, 0.02], [0.2, -0.86, 0.02]], pole: [1, 0.4, 0.2] }, extra: mat(-1, 0.35, 1.6), yaw: 24, pitch: 22, sec: 6 },
  },
  {
    id: 'fl-seated-fold', name: 'Seated forward fold', area: 'legs', dose: '60 s', sec: 60, pri: ['hams_st', 'hams_bf'], sec_m: ['lower_back', 'calves_gastroc'],
    steps: ['Sit with your legs straight in front of you.', 'Reach up, then fold forward from your hips.', 'Hold your shins, ankles or feet and relax a little more each time you breathe out.'],
    easier: 'Bend your knees or loop a towel around your feet.', care: 'Fold from the hips. A round back with straight arms pulls on the lower back.',
    d3: { body: { at: [0, 0, 0.1], up: [[0, 0.04, 1], [0, -1, 0.62]], flex: [0, 18], nod: [0, 12], down: 1 }, legs: { at: [0.07, -0.795, 0.06], kpole: U, pt: 4 }, arms: { hand: [[0.2, -0.06, 1.1], [0.22, -0.56, 0.66], [0.13, -0.8, 0.12]], h: 0, curl: 0.3, pole: [1, 0.5, 0] }, extra: mat(-1, 0.35, 0.7), yaw: 62, pitch: 14, sec: 6 },
  },
  {
    id: 'fl-strap', name: 'Lying leg stretch with a strap', area: 'legs', dose: '60 s each side', sec: 130, pri: ['hams_bf', 'hams_st'], sec_m: ['calves_gastroc'],
    steps: ['Lie on your back and loop a strap, belt or towel around one foot.', 'Keep both legs straight and pull the leg toward you.', 'Relax your shoulders. The other leg and your hips stay on the floor.'],
    easier: 'Bend the leg on the floor.', care: 'Pull slowly and stop at a mild stretch.',
    d3: { body: { at: [0, 0, 0.1], up: [0, 1, 0], fr: U, down: 1 }, leg1: { j: [[38, 0, 0, 2], [98, 0, 0, 2]], pt: 0 }, leg2: { j: [0, 2, 0, 1], pt: 30 }, arms: { hand: [[0.07, 0.1, 0.4], [0.06, 0.2, 0.46]], h: 0, curl: 1, r: 0.01, pole: [1, 0.1, -0.5] }, extra: all(mat(-0.95, 0.95, 0.7), strap), yaw: 74, pitch: 12, sec: 6 },
  },
  {
    id: 'fl-down-dog', name: 'Downward dog', area: 'legs', dose: '45–60 s', sec: 60, pri: ['calves_gastroc', 'hams_st', 'lats'], sec_m: ['delt_front'],
    steps: ['From hands and knees, tuck your toes and lift your hips up and back.', 'Push the floor away and bring your chest toward your legs.', 'Press your heels toward the floor, one at a time if they don\'t reach.'],
    easier: 'Keep your knees bent and your back long.', care: 'Spread your fingers and press the whole hand down to protect your wrists.',
    d3: { body: { at: [[0, 0.145, 0.45], [0, 0.02, 0.72]], up: [[0, -1, 0.08], [0, -0.7, -0.7]], flex: [4, -6], nod: [-10, 8] }, legs: { at: [[0.1, 0.56, 0.11], [0.1, 0.5, 0.1]], kpole: [0, -1, -0.2], foot: [[0, -0.6, -0.8], [0, -1, -0.32]], footUp: [[0, -0.8, 0.6], [0, -0.32, 1]] }, arms: { ...FLAT, hand: [0.2, -0.62, 0.02], pole: [[0.6, 1, 0.2], [1, 0.5, 0]] }, extra: mat(-0.85, 0.75, 0.7), yaw: 72, pitch: 8, sec: 5 },
  },
  {
    id: 'fl-twist', name: 'Seated twist', area: 'spine', dose: '45 s each side', sec: 95, pri: ['obliques', 'glute_med'], sec_m: ['lower_back'],
    steps: ['Sit with one leg straight. Put the other foot on the floor on the outside of that leg.', 'Sit tall and turn your chest toward the bent knee.', 'Put your elbow on the outside of the knee. Grow taller when you breathe in, turn when you breathe out.'],
    easier: 'Hug the knee instead of using your elbow.', care: 'Turn from your upper back and keep both sit bones on the floor.',
    d3: { body: { at: [0, 0, 0.1], up: U, tw: [0, -58], turn: [0, -24], down: 1 }, leg1: { at: [-0.22, -0.3, 0.07], kpole: [-0.1, -0.5, 1], foot: F }, leg2: { at: [0.05, -0.795, 0.06], kpole: U, pt: 10 }, arm1: { ...FLAT, lift: -16, hand: [[0.2, 0.06, 0.02], [0.12, 0.18, 0.02]], fingers: [0.4, 1, 0], pole: [0.5, 1, 0.2] }, arm2: { hand: [[-0.02, -0.4, 0.52], [-0.14, -0.4, 0.42]], ...OPEN, pole: [1, -0.4, -0.2] }, extra: mat(-1, 0.45, 0.75), yaw: 40, pitch: 14, sec: 6 },
  },
  {
    id: 'fl-puppy', name: 'Puppy pose', area: 'shoulders', dose: '45–60 s', sec: 60, pri: ['lats', 'chest_upper'], sec_m: ['abs_upper', 'delt_front'],
    steps: ['Start on hands and knees and walk your hands forward.', 'Keep your hips above your knees and let your chest melt toward the floor.', 'Straight arms, forehead or chin on the floor.'],
    easier: 'Put your hands or elbows on a bench or chair.', care: 'Stop if you feel pinching on top of the shoulder.',
    d3: { body: { at: [[0, 0.2, 0.45], [0, 0.18, 0.45]], up: [[0, -1, 0], [0, -0.82, -0.62]], flex: [0, -22], nod: [0, -18] }, legs: { at: [0.11, 0.62, 0.06], ...KNEES }, arms: { ...FLAT, hand: [[0.2, -0.32, 0.02], [0.2, -0.735, 0.02]], pole: [1, 0.4, 0.6] }, extra: mat(-1, 0.85, 0.7), yaw: 70, pitch: 12, sec: 6 },
  },
  {
    id: 'fl-table', name: 'Reverse tabletop', area: 'shoulders', dose: '5 × 10 s', sec: 70, pri: ['chest_upper', 'delt_front'], sec_m: ['glute_max', 'hip_flexors', 'biceps'],
    steps: ['Sit with your knees bent, feet flat and hands behind you, fingers toward your feet.', 'Push through your hands and heels and lift your hips to shoulder height.', 'Squeeze your glutes and open your chest. Lower slowly and repeat.'],
    easier: 'Lift your hips only halfway.', care: 'Turn your fingers out or back if your wrists or shoulders complain.',
    d3: { body: { at: [[0, 0.04, 0.14], [0, -0.02, 0.47]], up: [[0, 0.95, 1], [0, 1, -0.02]], flex: [12, -6], nod: [14, 0] }, legs: { at: [0.12, -0.42, 0.07], foot: [0.06, -1, 0], kpole: [0.05, -0.6, 1] }, arms: { ...FLAT, hand: [0.2, 0.44, 0.02], pole: [0.4, 1, 0] }, extra: mat(-0.65, 0.75, 0.7), yaw: 72, pitch: 10, sec: 5 },
  },
  {
    id: 'fl-wrist', name: 'Wrist stretch on the floor', area: 'wrists', dose: '10 slow reps', sec: 50, reps: true, pri: ['forearms'], sec_m: [],
    steps: ['On hands and knees, put your hands flat under your shoulders with the fingers forward.', 'Rock forward until your shoulders are in front of your fingers, then back.', 'Repeat with the fingers pointing to the sides. Do this before crow, handstand and bridge.'],
    easier: 'Put less weight on your hands by sitting back.', care: 'Stay in a range without pain.',
    d3: { body: { at: [[0, 0.24, 0.44], [0, 0.06, 0.43]], up: [0, -1, 0.04], nod: -10 }, legs: { at: [0.1, 0.62, 0.06], ...KNEES }, arms: { ...FLAT, hand: [0.18, -0.26, 0.02], pole: [0.2, 1, 0] }, extra: mat(-0.6, 0.85, 0.7), yaw: 70, pitch: 12, sec: 4 },
  },
];

// way: what to practise on the way to the position, easiest first ('x:' = an exercise)
const POSES = [
  {
    id: 'po-tree', name: 'Tree', level: 1, weeks: '1–2 weeks', dose: '30 s each side', sec: 70, pri: ['glute_med', 'calves_soleus'], sec_m: ['adductors', 'abs_upper'],
    steps: ['Stand on one leg and look at a fixed point.', 'Put the other foot on the inside of your thigh or calf, never on the knee. Turn the knee out.', 'Press foot and leg against each other, then lift your arms overhead. Keep your hands at your chest if that is steadier.'],
    way: ['mo-90-90', 'st-butterfly'], care: 'Stand next to a wall the first times.',
    d3: { body: { at: [[0, 0.02, 0.87], [0.045, 0.02, 0.868]], up: U }, leg1: { at: [[0.11, 0.02, 0.07], [0.16, -0.16, 0.3], [0.014, -0.01, 0.58]], kpole: [[0, -1, 0], [1, -0.6, 0.1]], foot: [[0.1, -1, 0], [0.15, -0.5, -1]], footUp: [[0, 0, 1], [1, 0, 0.2]] }, leg2: { at: [0.09, 0.02, 0.07], foot: [0.06, -1, 0], kpole: F }, arms: { h: 'flat', fingers: U, palm: [-1, 0, 0], pole: [1, 0.1, -0.3] }, arm1: { hand: [[0.014, -0.24, 1.12], [-0.01, -0.34, 1.5], [-0.03, 0, 1.83]] }, arm2: { hand: [[0.014, -0.24, 1.12], [0.04, -0.34, 1.5], [0.06, 0, 1.83]] }, yaw: 16, sec: 6 },
  },
  {
    id: 'po-boat', name: 'Boat', level: 1, weeks: '2–4 weeks', dose: '3 × 20 s', sec: 90, pri: ['abs_upper', 'hip_flexors'], sec_m: ['quad_rf', 'abs_lower'],
    steps: ['Sit with your knees bent and lean back with a straight back until your feet get light.', 'Lift your shins until they are level with the floor and reach your arms forward.', 'Straighten your legs into a V without rounding your back.'],
    way: ['fl-seated-fold', 'x:hollow-hold', 'x:dead-bug'], care: 'Bend your knees again as soon as your back starts to round.',
    d3: { body: { at: [0, 0, 0.1], up: [[0, 0.42, 1], [0, 0.6, 0.9]], flex: [6, 4], nod: 6, down: 1 }, legs: { j: [[104, 0, 0, 96], [112, 0, 0, 2]], pt: [10, 45] }, arms: { sweep: { az: 92, el: [-8, -14], ext: 0.97 }, ...OPEN }, extra: mat(-0.7, 0.5, 0.7), yaw: 66, pitch: 10, sec: 5 },
  },
  {
    id: 'po-warrior-3', name: 'Warrior 3', level: 1, weeks: '2–4 weeks', dose: '20 s each side', sec: 60, pri: ['glute_max', 'hams_bf'], sec_m: ['glute_med', 'lower_back', 'calves_soleus'],
    steps: ['Stand on one leg with a soft knee.', 'Tip forward from the hip while the other leg lifts behind you. Body and leg move like a seesaw.', 'Make one long line from your fingertips to your heel. Both hip bones face the floor.'],
    way: ['po-tree', 'fl-half-split', 'x:single-leg-rdl'], care: 'Keep your arms by your sides, or touch a wall, until you are steady.',
    d3: { body: { at: [[0, 0.02, 0.87], [0.05, 0.06, 0.84]], up: [[0, 0, 1], [0, -0.75, 0.8], [0, -1, 0.05]], flex: [0, -4], nod: [0, -22] }, leg2: { at: [0.09, 0.02, 0.07], foot: [0.04, -1, 0], kpole: F }, leg1: { j: [[4, 2, 0, 4], [-4, -2, 0, 2]], pt: [0, 10] }, arms: { sweep: { az: [60, 78], el: [-72, 76], ext: 0.98 }, ...OPEN }, yaw: 66, sec: 5 },
  },
  {
    id: 'po-camel', name: 'Camel', level: 2, weeks: '3–6 weeks', dose: '3 × 20 s', sec: 90, pri: ['abs_upper', 'hip_flexors'], sec_m: ['quad_rf', 'chest_upper', 'lower_back'],
    steps: ['Kneel with your knees hip-width apart and your hands on your lower back.', 'Squeeze your glutes, push your hips forward and lift your chest up and back.', 'If you can, put your hands on your heels. Keep your hips above your knees.'],
    way: ['st-cobra', 'fl-couch', 'fl-puppy', 'fl-table'], care: 'Bend in the upper back, not only in the lower back. Come up slowly with your hands on your hips.',
    d3: { body: { at: [[0, 0, 0.45], [0, -0.04, 0.44]], up: [[0, 0, 1], [0, 0.18, 1]], flex: [0, -82], nod: [0, -22] }, legs: { at: [0.1, 0.42, 0.06], ...KNEES }, arms: { hand: [[0.13, 0.1, 0.56], [0.2, 0.3, 0.4], [0.13, 0.45, 0.13]], h: 'flat', fingers: [[0, 0.2, -1], [0, 0.6, -0.8]], palm: [[0, -1, 0], [0, -0.3, -1]], pole: [0.5, 1, 0.2] }, extra: mat(-0.4, 0.7, 0.6), yaw: 72, pitch: 8, sec: 6 },
  },
  {
    id: 'po-bow', name: 'Bow', level: 2, weeks: '3–6 weeks', dose: '3 × 15 s', sec: 80, pri: ['lower_back', 'glute_max'], sec_m: ['quad_rf', 'chest_upper', 'delt_front'],
    steps: ['Lie face down, bend your knees and hold your ankles.', 'Kick your feet back into your hands. Your chest and thighs lift together.', 'Keep your knees hip-width apart and breathe.'],
    way: ['st-cobra', 'st-quad', 'fl-couch', 'fl-table'], care: 'Skip it if your lower back hurts. Lift only as high as it feels good.',
    d3: { body: { at: [0, 0, 0.1], up: [[0, -1, 0.02], [0, -1, 0.3]], fr: [[0, 0, -1], [0, -0.3, -1]], flex: [-20, -50], nod: [-4, -14], down: 1 }, legs: { j: [[-4, 12, 0, 136], [-38, 10, 0, 102]], pt: 40 }, arms: { on: ['calf_*', 0.95, [0.05, 0, 0]], h: 0, curl: 0.7, pole: [0.5, 0, 1] }, extra: mat(-0.85, 0.7, 0.7), yaw: 72, pitch: 10, sec: 5 },
  },
  {
    id: 'po-dancer', name: 'Dancer', level: 2, weeks: '4–8 weeks', dose: '20 s each side', sec: 60, pri: ['quad_rf', 'hip_flexors', 'glute_max'], sec_m: ['delt_front', 'lower_back', 'glute_med'],
    steps: ['Stand on one leg and hold the other foot behind you.', 'Reach the free arm forward.', 'Push the foot back into your hand. The leg lifts and your chest stays open.'],
    way: ['st-quad', 'fl-couch', 'po-tree', 'po-warrior-3'], care: 'Keep a hand on a wall at first. Don\'t let the hip roll open.',
    d3: { body: { at: [[0.02, 0.02, 0.868], [0.05, 0.05, 0.86]], up: [[0, 0.02, 1], [0, -0.75, 1]], flex: [-10, -36], nod: [4, -8] }, leg2: { at: [0.09, 0.02, 0.07], foot: [0.04, -1, 0], kpole: F }, leg1: { j: [[-14, 4, 0, 140], [-40, 5, 0, 118], [-56, 6, 0, 88]], pt: 45 }, arm1: { on: ['foot_*', 0, [0.17, -0.05, 0.1]], h: 0, curl: 0.6, pole: [0.6, 0.3, 0.2] }, arm2: { sweep: { az: [60, 88], el: [-60, 34], ext: 0.97 }, ...OPEN }, yaw: 66, sec: 5 },
  },
  {
    id: 'po-crow', name: 'Crow', level: 2, weeks: '3–8 weeks', dose: '5 × 5–15 s', sec: 90, pri: ['triceps_lat', 'delt_front', 'abs_upper'], sec_m: ['forearms', 'hip_flexors'],
    steps: ['Squat and put your hands on the floor, shoulder-width apart, fingers spread.', 'Bend your elbows a little and put your knees high on the back of your upper arms.', 'Look ahead of your hands and lean forward until your feet get light. Lift one foot, then the other.'],
    way: ['fl-wrist', 'mo-squat-hold', 'x:plank', 'x:push-up'], care: 'Put a pillow in front of your head the first times.',
    d3: { body: { at: [[0, 0.2, 0.42], [0, 0.04, 0.6]], up: [[0, -0.8, 0.5], [0, -1, 0.02]], flex: [26, 40], nod: [-24, -52], reach: '12' }, legs: { at: [[0.12, 0.12, 0.12], [0.07, 0.24, 0.5]], kpole: [[0.6, -1, 0], [0.5, -1, -0.8]], pt: [20, 50] }, arms: { ...FLAT, hand: [0.18, -0.24, 0.02], pole: [[0.5, 1, 0], [0.35, 1, 0]] }, extra: mat(-0.75, 0.6, 0.7), yaw: 52, pitch: 10, sec: 5 },
  },
  {
    id: 'po-star', name: 'Star side plank', level: 2, weeks: '4–8 weeks', dose: '15 s each side', sec: 50, pri: ['obliques', 'glute_med'], sec_m: ['delt_side', 'abductors', 'adductors'],
    steps: ['Start in a side plank on your hand, with straight legs and your feet on top of each other.', 'Push the floor away and lift your hips.', 'Raise the top arm and the top leg. Keep your body in one line.'],
    way: ['x:side-plank', 'fl-wrist', 'x:side-lying-abduction'], care: 'Start on your forearm, or with the lower knee on the floor.',
    d3: { body: { at: [[0.02, 0, 0.36], [0.0, 0, 0.46]], up: [-1, 0, 0.42], fr: F, side: [4, -2], reach: '1' }, leg1: { j: [0, 4, 0, 1], foot: [0, -1, 0], footUp: [0.5, 0, 1] }, leg2: { j: [[0, -3, 0, 1], [0, 46, 0, 1]], pt: [0, 20] }, arm1: { ...FLAT, hand: [0.58, 0, 0.02], pole: [0.3, 1, 0] }, arm2: { sweep: { az: [24, 6], el: [-66, 2], ext: 0.97 }, ...OPEN }, extra: mat(-0.4, 0.35, 2, 0.05), yaw: 10, pitch: 8, sec: 5 },
  },
  {
    id: 'po-shoulder-stand', name: 'Shoulder stand', level: 2, weeks: '3–6 weeks', dose: '3 × 20 s', sec: 90, pri: ['abs_upper', 'abs_lower'], sec_m: ['glute_max', 'triceps_lat'],
    steps: ['Lie on your back on a folded towel, with your shoulders on it and your head on the floor.', 'Roll your legs up and put your hands on your back, elbows on the floor.', 'Walk your hands toward your shoulder blades and stretch your legs to the ceiling.'],
    way: ['st-knees-chest', 'x:lying-leg-raise', 'fl-seated-fold'], care: 'The weight is on your shoulders and arms, never on your neck. Don\'t turn your head. Skip it with neck problems, high blood pressure or glaucoma.',
    d3: { body: { at: [[0, 0, 0.12], [0, 0.16, 0.4], [0, 0.3, 0.6]], up: [[0, 1, 0], [0, 1, -0.6], [0, 0.22, -1]], fr: [[0, 0, 1], [0, 0.6, 1], [0, 1, 0.22]], flex: [4, 24], nod: [0, 58], down: 1 }, legs: { j: [[80, 0, 0, 60], [0, 0, 0, 1]], pt: [10, 50] }, arms: { hand: [[0.3, 0.02, 0.03], [0.13, 0.2, 0.34]], h: 'flat', fingers: [[0, -1, 0], [-0.2, 0.1, 1]], palm: [[0, 0, -1], [0, 1, 0.1]], pole: [[1, 0, 0.3], [0.3, -1, -0.8]] }, extra: mat(-0.6, 0.95, 0.75), yaw: 70, pitch: 8, sec: 6 },
  },
  {
    id: 'po-l-sit', name: 'L-sit', level: 3, weeks: '2–4 months', dose: '5 × 5–10 s', sec: 90, pri: ['abs_upper', 'hip_flexors'], sec_m: ['triceps_lat', 'quad_rf', 'lats'],
    steps: ['Hold two parallel bars, push-up handles or sturdy blocks beside your hips.', 'Push down, lift your hips and bring your knees to your chest.', 'Keep your shoulders low and straighten your legs in front of you.'],
    way: ['fl-seated-fold', 'x:hollow-hold', 'x:knee-raise-station', 'po-boat'], care: 'Straighten one leg at a time at first.',
    d3: { body: { at: [0, 0, 0.25], up: [[0, -0.06, 1], [0, 0.06, 1]], flex: 8, nod: 4, reach: '12' }, legs: { j: [[112, 0, 0, 112], [88, 0, 0, 1]], pt: [20, 50] }, arms: { hand: [0.23, -0.02, 0.19], h: 'neu', thumb: F, curl: 1, r: 0.0165, pole: [0.2, 1, 0] }, extra: all(bars(0.23, -0.02, 0.19), mat(-0.95, 0.4, 0.9)), yaw: 58, pitch: 10, sec: 5 },
  },
  {
    id: 'po-bridge', name: 'Bridge (wheel)', level: 3, weeks: '2–4 months', dose: '5 × 5–10 s', sec: 90, pri: ['abs_upper', 'hip_flexors', 'chest_upper'], sec_m: ['glute_max', 'delt_front', 'triceps_lat', 'lower_back'],
    steps: ['Lie on your back with your feet near your hips and your hands beside your ears, fingers toward your shoulders.', 'Lift your hips, then press up and straighten your arms.', 'Push your chest over your hands and keep your knees and feet parallel.'],
    way: ['fl-wrist', 'st-cobra', 'fl-puppy', 'fl-couch', 'fl-table', 'po-camel'], care: 'Warm up first. Share the bend between shoulders, upper back and hips. Stop if your lower back pinches.',
    d3: { body: { at: [[0, 0, 0.1], [0, -0.06, 0.73]], up: [[0, 1, 0], [0, 1, 0.14]], fr: [[0, 0, 1], [0, -0.14, 1]], flex: [0, -96], nod: [0, -34] }, legs: { at: [0.13, -0.4, 0.07], foot: [0.06, -1, 0], kpole: [0.05, -0.8, 1] }, arms: { ...FLAT, hand: [[0.23, 0.62, 0.02], [0.19, 0.46, 0.02]], pole: [[0.4, 0.2, 1], [0.6, 1, 0.4]] }, extra: mat(-0.65, 0.85, 0.75), yaw: 72, pitch: 8, sec: 6 },
  },
  {
    id: 'po-front-split', name: 'Front split', level: 3, weeks: '3–12 months', dose: '3 × 30–60 s each side', sec: 200, pri: ['hams_st', 'hip_flexors'], sec_m: ['hams_bf', 'quad_rf', 'glute_max'],
    steps: ['Start in a half split with your hands on blocks beside you.', 'Slide the front heel forward and the back leg back. Keep your hips facing forward.', 'Stop when the stretch is strong but calm and hold. Put a cushion under you so you can relax.'],
    way: ['fl-strap', 'fl-half-split', 'fl-couch', 'fl-lizard'], care: 'Always warm. Go down slowly, and never let someone push you.',
    d3: { body: { at: [[0, 0.04, 0.36], [0, 0, 0.1]], up: [[0, -0.16, 1], [0, 0, 1]], flex: [4, -8] }, leg1: { at: [[0.07, -0.64, 0.07], [0.06, -0.8, 0.05]], kpole: U, pt: [0, 55] }, leg2: { at: [[0.07, 0.72, 0.06], [0.06, 0.8, 0.06]], kpole: [0, 0, -1], pt: 80 }, arms: { hand: [[0.27, -0.12, 0.33], [0.5, -0.1, 0.55], [0.2, 0.02, 1.08]], h: 'flat', fingers: [[0, -1, 0], [0.8, -0.2, 0.2], [0.1, 0, 1]], palm: [[0, 0, -1], [0, -0.4, -0.8], [-1, 0, 0]], pole: [0.8, 0.6, 0] }, extra: all(mat(-1, 1.05, 0.75), block(-0.27, -0.1, 0.31), block(0.27, -0.1, 0.31)), yaw: 58, pitch: 12, sec: 6 },
  },
  {
    id: 'po-middle-split', name: 'Middle split', level: 3, weeks: '6–12 months', dose: '3 × 30–60 s', sec: 150, pri: ['adductors'], sec_m: ['hams_st', 'glute_med'],
    steps: ['Stand with your legs wide and put your hands on the floor or on blocks in front of you.', 'Slide your feet apart slowly. Knees and toes point up and forward.', 'Hold where the stretch is strong but calm. Push your feet into the floor for 5 seconds, then relax a little lower.'],
    way: ['st-butterfly', 'mo-cossack', 'fl-frog', 'fl-pancake'], care: 'You should feel the inside of the thighs. Come out if your knees or hip joints hurt.',
    d3: { body: { at: [[0, 0.12, 0.42], [0, 0.03, 0.1]], up: [[0, -1, 0.12], [0, 0, 1]], flex: [8, -4], nod: [-34, 0] }, legs: { at: [[0.76, 0, 0.07], [0.89, 0, 0.06]], kpole: [[0.2, -1, 0.6], [0, -0.35, 1]], foot: [[0.3, -1, 0.3], [0.55, -0.35, 0.8]], footUp: [[0, 0.3, 1], [-0.8, 0, 0.5]] }, arms: { h: 'flat', hand: [[0.17, -0.3, 0.02], [0.42, -0.42, 0.24], [0.62, -0.06, 0.66]], fingers: [[0, -1, 0], [0.7, -0.7, 0], [1, -0.1, 0.1]], palm: [0, 0, -1], pole: [[0.6, 1, 0], [0.2, 1, -0.4]] }, extra: mat(-0.55, 0.4, 2.1), yaw: 16, pitch: 14, sec: 6 },
  },
  {
    id: 'po-handstand', name: 'Handstand at the wall', level: 3, weeks: '1–3 months', dose: '5 × 10–20 s', sec: 120, pri: ['delt_front', 'triceps_lat', 'traps_upper'], sec_m: ['abs_upper', 'forearms', 'glute_max'],
    steps: ['Put your hands on the floor about 15 cm from a wall, shoulder-width apart, arms straight.', 'Walk your feet in, lift one leg and kick up softly with the other until your heels touch the wall.', 'Push the floor away, squeeze your glutes and belly, and look between your hands. Come down one leg at a time.'],
    way: ['fl-wrist', 'fl-down-dog', 'x:plank', 'po-crow'], care: 'Clear the space around you. Skip it with wrist or shoulder pain, high blood pressure or glaucoma.',
    d3: { body: { at: [[0, 0.46, 0.76], [0, 0.2, 0.96], [0, 0.03, 0.99]], up: [[0, -0.68, -0.72], [0, -0.35, -1], [0, 0, -1]], fr: [[0, 0.72, -0.68], [0, 1, -0.35], [0, 1, 0]], nod: [0, -12], reach: '12' }, leg2: { j: [[98, 2, 0, 6], [60, 2, 0, 20], [-2, 1, 0, 1]], pt: [10, 50] }, leg1: { j: [[2, 2, 0, 2], [-14, 2, 0, 2], [-2, 1, 0, 1]], pt: 50 }, arms: { ...FLAT, hand: [0.18, 0, 0.02], pole: [[0.8, 1, 0], [1, 0.4, 0]] }, extra: all(wall(-0.2, 1, 2), mat(-0.15, 1.05, 0.8)), yaw: 112, pitch: 6, sec: 5 },
  },
];

const tag = (list, kind) => list.map(m => ({ ...m, kind, fig: STANDING, hold: !m.reps }));
export const FLEX_MOVES = [...tag(MOBILITY, 'mobility'), ...tag(FLEX, 'flex'), ...tag(POSES, 'pose')];
