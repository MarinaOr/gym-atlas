// Pilates mat exercises and standing yoga poses for the guided sessions (flows.js). Posed like the moves in flex.js.
// set: how much of a working set it counts for, for the muscle groups in `trains` (this app's own cautious estimate).
import { U, F, FLAT, OPEN, KNEES, mat, all, tag } from './flex-kit.js';

const LIE = { at: [0, 0, 0.1], up: [0, 1, 0], fr: U, down: 1 }, CURL = { ...LIE, flex: 25, nod: 24 };        // on her back; with the shoulders off the floor
const SIDES = { ...FLAT, hand: [0.27, 0, 0.02], pole: [1, 0.3, 0.2] };                                    // arms next to the body
const LONG = { at: [0.07, -0.795, 0.06], kpole: U, pt: 4 }, WIDE = { at: [0.36, -0.71, 0.06], kpole: U, pt: 0 };
const PRONE = { at: [0, 0, 0.1], up: [0, -1, 0], fr: [0, 0, -1], down: 1 };
const ON_SIDE = { at: [0, 0, 0.16], up: [1, 0, 0], fr: F, down: 1 };                                           // on her left side, the right leg on top
const LOW_ARM = { hand: [0.66, -0.46, 0.05], ...OPEN, pole: [-0.2, -0.2, 1] }, TOP_ARM = { ...FLAT, hand: [-0.2, -0.29, 0.02], fingers: [-0.9, -0.5, 0], pole: [0.4, -0.2, 1] };
const pillow = ({ box }) => { box([0.74, 0.05, 0.05], [0.24, 0.3, 0.1], 'foam', 0.04).hold = true; };
const circle = k => k * Math.PI * 2;

const PILATES = [
  {
    id: 'pi-hundred', name: 'The hundred', level: 1, dose: '100 pumps', sec: 70, trains: ['core'], pri: ['abs_upper', 'abs_lower'], sec_m: ['hip_flexors', 'obliques'],
    steps: ['Lie on your back, lift your head and shoulders, and stretch your legs out at about 45°.', 'Pump your straight arms up and down next to your body, small and quick.', 'Breathe in for 5 pumps and out for 5. Your lower back stays on the floor.'],
    easier: 'Keep your knees bent above your hips, or your head down.',
    d3: { body: CURL, legs: { j: [50, 0, 0, 1], pt: 50 }, arms: { hand: [[0.25, -0.12, 0.12], [0.25, -0.1, 0.26]], ...OPEN, pole: [1, 0.2, 0.2] }, extra: mat(-0.8, 0.95), yaw: 70, pitch: 12, sec: 1.1 },
  },
  {
    id: 'pi-toe-taps', name: 'Toe taps', level: 1, dose: '10 each leg', sec: 60, every: true, trains: ['core'], pri: ['abs_lower'], sec_m: ['hip_flexors', 'abs_upper'],
    steps: ['Lie on your back with your hips and knees bent at 90°.', 'Lower one foot until your toes touch the floor. The knee keeps its angle.', 'Bring it back up and change legs. Your lower back doesn\'t move.'],
    d3: { body: LIE, leg1: { j: [[90, 0, 0, 90], [44, 0, 0, 90]], pt: 40 }, leg2: { j: [90, 0, 0, 90], pt: 40 }, arms: SIDES, extra: mat(-0.75, 0.95), yaw: 72, pitch: 12, sec: 2.6 },
  },
  {
    id: 'pi-roll-up', name: 'Roll-up', level: 2, dose: '6 slow reps', sec: 70, trains: ['core'], pri: ['abs_upper', 'abs_lower'], sec_m: ['hip_flexors', 'hams_st'],
    steps: ['Lie flat with your arms past your head and your legs straight together.', 'Lift your arms and head, and roll up one vertebra at a time until you reach over your feet.', 'Roll back down just as slowly. No swing.'],
    easier: 'Bend your knees, or hold behind your thighs to help.',
    d3: { body: { at: [0, 0, 0.1], up: [[0, 1, 0], [0, 0.96, 0.28], [0, 0.35, 1], [0, -0.6, 1]], fr: [[0, 0, 1], [0, -0.28, 0.96], [0, -1, 0.35], [0, -1, -0.6]], flex: [0, 48, 46, 34], nod: [0, 26, 18, 14], down: 1 }, legs: LONG, arms: { hand: [[0.17, 0.95, 0.08], [0.18, 0.12, 0.72], [0.18, -0.44, 0.6], [0.14, -0.8, 0.22]], ...OPEN, pole: [1, 0.3, 0.1] }, extra: mat(-1, 1.05), yaw: 72, pitch: 10, sec: 6 },
  },
  {
    id: 'pi-leg-circles', name: 'Leg circles', level: 1, dose: '8 each way, each leg', sec: 90, trains: ['core'], pri: ['hip_flexors', 'abs_lower'], sec_m: ['adductors', 'glute_med'],
    steps: ['Lie on your back with one leg straight up and the other flat on the floor.', 'Draw a circle with the whole leg, the size of a plate. Then go the other way.', 'Your hips stay still. Make the circle smaller if they rock.'],
    easier: 'Bend the knee that circles.',
    d3: { body: LIE, leg1: { j: k => [84 + 15 * Math.sin(circle(k)), 6 - 13 * Math.cos(circle(k)), 0, 1], pt: 50 }, leg2: { j: [0, 3, 0, 1], pt: 20 }, arms: SIDES, extra: mat(-0.95, 0.95), yaw: 56, pitch: 16, sec: 6 },
  },
  {
    id: 'pi-ball', name: 'Rolling like a ball', level: 1, dose: '8 reps', sec: 50, trains: ['core'], pri: ['abs_upper', 'abs_lower'], sec_m: ['lower_back'],
    steps: ['Sit, hold your shins, round your back and lift your feet. Balance just behind your sit bones.', 'Roll back as far as your shoulder blades, never onto your neck.', 'Roll up again and stop in balance, without touching the floor.'], care: 'Use a thick mat. Skip it with neck or back problems.',
    d3: { body: { at: [[0, 0, 0.12], [0, 0.24, 0.2], [0, 0.4, 0.34]], up: [[0, 1, 0.9], [0, 1, -0.05], [0, 0.8, -0.9]], fr: [[0, -0.9, 1], [0, 0.05, 1], [0, 0.9, 0.8]], flex: 50, nod: 24, down: 1 }, legs: { j: [112, 7, 0, 108], pt: 45 }, arms: { on: ['calf_*', 0.55, [0.062, -0.052, 0]], h: 0, curl: 0.6, pole: [1, 0.2, 0.1] }, extra: mat(-0.6, 1.2), yaw: 74, pitch: 10, sec: 2.8 },
  },
  {
    id: 'pi-one-leg', name: 'Single-leg stretch', level: 1, dose: '10 each side', sec: 60, every: true, trains: ['core'], pri: ['abs_upper', 'abs_lower'], sec_m: ['obliques', 'hip_flexors'],
    steps: ['Lift your head and shoulders, pull one knee in and stretch the other leg out.', 'Switch legs in a smooth scissor. Your hands go to the knee that comes in.', 'Keep your shoulders up and your belly flat the whole time.'],
    d3: { body: CURL, leg1: { j: [[116, 0, 0, 112], [36, 0, 0, 1]], pt: 50 }, leg2: { j: [[36, 0, 0, 1], [116, 0, 0, 112]], pt: 50 }, arm1: { hand: [[0.2, 0.02, 0.42], [0.15, 0.03, 0.66], [-0.01, 0.04, 0.53]], ...OPEN, curl: 0.4, pole: [1, 0.2, 0.1] }, arm2: { hand: [[-0.01, 0.04, 0.53], [0.15, 0.03, 0.66], [0.2, 0.02, 0.42]], ...OPEN, curl: 0.4, pole: [1, 0.2, 0.1] }, extra: mat(-0.95, 0.95), yaw: 64, pitch: 14, sec: 2.6 },
  },
  {
    id: 'pi-two-leg', name: 'Double-leg stretch', level: 2, dose: '8 slow reps', sec: 60, trains: ['core'], pri: ['abs_upper', 'abs_lower'], sec_m: ['hip_flexors'],
    steps: ['Lift your head and shoulders and hug both knees.', 'Breathe in and stretch arms and legs away from each other.', 'Breathe out, circle your arms around and hug your knees again. Only go as low with your legs as your back stays on the floor.'],
    d3: { body: { ...CURL, flex: [30, 22] }, legs: { j: [[118, 2, 0, 118], [46, 0, 0, 1]], pt: 50 }, arms: { hand: [[0.2, -0.02, 0.4], [0.26, 0.2, 0.72], [0.22, 0.82, 0.62]], ...OPEN, curl: 0.3, pole: [1, 0.2, 0] }, extra: mat(-0.95, 1.05), yaw: 70, pitch: 12, sec: 4.2 },
  },
  {
    id: 'pi-spine', name: 'Spine stretch', level: 1, dose: '6 slow reps', sec: 60, area: 'spine', pri: ['lower_back', 'hams_st'], sec_m: ['abs_upper', 'adductors'],
    steps: ['Sit tall with your legs apart and your toes up. Reach your arms forward.', 'Breathe out, tuck your chin and round forward as if over a big ball.', 'Breathe in and stack your spine up again, from the bottom to the top.'],
    easier: 'Sit on a cushion or bend your knees a little.',
    d3: { body: { at: [0, 0, 0.1], up: [[0, 0.02, 1], [0, -0.16, 1]], flex: [0, 66], nod: [0, 26], down: 1 }, legs: WIDE, arms: { hand: [[0.17, -0.5, 0.54], [0.17, -0.74, 0.3]], ...OPEN, pole: [1, 0.2, -0.2] }, extra: mat(-0.95, 0.45, 1.1), yaw: 58, pitch: 12, sec: 5 },
  },
  {
    id: 'pi-saw', name: 'Saw', level: 1, dose: '5 each side', sec: 70, every: true, area: 'spine', pri: ['obliques', 'hams_st'], sec_m: ['lower_back', 'traps_mid'],
    steps: ['Sit tall with your legs wide and your arms out to the sides.', 'Turn your chest to one leg, then fold over it until your little finger passes your little toe.', 'Come up, turn back to the middle and go to the other side. Both sit bones stay down.'],
    d3: { body: { at: [0, 0, 0.1], up: [[0, 0.02, 1], [0, 0, 1], [-0.34, -0.62, 1]], tw: [0, -44, -54], flex: [0, 0, 44], nod: [0, 0, 14], down: 1 }, legs: WIDE, arm2: { hand: [[0.64, -0.02, 0.6], [0.3, -0.52, 0.6], [-0.36, -0.66, 0.2]], ...OPEN, pole: [0.4, 0.6, 0.3] }, arm1: { hand: [[0.64, -0.02, 0.6], [0.5, 0.34, 0.6], [0.36, 0.26, 0.72]], ...OPEN, pole: [0.4, 0.6, 0] }, extra: mat(-0.95, 0.55, 1.3), yaw: 34, pitch: 16, sec: 5 },
  },
  {
    id: 'pi-swimming', name: 'Swimming', level: 1, dose: '30 s', sec: 40, every: true, trains: ['glutes'], pri: ['lower_back', 'glute_max'], sec_m: ['delt_rear', 'hams_bf'],
    steps: ['Lie on your belly with your arms stretched forward. Lift your chest, arms and legs a little.', 'Lift the opposite arm and leg higher, and change in a quick, small rhythm.', 'Pull your belly button in and look at the floor, so your neck stays long.'],
    d3: { body: { ...PRONE, flex: -22, nod: -6 }, leg1: { j: [[-20, 3, 0, 2], [-5, 3, 0, 2]], pt: 70 }, leg2: { j: [[-5, 3, 0, 2], [-20, 3, 0, 2]], pt: 70 }, arm1: { hand: [[0.2, -0.93, 0.22], [0.2, -0.9, 0.44]], ...OPEN, pole: [1, 0.2, 0] }, arm2: { hand: [[0.2, -0.9, 0.44], [0.2, -0.93, 0.22]], ...OPEN, pole: [1, 0.2, 0] }, extra: mat(-1.05, 0.95), yaw: 66, pitch: 12, sec: 1.4 },
  },
  {
    id: 'pi-side-kick', name: 'Side kicks', level: 1, dose: '10 each side', sec: 80, trains: ['glutes', 'core'], pri: ['glute_med', 'obliques'], sec_m: ['hip_flexors', 'glute_max'],
    steps: ['Lie on your side in one long line, the legs a little in front of you. Put your top hand on the floor.', 'Lift the top leg to hip height and swing it forward as far as your body stays still.', 'Swing it back past the other leg with pointed toes. Repeat, then change sides.'],
    d3: { body: ON_SIDE, leg1: { j: [[-16, 7, 0, 1], [66, 7, 0, 1]], pt: [55, 0] }, leg2: { j: [14, -2, 0, 1], pt: 30 }, arm2: LOW_ARM, arm1: TOP_ARM, extra: all(mat(-0.75, 0.45, 2, 0.05), pillow), yaw: 16, pitch: 20, sec: 2.8 },
  },
  {
    id: 'pi-clam', name: 'Clam', level: 1, dose: '15 each side', sec: 80, trains: ['glutes'], pri: ['glute_med'], sec_m: ['glute_max'],
    steps: ['Lie on your side with your hips and knees bent and your heels together.', 'Open the top knee like a shell. Your feet stay together and your hips don\'t roll back.', 'Close it slowly. Do all reps, then change sides.'],
    d3: { body: ON_SIDE, leg1: { j: [[48, -2, 0, 82], [44, 26, 44, 84]], pt: 20 }, leg2: { j: [48, -2, 0, 82], pt: 20 }, arm2: LOW_ARM, arm1: TOP_ARM, extra: all(mat(-0.6, 0.45, 1.8, 0.15), pillow), yaw: 18, pitch: 22, sec: 2.6 },
  },
  {
    id: 'pi-bridge', name: 'Shoulder bridge with leg lifts', level: 2, dose: '5 each leg', sec: 80, trains: ['glutes'], pri: ['glute_max', 'hams_bf'], sec_m: ['abs_upper', 'hip_flexors'],
    steps: ['Lie on your back with your knees bent and roll your hips up into a bridge.', 'Stretch one leg and lift it toward the ceiling.', 'Lower it level with the other knee and lift it again. Your hips stay high and level. Then change legs.'],
    easier: 'Only lift the foot a few centimetres off the floor.',
    d3: { body: { at: [0, 0.06, 0.34], up: [0, 0.86, -0.5], fr: [0, 0.5, 0.86] }, leg2: { at: [0.12, -0.37, 0.07], foot: [0.05, -1, 0], kpole: [0.05, -0.6, 1] }, leg1: { j: [[2, 0, 0, 2], [66, 0, 0, 2]], pt: [50, 10] }, arms: { ...FLAT, hand: [0.27, 0.06, 0.02], pole: [1, 0.3, 0.2] }, extra: mat(-0.8, 0.95), yaw: 72, pitch: 10, sec: 3 },
  },
  {
    id: 'pi-leg-pull', name: 'Leg pull (plank with leg lifts)', level: 2, dose: '5 each leg', sec: 60, every: true, trains: ['core', 'glutes'], pri: ['abs_upper', 'glute_max'], sec_m: ['delt_front', 'triceps_lat', 'obliques'],
    steps: ['Start in a high plank, hands under your shoulders, body in one line.', 'Lift one straight leg until it is level with your hips, without moving anything else.', 'Put it down softly and lift the other one.'],
    easier: 'Put your elbows on the floor, or lift the foot only a little.',
    d3: { body: { at: [0, 0.0, 0.405], up: [0, -1, 0.35], flex: 4, nod: -6 }, leg2: { at: [0.085, 0.745, 0.125], kpole: [0, -0.3, -1], foot: [0, -0.55, -0.83], footUp: [0, -0.83, 0.55] }, leg1: { at: [[0.085, 0.745, 0.125], [0.085, 0.78, 0.42]], kpole: [0, -0.3, -1], foot: [[0, -0.55, -0.83], [0, 0.3, -0.95]], footUp: [[0, -0.83, 0.55], [0, -0.95, -0.3]] }, arms: { ...FLAT, hand: [0.19, -0.42, 0.02], pole: [0.6, 1, 0.2] }, extra: mat(-0.65, 0.95), yaw: 72, pitch: 8, sec: 2.8 },
  },
  {
    id: 'pi-teaser', name: 'Teaser', level: 3, dose: '5 slow reps', sec: 60, trains: ['core'], pri: ['abs_upper', 'abs_lower', 'hip_flexors'], sec_m: ['quad_rf'],
    steps: ['Lie on your back with your arms past your head and your legs up at about 45°.', 'Bring your arms forward and roll up until your body is a V. Your arms are parallel to your legs.', 'Balance for one breath and roll down slowly. Your legs stay where they are.'],
    easier: 'Keep your knees bent, or do one leg at a time.',
    d3: { body: { at: [0, 0, 0.1], up: [[0, 1, 0], [0, 1, 0.3], [0, 0.86, 0.78]], fr: [[0, 0, 1], [0, -0.3, 1], [0, -0.78, 0.86]], flex: [0, 34, 6], nod: [0, 18, 8], down: 1 }, legs: { j: [[42, 0, 0, 1], [60, 0, 0, 1], [88, 0, 0, 1]], pt: 55 }, arms: { hand: [[0.17, 0.95, 0.12], [0.18, 0.24, 0.84], [0.17, -0.16, 0.62]], ...OPEN, pole: [1, 0.3, 0] }, extra: mat(-0.8, 1.05), yaw: 72, pitch: 10, sec: 5 },
  },
];

const ARMS_UP = { sweep: { az: 78, el: 76, ext: 0.98 }, ...OPEN };
const YOGA = [
  {
    id: 'yo-chair', name: 'Chair pose', level: 1, dose: '30 s', sec: 35, pri: ['quad_vl', 'glute_max'], sec_m: ['lower_back', 'delt_front', 'calves_soleus'],
    steps: ['Stand with your feet together or hip-width apart and reach your arms up.', 'Sit back and down as if there were a chair behind you. The weight is on your heels.', 'Keep your chest lifted, your ribs in and breathe.'],
    d3: { body: { at: [[0, 0.02, 0.86], [0, 0.22, 0.57]], up: [[0, 0, 1], [0, -0.5, 1]], flex: [0, -6], nod: [0, -6] }, legs: { at: [0.085, 0, 0.07], foot: [0.04, -1, 0], kpole: F }, arms: ARMS_UP, yaw: 70, sec: 5 },
  },
  {
    id: 'yo-low-lunge', name: 'Crescent lunge', level: 1, dose: '30 s each side', sec: 70, area: 'hips', pri: ['hip_flexors', 'quad_rf'], sec_m: ['glute_max', 'abs_upper'],
    steps: ['Step one foot forward and put the other knee on the floor behind you.', 'Let your hips sink forward and down. The front knee stays above the foot.', 'Lift your chest and reach both arms up. Squeeze the glute of the back leg.'],
    d3: { body: { at: [[0, 0.1, 0.46], [0, -0.04, 0.36]], up: [[0, 0, 1], [0, 0.04, 1]], flex: [0, -16], nod: [0, -8] }, leg1: { at: [0.1, -0.4, 0.07], foot: [0.04, -1, 0], kpole: [0.05, -1, 0.4] }, leg2: { at: [[0.1, 0.5, 0.06], [0.1, 0.66, 0.06]], kpole: [0, -0.4, -1], pt: 78 }, arms: { sweep: { az: [70, 78], el: [-60, 78], ext: 0.97 }, ...OPEN }, extra: mat(-0.65, 0.95), yaw: 72, pitch: 8, sec: 6 },
  },
  {
    id: 'yo-warrior-1', name: 'Warrior 1', level: 1, dose: '30 s each side', sec: 70, pri: ['quad_vl', 'glute_max'], sec_m: ['hip_flexors', 'calves_soleus', 'delt_front'],
    steps: ['Take a big step forward. The back foot points a little out and its heel stays down.', 'Bend the front knee until it is above your foot and turn your hips forward.', 'Lift your chest and reach up with both arms.'],
    d3: { body: { at: [[0, 0.06, 0.74], [0, -0.04, 0.62]], up: [0, 0.03, 1], flex: [0, -8] }, leg1: { at: [0.1, -0.44, 0.07], foot: [0.04, -1, 0], kpole: F }, leg2: { at: [0.14, 0.48, 0.07], foot: [0.6, -1, 0], kpole: [0.4, -1, 0] }, arms: { sweep: { az: [70, 78], el: [-60, 78], ext: 0.97 }, ...OPEN }, yaw: 62, sec: 6 },
  },
  {
    id: 'yo-warrior-2', name: 'Warrior 2', level: 1, dose: '30 s each side', sec: 70, pri: ['quad_vl', 'adductors'], sec_m: ['glute_med', 'delt_side'],
    steps: ['Stand with your feet very wide. Turn one foot out and the other a little in.', 'Bend the front knee until it is above your foot. It points to your toes.', 'Reach your arms to both sides, shoulders low, and look over your front hand.'],
    d3: { body: { at: [[0, 0.02, 0.74], [-0.13, 0.02, 0.6]], up: U, turn: [0, -68] }, leg1: { at: [0.58, 0, 0.07], foot: [1, -0.05, 0], kpole: [1, -0.1, 0.2] }, leg2: { at: [0.52, 0, 0.07], foot: [0.3, -1, 0], kpole: [0.3, -1, 0] }, arms: { sweep: { az: 4, el: [-60, 0], ext: 0.98 }, ...OPEN, curl: 0.04 }, yaw: 8, sec: 6 },
  },
  {
    id: 'yo-triangle', name: 'Triangle', level: 1, dose: '30 s each side', sec: 70, area: 'legs', pri: ['hams_st', 'adductors'], sec_m: ['obliques', 'glute_med'],
    steps: ['Stand with your feet wide and one foot turned out. Both legs are straight.', 'Reach over the turned-out foot, then tilt your body to the side and put the hand on your shin.', 'Stretch the other arm up and open your chest. Use a block if the shin is too far.'],
    d3: { body: { at: [[0, 0.02, 0.77], [0.07, 0.03, 0.76]], up: [[0, 0, 1], [-1, 0, 0.32]], fr: F, turn: [0, 22] }, leg1: { at: [0.42, 0, 0.07], foot: [1, -0.1, 0], kpole: [0.6, -1, 0] }, leg2: { at: [0.4, 0, 0.07], foot: [0.25, -1, 0], kpole: [0.2, -1, 0] }, arm1: { hand: [[0.66, -0.03, 1.2], [0.72, -0.05, 0.9], [0.46, -0.09, 0.36]], ...OPEN, pole: [0.2, 1, 0.1] }, arm2: { sweep: { az: 4, el: [0, 4], ext: 0.98 }, ...OPEN }, yaw: 8, sec: 6 },
  },
  {
    id: 'yo-happy-baby', name: 'Happy baby', level: 1, dose: '45 s', sec: 50, area: 'hips', pri: ['adductors', 'glute_max'], sec_m: ['hams_st', 'lower_back'],
    steps: ['Lie on your back and bring your knees toward your armpits.', 'Hold your shins or your feet. The soles point to the ceiling.', 'Pull gently down and let your lower back get heavy on the floor.'],
    d3: { body: LIE, legs: { j: [[129, 36, 10, 98], [137, 40, 10, 102]], pt: 0 }, arms: { on: ['calf_*', 0.52, [-0.07, 0, 0]], h: 0, curl: 0.5, pole: [0.2, 0.8, 0.6] }, extra: mat(-0.7, 0.95), yaw: 40, pitch: 20, sec: 5 },
  },
  {
    id: 'yo-rest', name: 'Final rest', level: 1, dose: '2 min', sec: 120, area: 'spine', pri: ['abs_lower'], sec_m: [],
    steps: ['Lie on your back with your legs a little apart and your palms up.', 'Close your eyes and let your breath become slow. Breathe out longer than in.', 'Relax your jaw, your shoulders and your hands.'],
    d3: { body: { ...LIE, belly: [0, 0.35] }, legs: { j: [0, 9, 24, 1], pt: 42 }, arms: { hand: [0.42, -0.02, 0.05], h: -70, curl: 0.3, pole: [1, 0.4, 0] }, extra: mat(-0.95, 0.95, 1), yaw: 52, pitch: 24, sec: 6 },
  },
];
// `every`: changes sides with every rep
export const STUDIO_MOVES = [...tag(PILATES, 'pilates').map(m => ({ ...m, hold: false, set: m.trains ? 0.5 : 0 })), ...tag(YOGA, 'yoga')];
