// The right and the wrong way, side by side, for every exercise: each pair shows one mistake, from the side
// where it is visible, with a green or red line on the body part it is about (drawn by tools/stills.html).
//
// [from, o, ok, no, mark, more]
//   from  the pose it is about: 's' start, 'e' end
//   o     what is different in the wrong pose: sp = spine curve (+ rounded, - arched), h = head (+ dropped forward,
//         - thrown back), t = torso angle, shr = shrug, P / A1 / A2 / W1 / W2 = hips, ankles, hands, ft = foot angle
//   ok/no the captions
//   mark  what the line follows (see MARKS in tools/marks.js)
//   more  d: 3D details of the wrong pose (detail3d.js), yaw / pitch: camera (0 = front, 90 = right side),
//         h: height of the view in metres, move: shifts it [right, up], point: which point of the line the arrow belongs to,
//         wide: a wide picture, for lying exercises, own: the equipment moves with the mistake, keep: shows the near rail too,
//         setup: the option it belongs to (data.js),
//         clear: leaves out the foot plate, open: leaves out the machine in front of the body, way: direction of the arrow [right, up], false = no arrow, far: its distance from the line
import { EX, withFocus } from './data.js';

const ROUND = { sp: 24, h: 16 }, ARCH = { sp: -20, h: -8 };
const SIDE = { yaw: 90, pitch: 3 }, WIDE = { ...SIDE, wide: true }, FRONT = { yaw: 0, pitch: 4 };
// knees falling inward, seen from the front
const CAVE = from => [from, {}, 'Knees in line with the feet', 'Knees falling inward', 'knees', { ...FRONT, d: { kn: -14 } }];
const CAVE1 = from => [from, {}, 'Knee straight above the foot', 'Knee falling inward', 'knee1', { ...FRONT, d: { leg1: { kn: -26 } } }];

export const FORM = {
  // ---- glutes and legs
  'hip-thrust': [['e', { sp: -20, h: -18 }, 'Ribs down, straight line from shoulders to knees', 'Over-arched lower back, head thrown back', 'spine', { ...WIDE, h: 0.95, move: [0.22, 0] }]],
  'hip-thrust-machine': [['e', { sp: -20, h: -12 }, 'Ribs down, straight line from shoulders to knees', 'Arching the lower back at the top', 'spine', { ...WIDE, h: 0.95, move: [0.22, 0] }]],
  'glute-bridge': [['e', { sp: -20 }, 'Straight line from shoulders to knees', 'Arching the lower back instead of squeezing the glutes', 'spine', { ...WIDE, h: 0.95, move: [0.22, 0] }]],
  'cable-kickback': [
    ['e', { sp: -20, h: -14 }, 'Back stays still, only the leg moves', 'Arching the lower back to kick higher', 'spine', SIDE],
    ['e', {}, 'Both hips keep facing the machine', 'Hip turning open to get the leg higher', 'hips', { yaw: 180, pitch: 46, setup: 'out', d: { roll: -34 }, h: 1.1, way: false }],
    ['s', { sp: 24, h: 16 }, 'Back flat, neck long', 'Rounding the back', 'spine', { ...SIDE, setup: 'bent' }],
    ['e', { A1: [28, 128] }, 'Knee stays bent at 90°', 'Straightening the knee to kick', 'leg1', { ...SIDE, setup: 'knee', way: false }],
    ['s', { sp: 24, h: 16 }, 'Back flat when the knee comes up', 'Rounding the back to lift the knee higher', 'spine', { ...SIDE, setup: 'high' }],
    ['e', { sp: -20, h: -14, A1: [4, 78] }, 'Leg level with the body, back flat', 'Kicking too high, lower back sagging', 'spine', { ...WIDE, setup: 'floor', h: 1.15 }],
  ],
  'bulgarian-split-squat': [CAVE1('e'), ['e', { A1: [116, 150], ft1: 38 }, 'Whole front foot on the floor', 'Foot too close: the heel lifts and the knee shoots forward', 'shin1', { ...SIDE, point: 0, way: [1, -0.1] }]],
  'hip-abduction': [['e', { t: -106 }, 'Upper body still, back on the pad', 'Rocking the body to move the weight', 'torso', FRONT]],
  'band-walk': [['s', { P: [114, 80] }, 'Knees and hips bent, band tight', 'Standing up tall: the band goes slack', 'leg1', { yaw: 80, pitch: 4, point: 0, way: [0, 1], far: 0.14, h: 1.3, move: [0, 0.14] }]],
  'pull-through': [
    ['s', { P: [100, 112], t: -62 }, 'Hips pushed back, shins almost upright', 'Squatting down instead of hinging', 'hinge', SIDE],
    ['s', {}, 'Knees in line with the feet', 'Knees falling inward', 'knees', { ...FRONT, setup: 'wide', d: { kn: -10 } }],
    ['s', ROUND, 'Back flat, hips far back', 'Rounding the back to go lower', 'spine', { ...SIDE, setup: 'hams' }],
  ],
  'step-up': [CAVE1('s'), ['s', { t: -56, sp: 24, h: 8 }, 'Chest up, back straight', 'Folding forward over the knee', 'spine', SIDE]],
  'donkey-kick': [['e', { sp: -20, h: -16 }, 'Back flat, hips level', 'Arching the lower back to lift the leg higher', 'spine', { ...WIDE, h: 1.05 }]],
  'kb-swing': [['s', { P: [100, 112], t: -66 }, 'Hips back, shins almost upright', 'Squatting the swing instead of hinging', 'hinge', SIDE]],
  'side-lying-abduction': [['e', {}, 'Hips stacked, one above the other', 'Rolling the hips backward', 'hips', { yaw: -68, pitch: 12, d: { roll: 34 }, h: 1.1, point: 1 }]],
  'back-squat': [['e', { sp: 24, t: -34, h: 12 }, 'Chest up, back straight', 'Chest collapsing, back rounding', 'spine', SIDE], CAVE('e')],
  'front-squat': [['e', { t: -50, sp: 24, h: 12 }, 'Chest and elbows high, back straight', 'Chest dropping, upper back rounding', 'spine', SIDE], CAVE('e')],
  'goblet-squat': [['e', { t: -50, ...ROUND }, 'Chest up, back straight', 'The weight pulls the chest down and the back rounds', 'spine', SIDE], CAVE('e')],
  'smith-squat': [['e', { A1: [108, 158], A2: [104, 158] }, 'Feet a little in front of the bar', 'Feet right under the bar: knees far past the toes', 'shin1', { ...SIDE, point: 0, way: [1, 0] }], CAVE('e')],
  'bw-squat': [CAVE('e'), ['e', { A1: [122, 149], A2: [118, 149], ft1: 42, ft2: 42 }, 'Whole foot on the floor', 'Rising onto the toes', 'feet', SIDE]],
  'wall-sit': [['s', { A1: [98, 158], A2: [94, 158] }, 'Shins upright, knees above the ankles', 'Feet too close to the wall: knees past the toes', 'shin1', { ...SIDE, point: 0, way: [1, 0] }]],
  'leg-press': [['s', { sp: 24, h: 10 }, 'Lower back stays on the pad', 'Going so deep that the lower back rounds off the pad', 'spine', SIDE], ['s', {}, 'Knees in line with the feet', 'Knees falling inward', 'knees', { yaw: 0, pitch: 34, clear: true, d: { kn: -16 } }]],
  'leg-extension': [['e', { P: [106, 104], t: -110 }, 'Hips stay down on the seat', 'Hips lifting off the seat', 'sit', SIDE]],
  'hack-squat': [['e', { ft1: 36, ft2: 36, A1: [132, 145], A2: [128, 145] }, 'Whole foot pressing on the plate', 'Heels lifting at the bottom', 'feet', SIDE], CAVE('e')],
  'walking-lunge': [CAVE1('e'), ['e', { t: -60, sp: 8, h: 8 }, 'Upper body upright', 'Leaning far forward over the front leg', 'torso', SIDE]],
  rdl: [['e', { sp: 24, t: -6, h: 16 }, 'Back flat from hips to head', 'Rounded back', 'spine', SIDE]],
  deadlift: [['s', { sp: 24, t: -16, h: 12 }, 'Back flat before the bar leaves the floor', 'Rounded back off the floor', 'spine', SIDE]],
  'lying-leg-curl': [['e', { P: [112, 94], sp: 8 }, 'Hips pressed into the bench', 'Hips lifting off the bench', 'hipline', WIDE]],
  'seated-leg-curl': [['e', { P: [102, 104], t: -110 }, 'Hips stay down on the seat', 'Hips lifting off the seat', 'sit', SIDE]],
  'good-morning': [['e', { sp: 24, h: 14 }, 'Back flat from hips to head', 'Rounded back', 'spine', SIDE]],
  'single-leg-rdl': [['e', { sp: 24, h: 14 }, 'Back flat from hips to head', 'Rounded back', 'spine', SIDE]],
  'nordic-curl': [['e', { P: [108, 124], t: 2 }, 'Straight line from knees to head', 'Bending at the hips', 'hipline', WIDE]],
  'sumo-deadlift': [CAVE('s'), ['s', { t: -104 }, 'Weight even on both feet', 'Shifting your weight to one side', 'torso', FRONT]],
  'hip-adduction': [['e', { t: -104 }, 'Upper body still, back on the pad', 'Rocking the body to squeeze the legs together', 'torso', FRONT]],
  'sumo-squat': [CAVE('e'), ['e', { t: -104 }, 'Upper body upright in the middle', 'Shifting your weight to one side', 'torso', FRONT]],
  'standing-calf-raise': [['e', { P: [114, 90] }, 'Legs almost straight, only the ankles move', 'Bending the knees to help', 'leg1', SIDE]],
  'seated-calf-raise': [['e', { t: -114 }, 'Upper body upright and still', 'Rocking the upper body back', 'torso', SIDE]],
  // ---- chest
  'bench-press': [['e', { sp: -20, P: [120, 105] }, 'Hips stay on the bench', 'Hips lifting, back over-arched', 'spine', { ...WIDE, h: 1.0, move: [0.15, 0.05] }], ['e', {}, 'Elbows at about 45–60° from the body', 'Elbows flared straight out to the sides', 'arms', { yaw: 0, pitch: 78, d: { fl: 92, off: [0, 0.12, 0] } }]],
  'incline-db-press': [['e', { sp: -20, h: -6 }, 'Back resting on the pad', 'Arching the back off the pad', 'spine', SIDE]],
  dips: [['e', { shr: 9, h: 14, sp: 7 }, 'Shoulders down, chest open', 'Shoulders rolling up and forward', 'shrug', { yaw: 35, pitch: 4 }]],
  'db-fly': [['e', {}, 'Arms long, elbows only slightly bent', 'Bending the elbows a lot: the fly becomes a press', 'arms', { yaw: 0, pitch: 52 }]],
  'cable-crossover': [['e', { shr: 10 }, 'Shoulders down, away from the ears', 'Shoulders shrugging up toward the ears', 'shrug', FRONT]],
  'push-up': [['s', { sp: -4, P: [100, 137] }, 'Straight line from head to heels', 'Hips sagging', 'plank', WIDE], ['e', {}, 'Elbows at about 45° from the body', 'Elbows flared straight out to the sides', 'arms', { yaw: 180, pitch: 78, d: { fl: 92, g: 0.36, off: [0, -0.12, 0] } }]],
  'machine-chest-press': [['e', { t: -76, sp: 24, h: 12 }, 'Back and shoulders on the pad', 'Shoulders rolling forward off the pad', 'spine', SIDE]],
  'pec-deck': [['s', { shr: 10 }, 'Shoulders down, away from the ears', 'Shoulders shrugging up', 'shrug', FRONT]],
  // ---- back
  'pull-up': [['s', { A1: [150, 118], A2: [148, 120], ft1: 30, ft2: 30, t: -102 }, 'Body still, legs quiet', 'Kicking the legs to swing up', 'hang', SIDE]],
  'chin-up': [['s', { A1: [150, 118], A2: [148, 120], ft1: 30, ft2: 30, t: -102 }, 'Body still, legs quiet', 'Kicking the legs to swing up', 'hang', SIDE]],
  'negative-pull-up': [['e', { shr: 9, h: 14 }, 'Shoulders stay active, away from the ears', 'Dropping into a loose hang, shoulders at the ears', 'shrug', { yaw: 180, pitch: 4 }]],
  'assisted-pull-up': [['s', { shr: 9, h: 14 }, 'Shoulders active, away from the ears', 'Hanging loose, shoulders at the ears', 'shrug', { yaw: 180, pitch: 4 }]],
  'scapular-pull-up': [['e', { P: [114, 54] }, 'Arms stay straight, only the shoulder blades move', 'Bending the elbows', 'arms', { yaw: 180, pitch: 4 }]],
  'dead-hang': [['s', { A1: [142, 126], A2: [140, 128], t: -102 }, 'Body still and long', 'Swinging the legs', 'hang', SIDE]],
  'lat-pulldown': [['e', { t: -134, sp: -6 }, 'Upper body almost upright', 'Leaning far back, turning it into a row', 'torso', SIDE],
    ['s', {}, 'Hands a little wider than the shoulders', 'Hands at the ends of the bar: a much shorter way down', 'arms', { yaw: 0, pitch: 4, d: { g: 0.6 }, h: 1.2, wide: true, open: true, move: [0, -0.02], way: false }]],
  'bb-row': [['s', { sp: 24, h: 14 }, 'Back flat from hips to head', 'Rounded back', 'spine', SIDE]],
  'tbar-row': [['s', { sp: 24, h: 14 }, 'Back flat from hips to head', 'Rounding the back at the bottom', 'spine', SIDE]],
  'db-row': [['e', { sp: 24, h: 14 }, 'Back flat from hips to head', 'Rounding the back', 'spine', SIDE]],
  'seated-cable-row': [['e', { t: -124, sp: -6 }, 'Upper body upright and still', 'Leaning far back to swing the weight', 'torso', SIDE],
    ['e', {}, 'Wrists straight, the elbows pull', 'Wrists curled in: the forearms get tired before the back', 'wrist', { yaw: 60, pitch: 62, d: { wrist: -50 }, h: 0.6, way: false }]],
  'machine-row': [['e', { t: -108, P: [88, 114] }, 'Chest stays on the pad', 'Lifting the chest off the pad to heave the weight', 'torso', SIDE]],
  'diverging-low-row': [['e', { t: -108, P: [88, 114] }, 'Chest stays on the pad, the elbows pull', 'Lifting the chest off the pad to throw the weight back', 'torso', SIDE],
    ['e', {}, 'Wrists straight, like hooks', 'Wrists curled in: the forearms get tired before the back', 'wrist', { yaw: 60, pitch: 50, d: { wrist: -50 }, h: 0.6, way: false }]],
  'face-pull': [['e', { t: -114 }, 'Body upright, only the arms move', 'Leaning back and pulling with your body weight', 'torso', SIDE]],
  'back-extension': [['e', { sp: -20, h: -18 }, 'Stop in a straight line', 'Over-arching past a straight line', 'spine', SIDE]],
  shrug: [['e', { W1: [98, 72], W2: [132, 72] }, 'Arms long, only the shoulders lift', 'Bending the elbows to pull', 'arms', { yaw: 180, pitch: 4 }]],
  'straight-arm-pulldown': [['s', { W1: ['S', 22, -6] }, 'Arms stay long', 'Bending the elbows, turning it into a pushdown', 'arm1', { ...SIDE, h: 1.3 }]],
  'reverse-pec-deck': [['e', { shr: 13 }, 'Shoulders down, away from the ears', 'Shrugging toward the ears', 'shrug', { yaw: 180, pitch: 4 }]],
  'db-reverse-fly': [['e', { shr: 13 }, 'Shoulders away from the ears', 'Shrugging: the traps take over', 'shrug', { yaw: 0, pitch: 10 }]],
  // ---- shoulders and arms
  ohp: [['e', { sp: -20, t: -78, h: -12 }, 'Ribs down, body in one line', 'Leaning back, over-arched lower back', 'spine', SIDE]],
  'seated-db-press': [['s', {}, 'Forearms upright, elbows under the weights', 'Elbows wide, hands falling outward', 'arms', { ...FRONT, point: 2, d: { off: [0.14, 0, -0.02] } }]],
  'machine-shoulder-press': [['e', { sp: -20, P: [96, 112] }, 'Back resting on the pad', 'Arching the back off the pad', 'spine', SIDE]],
  'lateral-raise': [['e', { shr: 13 }, 'Shoulders down, away from the ears', 'Shrugging the weight up', 'shrug', FRONT]],
  'machine-lateral-raise': [['e', { shr: 13 }, 'Shoulders down, away from the ears', 'Shrugging the shoulders up', 'shrug', FRONT]],
  'cable-lateral-raise': [['e', { t: -104 }, 'Body upright', 'Leaning away to swing the weight up', 'torso', FRONT]],
  'front-raise': [['e', { t: -106, sp: -8 }, 'Body upright and still', 'Leaning back to swing the weights up', 'torso', SIDE]],
  'upright-row': [['e', { W1: [112, 34], W2: [118, 34] }, 'Elbows stop at shoulder height', 'Elbows high above the shoulders', 'arms', { ...FRONT, d: { pole: [1, 0, 1.5] } }]],
  'bb-curl': [['e', { t: -106, sp: -7, h: -6 }, 'Body upright and still', 'Leaning back to swing the weight', 'torso', SIDE]],
  'cable-curl': [['e', { t: -106, sp: -7 }, 'Body upright and still', 'Leaning back to swing the weight', 'torso', SIDE],
    ['e', {}, 'Wrist in line with the forearm', 'Wrist bent back under the bar', 'wrist', { yaw: 90, pitch: 6, d: { wrist: 55 }, h: 0.6, way: false }],
    ['e', {}, 'Wrist straight, knuckles lead', 'Wrist dropping under the weight', 'wrist', { yaw: 90, pitch: 6, setup: 'over', d: { wrist: -55 }, h: 0.6, way: false }]],
  'hammer-curl': [['e', { t: -106, sp: -7 }, 'Body upright and still', 'Leaning back to swing the dumbbells', 'torso', SIDE]],
  'preacher-curl': [['e', { t: -102, W1: ['S', 18, 6] }, 'Upper arms stay on the pad', 'Leaning back so the arms lift off the pad', 'arm1', SIDE]],
  'triceps-pushdown': [['e', { t: -58, sp: 8, h: 8 }, 'Upper body still, elbows at your sides', 'Leaning your body weight onto the bar', 'torso', SIDE],
    ['s', {}, 'Wrist straight, push with the heel of your hand', 'Wrist bent back, the bar hangs on the fingers', 'wrist', { yaw: 90, pitch: 6, d: { wrist: 55 }, h: 0.6, way: false }],
    ['e', {}, 'Ends pulled apart, arms straight next to the thighs', 'Ends stay together: the last part is missing', 'arms', { yaw: 0, pitch: 6, setup: 'rope', d: { g: 0.05 }, h: 0.95, open: true, way: false }],
    ['s', {}, 'Wrist held straight', 'Wrist giving way under the bar', 'wrist', { yaw: 90, pitch: 6, setup: 'under', d: { wrist: 55 }, h: 0.6, way: false }]],
  'overhead-extension': [['e', { sp: -20, h: -10 }, 'Ribs down, back straight', 'Arching the lower back', 'spine', SIDE]],
  'cable-overhead-extension': [['e', { sp: -20, h: -10 }, 'Ribs down, back straight', 'Arching the lower back', 'spine', SIDE]],
  'skull-crusher': [['e', { W1: ['S', 22, -26] }, 'Upper arms stay still, only the elbows bend', 'Upper arms moving, turning it into a press', 'arm1', { ...WIDE, h: 0.95, move: [0.15, -0.05] }]],
  'bench-dip': [['e', { P: [101, 149], h: 10 }, 'Stop when the upper arms are level', 'Dipping too deep: strain on the shoulders', 'arm1', { ...SIDE, point: 0, way: [0, -1] }]],
  'machine-dip': [['e', { t: -68, sp: 24, h: 12 }, 'Back on the pad, chest up', 'Leaning forward, shoulders rounded', 'spine', SIDE]],
  'farmers-carry': [['s', { t: -74, ...ROUND }, 'Tall, shoulders back', 'Hunching forward', 'spine', SIDE]],
  // ---- core
  plank: [['s', { sp: -4, P: [97, 151] }, 'Straight line from head to heels', 'Hips sagging', 'plank', WIDE]],
  crunch: [['e', { h: 46 }, 'Neck long, space under the chin', 'Pulling on the head and neck', 'neck', SIDE]],
  'hanging-leg-raise': [['e', { t: -116, sp: -8 }, 'Upper body still', 'Swinging with momentum', 'torso', SIDE]],
  'hanging-knee-raise': [['e', { A1: [150, 122], A2: [148, 124], t: -86 }, 'Knees above the hips, pelvis curls up', 'Stopping early: the pelvis does not curl', 'leg1', SIDE]],
  'hanging-oblique-raise': [['e', { t: -106 }, 'Body quiet, knees turn to the side', 'Swinging from side to side', 'torso', FRONT]],
  'toes-to-bar': [['e', { A1: [118, 22], A2: [116, 24] }, 'Legs almost straight', 'Bending the knees a lot to reach the bar', 'leg1', SIDE]],
  'cable-crunch': [['e', { P: [82, 138] }, 'Hips stay still, the back curls', 'Sitting back and pulling with the hips', 'hinge', { ...WIDE, way: [-1, -0.2] }]],
  'dead-bug': [['e', { sp: -20 }, 'Lower back flat on the floor', 'Lower back arching off the floor', 'spine', { ...WIDE, h: 0.95, move: [0.15, 0.1] }]],
  'lying-leg-raise': [['s', { sp: -20 }, 'Lower back flat on the floor', 'Lower back arching as the legs lower', 'spine', { ...WIDE, h: 0.95, move: [0.15, 0.1] }]],
  'side-plank': [['e', { P: [110, 150] }, 'Straight line from shoulder to feet', 'Hips sagging toward the floor', 'sideline', { yaw: 0, pitch: 5, wide: true }]],
  'stomach-vacuum': [['e', {}, 'Body tall, only the belly goes in', 'Rounding and leaning over instead of pulling the belly in', 'spine', { ...SIDE, d: { body: { at: [0, 0.04, 0.87], up: [0, -0.16, 1], flex: 42, nod: 12 } } }]],
  'bird-dog': [['e', {}, 'Leg level with the body, back flat', 'Leg too high: the lower back arches', 'spine', { ...WIDE, h: 1.05, d: { body: { at: [0, 0.2, 0.44], up: [0, -1, -0.28], flex: -44, nod: -18 }, leg2: { at: [0.09, 0.93, 0.74], kpole: [0, -0.2, -1], pt: 20 } } }]],
  'hollow-hold': [['e', {}, 'Lower back flat on the floor', 'Lower back arching off the floor', 'spine', { ...WIDE, h: 0.95, move: [0.15, 0.1], d: { body: { at: [0, 0, 0.12], up: [0, 1, 0.36], flex: -22, nod: 12, down: 1 }, legs: { j: [-12, 0, 0, 1], pt: 50 } } }]],
  'pallof-press': [['e', {}, 'Chest and hands stay straight in front', 'Turning toward the machine', 'shoulders', { yaw: 0, pitch: 30, way: false }]],
  'reverse-crunch': [['s', { sp: -20 }, 'Lower back flat on the floor', 'Lower back arching before the hips curl', 'spine', { ...WIDE, h: 0.95, move: [0.15, 0.1] }]],
  'bicycle-crunch': [['s', { h: 46 }, 'Neck long, hands only touch the head', 'Pulling the head toward the knee', 'neck', SIDE]],
  'flutter-kicks': [['s', { sp: -20 }, 'Lower back flat on the floor', 'Lower back arching: legs too low', 'spine', { ...WIDE, h: 0.95, move: [0.15, 0.1] }]],
  'v-up': [['s', { sp: -20 }, 'Lower back stays down as the legs lower', 'Lower back arching off the floor', 'spine', { ...WIDE, h: 0.95, move: [0.15, 0.1] }]],
  'mountain-climber': [['s', { P: [100, 112], t: -10 }, 'Straight line from head to heels', 'Hips piking up high', 'plank', WIDE]],
  'weighted-crunch': [['e', { h: 46 }, 'Neck long, the weight rests on the chest', 'Chin pressed to the chest', 'neck', SIDE]],
  'russian-twist': [['s', { sp: 24, h: 16 }, 'Back long, leaning back from the hips', 'Back rounded, slumping at the waist', 'spine', SIDE]],
  'weighted-dead-bug': [['e', { sp: -20 }, 'Lower back flat on the floor', 'Lower back arching as the leg goes long', 'spine', { ...WIDE, h: 0.95, move: [0.15, 0.1] }]],
  'weighted-toe-reach': [['e', { h: 46 }, 'Shoulders lift, neck long', 'Only the head nods forward', 'neck', SIDE]],
  'roller-dead-bug': [['e', { sp: -20 }, 'Back long and still on the roller', 'Lower back arching as the leg goes long', 'spine', { ...WIDE, h: 0.95, move: [0.15, 0.1] }]],
  'roller-crunch': [['e', { h: 46 }, 'Neck long, ribs curl toward the hips', 'Pulling on the head and neck', 'neck', SIDE]],
  'ab-wheel': [['e', { sp: -20 }, 'Ribs down, back slightly rounded', 'Lower back sagging', 'spine', { ...WIDE, h: 1.0 }]],
  'ab-crunch-machine': [['e', { sp: -8, h: -10 }, 'Back curls, ribs toward the hips', 'Bending at the hips with a flat back', 'spine', SIDE]],
  'knee-raise-station': [['e', { t: -66, sp: 8, h: 8 }, 'Back stays on the pad', 'Swinging, back coming off the pad', 'torso', SIDE]],
  'cable-woodchop': [['e', {}, 'Shoulders turn with the arms', 'Only the arms move, the body does not turn', 'shoulders', { yaw: 0, pitch: 30, way: false }]],
  'cable-side-crunch': [
    ['e', { t: -80, sp: 2, h: 8 }, 'The ribs curl down to the hip', 'Only the arm pulls, the waist hardly bends', 'torso', { ...FRONT, d: { arm2: { grab: [[0.36, -0.2, 1.0], [0.36, -0.2, 1.0]], pole: [0.6, 0.8, -0.6], thumb: [0, -1, 0.2], curl: 1 } }, way: false }],
    ['e', { P: [106, 119], t: -70, sp: 6, h: 14 }, 'Hips stay above the knees', 'Hips sliding out to the side', 'hinge', { ...FRONT, way: [-1, 0] }],
    ['e', {}, 'Chest and arms turn together', 'Only the arms swing, the chest stays', 'shoulders', { yaw: 0, pitch: 30, way: false, setup: 'mid-stand', d: { tw: -6 } }],
    ['s', { t: -100, sp: -4, sc: { t: 0.8 } }, 'Bend straight to the side', 'Leaning forward', 'torso', { yaw: -62, pitch: 6, setup: 'low-stand', way: [-1, -0.4] }],
  ],
  'glute-kickback-machine': [['e', { sp: -20, h: -10 }, 'Back flat, only the leg moves', 'Arching the lower back to push the leg higher', 'spine', SIDE]],
  'cable-hip-abduction': [
    ['e', { t: -106 }, 'Body upright, only the leg moves', 'Leaning sideways to lift the leg higher', 'torso', FRONT],
    ['e', { sc: { t: 0.8 } }, 'Upper body stays tall', 'Tipping forward to get the leg back', 'torso', { yaw: -90, pitch: 4, setup: 'back', way: [-1, -0.3] }],
    ['e', {}, 'Whole leg turned in, heel leads', 'Toes turned out: the front of the hip takes over', 'foot2', { ...FRONT, setup: 'in', d: { leg2: { aoff: [0, -0.08, 0], to: 48, kn: 48 } }, h: 0.95, way: false }],
    ['e', {}, 'Hips stay level', 'Hips turning open to lift the leg higher', 'hips', { yaw: 180, pitch: 14, setup: 'bent', d: { roll: 28 }, h: 1.1, way: false }],
    ['e', {}, 'Hips level, weight even on both hands', 'Rolling the body over to lift the knee', 'hips', { yaw: 180, pitch: 12, setup: 'floor', d: { roll: -28 }, h: 1.1, way: false }],
  ],
  // ---- cardio
  treadmill: [['s', { t: -62, sp: 7, W1: [168, 89], W2: [168, 89] }, 'Upright, arms swinging free', 'Leaning on the handrails', 'torso', { ...SIDE, keep: true, h: 1.35, move: [0.1, -0.05] }]],
  'stationary-bike': [['s', { P: [96, 108] }, 'Leg almost straight at the bottom', 'Seat too low: the knees come up past the hips', 'leg1', { ...SIDE, own: true, d: { drop: 0.25 }, point: 0, way: [0, -1] }]],
  elliptical: [['s', { t: -58, sp: 8, h: 8 }, 'Upright, chest open', 'Leaning forward on the handles', 'torso', { ...SIDE, keep: true, h: 1.35, move: [0.1, -0.05] }]],
  'rowing-machine': [['s', { sp: 24, h: 12 }, 'Back straight, leaning from the hips', 'Rounding the back at the front', 'spine', SIDE]],
  'stair-climber': [['s', { t: -58, sp: 10, h: 8 }, 'Upright, hands resting lightly', 'Leaning on the handrails', 'torso', { ...SIDE, keep: true, h: 1.35, move: [0.1, -0.05] }]],
  'jump-rope': [['e', { P: [120, 50], A1: [112, 124], A2: [128, 124] }, 'Small jumps, just above the floor', 'Jumping much higher than needed', 'jump', FRONT]],
};

// Each pair as an exercise of its own, whose 'bad' moment is the mistake
for (const [id, list] of Object.entries(FORM)) {
  const ex = EX[id];
  if (!ex) continue;
  ex.form = list.map(([from, o, ok, no, mark, more], i) => {
    const e = withFocus(ex, more.setup);
    return { k: from === 's' ? 0 : 1, ok, no, mark, ...more, file: `${id}-${i + 1}`, ex: { ...e, id: `${e.id}#${i + 1}`, badD: more.d, fig: { ...e.fig, bad: { from, o } } } };
  });
}
