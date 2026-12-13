// Exercise library, muscles, equipment and built-in plans.

export const MUSCLES = {
  glute_max: { name: 'Lower / main glute', latin: 'Gluteus maximus', part: 'glute' },
  glute_med: { name: 'Upper / side glute', latin: 'Gluteus medius & minimus', part: 'glute' },
  quad_rf: { name: 'Center quad', latin: 'Rectus femoris', part: 'thigh' },
  quad_vl: { name: 'Outer quad', latin: 'Vastus lateralis', part: 'thigh' },
  quad_vm: { name: 'Inner quad (teardrop)', latin: 'Vastus medialis', part: 'thigh' },
  hams_bf: { name: 'Outer hamstring', latin: 'Biceps femoris', part: 'thigh' },
  hams_st: { name: 'Inner hamstrings', latin: 'Semitendinosus & semimembranosus', part: 'thigh' },
  adductors: { name: 'Inner thigh', latin: 'Adductors', part: 'thigh' },
  abductors: { name: 'Outer hip', latin: 'Tensor fasciae latae', part: 'thigh' },
  calves_gastroc: { name: 'Upper calf', latin: 'Gastrocnemius', part: 'shin' },
  calves_soleus: { name: 'Lower / deep calf', latin: 'Soleus', part: 'shin' },
  tibialis: { name: 'Shin', latin: 'Tibialis anterior', part: 'shin' },
  chest_upper: { name: 'Upper chest', latin: 'Pectoralis major, clavicular head', part: 'chest' },
  chest_mid: { name: 'Mid chest', latin: 'Pectoralis major, sternal head', part: 'chest' },
  chest_lower: { name: 'Lower chest', latin: 'Pectoralis major, costal fibres', part: 'chest' },
  lats: { name: 'Lats', latin: 'Latissimus dorsi', part: 'lats' },
  traps_mid: { name: 'Mid back', latin: 'Middle & lower trapezius, rhomboids', part: 'midback' },
  traps_upper: { name: 'Upper traps', latin: 'Upper trapezius', part: 'traps' },
  lower_back: { name: 'Lower back', latin: 'Erector spinae', part: 'lowback' },
  delt_front: { name: 'Front shoulder', latin: 'Anterior deltoid', part: 'delt' },
  delt_side: { name: 'Side shoulder', latin: 'Lateral deltoid', part: 'delt' },
  delt_rear: { name: 'Rear shoulder', latin: 'Posterior deltoid', part: 'delt' },
  biceps: { name: 'Biceps', latin: 'Biceps brachii', part: 'ua' },
  brachialis: { name: 'Brachialis', latin: 'Brachialis & brachioradialis', part: 'ua fa' },
  forearms: { name: 'Forearms & grip', latin: 'Wrist flexors & extensors', part: 'fa' },
  triceps_long: { name: 'Triceps long head', latin: 'Triceps brachii, long head', part: 'ua' },
  triceps_lat: { name: 'Triceps outer heads', latin: 'Triceps brachii, lateral & medial heads', part: 'ua' },
  abs_upper: { name: 'Upper abs', latin: 'Rectus abdominis (upper)', part: 'abs' },
  abs_lower: { name: 'Lower abs', latin: 'Rectus abdominis (lower)', part: 'abs' },
  obliques: { name: 'Obliques', latin: 'External & internal obliques', part: 'obl' },
  hip_flexors: { name: 'Hip flexors', latin: 'Iliopsoas', part: 'thigh' },
};

export const GROUPS = [
  { id: 'glutes', name: 'Glutes', lower: true, muscles: ['glute_max', 'glute_med'] },
  { id: 'quads', name: 'Quads', lower: true, muscles: ['quad_rf', 'quad_vl', 'quad_vm'] },
  { id: 'hamstrings', name: 'Hamstrings', lower: true, muscles: ['hams_bf', 'hams_st'] },
  { id: 'thighs', name: 'Inner & outer thigh', lower: true, muscles: ['adductors', 'abductors'] },
  { id: 'calves', name: 'Calves & shins', lower: true, muscles: ['calves_gastroc', 'calves_soleus', 'tibialis'] },
  { id: 'chest', name: 'Chest', muscles: ['chest_upper', 'chest_mid', 'chest_lower'] },
  { id: 'back', name: 'Back', muscles: ['lats', 'traps_mid', 'traps_upper', 'lower_back'] },
  { id: 'shoulders', name: 'Shoulders', muscles: ['delt_front', 'delt_side', 'delt_rear'] },
  { id: 'biceps', name: 'Biceps & forearms', muscles: ['biceps', 'brachialis', 'forearms'] },
  { id: 'triceps', name: 'Triceps', muscles: ['triceps_long', 'triceps_lat'] },
  { id: 'core', name: 'Core', muscles: ['abs_upper', 'abs_lower', 'obliques', 'hip_flexors'] },
];
for (const g of GROUPS) for (const m of g.muscles) MUSCLES[m].group = g.id;

export const EQUIP = {
  barbell: 'Barbell', dumbbell: 'Dumbbells', kettlebell: 'Kettlebell', machine: 'Machine',
  cable: 'Cable', bodyweight: 'Bodyweight / floor', bench: 'Bench', band: 'Band',
  bar: 'Pull-up / dip bar', box: 'Box / step', roller: 'Foam roller', cardio: 'Cardio',
};

const STAND = { P: [110, 80], t: -90, A1: [114, 158], A2: [110, 158], W1: ['S', 3, 53] };
const SUPINE = { P: [118, 152], t: 181, h: 4, A1: [160, 158], A2: [156, 158] };

// ---------- cable side crunch: three pulley heights, three body positions ----------
// The pulley is on the figure's right, so the left side of the waist works.
const SIDE_STEPS = {
  high: [
    'Set up side-on to the high pulley and hold the handle next to your head with the hand farther from the machine.',
    'Start tall, and let the cable pull you slightly toward the machine until you feel a stretch in your far side.',
    'Breathe out and bring your elbow down toward the hip on the same side, curling your ribs to your hip.',
    'Pause for a second, then come back up slowly. Do all reps, then turn around for the other side.',
  ],
  mid: [
    'Set the pulley at chest height, stand, kneel or sit side-on and hold the handle with both hands.',
    'Arms almost straight in front of you, chest turned a little toward the machine.',
    'Turn your ribs and shoulders away from the machine. The arms go along, they do not pull.',
    'Pause, then let the cable turn you back slowly. Do all reps, then turn around for the other side.',
  ],
  low: [
    'Set the pulley at the bottom and hold the handle with the hand next to the machine, arm straight.',
    'Put your other hand on your hip and let the cable pull you slowly sideways, toward the machine.',
    'Pull yourself up and slightly past the middle with the far side of your waist.',
    'Lower slowly. Do all reps, then turn around for the other side.',
  ],
};
const SIDE_AVOID = {
  high: ['Pulling the handle down with your arm instead of curling your ribs.', 'Letting your hips slide out to the side.', 'So much weight that you jerk to start each rep.'],
  mid: ['Swinging the arms across while your chest stays where it is.', 'Turning further than your ribs can go, so your lower back does the twisting.', 'Letting the weight snap you back.'],
  low: ['Leaning forward instead of straight to the side.', 'Bending the arm or shrugging to lift the weight.', 'Holding a weight in the other hand too: the two sides then cancel each other out.'],
};
function SIDE_FIG(h, b) {
  const body = { kneel: { P: [120, 117], A1: [109, 158], A2: [131, 158] }, stand: { P: [120, 82], A1: [107, 158], A2: [133, 158] }, sit: { P: [120, 111], A1: [103, 158], A2: [137, 158] } }[b];
  const arms = { W1: ['S1', -10, 50], W2: ['S2', 10, 50] };
  return {
    high: { s: { ...body, ...arms, t: -94, sp: -3, h: -2 }, e: { t: -62, sp: 13, h: 20, sc: { t: 0.96 } } },
    mid: { s: { ...body, ...arms, t: -90 }, e: { t: -90 } },
    low: { s: { ...body, ...arms, t: -110, sp: -8, h: -6 }, e: { t: -84, sp: 3, h: 2 } },
  }[h];
}

export const EXERCISES = [
  // ---------------- GLUTES ----------------
  {
    id: 'hip-thrust', name: 'Barbell Hip Thrust', eq: ['barbell', 'bench'], level: 'Beginner',
    pri: ['glute_max'], sec: ['glute_med', 'hams_st', 'quad_rf'], reps: '4 × 8–12',
    rec: { std: [0.6, 1.2, 1.8], per: 'bar', min: 20 },
    steps: [
      'Sit with your upper back (just under the shoulder blades) against a bench and a padded bar over your hip crease.',
      'Plant your feet hip-width apart, so your shins are vertical at the top.',
      'Tuck your chin, brace, and drive through your heels until your torso is parallel to the floor.',
      'Squeeze your glutes for a second at the top, then lower under control.',
    ],
    avoid: [
      'Arching your lower back to get higher. Finish with ribs down and pelvis slightly tucked.',
      'Feet too far away (hamstrings take over) or too close (quads take over).',
      'Pushing through your toes so your heels lift.',
    ],
    fig: {
      s: { P: [102, 146], t: 212, h: 10, A1: [150, 158], A2: [146, 158], W1: ['P', -6, 16, 'l'], eb1: -1 },
      e: { P: [112, 121], t: 180 },
      props: [{ k: 'bench', x: 18, y: 126, w: 56 }, { k: 'bar', at: ['P', -6, 16, 'l'] }],
    },
  },
  {
    id: 'glute-bridge', name: 'Glute Bridge', eq: ['bodyweight'], level: 'Beginner',
    pri: ['glute_max'], sec: ['hams_st', 'glute_med'], reps: '3 × 12–20',
    rec: { bw: true, note: 'Hold a dumbbell or plate on your hips, or switch to the barbell hip thrust.' },
    steps: [
      'Lie on your back with knees bent and feet flat, hip-width apart, close to your glutes.',
      'Brace your core and press through your heels to lift your hips.',
      'Stop when your body forms a straight line from shoulders to knees and squeeze your glutes.',
      'Lower slowly until your glutes nearly touch the floor.',
    ],
    avoid: [
      'Arching your lower back at the top instead of squeezing the glutes.',
      'Letting your knees cave inward.',
    ],
    fig: {
      s: { ...SUPINE, P: [112, 152], A1: [154, 158], A2: [150, 158], W1: [112, 160] },
      e: { P: [105.3, 126.1], t: 150, h: 14 },
      props: [{ k: 'mat', x: 34, w: 150 }],
    },
  },
  {
    id: 'cable-kickback', name: 'Cable Glute Kickback', eq: ['cable'], level: 'Beginner',
    pri: ['glute_max'], sec: ['glute_med', 'hams_bf'], reps: '3 × 12–15 each leg',
    rec: { std: [0.08, 0.15, 0.25], per: 'stack' },
    steps: [
      'Attach an ankle strap to a low pulley and face the machine, holding the frame.',
      'Hinge forward slightly and brace your core, standing leg softly bent.',
      'Kick the strapped leg back and up by squeezing the glute, keeping the knee slightly bent.',
      'Pause at the top, then return slowly without letting the weight stack touch.',
    ],
    avoid: [
      'Swinging the leg with momentum.',
      'Arching your lower back to lift the leg higher. Stop when the hip is fully extended.',
      'Rotating the hip open at the top.',
    ],
    fig: {
      s: { P: [104, 81], t: -58, A1: [110, 152], A2: [114, 158], W1: [166, 62], ft1: 20, ft2: 0 },
      e: { A1: [47, 125], ft1: 50 },
      props: [{ k: 'rect', x: 168, y: 14, w: 8, h: 150, c: 'p2' }, { k: 'cable', from: [168, 150], to: 'A1' }],
    },
  },
  {
    id: 'bulgarian-split-squat', name: 'Bulgarian Split Squat', eq: ['dumbbell', 'bench'], level: 'Intermediate',
    pri: ['glute_max', 'quad_vl', 'quad_rf'], sec: ['adductors', 'glute_med', 'quad_vm'], reps: '3 × 8–12 each leg',
    rec: { std: [0.08, 0.18, 0.28], per: 'each' },
    steps: [
      'Stand about two steps in front of a bench and rest the top of your back foot on it.',
      'Hold a dumbbell in each hand, chest up, weight over the front foot.',
      'Lower straight down until the back knee is just above the floor.',
      'Push through the front heel to stand. Lean forward a little more to bias the glutes.',
    ],
    avoid: [
      'Front foot too close to the bench, so the knee shoots far forward and the heel lifts.',
      'Pushing off the back foot instead of the front leg.',
      'Front knee caving inward.',
    ],
    fig: {
      s: { P: [106, 82], t: -86, A1: [130, 158], A2: [70, 120], ft2: 150, W1: ['S', 2, 53] },
      e: { P: [100, 116], t: -80 },
      props: [{ k: 'bench', x: 27, y: 126, w: 40 }, { k: 'db', at: 'W1' }],
    },
  },
  {
    id: 'hip-abduction', name: 'Hip Abduction Machine', eq: ['machine'], level: 'Beginner',
    pri: ['glute_med'], sec: ['abductors', 'glute_max'], reps: '3 × 15–20',
    rec: { std: [0.4, 0.7, 1.0], per: 'stack' },
    steps: [
      'Sit with your back against the pad and the pads on the outside of your knees.',
      'Hold the handles and brace your core.',
      'Push your knees apart as far as you can control, squeezing the side glutes.',
      'Pause, then let your legs come back slowly.',
    ],
    avoid: [
      'Letting the weights slam together between reps.',
      'Rocking your torso to move the weight.',
    ],
    fig: {
      v: 'front',
      s: { P: [120, 104], t: -90, sc: { th: 0.45 }, A1: [112, 160], A2: [128, 160], W1: ['P1', -16, 4], W2: ['P2', 16, 4] },
      e: { A1: [87, 157], A2: [153, 157] },
      props: [
        { k: 'rect', x: 101, y: 30, w: 38, h: 76, c: 'p2' }, { k: 'rect', x: 87, y: 106, w: 66, h: 9 },
        { k: 'line', a: [120, 115], b: [120, 164], w: 5 },
        { k: 'pad', a: ['K1', -7, -8], b: ['K1', -7, 8], w: 7, z: 'f' }, { k: 'pad', a: ['K2', 7, -8], b: ['K2', 7, 8], w: 7, z: 'f' },
      ],
    },
  },
  {
    id: 'band-walk', name: 'Banded Lateral Walk', eq: ['band'], level: 'Beginner',
    pri: ['glute_med'], sec: ['abductors', 'glute_max'], reps: '3 × 15 steps each way',
    rec: { band: true },
    steps: [
      'Put a mini band just above your knees or around your ankles.',
      'Stand with feet hip-width apart in a quarter squat, hands on hips.',
      'Step sideways, leading with the heel, keeping tension on the band.',
      'Bring the other foot in only partway so the band never goes slack.',
    ],
    avoid: [
      'Standing up tall between steps.',
      'Letting knees collapse inward.',
      'Rocking your upper body side to side.',
    ],
    fig: {
      v: 'front',
      s: { P: [114, 90], t: -90, A1: [102, 158], A2: [126, 158], W1: ['P1', -8, -6], W2: ['P2', 8, -6] },
      e: { A1: [92, 158], A2: [136, 158] },
      props: [{ k: 'band', a: ['K1', 2, 6], b: ['K2', -2, 6] }],
    },
  },
  {
    id: 'pull-through', name: 'Cable Pull-Through', eq: ['cable'], level: 'Beginner',
    pri: ['glute_max', 'hams_bf'], sec: ['hams_st', 'lower_back'], reps: '3 × 12–15',
    rec: { std: [0.2, 0.4, 0.6], per: 'stack' },
    steps: [
      'Attach a rope to a low pulley, face away and hold it between your legs.',
      'Walk forward to lift the weight, feet a bit wider than hips.',
      'Hinge at the hips, letting the rope travel back through your legs, back flat.',
      'Drive your hips forward to stand tall and squeeze your glutes.',
    ],
    avoid: [
      'Squatting down instead of pushing the hips back.',
      'Pulling with your arms. They only hold the rope.',
      'Leaning back at the top.',
    ],
    fig: {
      s: { P: [96, 90], t: -24, A1: [120, 158], A2: [116, 158], W1: [98, 112] },
      e: { P: [112, 80], t: -92, W1: ['P', 8, 10] },
      props: [{ k: 'stack', x: 8, y: 30, h: 134 }, { k: 'cable', from: [28, 152], to: 'W1' }, { k: 'handle', at: 'W1' }],
    },
  },
  {
    id: 'step-up', name: 'Dumbbell Step-Up', eq: ['dumbbell', 'box'], level: 'Beginner',
    pri: ['glute_max', 'quad_vl'], sec: ['quad_rf', 'glute_med', 'hams_bf'], reps: '3 × 10 each leg',
    rec: { std: [0.08, 0.16, 0.25], per: 'each' },
    steps: [
      'Stand in front of a sturdy box or bench, a dumbbell in each hand.',
      'Place your whole foot on the box.',
      'Lean slightly forward and drive through that heel to stand up on the box.',
      'Step down slowly with the same leg in control and repeat.',
    ],
    avoid: [
      'Pushing off the floor with the back foot.',
      'A box so high that your hips start below your knee.',
      'Knee drifting inward on the way up.',
    ],
    fig: {
      vb: [0, -30, 240, 210],
      s: { P: [110, 86], t: -80, A1: [142, 126], A2: [94, 158], W1: ['S', 2, 53] },
      e: { P: [140, 50], t: -90, A2: [138, 126], ft2: 0 },
      props: [{ k: 'rect', x: 118, y: 133, w: 58, h: 31, rx: 3 }, { k: 'db', at: 'W1' }],
    },
  },
  {
    id: 'donkey-kick', name: 'Donkey Kick', eq: ['bodyweight'], level: 'Beginner',
    pri: ['glute_max'], sec: ['hams_bf'], reps: '3 × 15 each leg',
    rec: { bw: true, note: 'Add an ankle weight or a band around your feet.' },
    steps: [
      'Start on all fours, hands under shoulders and knees under hips.',
      'Keep the knee bent at 90° and kick one heel toward the ceiling.',
      'Stop when your thigh is in line with your body and squeeze the glute.',
      'Lower with control without resting the knee.',
    ],
    avoid: [
      'Arching your lower back to lift the leg higher.',
      'Shifting your hips to the side.',
    ],
    fig: {
      s: { P: [82, 112], t: -2, A1: [44, 156], A2: [46, 156], ft1: 180, ft2: 180, W1: [128, 160] },
      e: { A1: [40, 70] },
      props: [{ k: 'mat', x: 24, w: 130 }],
    },
  },
  {
    id: 'kb-swing', name: 'Kettlebell Swing', eq: ['kettlebell'], level: 'Intermediate',
    pri: ['glute_max', 'hams_bf'], sec: ['hams_st', 'lower_back', 'delt_front', 'forearms'], reps: '4 × 15–20',
    rec: { std: [0.15, 0.25, 0.35], per: 'one' },
    steps: [
      'Stand with feet slightly wider than shoulders, kettlebell in both hands.',
      'Hike the bell back between your legs by hinging at the hips, back flat.',
      'Snap your hips forward to float the bell to chest height. Your arms only guide it.',
      'Let it fall back and hinge again, keeping the rhythm.',
    ],
    avoid: [
      'Lifting the bell with your arms or shoulders.',
      'Squatting the swing instead of hinging.',
      'Leaning back at the top.',
    ],
    fig: {
      s: { P: [94, 86], t: -26, A1: [118, 158], A2: [114, 158], W1: [97, 106] },
      e: { P: [112, 80], t: -92, W1: ['S', 54, 2] },
      props: [{ k: 'kb', at: 'W1' }],
    },
  },
  {
    id: 'side-lying-abduction', name: 'Side-Lying Leg Raise', eq: ['bodyweight'], level: 'Beginner',
    pri: ['glute_med'], sec: ['abductors'], reps: '3 × 15–20 each leg',
    rec: { bw: true, note: 'Add an ankle weight or a mini band above the knees.' },
    steps: [
      'Lie on your side with legs straight and stacked, head resting on your lower arm.',
      'Point the top toes slightly down and keep your hips stacked.',
      'Lift the top leg to about 45°, leading with the heel.',
      'Lower slowly without letting the legs touch.',
    ],
    avoid: [
      'Rolling your hips backward. This shifts the work to the hip flexors.',
      'Swinging the leg up fast.',
    ],
    fig: {
      v: 'front',
      s: { P: [130, 146], t: 180, A1: [206, 156], A2: [205, 144], W1: [36, 156], W2: ['P2', -6, -2], ft1: 6, ft2: 6, kb1: -1, kb2: 1 },
      e: { A2: [194, 102] },
      props: [{ k: 'mat', x: 24, w: 200 }],
    },
  },

  // ---------------- QUADS ----------------
  {
    id: 'back-squat', name: 'Barbell Back Squat', eq: ['barbell'], level: 'Intermediate',
    pri: ['quad_vl', 'quad_rf', 'quad_vm', 'glute_max'], sec: ['adductors', 'lower_back', 'hams_st'], reps: '4 × 6–10',
    rec: { std: [0.5, 0.9, 1.3], per: 'bar', min: 20 },
    steps: [
      'Set the bar on your upper back (not your neck), hands just outside the shoulders.',
      'Feet shoulder-width, toes turned out slightly. Brace your core hard.',
      'Sit down and back, knees tracking over your toes, until thighs are at least parallel.',
      'Drive up through the whole foot, keeping your chest up.',
    ],
    avoid: [
      'Knees caving inward on the way up.',
      'Heels lifting or weight shifting onto the toes.',
      'Lower back rounding at the bottom (the "butt wink").',
    ],
    fig: {
      s: { P: [114, 80], t: -88, A1: [118, 158], A2: [114, 158], W1: ['S', 2, -11, 'l'], eb1: -1 },
      e: { P: [95, 122], t: -54 },
      props: [{ k: 'bar', at: ['S', 4, -9, 'l'] }],
    },
  },
  {
    id: 'front-squat', name: 'Barbell Front Squat', eq: ['barbell'], level: 'Advanced',
    pri: ['quad_rf', 'quad_vl', 'quad_vm'], sec: ['glute_max', 'abs_upper', 'traps_mid'], reps: '4 × 5–8',
    rec: { std: [0.4, 0.75, 1.1], per: 'bar', min: 20 },
    steps: [
      'Rest the bar on the front of your shoulders, elbows high, fingertips under the bar.',
      'Feet shoulder-width, brace your core.',
      'Squat straight down, keeping your torso upright and elbows up.',
      'Drive up, leading with your elbows and chest.',
    ],
    avoid: [
      'Elbows dropping, so the bar rolls forward.',
      'Rounding the upper back.',
    ],
    fig: {
      s: { P: [114, 80], t: -90, A1: [118, 158], A2: [114, 158], W1: ['S', 3, 9, 'l'] },
      e: { P: [96, 128], t: -62 },
      props: [{ k: 'bar', at: ['S', 4, 10, 'l'] }],
    },
  },
  {
    id: 'goblet-squat', name: 'Goblet Squat', eq: ['dumbbell', 'kettlebell'], level: 'Beginner',
    pri: ['quad_rf', 'quad_vl', 'glute_max'], sec: ['adductors', 'quad_vm', 'abs_upper'], reps: '3 × 10–12',
    rec: { std: [0.15, 0.3, 0.45], per: 'one' },
    steps: [
      'Hold one dumbbell vertically against your chest, elbows pointing down.',
      'Feet shoulder-width, toes slightly out.',
      'Squat down between your heels, elbows brushing the inside of your knees.',
      'Stand by pushing the floor away, chest tall.',
    ],
    avoid: [
      'Letting the weight pull your chest forward.',
      'Heels coming off the floor.',
    ],
    fig: {
      s: { P: [114, 80], t: -90, A1: [118, 158], A2: [114, 158], W1: ['S', -12, 14, 'l'] },
      e: { P: [98, 132], t: -64 },
      props: [{ k: 'db', at: 'W1' }],
    },
  },
  {
    id: 'bw-squat', name: 'Bodyweight Squat', eq: ['bodyweight'], level: 'Beginner',
    pri: ['quad_rf', 'quad_vl', 'glute_max'], sec: ['adductors', 'hams_st'], reps: '3 × 15–20',
    rec: { bw: true, note: 'Slow the lowering to 3 seconds, or switch to the goblet squat.' },
    steps: [
      'Stand with feet shoulder-width, toes slightly out.',
      'Reach your arms forward and sit your hips down and back.',
      'Go as low as you can with a flat back and heels down.',
      'Stand up tall and squeeze your glutes.',
    ],
    avoid: [
      'Knees caving inward.',
      'Rising onto your toes.',
    ],
    fig: {
      s: { P: [114, 80], t: -90, A1: [118, 158], A2: [114, 158], W1: ['S', 2, 52] },
      e: { P: [96, 128], t: -58, W1: ['S', 52, 2] },
    },
  },
  {
    id: 'wall-sit', name: 'Wall Sit', eq: ['bodyweight'], level: 'Beginner',
    pri: ['quad_rf', 'quad_vl', 'quad_vm'], sec: ['glute_max'], reps: '3 × 30–60 s',
    rec: { bw: true, note: 'Hold a plate on your thighs or extend the time.' },
    steps: [
      'Stand with your back against a wall and walk your feet forward.',
      'Slide down until your thighs are parallel to the floor, knees at 90°.',
      'Keep your back flat on the wall and hold.',
    ],
    avoid: [
      'Knees in front of your toes. Walk your feet out further.',
      'Pressing your hands on your thighs to help.',
    ],
    fig: {
      s: { P: [80, 122], t: -90, A1: [120, 158], A2: [116, 158], W1: ['P', 14, 4] },
      e: {},
      props: [{ k: 'rect', x: 56, y: 0, w: 12, h: 164, rx: 0, c: 'p2' }],
    },
  },
  {
    id: 'leg-press', name: 'Leg Press', eq: ['machine'], level: 'Beginner',
    pri: ['quad_vl', 'quad_rf', 'quad_vm'], sec: ['glute_max', 'adductors'], reps: '4 × 10–12',
    rec: { std: [1.0, 1.8, 2.6], per: 'stack' },
    steps: [
      'Sit with your back and hips flat on the pad, feet shoulder-width on the platform.',
      'Release the safeties and lower the platform until knees reach about 90°.',
      'Press through your whole foot until legs are almost straight.',
      'Place feet higher on the platform for more glutes, lower for more quads.',
    ],
    avoid: [
      'Locking your knees hard at the top.',
      'Going so deep that your hips curl off the pad.',
      'Pushing through your toes.',
    ],
    fig: {
      path: 'line',
      s: { P: [74, 132], t: -136, h: 12, A1: [106, 96], A2: [106, 96], ft1: -127, ft2: -127, W1: ['P', 10, -2] },
      e: { A1: [130, 78], A2: [130, 78] },
      props: legPressProps([-7, -25], [13, 1], [106, 96]),
    },
  },
  {
    id: 'leg-extension', name: 'Leg Extension', eq: ['machine'], level: 'Beginner',
    pri: ['quad_rf', 'quad_vl', 'quad_vm'], sec: [], reps: '3 × 12–15',
    rec: { std: [0.3, 0.55, 0.8], per: 'stack' },
    steps: [
      'Sit with your knees lined up with the machine pivot and the pad on your lower shins.',
      'Hold the handles and keep your hips down.',
      'Straighten your legs and squeeze your quads for a second at the top.',
      'Lower slowly over 2–3 seconds.',
    ],
    avoid: [
      'Kicking the weight up with momentum.',
      'Lifting your hips off the seat.',
    ],
    fig: {
      s: { P: [100, 118], t: -96, A1: [140, 156], A2: [140, 156], W1: ['P', 8, 8], ft1: 10 },
      e: { A1: [176, 112], A2: [176, 112], ft1: -70 },
      props: [
        { k: 'rect', x: 58, y: 58, w: 10, h: 72, c: 'p2' }, { k: 'rect', x: 66, y: 125, w: 56, h: 9 },
        { k: 'line', a: [104, 134], b: [104, 164], w: 5 },
        { k: 'circ', at: { seg: ['K1', 'A1'], u: 0.85, v: -7 }, r: 6, z: 'f' },
      ],
    },
  },
  {
    id: 'hack-squat', name: 'Hack Squat', eq: ['machine'], level: 'Intermediate',
    pri: ['quad_vl', 'quad_rf', 'quad_vm'], sec: ['glute_max', 'adductors'], reps: '4 × 8–12',
    rec: { std: [0.6, 1.1, 1.6], per: 'stack' },
    steps: [
      'Stand on the platform with your back flat on the pad and shoulders under the pads.',
      'Feet shoulder-width, middle of the platform.',
      'Release the safeties and squat down until thighs are at least parallel.',
      'Drive up through the whole foot.',
    ],
    avoid: [
      'Heels lifting at the bottom.',
      'Hips peeling off the back pad.',
    ],
    fig: {
      s: { P: [100, 82], t: -108, A1: [128, 154], A2: [124, 154], W1: ['S', 2, 10, 'l'], ft1: -14, ft2: -14 },
      e: { P: [78, 126], t: -112 },
      props: [
        { k: 'line', a: [36, 164], b: [96, 4], w: 5 },
        { k: 'pad', a: ['P', -6, -13, 'l'], b: ['N', -2, -13, 'l'], w: 8 },
        { k: 'pad', a: [104, 163], b: [152, 151], w: 6 },
      ],
    },
  },
  {
    id: 'walking-lunge', name: 'Dumbbell Walking Lunge', eq: ['dumbbell'], level: 'Beginner',
    pri: ['quad_vl', 'quad_rf', 'glute_max'], sec: ['adductors', 'glute_med', 'hams_st'], reps: '3 × 10 each leg',
    rec: { std: [0.08, 0.18, 0.28], per: 'each' },
    steps: [
      'Stand tall with a dumbbell in each hand.',
      'Take a long step forward and lower until both knees are at about 90°.',
      'Push through the front heel and bring the back foot forward into the next step.',
    ],
    avoid: [
      'Steps so short that the front heel lifts.',
      'Back knee slamming into the floor.',
      'Torso leaning far forward.',
    ],
    fig: {
      s: { P: [70, 80], t: -90, A1: [74, 158], A2: [73, 158], W1: ['S', 2, 53] },
      e: { P: [108, 118], t: -88, A1: [146, 158], A2: [74, 150], ft2: 50 },
      props: [{ k: 'db', at: 'W1' }],
    },
  },

  // ---------------- HAMSTRINGS ----------------
  {
    id: 'rdl', name: 'Romanian Deadlift', eq: ['barbell'], level: 'Intermediate',
    pri: ['hams_bf', 'hams_st', 'glute_max'], sec: ['lower_back', 'forearms', 'adductors'], reps: '4 × 8–10',
    rec: { std: [0.5, 0.9, 1.3], per: 'bar', min: 20 },
    steps: [
      'Stand tall holding the bar at your thighs, hands just outside your legs.',
      'Soften your knees and push your hips straight back, sliding the bar down your thighs.',
      'Lower until you feel a strong hamstring stretch (usually mid-shin), back flat.',
      'Drive your hips forward to stand and squeeze your glutes.',
    ],
    avoid: [
      'Rounding your back to reach lower.',
      'Bending the knees too much, which turns it into a squat.',
      'Letting the bar drift away from your legs.',
    ],
    fig: {
      s: { ...STAND, W1: ['S', 6, 52] },
      e: { P: [90, 86], t: -16, W1: ['S', -9, 52] },
      props: [{ k: 'bar', at: 'W1' }],
    },
  },
  {
    id: 'deadlift', name: 'Conventional Deadlift', eq: ['barbell'], level: 'Intermediate',
    pri: ['glute_max', 'hams_bf', 'lower_back'], sec: ['hams_st', 'quad_vl', 'traps_upper', 'forearms', 'lats'], reps: '3 × 3–6',
    rec: { std: [0.7, 1.2, 1.7], per: 'bar', min: 20 },
    steps: [
      'Stand with mid-foot under the bar, feet hip-width.',
      'Hinge and grip the bar just outside your knees. Shins touch the bar.',
      'Pull your chest up, flatten your back and pull the slack out of the bar.',
      'Push the floor away and stand tall, keeping the bar against your legs.',
    ],
    avoid: [
      'Rounding your back off the floor.',
      'Hips shooting up first, which turns it into a stiff-leg pull.',
      'Leaning back at lockout.',
    ],
    fig: {
      s: { P: [89, 106.5], t: -25, A1: [118, 158], A2: [114, 158], W1: [124, 142] },
      e: { P: [110, 80], t: -90, W1: ['S', 5, 53] },
      props: [{ k: 'bar', at: 'W1' }],
    },
  },
  {
    id: 'lying-leg-curl', name: 'Lying Leg Curl', eq: ['machine'], level: 'Beginner',
    pri: ['hams_bf', 'hams_st'], sec: ['calves_gastroc'], reps: '3 × 10–12',
    rec: { std: [0.2, 0.4, 0.6], per: 'stack' },
    steps: [
      'Lie face down with knees just past the bench edge and the pad above your heels.',
      'Hold the handles and press your hips into the bench.',
      'Curl your heels toward your glutes as far as you can.',
      'Lower slowly until your legs are almost straight.',
    ],
    avoid: [
      'Hips lifting off the bench.',
      'Dropping the weight on the way down.',
    ],
    fig: {
      s: { P: [112, 108], t: -2, h: -8, A1: [34, 110], A2: [36, 110], ft1: 110, ft2: 110, W1: [172, 128] },
      e: { A1: [74, 70], A2: [76, 72], ft1: 200, ft2: 200 },
      props: [
        { k: 'rect', x: 54, y: 116, w: 136, h: 8, rx: 4 }, { k: 'line', a: [80, 124], b: [80, 164], w: 4 },
        { k: 'line', a: [170, 124], b: [170, 164], w: 4 },
        { k: 'circ', at: { seg: ['K1', 'A1'], u: 0.9, v: 7 }, r: 6, z: 'f' },
      ],
    },
  },
  {
    id: 'seated-leg-curl', name: 'Seated Leg Curl', eq: ['machine'], level: 'Beginner',
    pri: ['hams_st', 'hams_bf'], sec: ['calves_gastroc'], reps: '3 × 10–12',
    rec: { std: [0.25, 0.45, 0.65], per: 'stack' },
    steps: [
      'Sit with knees lined up with the pivot, the lower pad behind your ankles and the thigh pad snug.',
      'Hold the handles and sit tall.',
      'Curl your heels down and back as far as possible.',
      'Return slowly to straight legs.',
    ],
    avoid: [
      'Thigh pad too loose, letting your hips lift.',
      'Using a range that is too short.',
    ],
    fig: {
      s: { P: [100, 118], t: -96, A1: [176, 112], A2: [176, 112], ft1: -70, ft2: -70, W1: ['P', 8, 8] },
      e: { A1: [128, 152], A2: [128, 152], ft1: 30, ft2: 30 },
      props: [
        { k: 'rect', x: 58, y: 58, w: 10, h: 72, c: 'p2' }, { k: 'rect', x: 66, y: 125, w: 56, h: 9 },
        { k: 'line', a: [104, 134], b: [104, 164], w: 5 },
        { k: 'rect', x: 124, y: 102, w: 14, h: 7, z: 'f' },
        { k: 'circ', at: { seg: ['K1', 'A1'], u: 0.88, v: 7 }, r: 6, z: 'f' },
      ],
    },
  },
  {
    id: 'good-morning', name: 'Good Morning', eq: ['barbell'], level: 'Advanced',
    pri: ['hams_bf', 'hams_st'], sec: ['glute_max', 'lower_back'], reps: '3 × 8–10',
    rec: { std: [0.25, 0.45, 0.7], per: 'bar', min: 20 },
    steps: [
      'Set the bar on your upper back like a squat, feet hip-width.',
      'Soften your knees and push your hips back, lowering your chest.',
      'Stop when your torso is near parallel or your hamstrings are fully stretched.',
      'Drive your hips forward to return to standing.',
    ],
    avoid: [
      'Rounding your back. Start light: this lift punishes bad form.',
      'Bending the knees a lot.',
    ],
    fig: {
      s: { ...STAND, W1: ['S', 2, -11, 'l'], eb1: -1 },
      e: { P: [92, 86], t: -16 },
      props: [{ k: 'bar', at: ['S', 4, -9, 'l'] }],
    },
  },
  {
    id: 'single-leg-rdl', name: 'Single-Leg Romanian Deadlift', eq: ['dumbbell'], level: 'Intermediate',
    pri: ['hams_bf', 'hams_st', 'glute_max'], sec: ['glute_med', 'lower_back'], reps: '3 × 8–10 each leg',
    rec: { std: [0.08, 0.16, 0.25], per: 'each' },
    steps: [
      'Stand on one leg, knee soft, dumbbells in hand.',
      'Hinge forward while the free leg reaches straight back.',
      'Lower until your torso and back leg are near parallel to the floor.',
      'Drive the standing hip forward to return.',
    ],
    avoid: [
      'Hips rotating open (the back toes should point at the floor).',
      'Rounding your back.',
    ],
    fig: {
      s: { ...STAND, A2: [100, 150], ft2: 60, W1: ['S', 4, 52] },
      e: { P: [100, 84], t: -4, A2: [26, 90], ft2: 90, W1: ['S', 2, 52] },
      props: [{ k: 'db', at: 'W1' }],
    },
  },
  {
    id: 'nordic-curl', name: 'Nordic Hamstring Curl', eq: ['bodyweight'], level: 'Advanced',
    pri: ['hams_bf', 'hams_st'], sec: ['calves_gastroc', 'glute_max'], reps: '3 × 4–8',
    rec: { bw: true, note: 'Use a band from above to assist, or slow the lowering further.' },
    steps: [
      'Kneel on a pad with your ankles anchored under something solid.',
      'Keep a straight line from knees to head, hips locked.',
      'Lower forward as slowly as you can, resisting with your hamstrings.',
      'Catch yourself with your hands and push back up lightly.',
    ],
    avoid: [
      'Bending at the hips. This takes the work off the hamstrings.',
      'Dropping fast in the first half.',
    ],
    fig: {
      s: { P: [100, 116], t: -90, A1: [62, 156], A2: [64, 156], ft1: 180, ft2: 180, W1: ['S', -10, 8, 'l'] },
      e: { P: [136, 140], t: -24, W1: ['S', 16, 26] },
      props: [{ k: 'rect', x: 84, y: 159, w: 30, h: 5 }, { k: 'circ', at: ['A1', 0, -9], r: 6 }],
    },
  },
  {
    id: 'sumo-deadlift', name: 'Sumo Deadlift', eq: ['barbell'], level: 'Intermediate',
    pri: ['glute_max', 'adductors', 'quad_vl'], sec: ['hams_st', 'lower_back', 'traps_upper', 'forearms'], reps: '3 × 4–6',
    rec: { std: [0.7, 1.2, 1.7], per: 'bar', min: 20 },
    steps: [
      'Take a wide stance, toes turned out, shins close to the bar.',
      'Grip the bar inside your legs with straight arms.',
      'Push your knees out, chest up, and pull the slack out of the bar.',
      'Push the floor apart and stand tall, hips through at the top.',
    ],
    avoid: [
      'Knees caving in as the bar leaves the floor.',
      'Hips shooting up first.',
    ],
    fig: {
      v: 'front',
      s: { P: [115, 118], t: -90, sc: { t: 0.72 }, A1: [82, 158], A2: [148, 158], ft1: 110, W1: [106, 146], W2: [124, 146] },
      e: { P: [115, 82], sc: { t: 1 }, W1: [107, 96], W2: [123, 96] },
      props: [{ k: 'barF' }],
    },
  },

  // ---------------- INNER / OUTER THIGH ----------------
  {
    id: 'hip-adduction', name: 'Hip Adduction Machine', eq: ['machine'], level: 'Beginner',
    pri: ['adductors'], sec: ['glute_max'], reps: '3 × 12–15',
    rec: { std: [0.4, 0.7, 1.0], per: 'stack' },
    steps: [
      'Sit with the pads on the inside of your knees, legs spread.',
      'Hold the handles and sit tall.',
      'Squeeze your legs together until the pads almost meet.',
      'Open slowly back to the start.',
    ],
    avoid: [
      'Starting wider than your hips can handle.',
      'Letting the stack slam.',
    ],
    fig: {
      v: 'front',
      s: { P: [120, 104], t: -90, sc: { th: 0.45 }, A1: [87, 157], A2: [153, 157], W1: ['P1', -16, 4], W2: ['P2', 16, 4] },
      e: { A1: [112, 160], A2: [128, 160] },
      props: [
        { k: 'rect', x: 101, y: 30, w: 38, h: 76, c: 'p2' }, { k: 'rect', x: 87, y: 106, w: 66, h: 9 },
        { k: 'line', a: [120, 115], b: [120, 164], w: 5 },
        { k: 'pad', a: ['K1', 7, -8], b: ['K1', 7, 8], w: 7, z: 'f' }, { k: 'pad', a: ['K2', -7, -8], b: ['K2', -7, 8], w: 7, z: 'f' },
      ],
    },
  },
  {
    id: 'sumo-squat', name: 'Dumbbell Sumo Squat', eq: ['dumbbell'], level: 'Beginner',
    pri: ['adductors', 'glute_max'], sec: ['quad_vm', 'quad_rf'], reps: '3 × 12–15',
    rec: { std: [0.15, 0.3, 0.45], per: 'one' },
    steps: [
      'Stand with a wide stance, toes turned out 30–45°.',
      'Hold one dumbbell by the end, arms hanging between your legs.',
      'Squat straight down, pushing your knees out over your toes.',
      'Stand by squeezing your glutes and inner thighs.',
    ],
    avoid: [
      'Knees caving in.',
      'Leaning forward to reach the dumbbell lower.',
    ],
    fig: {
      v: 'front',
      s: { P: [115, 84], t: -90, A1: [88, 158], A2: [142, 158], ft1: 120, W1: [113, 104], W2: [117, 104] },
      e: { P: [115, 118], W1: [113, 140], W2: [117, 140] },
      props: [{ k: 'db', at: ['W1', 2, 6] }],
    },
  },

  // ---------------- CALVES ----------------
  {
    id: 'standing-calf-raise', name: 'Standing Calf Raise', eq: ['machine'], level: 'Beginner',
    pri: ['calves_gastroc'], sec: ['calves_soleus'], reps: '4 × 10–15',
    rec: { std: [0.6, 1.1, 1.6], per: 'stack' },
    steps: [
      'Stand with the balls of your feet on the edge of the step and shoulders under the pads.',
      'Keep your knees straight but not locked.',
      'Let your heels drop for a full stretch.',
      'Rise as high as possible onto your toes, pause, and lower slowly.',
    ],
    avoid: [
      'Bouncing at the bottom.',
      'Bending your knees to help.',
    ],
    fig: {
      vb: [0, -16, 240, 196],
      s: { P: [118, 72.5], t: -90, T1: [134, 150], T2: [130, 150], ft1: -22, ft2: -22, W1: ['S', 2, 9, 'l'] },
      e: { P: [119, 63], ft1: 30, ft2: 30 },
      props: [
        { k: 'rect', x: 127, y: 151, w: 26, h: 13, rx: 2 }, { k: 'rect', x: 80, y: -16, w: 7, h: 180, rx: 2, c: 'p2' },
        { k: 'line', a: ['S', -34, -9], b: ['S', -2, -9] },
        { k: 'circ', at: ['S', 0, -9], r: 6, z: 'f' },
      ],
    },
  },
  {
    id: 'seated-calf-raise', name: 'Seated Calf Raise', eq: ['machine'], level: 'Beginner',
    pri: ['calves_soleus'], sec: ['calves_gastroc'], reps: '4 × 12–20',
    rec: { std: [0.3, 0.6, 0.9], per: 'stack' },
    steps: [
      'Sit with the balls of your feet on the step and the pad on top of your thighs, just above the knees.',
      'Release the safety and let your heels drop for a deep stretch.',
      'Push up onto your toes as high as you can.',
      'Pause and lower slowly.',
    ],
    avoid: [
      'Rushing reps. The soleus responds to slow, full range.',
      'Rocking your upper body.',
    ],
    fig: {
      s: { P: [96, 106], t: -90, T1: [150, 150], T2: [146, 150], ft1: -18, ft2: -18, W1: [130, 94] },
      e: { ft1: 28, ft2: 28 },
      props: [
        { k: 'rect', x: 60, y: 113, w: 60, h: 9 }, { k: 'line', a: [90, 122], b: [90, 164], w: 5 },
        { k: 'rect', x: 136, y: 151, w: 26, h: 13, rx: 2 },
        { k: 'pad', a: ['K1', -22, -11], b: ['K1', 4, -11], w: 8, z: 'f' },
      ],
    },
  },

  // ---------------- CHEST ----------------
  {
    id: 'bench-press', name: 'Barbell Bench Press', eq: ['barbell', 'bench'], level: 'Intermediate',
    pri: ['chest_mid', 'chest_lower'], sec: ['chest_upper', 'delt_front', 'triceps_lat'], reps: '4 × 6–10',
    rec: { std: [0.5, 0.85, 1.2], per: 'bar', min: 20 },
    steps: [
      'Lie with eyes under the bar, feet flat, shoulder blades squeezed together and down.',
      'Grip slightly wider than shoulders and unrack with straight arms.',
      'Lower the bar to your mid-chest, elbows at about 45° to your body.',
      'Press up and slightly back toward your shoulders.',
    ],
    avoid: [
      'Elbows flared straight out at 90°. Hard on the shoulders.',
      'Bouncing the bar off your chest.',
      'Lifting your hips off the bench.',
    ],
    fig: {
      s: { P: [120, 116], t: 180, h: 4, A1: [160, 158], A2: [156, 158], W1: ['S', 2, 52, 'l'] },
      e: { W1: ['S', -8, 24, 'l'] },
      props: [{ k: 'bench', x: 30, y: 126, w: 110 }, { k: 'bar', at: 'W1' }],
    },
  },
  {
    id: 'incline-db-press', name: 'Incline Dumbbell Press', eq: ['dumbbell', 'bench'], level: 'Beginner',
    pri: ['chest_upper'], sec: ['delt_front', 'triceps_lat', 'chest_mid'], reps: '3 × 8–12',
    rec: { std: [0.12, 0.25, 0.38], per: 'each' },
    steps: [
      'Set the bench to 30–45°. Sit back with a dumbbell on each thigh and kick them up as you lie back.',
      'Start with the dumbbells above your upper chest, palms forward.',
      'Lower to the sides of your upper chest, elbows slightly tucked.',
      'Press up and slightly together.',
    ],
    avoid: [
      'Bench too steep. Above 45° it becomes a shoulder press.',
      'Arching your back off the pad.',
    ],
    fig: {
      s: { P: [114, 118], t: -142, h: 8, A1: [156, 158], A2: [152, 158], W1: ['S', 4, -53] },
      e: { W1: ['S', 12, -8] },
      props: [
        { k: 'pad', a: ['P', -6, -13, 'l'], b: ['N', 6, -13, 'l'], w: 8 }, { k: 'rect', x: 98, y: 126, w: 42, h: 8 },
        { k: 'line', a: [112, 134], b: [112, 164], w: 5 }, { k: 'db', at: 'W1' },
      ],
    },
  },
  {
    id: 'dips', name: 'Chest Dips', eq: ['bar', 'bodyweight'], level: 'Intermediate',
    pri: ['chest_lower', 'triceps_lat'], sec: ['delt_front', 'chest_mid', 'triceps_long'], reps: '3 × 6–12',
    rec: { bw: true, note: 'Add weight with a dip belt, or use an assisted dip machine to make it easier.' },
    steps: [
      'Support yourself on the bars with straight arms.',
      'Lean your torso forward slightly and let your elbows travel back.',
      'Lower until your shoulders are just below your elbows.',
      'Press back up to straight arms.',
    ],
    avoid: [
      'Dropping too deep with shoulders rolling forward.',
      'Shrugging your shoulders up to your ears.',
    ],
    fig: {
      vb: [0, -32, 240, 212],
      s: { P: [99, 62], t: -80, A1: [84, 130], A2: [86, 130], ft1: 120, ft2: 120, W1: [112, 70] },
      e: { P: [91, 88], t: -64, A1: [68, 138], A2: [70, 138] },
      props: [{ k: 'line', a: [112, 74], b: [112, 164], w: 4 }, { k: 'circ', at: [112, 72], r: 4.5, c: 'p2' }],
    },
  },
  {
    id: 'db-fly', name: 'Dumbbell Fly', eq: ['dumbbell', 'bench'], level: 'Beginner',
    pri: ['chest_mid'], sec: ['chest_upper', 'delt_front'], reps: '3 × 10–12',
    rec: { std: [0.06, 0.12, 0.18], per: 'each' },
    steps: [
      'Lie on a flat bench with dumbbells pressed above your chest, palms facing each other.',
      'With a fixed slight bend in your elbows, open your arms in a wide arc.',
      'Lower until you feel a stretch across your chest (upper arms about level with the bench).',
      'Hug the weights back up along the same arc.',
    ],
    avoid: [
      'Straight, locked elbows. This stresses the elbow and shoulder.',
      'Going too heavy and turning it into a press.',
    ],
    fig: {
      v: 'front',
      s: { P: [115, 110], t: -90, A1: [100, 160], A2: [130, 160], W1: [112, 58], W2: [118, 58], sc: { ua: 0.35, fa: 0.35, sh: 0.35 } },
      e: { W1: [52, 72], W2: [178, 72], sc: { ua: 1, fa: 1, sh: 0.35 } },
      nofloor: true,
      props: [{ k: 'rect', x: 99, y: 18, w: 32, h: 128, rx: 5, c: 'p2' }, { k: 'db', at: 'W1' }, { k: 'db', at: 'W2' }],
    },
  },
  {
    id: 'cable-crossover', name: 'Cable Crossover', eq: ['cable'], level: 'Beginner',
    pri: ['chest_lower', 'chest_mid'], sec: ['delt_front'], reps: '3 × 12–15',
    rec: { std: [0.06, 0.12, 0.18], per: 'side' },
    steps: [
      'Set both pulleys high, take a handle in each hand and step forward into a split stance.',
      'Lean forward slightly with a soft bend in your elbows.',
      'Bring your hands together in a downward arc in front of your hips.',
      'Squeeze your chest, then let your arms open slowly.',
    ],
    avoid: [
      'Pressing the handles instead of hugging.',
      'Letting the cables pull your shoulders forward at the top.',
    ],
    fig: {
      v: 'front',
      s: { P: [120, 82], t: -90, A1: [110, 158], A2: [130, 158], W1: [62, 40], W2: [178, 40] },
      e: { W1: [116, 96], W2: [124, 96], sc: { ua: 0.9, fa: 0.75 } },
      props: [
        { k: 'line', a: [12, 0], b: [12, 164], w: 5 }, { k: 'line', a: [228, 0], b: [228, 164], w: 5 },
        { k: 'cable', from: [16, 8], to: 'W1' }, { k: 'cable', from: [224, 8], to: 'W2' },
      ],
    },
  },
  {
    id: 'push-up', name: 'Push-Up', eq: ['bodyweight'], level: 'Beginner',
    pri: ['chest_mid', 'chest_lower'], sec: ['triceps_lat', 'delt_front', 'abs_upper'], reps: '3 × 10–20',
    rec: { bw: true, note: 'Make it easier with hands on a bench, harder with feet raised.' },
    steps: [
      'Hands slightly wider than shoulders, body straight from head to heels.',
      'Brace your core and squeeze your glutes.',
      'Lower until your chest is just above the floor, elbows at about 45°.',
      'Push the floor away to straight arms.',
    ],
    avoid: [
      'Hips sagging or piking up.',
      'Elbows flaring straight out.',
      'Only doing half reps.',
    ],
    fig: {
      s: { P: [100.2, 124.8], t: -25.3, T1: [40, 162], T2: [42, 162], ft1: 30, ft2: 30, W1: [146, 160] },
      e: { P: [106.2, 141.6], t: -12 },
    },
  },
  {
    id: 'machine-chest-press', name: 'Machine Chest Press', eq: ['machine'], level: 'Beginner',
    pri: ['chest_mid'], sec: ['delt_front', 'triceps_lat', 'chest_upper'], reps: '3 × 10–12',
    rec: { std: [0.35, 0.65, 0.95], per: 'stack' },
    steps: [
      'Adjust the seat so the handles line up with your mid-chest.',
      'Sit back with shoulder blades pulled together.',
      'Press the handles forward until your arms are almost straight.',
      'Return slowly until you feel a chest stretch.',
    ],
    avoid: [
      'Seat too low or high, which shifts the work to the shoulders.',
      'Shoulders rolling forward at full extension.',
    ],
    fig: {
      s: { P: [86, 118], t: -92, A1: [126, 158], A2: [122, 158], W1: ['S', 16, 4] },
      e: { W1: ['S', 53, 4] },
      props: [
        { k: 'rect', x: 60, y: 52, w: 10, h: 74, c: 'p2' }, { k: 'rect', x: 62, y: 125, w: 50, h: 9 },
        { k: 'line', a: [86, 134], b: [86, 164], w: 5 }, { k: 'handle', at: 'W1' },
      ],
    },
  },

  // ---------------- BACK ----------------
  {
    id: 'pull-up', name: 'Pull-Up', eq: ['bar', 'bodyweight'], level: 'Intermediate',
    pri: ['lats'], sec: ['biceps', 'traps_mid', 'delt_rear', 'forearms'], reps: '3 × 5–10',
    rec: { bw: true, note: 'Use an assisted pull-up machine or a band to make it easier, a dip belt to make it harder.' },
    steps: [
      'Hang from the bar with hands slightly wider than shoulders, palms facing away.',
      'Pull your shoulder blades down and back to start.',
      'Drive your elbows down toward your ribs until your chin clears the bar.',
      'Lower all the way to straight arms under control.',
    ],
    avoid: [
      'Kicking or swinging to get up.',
      'Half reps that stop short of straight arms.',
      'Craning your neck to reach the bar.',
    ],
    fig: {
      vb: [0, -56, 240, 236],
      s: { P: [114, 72], t: -88, h: -6, A1: [100, 140], A2: [102, 140], ft1: 100, ft2: 100, W1: [118, -24] },
      e: { P: [105, 38], t: -98, h: -8, A1: [94, 106], A2: [96, 106] },
      props: [{ k: 'line', a: [118, -24], b: [118, -56], w: 3 }, { k: 'circ', at: [118, -24], r: 4.5, c: 'p2' }],
    },
  },
  {
    id: 'chin-up', name: 'Chin-Up', eq: ['bar', 'bodyweight'], level: 'Intermediate',
    pri: ['lats', 'biceps'], sec: ['brachialis', 'traps_mid', 'delt_rear', 'forearms'], reps: '3 × 5–10',
    rec: { bw: true, note: 'Usually a little easier than a pull-up because the biceps help more. Use a band or the assisted machine to make it easier.' },
    steps: [
      'Hang from the bar with hands shoulder-width apart, palms facing you.',
      'Pull your shoulder blades down and back to start.',
      'Pull your elbows down to your sides until your chin is over the bar.',
      'Lower all the way to straight arms under control.',
    ],
    avoid: [
      'Kicking or swinging to get up.',
      'Stopping halfway down instead of reaching straight arms.',
      'Shrugging your shoulders up to your ears at the top.',
    ],
    fig: {
      vb: [0, -56, 240, 236],
      s: { P: [114, 72], t: -88, h: -6, A1: [100, 140], A2: [102, 140], ft1: 100, ft2: 100, W1: [118, -24] },
      e: { P: [105, 34], t: -98, h: -8, A1: [97, 102], A2: [99, 102] },
      props: [{ k: 'line', a: [118, -24], b: [118, -56], w: 3 }, { k: 'circ', at: [118, -24], r: 4.5, c: 'p2' }],
    },
  },
  {
    id: 'negative-pull-up', name: 'Negative Pull-Up', eq: ['bar', 'bodyweight'], level: 'Beginner',
    pri: ['lats'], sec: ['biceps', 'traps_mid', 'delt_rear', 'forearms'], reps: '3 × 3–6',
    rec: { bw: true, note: 'The best way to build up to your first pull-up. Take 3–5 seconds to lower.' },
    steps: [
      'Use a box or bench to get your chin over the bar, hands slightly wider than shoulders.',
      'Hold the top position for a moment with your shoulders down.',
      'Lower yourself slowly, taking 3–5 seconds, until your arms are straight.',
      'Step back up and repeat.',
    ],
    avoid: [
      'Dropping fast at the bottom. Control the whole way.',
      'Jumping up so hard that you swing.',
      'Letting your shoulders shrug up as you hang.',
    ],
    fig: {
      vb: [0, -56, 240, 236],
      s: { P: [105, 38], t: -98, h: -8, A1: [94, 106], A2: [96, 106], ft1: 100, ft2: 100, W1: [118, -24] },
      e: { P: [114, 72], t: -88, h: -6, A1: [100, 140], A2: [102, 140] },
      props: [{ k: 'line', a: [118, -24], b: [118, -56], w: 3 }, { k: 'circ', at: [118, -24], r: 4.5, c: 'p2' }],
    },
  },
  {
    id: 'scapular-pull-up', name: 'Scapular Pull-Up', eq: ['bar', 'bodyweight'], level: 'Beginner',
    pri: ['lats', 'traps_mid'], sec: ['traps_upper', 'forearms'], reps: '3 × 8–12',
    rec: { bw: true, note: 'A small movement that teaches the start of every pull-up and strengthens the shoulder blades.' },
    steps: [
      'Hang from the bar with straight arms, hands slightly wider than shoulders.',
      'Without bending your elbows, pull your shoulder blades down and back. Your body rises a few centimetres.',
      'Hold for a second, chest up.',
      'Slowly let your shoulders rise back up to a full hang.',
    ],
    avoid: [
      'Bending the elbows. This is a shoulder-blade movement only.',
      'Swinging the legs to create the lift.',
    ],
    fig: {
      vb: [0, -56, 240, 236],
      s: { P: [114, 78], t: -88, h: -8, A1: [100, 146], A2: [102, 146], ft1: 100, ft2: 100, W1: [118, -24], shr: 4 },
      e: { P: [114, 72], t: -85, h: -4, A1: [100, 140], A2: [102, 140], shr: -2 },
      props: [{ k: 'line', a: [118, -24], b: [118, -56], w: 3 }, { k: 'circ', at: [118, -24], r: 4.5, c: 'p2' }],
    },
  },
  {
    id: 'dead-hang', name: 'Dead Hang', eq: ['bar', 'bodyweight'], level: 'Beginner',
    pri: ['forearms', 'lats'], sec: ['traps_mid', 'abs_upper'], reps: '3 × 20–45 s',
    rec: { bw: true, note: 'Builds grip strength and stretches the lats and shoulders. Add seconds before adding weight.' },
    steps: [
      'Grab the bar with hands slightly wider than shoulders and let your body hang.',
      'Keep a slight tension in the shoulders so they do not sag fully to your ears.',
      'Keep your legs still and breathe slowly.',
      'Hold for the time, then step down.',
    ],
    avoid: [
      'Swinging or kicking.',
      'Dropping off the bar. Step down onto a box or bench.',
      'Hanging with completely loose shoulders if they hurt.',
    ],
    fig: {
      vb: [0, -56, 240, 236],
      s: { P: [114, 74], t: -89, h: -6, A1: [102, 142], A2: [104, 142], ft1: 100, ft2: 100, W1: [118, -24], shr: 0.6 },
      e: { P: [114, 71], t: -88, h: -4, A1: [102, 139], A2: [104, 139], shr: 0.2 },
      props: [{ k: 'line', a: [118, -24], b: [118, -56], w: 3 }, { k: 'circ', at: [118, -24], r: 4.5, c: 'p2' }],
    },
  },
  {
    id: 'lat-pulldown', name: 'Lat Pulldown', eq: ['machine', 'cable'], level: 'Beginner',
    pri: ['lats'], sec: ['biceps', 'traps_mid', 'delt_rear'], reps: '3 × 8–12',
    rec: { std: [0.4, 0.7, 1.0], per: 'stack' },
    steps: [
      'Sit with your thighs locked under the pads and grip the bar slightly wider than shoulders.',
      'Lean back slightly and lift your chest.',
      'Pull the bar to your upper chest, driving your elbows down and back.',
      'Let the bar rise slowly until your arms are straight.',
    ],
    avoid: [
      'Pulling the bar behind your neck.',
      'Leaning far back and turning it into a row.',
      'Using momentum from your torso.',
    ],
    fig: {
      vb: [0, -20, 240, 200],
      s: { P: [96, 118], t: -100, A1: [140, 158], A2: [136, 158], W1: [110, 22] },
      e: { t: -106, W1: ['S', 15, -5] },
      props: [
        { k: 'rect', x: 70, y: 125, w: 46, h: 9 }, { k: 'line', a: [92, 134], b: [92, 164], w: 5 },
        { k: 'pad', a: [122, 103], b: [140, 103], w: 8, z: 'f' },
        { k: 'cable', from: [112, -13], to: 'W1' }, { k: 'circ', at: 'W1', r: 3.5, c: 'dbk', z: 'f' },
      ],
    },
  },
  {
    id: 'bb-row', name: 'Barbell Bent-Over Row', eq: ['barbell'], level: 'Intermediate',
    pri: ['lats', 'traps_mid'], sec: ['delt_rear', 'biceps', 'lower_back', 'forearms'], reps: '4 × 6–10',
    rec: { std: [0.4, 0.7, 1.0], per: 'bar', min: 20 },
    steps: [
      'Hold the bar at your thighs, hinge until your torso is 30–45° above parallel, knees soft.',
      'Let the bar hang at arm length below your shoulders.',
      'Row the bar to your lower ribs, squeezing your shoulder blades together.',
      'Lower to straight arms without losing your back position.',
    ],
    avoid: [
      'Rounding your back.',
      'Standing up more with each rep and jerking the weight.',
    ],
    fig: {
      s: { P: [92, 88], t: -28, A1: [116, 158], A2: [112, 158], W1: ['S', 2, 53] },
      e: { W1: ['P', 22, 13, 'l'] },
      props: [{ k: 'bar', at: 'W1' }],
    },
  },
  {
    id: 'db-row', name: 'One-Arm Dumbbell Row', eq: ['dumbbell', 'bench'], level: 'Beginner',
    pri: ['lats', 'traps_mid'], sec: ['delt_rear', 'biceps', 'forearms'], reps: '3 × 8–12 each arm',
    rec: { std: [0.15, 0.3, 0.45], per: 'one' },
    steps: [
      'Put one knee and the same hand on a bench, other foot on the floor.',
      'Hold the dumbbell at arm length, back flat and parallel to the floor.',
      'Row the dumbbell toward your hip, elbow close to your body.',
      'Lower slowly to a full stretch.',
    ],
    avoid: [
      'Twisting your torso to lift the weight.',
      'Pulling toward your chest instead of your hip.',
    ],
    fig: {
      s: { P: [94, 84], t: -8, A1: [100, 158], A2: [58, 116], ft2: 180, W1: [140, 130], W2: [148, 124] },
      e: { W1: ['P', 18, 13, 'l'] },
      props: [{ k: 'bench', x: 50, y: 126, w: 116 }, { k: 'db', at: 'W1' }],
    },
  },
  {
    id: 'seated-cable-row', name: 'Seated Cable Row', eq: ['cable'], level: 'Beginner',
    pri: ['traps_mid', 'lats'], sec: ['biceps', 'delt_rear', 'lower_back'], reps: '3 × 10–12',
    rec: { std: [0.4, 0.7, 1.0], per: 'stack' },
    steps: [
      'Sit with feet on the platform, knees slightly bent, and grab the handle.',
      'Sit tall with your chest up and arms straight.',
      'Pull the handle to your belly, squeezing your shoulder blades together.',
      'Let your arms extend forward slowly, keeping your back tall.',
    ],
    avoid: [
      'Rocking your whole torso back and forth.',
      'Shrugging your shoulders up.',
    ],
    fig: {
      s: { P: [80, 124], t: -74, A1: [150, 138], A2: [146, 138], ft1: -70, ft2: -70, W1: [136, 98] },
      e: { t: -96, W1: ['P', 20, 17, 'l'] },
      props: [
        { k: 'rect', x: 46, y: 131, w: 74, h: 8 }, { k: 'line', a: [80, 139], b: [80, 164], w: 5 },
        { k: 'pad', a: [167, 118], b: [155, 152], w: 5 }, { k: 'stack', x: 206, y: 40, h: 124 },
        { k: 'cable', from: [206, 120], to: 'W1' }, { k: 'handle', at: 'W1' },
      ],
    },
  },
  {
    id: 'face-pull', name: 'Face Pull', eq: ['cable'], level: 'Beginner',
    pri: ['delt_rear', 'traps_mid'], sec: ['traps_upper', 'biceps'], reps: '3 × 12–15',
    rec: { std: [0.12, 0.22, 0.32], per: 'stack' },
    steps: [
      'Set a rope at upper-chest to face height and hold it with thumbs pointing back.',
      'Step back so the arms are straight and the cable is tight.',
      'Pull the rope toward your face, splitting it apart, elbows high.',
      'Finish with hands beside your ears, then return slowly.',
    ],
    avoid: [
      'Leaning back and pulling with your body weight.',
      'Elbows dropping below the hands.',
    ],
    fig: {
      vb: [0, -10, 240, 190],
      s: { P: [104, 80], t: -96, A1: [112, 158], A2: [102, 158], W1: ['S', 52, -6], eb1: -1 },
      e: { W1: ['S', 8, -14], eb1: -1 },
      props: [{ k: 'stack', x: 208, y: 4, h: 160 }, { k: 'cable', from: [208, 30], to: 'W1' }, { k: 'circ', at: 'W1', r: 3, c: 'dbk', z: 'f' }],
    },
  },
  {
    id: 'back-extension', name: 'Back Extension (45°)', eq: ['machine', 'bodyweight'], level: 'Beginner',
    pri: ['lower_back'], sec: ['glute_max', 'hams_bf', 'hams_st'], reps: '3 × 12–15',
    rec: { bw: true, note: 'Hold a plate against your chest to add load.' },
    steps: [
      'Set the pad just below your hip bones and hook your ankles under the rollers.',
      'Cross your arms over your chest.',
      'Lower your torso by bending at the hips, back flat.',
      'Rise until your body forms a straight line, squeezing your glutes.',
    ],
    avoid: [
      'Hyperextending past a straight line at the top.',
      'Jerking up with momentum.',
    ],
    fig: {
      s: { P: [112, 82], t: 42, h: 8, sp: 4, A1: [61, 138], A2: [63, 138], ft1: -30, ft2: -30, W1: ['S', -12, 10, 'l'] },
      e: { t: -46, h: 0, sp: 0 },
      props: [
        { k: 'line', a: [120, 102], b: [64, 162], w: 5 }, { k: 'line', a: [112, 110], b: [128, 164], w: 4 }, { k: 'pad', a: [102, 113], b: [110, 105], w: 8 },
        { k: 'pad', a: [50, 152], b: [72, 138], w: 5 }, { k: 'circ', at: ['A1', 4, -9], r: 5.5, z: 'f' },
      ],
    },
  },
  {
    id: 'shrug', name: 'Barbell Shrug', eq: ['barbell'], level: 'Beginner',
    pri: ['traps_upper'], sec: ['forearms', 'traps_mid'], reps: '3 × 10–15',
    rec: { std: [0.6, 1.0, 1.5], per: 'bar', min: 20 },
    steps: [
      'Stand tall holding the bar at your thighs, hands shoulder-width.',
      'Keep your arms straight and relaxed.',
      'Lift your shoulders straight up toward your ears.',
      'Hold for a second, then lower fully.',
    ],
    avoid: [
      'Rolling your shoulders in circles.',
      'Bending your elbows to pull.',
    ],
    fig: {
      v: 'front',
      s: { P: [115, 80], t: -90, A1: [106, 158], A2: [124, 158], W1: [100, 92], W2: [130, 92] },
      e: { shr: 7, W1: [100, 85], W2: [130, 85] },
      props: [{ k: 'barF' }],
    },
  },
  {
    id: 'straight-arm-pulldown', name: 'Straight-Arm Pulldown', eq: ['cable'], level: 'Beginner',
    pri: ['lats'], sec: ['triceps_long', 'delt_rear', 'abs_upper'], reps: '3 × 12–15',
    rec: { std: [0.12, 0.25, 0.35], per: 'stack' },
    steps: [
      'Face a high pulley holding a bar or rope, step back and hinge forward slightly.',
      'Arms straight out in front at about eye level.',
      'Sweep the bar down to your thighs by squeezing your lats.',
      'Let it rise slowly back to eye level.',
    ],
    avoid: [
      'Bending your elbows and turning it into a pushdown.',
      'Rocking your torso to move the weight.',
    ],
    fig: {
      vb: [0, -14, 240, 194],
      s: { P: [100, 82], t: -72, A1: [116, 158], A2: [108, 158], W1: ['S', 40, -34] },
      e: { W1: ['S', -1, 53] },
      props: [{ k: 'stack', x: 210, y: -14, h: 178 }, { k: 'cable', from: [210, -6], to: 'W1' }, { k: 'handle', at: 'W1' }],
    },
  },

  // ---------------- SHOULDERS ----------------
  {
    id: 'ohp', name: 'Standing Overhead Press', eq: ['barbell'], level: 'Intermediate',
    pri: ['delt_front', 'delt_side'], sec: ['triceps_lat', 'traps_upper', 'chest_upper', 'abs_upper'], reps: '4 × 5–8',
    rec: { std: [0.3, 0.55, 0.8], per: 'bar', min: 20 },
    steps: [
      'Hold the bar on your front shoulders, hands just outside shoulder-width.',
      'Squeeze your glutes and brace your core.',
      'Press the bar straight up, moving your head back slightly so it can pass.',
      'Lock out overhead with the bar over your mid-foot, then lower to your shoulders.',
    ],
    avoid: [
      'Leaning back and over-arching your lower back.',
      'Pressing the bar out in front instead of straight up.',
    ],
    fig: {
      vb: [0, -40, 240, 220],
      s: { ...STAND, W1: ['S', 12, -4] },
      e: { W1: ['S', 2, -53] },
      props: [{ k: 'bar', at: 'W1' }],
    },
  },
  {
    id: 'seated-db-press', name: 'Seated Dumbbell Shoulder Press', eq: ['dumbbell', 'bench'], level: 'Beginner',
    pri: ['delt_front', 'delt_side'], sec: ['triceps_lat', 'traps_upper'], reps: '3 × 8–12',
    rec: { std: [0.1, 0.2, 0.3], per: 'each' },
    steps: [
      'Sit on an upright bench with a dumbbell at each shoulder, palms forward.',
      'Back against the pad, core braced.',
      'Press the dumbbells up and slightly in until your arms are straight.',
      'Lower until the dumbbells are at about ear level.',
    ],
    avoid: [
      'Arching your back off the pad.',
      'Banging the dumbbells together at the top.',
    ],
    fig: {
      v: 'front',
      s: { P: [115, 116], t: -90, sc: { th: 0.4 }, A1: [100, 160], A2: [130, 160], W1: ['S1', -14, -8], W2: ['S2', 14, -8], eb1: -1, eb2: 1 },
      e: { W1: ['S1', 2, -52], W2: ['S2', -2, -52] },
      props: [
        { k: 'rect', x: 100, y: 40, w: 30, h: 80, c: 'p2' }, { k: 'rect', x: 92, y: 118, w: 46, h: 8 },
        { k: 'db', at: 'W1' }, { k: 'db', at: 'W2' },
      ],
    },
  },
  {
    id: 'lateral-raise', name: 'Dumbbell Lateral Raise', eq: ['dumbbell'], level: 'Beginner',
    pri: ['delt_side'], sec: ['delt_front', 'traps_upper'], reps: '3 × 12–20',
    rec: { std: [0.04, 0.08, 0.13], per: 'each' },
    steps: [
      'Stand tall with dumbbells at your sides, elbows slightly bent.',
      'Raise your arms out to the sides, leading with your elbows.',
      'Stop at shoulder height, hands no higher than elbows.',
      'Lower slowly over 2–3 seconds.',
    ],
    avoid: [
      'Shrugging the weight up with your traps.',
      'Swinging with your body.',
      'Going too heavy. This muscle is small.',
    ],
    fig: {
      v: 'front',
      s: { P: [115, 80], t: -90, A1: [108, 158], A2: [122, 158], W1: ['S1', -4, 52], W2: ['S2', 4, 52] },
      e: { W1: ['S1', -52, 4], W2: ['S2', 52, 4] },
      props: [{ k: 'db', at: 'W1' }, { k: 'db', at: 'W2' }],
    },
  },
  {
    id: 'front-raise', name: 'Dumbbell Front Raise', eq: ['dumbbell'], level: 'Beginner',
    pri: ['delt_front'], sec: ['chest_upper', 'delt_side'], reps: '3 × 10–15',
    rec: { std: [0.05, 0.09, 0.14], per: 'each' },
    steps: [
      'Stand tall with dumbbells in front of your thighs.',
      'Raise the weights forward with a slight bend in your elbows.',
      'Stop at shoulder height.',
      'Lower slowly.',
    ],
    avoid: [
      'Leaning back to swing the weights up.',
      'Raising above shoulder height.',
    ],
    fig: {
      s: { ...STAND, W1: ['S', 6, 52] },
      e: { W1: ['S', 53, -2] },
      props: [{ k: 'db', at: 'W1' }],
    },
  },
  {
    id: 'upright-row', name: 'Barbell Upright Row', eq: ['barbell'], level: 'Intermediate',
    pri: ['delt_side', 'traps_upper'], sec: ['delt_front', 'biceps'], reps: '3 × 10–12',
    rec: { std: [0.2, 0.35, 0.5], per: 'bar', min: 15 },
    steps: [
      'Hold the bar at your thighs with a grip a bit wider than shoulders.',
      'Lead with your elbows and pull the bar up along your body.',
      'Stop when your upper arms are parallel to the floor.',
      'Lower with control.',
    ],
    avoid: [
      'A narrow grip with elbows going above shoulder height. It can pinch the shoulder.',
      'Leaning back to heave the bar.',
    ],
    fig: {
      v: 'front',
      s: { P: [115, 80], t: -90, A1: [108, 158], A2: [122, 158], W1: [100, 94], W2: [130, 94] },
      e: { W1: [98, 52], W2: [132, 52] },
      props: [{ k: 'barF' }],
    },
  },

  // ---------------- ARMS ----------------
  {
    id: 'bb-curl', name: 'Barbell Curl', eq: ['barbell'], level: 'Beginner',
    pri: ['biceps'], sec: ['brachialis', 'forearms'], reps: '3 × 8–12',
    rec: { std: [0.2, 0.35, 0.5], per: 'bar', min: 10 },
    steps: [
      'Stand with the bar at your thighs, palms up, hands shoulder-width.',
      'Pin your elbows to your sides.',
      'Curl the bar up to your shoulders, squeezing your biceps.',
      'Lower slowly to straight arms.',
    ],
    avoid: [
      'Swinging your hips and leaning back.',
      'Elbows drifting forward at the top.',
    ],
    fig: {
      s: { ...STAND, W1: ['S', 8, 52] },
      e: { W1: ['S', 16, 4] },
      props: [{ k: 'bar', at: 'W1', r: 13 }],
    },
  },
  {
    id: 'hammer-curl', name: 'Dumbbell Hammer Curl', eq: ['dumbbell'], level: 'Beginner',
    pri: ['brachialis', 'forearms'], sec: ['biceps'], reps: '3 × 10–12',
    rec: { std: [0.08, 0.15, 0.22], per: 'each' },
    steps: [
      'Stand with dumbbells at your sides, palms facing your body.',
      'Keep your elbows pinned to your sides.',
      'Curl the weights up keeping your palms facing in (like holding a hammer).',
      'Lower slowly.',
    ],
    avoid: [
      'Swinging the dumbbells.',
      'Rotating your wrists. The palms stay facing in.',
    ],
    fig: {
      s: { ...STAND, W1: ['S', 8, 52] },
      e: { W1: ['S', 16, 4] },
      props: [{ k: 'db', at: 'W1' }],
    },
  },
  {
    id: 'preacher-curl', name: 'Preacher Curl', eq: ['barbell', 'machine'], level: 'Beginner',
    pri: ['biceps'], sec: ['brachialis'], reps: '3 × 10–12',
    rec: { std: [0.15, 0.28, 0.42], per: 'bar', min: 10 },
    steps: [
      'Sit at the preacher bench with your upper arms flat on the pad.',
      'Hold an EZ bar with palms up.',
      'Curl the bar up until your forearms are vertical.',
      'Lower slowly until your arms are almost straight.',
    ],
    avoid: [
      'Dropping fast into a fully locked elbow at the bottom.',
      'Lifting your elbows off the pad.',
    ],
    fig: {
      s: { P: [94, 118], t: -80, A1: [130, 158], A2: [126, 158], W1: [139, 106] },
      e: { W1: [126, 63] },
      props: [
        { k: 'pad', a: [117, 101], b: [133, 117], w: 8, z: 'f' }, { k: 'line', a: [128, 112], b: [128, 164], w: 5 },
        { k: 'rect', x: 70, y: 125, w: 40, h: 8 }, { k: 'line', a: [90, 133], b: [90, 164], w: 4 },
        { k: 'bar', at: 'W1', r: 13 },
      ],
    },
  },
  {
    id: 'triceps-pushdown', name: 'Cable Triceps Pushdown', eq: ['cable'], level: 'Beginner',
    pri: ['triceps_lat'], sec: ['triceps_long'], reps: '3 × 10–15',
    rec: { std: [0.2, 0.35, 0.5], per: 'stack' },
    steps: [
      'Stand facing a high pulley with a bar or rope, elbows tucked at your sides.',
      'Lean forward very slightly.',
      'Push down until your arms are straight and squeeze your triceps.',
      'Let your forearms rise to just above parallel, elbows staying still.',
    ],
    avoid: [
      'Elbows flaring out or moving forward.',
      'Leaning your bodyweight onto the bar.',
    ],
    fig: {
      vb: [0, -16, 240, 196],
      s: { P: [108, 80], t: -84, A1: [114, 158], A2: [108, 158], W1: ['S', 18, 22] },
      e: { W1: ['S', 8, 53] },
      props: [{ k: 'stack', x: 160, y: -16, h: 180 }, { k: 'cable', from: [160, -8], to: 'W1' }, { k: 'handle', at: 'W1' }],
    },
  },
  {
    id: 'overhead-extension', name: 'Overhead Dumbbell Triceps Extension', eq: ['dumbbell'], level: 'Beginner',
    pri: ['triceps_long'], sec: ['triceps_lat'], reps: '3 × 10–12',
    rec: { std: [0.1, 0.2, 0.3], per: 'one' },
    steps: [
      'Hold one dumbbell overhead with both hands, arms straight.',
      'Keep your elbows pointing forward and close to your head.',
      'Lower the dumbbell behind your head until you feel a deep stretch.',
      'Extend back up to straight arms.',
    ],
    avoid: [
      'Elbows flaring wide.',
      'Arching your lower back. Brace your core or do it seated.',
    ],
    fig: {
      vb: [0, -36, 240, 216],
      s: { ...STAND, W1: ['S', -10, -4] },
      e: { W1: ['S', 3, -53] },
      props: [{ k: 'db', at: 'W1' }],
    },
  },
  {
    id: 'skull-crusher', name: 'EZ-Bar Skull Crusher', eq: ['barbell', 'bench'], level: 'Intermediate',
    pri: ['triceps_long'], sec: ['triceps_lat'], reps: '3 × 8–12',
    rec: { std: [0.15, 0.28, 0.42], per: 'bar', min: 10 },
    steps: [
      'Lie on a flat bench holding an EZ bar above your chest, arms straight.',
      'Tilt your arms slightly back toward your head.',
      'Bend only at the elbows to lower the bar toward your forehead.',
      'Extend back to straight arms.',
    ],
    avoid: [
      'Elbows flaring out to the sides.',
      'Moving your upper arms, which turns it into a press.',
    ],
    fig: {
      s: { P: [120, 116], t: 180, h: 4, A1: [160, 158], A2: [156, 158], W1: ['S', -6, -53] },
      e: { W1: ['S', -30, -21] },
      props: [{ k: 'bench', x: 30, y: 126, w: 110 }, { k: 'bar', at: 'W1', r: 13 }],
    },
  },
  {
    id: 'bench-dip', name: 'Bench Dip', eq: ['bench', 'bodyweight'], level: 'Beginner',
    pri: ['triceps_lat', 'triceps_long'], sec: ['delt_front', 'chest_lower'], reps: '3 × 10–15',
    rec: { bw: true, note: 'Bend your knees to make it easier, or put a plate on your lap.' },
    steps: [
      'Sit on the edge of a bench, hands beside your hips, fingers forward.',
      'Slide your hips off the bench with legs out in front.',
      'Bend your elbows straight back to lower until they reach about 90°.',
      'Press back up to straight arms.',
    ],
    avoid: [
      'Going deeper than 90°, which strains the front of the shoulder.',
      'Hips drifting far away from the bench.',
    ],
    fig: {
      s: { P: [101, 114], t: -90, A1: [164, 156], A2: [160, 156], ft1: -70, ft2: -70, W1: [88, 124] },
      e: { P: [103, 138] },
      props: [{ k: 'bench', x: 30, y: 126, w: 60 }],
    },
  },
  {
    id: 'farmers-carry', name: "Farmer's Carry", eq: ['dumbbell', 'kettlebell'], level: 'Beginner',
    pri: ['forearms', 'traps_upper'], sec: ['abs_upper', 'obliques', 'glute_med'], reps: '3 × 30–40 m',
    rec: { std: [0.25, 0.45, 0.65], per: 'each' },
    steps: [
      'Pick up a heavy dumbbell or kettlebell in each hand.',
      'Stand tall, shoulders down and back, core braced.',
      'Walk with short, quick steps for the set distance or time.',
    ],
    avoid: [
      'Leaning to one side or hunching forward.',
      'Letting your shoulders get pulled up toward your ears.',
    ],
    fig: {
      s: { P: [114, 82], t: -90, A1: [134, 158], A2: [96, 156], ft2: 25, W1: ['S', 2, 53] },
      e: { A1: [96, 156], A2: [134, 158], ft1: 25, ft2: 0 },
      props: [{ k: 'db', at: 'W1' }],
    },
  },

  // ---------------- CORE ----------------
  {
    id: 'plank', name: 'Plank', eq: ['bodyweight'], level: 'Beginner',
    pri: ['abs_upper', 'abs_lower'], sec: ['obliques', 'delt_front', 'glute_max'], reps: '3 × 30–60 s',
    rec: { bw: true, note: 'Lift one foot, or have a partner place a plate on your back.' },
    steps: [
      'Forearms on the floor, elbows under your shoulders.',
      'Legs straight, up on your toes.',
      'Squeeze your glutes and pull your belly button in.',
      'Hold a straight line from head to heels and keep breathing.',
    ],
    avoid: [
      'Hips sagging toward the floor.',
      'Hips piking up high.',
    ],
    fig: {
      s: { P: [97, 139.4], t: -12.3, T1: [30, 162], T2: [32, 162], ft1: 40, ft2: 40, W1: [166, 158] },
      e: {},
      props: [{ k: 'mat', x: 14, w: 180 }],
    },
  },
  {
    id: 'stomach-vacuum', name: 'Stomach Vacuum', eq: ['bodyweight'], level: 'Beginner',
    pri: ['abs_lower'], sec: ['obliques', 'abs_upper'], reps: '3 × 15–30 s',
    rec: { bw: true, note: 'Hold longer, or do it on hands and knees, where your belly has to be lifted against gravity.' },
    steps: [
      'Stand tall with your hands behind your head or on your hips. You can also do it on hands and knees or lying on your back.',
      'Breathe out through your mouth until your lungs feel empty.',
      'Pull your belly button in toward your spine, as if you close tight jeans. Your ribs and back don\'t move.',
      'Hold it and take small, short breaths. Let go, take two normal breaths and repeat.',
    ],
    avoid: [
      'Holding your breath until you get dizzy.',
      'Rounding your back or leaning over instead of pulling the belly in.',
    ],
    fig: { v: 'front', s: { P: [115, 80], t: -90, A1: [106, 158], A2: [124, 158], W1: ['P1', -8, -8], W2: ['P2', 8, -8] }, e: {} },
  },
  {
    id: 'bird-dog', name: 'Bird Dog', eq: ['bodyweight'], level: 'Beginner',
    pri: ['lower_back', 'obliques'], sec: ['glute_max', 'abs_upper', 'abs_lower', 'delt_front'], reps: '3 × 8–10 each side',
    rec: { bw: true, note: 'Hold each rep for 5 seconds, or draw small squares with your hand and foot.' },
    steps: [
      'Start on hands and knees: hands under your shoulders, knees under your hips.',
      'Pull your belly in so your back is flat like a table.',
      'Stretch one arm forward and the opposite leg back until both are level with your body.',
      'Hold for 2–3 seconds without tipping to one side, return slowly and change sides.',
    ],
    avoid: [
      'Lifting the leg so high that your lower back arches.',
      'Tipping your hips to one side.',
    ],
    fig: {
      s: { P: [82, 112], t: -2, h: -4, A1: [44, 156], A2: [46, 156], ft1: 180, ft2: 180, W1: [128, 160] },
      e: { W1: ['S', 52, -4], W2: [128, 160], A2: [6, 112], ft2: 120 },
      props: [{ k: 'mat', x: 24, w: 130 }],
    },
  },
  {
    id: 'hollow-hold', name: 'Hollow Hold', eq: ['bodyweight'], level: 'Intermediate',
    pri: ['abs_upper', 'abs_lower'], sec: ['hip_flexors', 'obliques'], reps: '3 × 15–40 s',
    rec: { bw: true, note: 'Lower your legs a little more, or rock back and forth without losing the shape.' },
    steps: [
      'Lie on your back, bring your knees over your hips and press your lower back into the floor.',
      'Lift your head and shoulders.',
      'Straighten your legs and stretch your arms past your ears. Only your lower back and hips touch the floor.',
      'Hold and keep breathing. Bend your knees or bring your arms forward when your lower back starts to lift.',
    ],
    avoid: [
      'Lower back arching off the floor.',
      'Lowering your legs further than you can hold.',
    ],
    fig: {
      s: { ...SUPINE, P: [124, 152], A1: [162, 112], A2: [160, 114], ft1: -80, ft2: -80, W1: ['S', 40, -34] },
      e: { A1: [200, 136], A2: [198, 137], ft1: -30, ft2: -30, W1: ['S', -50, -12] },
      props: [{ k: 'mat', x: 22, w: 190 }],
    },
  },
  {
    id: 'pallof-press', name: 'Pallof Press', eq: ['cable', 'band'], level: 'Beginner',
    pri: ['obliques'], sec: ['abs_upper', 'abs_lower', 'glute_med'], reps: '3 × 10–12 each side',
    rec: { std: [0.08, 0.15, 0.24], per: 'stack' },
    steps: [
      'Set the pulley at chest height. Stand side-on, a big step away, and hold the handle with both hands at your chest.',
      'Feet shoulder-width, knees soft, glutes and belly tight.',
      'Press the handle straight out in front of you. The cable tries to turn you: don\'t let it.',
      'Hold for 2 seconds with long arms, bring it back to your chest, and later change sides.',
    ],
    avoid: [
      'Turning toward the machine when your arms are long.',
      'Leaning away from the machine to balance the weight.',
    ],
    fig: {
      v: 'front',
      s: { P: [115, 82], t: -90, A1: [98, 158], A2: [132, 158], W1: [112, 46], W2: [118, 46], sc: { ua: 0.8, fa: 0.6 } },
      e: {},
      props: [{ k: 'line', a: [16, 0], b: [16, 164], w: 6 }, { k: 'cable', from: [20, 46], to: 'W1' }, { k: 'handle', at: 'W1' }],
    },
  },
  {
    id: 'crunch', name: 'Crunch', eq: ['bodyweight'], level: 'Beginner',
    pri: ['abs_upper'], sec: ['abs_lower', 'obliques'], reps: '3 × 15–20',
    rec: { bw: true, note: 'Hold a plate on your chest, or switch to the cable crunch.' },
    steps: [
      'Lie on your back with knees bent and feet flat.',
      'Fingertips lightly behind your ears.',
      'Curl your shoulders off the floor by shortening your abs.',
      'Pause, then lower slowly.',
    ],
    avoid: [
      'Pulling on your head and neck.',
      'Sitting all the way up with momentum.',
    ],
    fig: {
      s: { ...SUPINE, W1: ['H', -2, -6, 'l'] },
      e: { t: 197, sp: 9, h: 12 },
      props: [{ k: 'mat', x: 30, w: 160 }],
    },
  },
  {
    id: 'hanging-leg-raise', name: 'Hanging Leg Raise', eq: ['bar'], level: 'Advanced',
    pri: ['abs_lower', 'hip_flexors'], sec: ['abs_upper', 'obliques', 'forearms'], reps: '3 × 8–12',
    rec: { bw: true, note: 'Make it easier by raising bent knees instead of straight legs.' },
    steps: [
      'Hang from a pull-up bar with straight arms.',
      'Brace your core so you do not swing.',
      'Raise your legs to hip height (or higher) by curling your pelvis up.',
      'Lower slowly without swinging.',
    ],
    avoid: [
      'Swinging and using momentum.',
      'Only lifting with the hip flexors. Tilt your pelvis up at the top.',
    ],
    fig: {
      vb: [0, -40, 240, 220],
      s: { P: [112, 72], t: -88, h: -4, A1: [114, 150], A2: [112, 150], ft1: 80, ft2: 80, W1: [114, -24] },
      e: { P: [108, 72], t: -94, A1: [188, 70], A2: [186, 72], ft1: -60, ft2: -60 },
      props: [{ k: 'line', a: [114, -24], b: [114, -40], w: 3 }, { k: 'circ', at: [114, -24], r: 4.5, c: 'p2' }],
    },
  },
  {
    id: 'hanging-knee-raise', name: 'Hanging Knee Raise', eq: ['bar'], level: 'Intermediate',
    pri: ['abs_lower', 'hip_flexors'], sec: ['abs_upper', 'obliques', 'forearms'], reps: '3 × 10–15',
    rec: { bw: true, note: 'The easier version of the hanging leg raise. Straighten your legs more to make it harder.' },
    steps: [
      'Hang from a pull-up bar with straight arms and your shoulders pulled down.',
      'Brace your core so your body stays still.',
      'Bring your knees up toward your chest and curl your pelvis up at the top.',
      'Lower slowly until your legs are straight again.',
    ],
    avoid: [
      'Swinging and using momentum.',
      'Stopping with the knees at hip height. Curl the pelvis to work the abs.',
      'Dropping the legs fast.',
    ],
    fig: {
      vb: [0, -40, 240, 220],
      s: { P: [112, 72], t: -88, h: -4, A1: [114, 150], A2: [112, 150], ft1: 80, ft2: 80, W1: [114, -24] },
      e: { P: [108, 68], t: -96, A1: [146, 104], A2: [144, 106], ft1: 30, ft2: 30 },
      props: [{ k: 'line', a: [114, -24], b: [114, -40], w: 3 }, { k: 'circ', at: [114, -24], r: 4.5, c: 'p2' }],
    },
  },
  {
    id: 'hanging-oblique-raise', name: 'Hanging Oblique Knee Raise', eq: ['bar'], level: 'Intermediate',
    pri: ['obliques', 'abs_lower'], sec: ['hip_flexors', 'abs_upper', 'forearms'], reps: '3 × 8–12 each side',
    rec: { bw: true, note: 'Alternate sides, or do all reps on one side and then the other.' },
    steps: [
      'Hang from a pull-up bar with straight arms and your shoulders pulled down.',
      'Bring your knees up and across toward one side, twisting your hips.',
      'Squeeze the side of your waist at the top.',
      'Lower slowly to the middle and repeat to the other side.',
    ],
    avoid: [
      'Swinging the legs from side to side.',
      'Twisting the shoulders instead of the hips.',
    ],
    fig: {
      v: 'front',
      vb: [0, -40, 240, 220],
      s: { P: [120, 74], t: -90, A1: [114, 152], A2: [126, 152], W1: [100, -24], W2: [140, -24] },
      e: { P: [116, 70], t: -82, A1: [150, 112], A2: [158, 118], kb1: -1, kb2: -1, ft1: 160, ft2: 160 },
      props: [{ k: 'line', a: ['W1', -22, 0], b: ['W2', 22, 0], w: 3 }],
    },
  },
  {
    id: 'toes-to-bar', name: 'Toes-to-Bar', eq: ['bar'], level: 'Advanced',
    pri: ['abs_lower', 'abs_upper'], sec: ['hip_flexors', 'lats', 'obliques', 'forearms'], reps: '3 × 5–10',
    rec: { bw: true, note: 'Master the hanging leg raise first. Bend the knees a little if you cannot reach the bar yet.' },
    steps: [
      'Hang from the bar with straight arms, hands shoulder-width apart.',
      'Press the bar slightly down with straight arms and lean your shoulders back a little.',
      'Lift your legs and curl your hips until your toes touch the bar.',
      'Lower your legs slowly in front of you, without swinging back.',
    ],
    avoid: [
      'Big swings to throw the legs up.',
      'Bending the knees a lot to make the reach shorter.',
      'Letting the legs drop at the end of each rep.',
    ],
    fig: {
      vb: [0, -56, 240, 236],
      s: { P: [112, 72], t: -88, h: -4, A1: [114, 150], A2: [112, 150], ft1: 80, ft2: 80, W1: [114, -24] },
      e: { P: [98, 54], t: -118, h: 6, A1: [124, -20], A2: [122, -18], ft1: -60, ft2: -60 },
      props: [{ k: 'line', a: [114, -24], b: [114, -40], w: 3 }, { k: 'circ', at: [114, -24], r: 4.5, c: 'p2' }],
    },
  },
  {
    id: 'cable-crunch', name: 'Kneeling Cable Crunch', eq: ['cable'], level: 'Intermediate',
    pri: ['abs_upper', 'abs_lower'], sec: ['obliques'], reps: '3 × 12–15',
    rec: { std: [0.3, 0.5, 0.75], per: 'stack' },
    steps: [
      'Kneel facing a high pulley, holding a rope beside your head.',
      'Keep your hips still and high.',
      'Crunch down by curling your ribs toward your hips.',
      'Return slowly until your abs are stretched.',
    ],
    avoid: [
      'Sitting back on your heels and pulling with your hips.',
      'Pulling with your arms.',
    ],
    fig: {
      vb: [0, -16, 240, 196],
      s: { P: [104, 116], t: -84, A1: [66, 156], A2: [68, 156], ft1: 180, ft2: 180, W1: ['H', 4, 12, 'l'] },
      e: { t: -8, sp: 13, h: 18 },
      props: [{ k: 'stack', x: 200, y: -16, h: 180 }, { k: 'cable', from: [200, -8], to: 'W1' }, { k: 'mat', x: 50, w: 80 }],
    },
  },
  {
    id: 'dead-bug', name: 'Dead Bug', eq: ['bodyweight'], level: 'Beginner',
    pri: ['abs_lower', 'abs_upper'], sec: ['obliques', 'hip_flexors'], reps: '3 × 8–10 each side',
    rec: { bw: true, note: 'Hold a light dumbbell in your hands, or move slower.' },
    steps: [
      'Lie on your back, arms pointing at the ceiling, hips and knees bent at 90°.',
      'Press your lower back into the floor.',
      'Slowly lower one arm overhead and the opposite leg toward the floor.',
      'Return and switch sides, never letting your lower back lift.',
    ],
    avoid: [
      'Lower back arching off the floor.',
      'Rushing the movement.',
    ],
    fig: {
      s: { ...SUPINE, P: [124, 152], A1: [162, 112], A2: [160, 114], ft1: -80, ft2: -80, W1: ['S', 2, -53] },
      e: { W1: ['S', -52, 4], W2: ['S', 2, -53], A2: [200, 140], ft2: -30 },
      props: [{ k: 'mat', x: 22, w: 190 }],
    },
  },
  {
    id: 'lying-leg-raise', name: 'Lying Leg Raise', eq: ['bodyweight'], level: 'Beginner',
    pri: ['abs_lower', 'hip_flexors'], sec: ['abs_upper'], reps: '3 × 10–15',
    rec: { bw: true, note: 'Bend your knees to make it easier, add ankle weights to make it harder.' },
    steps: [
      'Lie on your back, legs straight, hands flat by your hips.',
      'Press your lower back into the floor.',
      'Raise your legs until they point at the ceiling.',
      'Lower slowly, stopping just before your lower back starts to arch.',
    ],
    avoid: [
      'Letting your lower back arch as your legs lower.',
      'Dropping your legs fast.',
    ],
    fig: {
      s: { ...SUPINE, A1: [196, 154], A2: [194, 154], ft1: -60, ft2: -60, W1: [128, 160] },
      e: { A1: [122, 74], A2: [120, 76], ft1: -110, ft2: -110 },
      props: [{ k: 'mat', x: 30, w: 190 }],
    },
  },
  {
    id: 'side-plank', name: 'Side Plank', eq: ['bodyweight'], level: 'Beginner',
    pri: ['obliques'], sec: ['glute_med', 'abs_upper', 'abs_lower'], reps: '3 × 20–45 s each side',
    rec: { bw: true, note: 'Raise your top leg, or add hip dips.' },
    steps: [
      'Lie on your side with your elbow under your shoulder and legs stacked.',
      'Lift your hips until your body is a straight line from head to feet.',
      'Reach your top arm to the ceiling or rest it on your hip.',
      'Hold, keeping your hips high.',
    ],
    avoid: [
      'Hips sagging toward the floor.',
      'Rolling your chest toward the floor.',
    ],
    fig: {
      v: 'front',
      s: { P: [110, 145], t: 209, A1: [184, 155], A2: [184, 144], W1: [70, 160], W2: ['P2', -4, -6], sc: { fa: 0.3 }, ft1: 4, ft2: 4, kb1: -1, kb2: 1, eb1: -1, eb2: 1 },
      e: { P: [111.5, 127.5], t: 192, W2: ['S2', 0, -53] },
      props: [{ k: 'mat', x: 40, w: 160 }],
    },
  },
  {
    id: 'ab-wheel', name: 'Ab Wheel Rollout', eq: ['bodyweight'], level: 'Advanced',
    pri: ['abs_upper', 'abs_lower'], sec: ['lats', 'obliques', 'hip_flexors'], reps: '3 × 6–10',
    rec: { bw: true, note: 'Roll out only partway, or toward a wall to limit the range.' },
    steps: [
      'Kneel holding the wheel under your shoulders.',
      'Brace hard and tuck your pelvis slightly.',
      'Roll forward as far as you can without your lower back sagging.',
      'Pull back to the start using your abs.',
    ],
    avoid: [
      'Lower back sagging at full extension.',
      'Leading with your hips on the way back.',
    ],
    fig: {
      s: { P: [72, 116], t: -24, A1: [30, 156], A2: [32, 156], ft1: 180, ft2: 180, W1: [122, 150] },
      e: { P: [100, 140], t: -8, W1: ['S', 52, 7] },
      props: [{ k: 'wheel', at: ['W1', 0, 4], r: 9 }, { k: 'mat', x: 14, w: 60 }],
    },
  },

  // ---------------- MORE CORE: FLOOR, WEIGHTS AND THE FOAM ROLLER ----------------
  {
    id: 'reverse-crunch', name: 'Reverse Crunch', eq: ['bodyweight'], level: 'Beginner',
    pri: ['abs_lower'], sec: ['abs_upper', 'obliques', 'hip_flexors'], reps: '3 × 10–15',
    rec: { bw: true, note: 'Lower your legs slower (3 seconds), or do it on a bench holding on behind your head.' },
    steps: [
      'Lie on your back, hands flat by your hips, knees bent and lifted above your hips.',
      'Press your lower back into the floor and pull your belly in.',
      'Curl your hips off the floor, bringing your knees toward your chest.',
      'Lower your hips slowly, one part of the spine after the other, until your back is flat again.',
    ],
    avoid: [
      'Swinging the legs to throw the hips up.',
      'Pushing hard into the floor with your hands.',
    ],
    fig: {
      s: { ...SUPINE, P: [124, 152], A1: [160, 112], A2: [158, 114], ft1: -70, ft2: -70, W1: [130, 160] },
      e: { P: [122, 146], t: 174, A1: [124, 90], A2: [122, 92], ft1: -50, ft2: -50 },
      props: [{ k: 'mat', x: 22, w: 190 }],
    },
  },
  {
    id: 'bicycle-crunch', name: 'Bicycle Crunch', eq: ['bodyweight'], level: 'Beginner',
    pri: ['obliques', 'abs_upper'], sec: ['abs_lower', 'hip_flexors'], reps: '3 × 10–16 each side',
    rec: { bw: true, note: 'Go slower and hold each twist for a second. Faster is not harder.' },
    steps: [
      'Lie on your back, fingertips lightly behind your ears, and lift your shoulders off the floor.',
      'Lift your feet and bend your knees to 90°.',
      'Bring one knee in while you turn that side of your chest toward it, and stretch the other leg long.',
      'Change sides in a slow pedalling movement. Your lower back stays on the floor.',
    ],
    avoid: [
      'Pulling on your head to get the elbow to the knee.',
      'Pedalling fast with small twists.',
    ],
    fig: {
      s: { ...SUPINE, P: [124, 152], t: 197, sp: 9, h: 12, W1: ['H', -2, -6, 'l'], A1: [150, 116], A2: [198, 138], ft1: -40, ft2: -20 },
      e: { A1: [198, 138], A2: [150, 116], ft1: -20, ft2: -40 },
      props: [{ k: 'mat', x: 22, w: 190 }],
    },
  },
  {
    id: 'flutter-kicks', name: 'Flutter Kicks', eq: ['bodyweight'], level: 'Beginner',
    pri: ['abs_lower', 'hip_flexors'], sec: ['abs_upper', 'quad_rf'], reps: '3 × 20–40 s',
    rec: { bw: true, note: 'Lower your legs closer to the floor, or lift your head and shoulders too.' },
    steps: [
      'Lie on your back, hands flat by your hips or under your bottom.',
      'Press your lower back into the floor and lift both straight legs a hand above it.',
      'Kick small and fast: one leg up, the other down, like swimming.',
      'Keep breathing. Lift the legs higher when your lower back starts to lift.',
    ],
    avoid: [
      'Lower back arching off the floor.',
      'Big kicks from the knees instead of long legs.',
    ],
    fig: {
      s: { ...SUPINE, W1: [126, 160], A1: [194, 136], A2: [196, 150], ft1: -30, ft2: -10 },
      e: { A1: [196, 150], A2: [194, 136], ft1: -10, ft2: -30 },
      props: [{ k: 'mat', x: 22, w: 190 }],
    },
  },
  {
    id: 'v-up', name: 'V-Up', eq: ['bodyweight'], level: 'Intermediate',
    pri: ['abs_upper', 'abs_lower'], sec: ['hip_flexors', 'obliques'], reps: '3 × 8–12',
    rec: { bw: true, note: 'Too hard? Bend the knees (tuck-up). Harder: hold a light dumbbell in your hands.' },
    steps: [
      'Lie on your back with straight legs and your arms stretched past your head.',
      'Pull your belly in and lift arms, chest and legs at the same time.',
      'Reach your hands toward your feet at the top: your body makes a V.',
      'Lower slowly until your shoulders and heels almost touch the floor.',
    ],
    avoid: [
      'Throwing yourself up with the arms.',
      'Lower back arching when the legs come down.',
    ],
    fig: {
      s: { ...SUPINE, A1: [196, 152], A2: [194, 152], ft1: -40, ft2: -40, W1: ['S', -52, 2] },
      e: { P: [120, 154], t: 236, sp: 6, h: 6, A1: [160, 88], A2: [158, 90], ft1: -70, ft2: -70, W1: [150, 96] },
      props: [{ k: 'mat', x: 18, w: 200 }],
    },
  },
  {
    id: 'mountain-climber', name: 'Mountain Climbers', eq: ['bodyweight'], level: 'Beginner',
    pri: ['abs_upper', 'abs_lower'], sec: ['hip_flexors', 'delt_front', 'quad_rf'], reps: '3 × 20–40 s',
    rec: { bw: true, note: 'Go faster for more cardio, or slow and touch the knee to the opposite elbow for the waist.' },
    steps: [
      'Start in a high plank: hands under your shoulders, body in one straight line.',
      'Pull one knee toward your chest without lifting your hips.',
      'Put it back and bring the other knee in.',
      'Keep a steady rhythm and keep your shoulders above your hands.',
    ],
    avoid: [
      'Hips piking up high.',
      'Shoulders drifting back behind the hands.',
    ],
    fig: {
      s: { P: [100.2, 124.8], t: -25.3, T1: [40, 162], T2: [42, 162], ft1: 30, ft2: 30, kb1: 1, kb2: 1, W1: [146, 160] },
      e: { P: [102, 122], T1: [116, 146], ft1: 50 },
      props: [{ k: 'mat', x: 20, w: 150 }],
    },
  },
  {
    id: 'weighted-crunch', name: 'Weighted Crunch', eq: ['dumbbell', 'bodyweight'], level: 'Beginner',
    pri: ['abs_upper'], sec: ['abs_lower', 'obliques'], reps: '3 × 10–15',
    rec: { std: [0.06, 0.12, 0.2], per: 'one' },
    steps: [
      'Lie on your back with knees bent and feet flat.',
      'Hold a dumbbell or plate on your chest with both hands.',
      'Breathe out and curl your shoulders off the floor, ribs toward your hips.',
      'Pause for a second, then lower slowly.',
    ],
    avoid: [
      'Sitting all the way up with momentum.',
      'Holding the weight high above your head to make it easier to swing.',
    ],
    fig: {
      s: { ...SUPINE, W1: ['S', -12, 9, 'l'] },
      e: { t: 197, sp: 9, h: 12 },
      props: [{ k: 'mat', x: 30, w: 160 }, { k: 'db', at: 'W1' }],
    },
  },
  {
    id: 'russian-twist', name: 'Russian Twist', eq: ['dumbbell', 'kettlebell', 'bodyweight'], level: 'Intermediate',
    pri: ['obliques'], sec: ['abs_upper', 'abs_lower', 'hip_flexors'], reps: '3 × 8–12 each side',
    rec: { std: [0.05, 0.1, 0.16], per: 'one' },
    steps: [
      'Sit with knees bent and lean back until you feel your belly working, back long.',
      'Hold a dumbbell or plate at your chest. Keep your heels on the floor, or lift them to make it harder.',
      'Turn your chest and the weight to one side, then to the other. The knees stay still.',
      'Move slowly and breathe out on each turn.',
    ],
    avoid: [
      'Rounding the back and collapsing at the waist.',
      'Only moving the arms while the chest stays.',
    ],
    fig: {
      s: { P: [106, 150], t: -138, h: 14, A1: [156, 136], A2: [154, 138], ft1: -10, ft2: -10, W1: ['S', -14, 22, 'l'] },
      e: {},
      props: [{ k: 'mat', x: 40, w: 150 }, { k: 'db', at: 'W1' }],
    },
  },
  {
    id: 'weighted-dead-bug', name: 'Dead Bug with a Dumbbell', eq: ['dumbbell', 'kettlebell', 'bodyweight'], level: 'Beginner',
    pri: ['abs_lower', 'abs_upper'], sec: ['obliques', 'hip_flexors'], reps: '3 × 8–10 each side',
    rec: { std: [0.04, 0.08, 0.14], per: 'one' },
    steps: [
      'Lie on your back and hold one dumbbell above your chest with straight arms.',
      'Lift your knees above your hips, bent at 90°, and press your lower back into the floor.',
      'Stretch one leg long toward the floor while the weight stays still above you.',
      'Bring it back and change legs. Your lower back never lifts.',
    ],
    avoid: [
      'Lower back arching off the floor.',
      'Letting the weight drift toward your face.',
    ],
    fig: {
      s: { ...SUPINE, P: [124, 152], A1: [162, 112], A2: [160, 114], ft1: -80, ft2: -80, W1: ['S', 2, -53] },
      e: { A2: [200, 140], ft2: -30 },
      props: [{ k: 'mat', x: 22, w: 190 }, { k: 'db', at: 'W1' }],
    },
  },
  {
    id: 'weighted-toe-reach', name: 'Weighted Toe Reach', eq: ['dumbbell', 'bodyweight'], level: 'Intermediate',
    pri: ['abs_upper'], sec: ['abs_lower', 'obliques'], reps: '3 × 10–15',
    rec: { std: [0.04, 0.08, 0.14], per: 'one' },
    steps: [
      'Lie on your back with your legs pointing up at the ceiling, knees soft.',
      'Hold a dumbbell or plate in both hands with straight arms above your chest.',
      'Breathe out and lift your shoulders, reaching the weight toward your feet.',
      'Lower slowly. The legs stay still above your hips.',
    ],
    avoid: [
      'Swinging the arms to lift the shoulders.',
      'Legs falling toward your face or away from you.',
    ],
    fig: {
      s: { ...SUPINE, A1: [124, 76], A2: [122, 78], ft1: -100, ft2: -100, W1: ['S', 2, -53] },
      e: { t: 202, sp: 10, h: 12, W1: [114, 92] },
      props: [{ k: 'mat', x: 30, w: 160 }, { k: 'db', at: 'W1' }],
    },
  },
  {
    id: 'roller-dead-bug', name: 'Dead Bug on a Foam Roller', eq: ['roller'], level: 'Intermediate',
    pri: ['abs_lower', 'abs_upper'], sec: ['obliques', 'hip_flexors', 'lower_back'], reps: '3 × 6–8 each side',
    rec: { bw: true, note: 'Start with your feet on the floor and only move the arms, then lift one foot at a time.' },
    steps: [
      'Lie along a long foam roller, from your head to your tailbone. Feet flat on the floor to start.',
      'Arms up toward the ceiling, then lift your knees above your hips, bent at 90°.',
      'Lower one arm overhead and the opposite leg toward the floor without wobbling on the roller.',
      'Come back to the middle and change sides. Move slowly: the balance is what trains the deep core.',
    ],
    avoid: [
      'Rocking off the roller to one side.',
      'Lower back arching as the leg goes long.',
    ],
    fig: {
      s: { ...SUPINE, P: [124, 143], A1: [162, 103], A2: [160, 105], ft1: -80, ft2: -80, W1: ['S', 2, -53] },
      e: { W1: ['S', -52, 4], W2: ['S', 2, -53], A2: [200, 132], ft2: -30 },
      props: [{ k: 'mat', x: 22, w: 190 }],
    },
  },
  {
    id: 'roller-crunch', name: 'Crunch over a Foam Roller', eq: ['roller'], level: 'Beginner',
    pri: ['abs_upper'], sec: ['abs_lower', 'obliques'], reps: '3 × 12–15',
    rec: { bw: true, note: 'Hold a plate or dumbbell on your chest to make it harder.' },
    steps: [
      'Sit in front of a foam roller and lie back so it is across your back, just under your shoulder blades. Knees bent, feet flat.',
      'Fingertips behind your ears. Let your upper back drape over the roller: your belly gets a gentle stretch.',
      'Breathe out and curl up, ribs toward your hips, a little further than a normal crunch.',
      'Lower slowly back over the roller.',
    ],
    avoid: [
      'Lifting the hips off the floor.',
      'Pulling on your head.',
    ],
    fig: {
      s: { ...SUPINE, P: [124, 152], t: 172, sp: -6, h: -4, W1: ['H', -2, -6, 'l'] },
      e: { t: 202, sp: 9, h: 12 },
      props: [{ k: 'mat', x: 30, w: 160 }, { k: 'circ', at: [100, 156.7], r: 7.3 }],
    },
  },

  // ---------------- MORE MACHINES & CABLES ----------------
  {
    id: 'pec-deck', name: 'Pec Deck (Machine Fly)', eq: ['machine'], level: 'Beginner',
    pri: ['chest_mid'], sec: ['chest_upper', 'chest_lower', 'delt_front'], reps: '3 × 10–15',
    rec: { std: [0.25, 0.45, 0.65], per: 'stack' },
    steps: [
      'Set the seat so the handles are at chest height and sit with your back flat on the pad.',
      'Grab the handles (or place forearms on the pads) with a slight bend in your elbows.',
      'Bring your hands together in front of your chest in a wide arc, squeezing your chest.',
      'Open slowly until you feel a stretch across the chest, without letting the weight touch down.',
    ],
    avoid: [
      'Opening so far back that your shoulders roll forward or hurt.',
      'Pushing with your arms instead of hugging with the chest.',
      'Lifting your back off the pad.',
    ],
    fig: {
      v: 'front',
      s: { P: [120, 116], t: -90, sc: { th: 0.4 }, A1: [105, 160], A2: [135, 160], W1: [56, 70], W2: [174, 70] },
      e: { W1: [112, 78], W2: [118, 78], sc: { th: 0.4, ua: 0.75, fa: 0.6 } },
      props: [
        { k: 'rect', x: 98, y: 32, w: 34, h: 86, c: 'p2' }, { k: 'rect', x: 92, y: 118, w: 46, h: 8 },
        { k: 'line', a: [115, 126], b: [115, 164], w: 5 },
        { k: 'pad', a: ['W1', 0, -11], b: ['W1', 0, 11], w: 7, z: 'f' }, { k: 'pad', a: ['W2', 0, -11], b: ['W2', 0, 11], w: 7, z: 'f' },
      ],
    },
  },
  {
    id: 'reverse-pec-deck', name: 'Reverse Pec Deck (Rear Delt Fly)', eq: ['machine'], level: 'Beginner',
    pri: ['delt_rear'], sec: ['traps_mid', 'delt_side'], reps: '3 × 12–20',
    rec: { std: [0.12, 0.22, 0.32], per: 'stack' },
    steps: [
      'Sit facing the machine with your chest against the pad and handles at shoulder height.',
      'Hold the handles with straight arms (palms facing each other or down).',
      'Sweep your arms out and back in a wide arc until they are in line with your body.',
      'Pause, then return slowly until your hands nearly meet.',
    ],
    avoid: [
      'Shrugging your shoulders up toward your ears.',
      'Bending the elbows a lot and turning it into a row.',
      'Swinging the weight with your body.',
    ],
    fig: {
      v: 'front',
      s: { P: [120, 116], t: -90, sc: { th: 0.4, ua: 0.75, fa: 0.6 }, A1: [105, 160], A2: [135, 160], W1: [112, 76], W2: [118, 76] },
      e: { W1: [52, 72], W2: [178, 72], sc: { th: 0.4 } },
      props: [
        { k: 'rect', x: 92, y: 118, w: 46, h: 8 }, { k: 'line', a: [115, 126], b: [115, 164], w: 5 },
       
        { k: 'pad', a: ['W1', 0, -11], b: ['W1', 0, 11], w: 7, z: 'f' }, { k: 'pad', a: ['W2', 0, -11], b: ['W2', 0, 11], w: 7, z: 'f' },
      ],
    },
  },
  {
    id: 'db-reverse-fly', name: 'Bent-Over Dumbbell Reverse Fly', eq: ['dumbbell'], level: 'Beginner',
    pri: ['delt_rear'], sec: ['traps_mid'], reps: '3 × 12–15',
    rec: { std: [0.03, 0.06, 0.1], per: 'each' },
    steps: [
      'Hold light dumbbells and hinge forward until your torso is nearly parallel to the floor, back flat.',
      'Let your arms hang below your shoulders with a slight bend in the elbows.',
      'Raise your arms out to the sides until they are level with your back.',
      'Lower slowly.',
    ],
    avoid: [
      'Using heavy weights and swinging your torso up.',
      'Squeezing your shoulder blades so hard that your traps take over.',
    ],
    fig: {
      v: 'front',
      s: { P: [115, 82], t: -90, sc: { t: 0.55 }, A1: [107, 158], A2: [123, 158], W1: ['S1', -2, 50], W2: ['S2', 2, 50] },
      e: { W1: ['S1', -50, 6], W2: ['S2', 50, 6] },
      props: [{ k: 'db', at: 'W1' }, { k: 'db', at: 'W2' }],
    },
  },
  {
    id: 'machine-row', name: 'Chest-Supported Machine Row', eq: ['machine'], level: 'Beginner',
    pri: ['traps_mid', 'lats'], sec: ['delt_rear', 'biceps'], reps: '3 × 10–12',
    rec: { std: [0.35, 0.65, 0.95], per: 'stack' },
    steps: [
      'Set the seat so the handles are at lower-chest height and rest your chest on the pad.',
      'Grab the handles with straight arms.',
      'Pull your elbows back past your body, squeezing your shoulder blades together.',
      'Let the handles go forward slowly until your arms are straight.',
    ],
    avoid: [
      'Lifting your chest off the pad to heave the weight.',
      'Shrugging instead of pulling the shoulder blades back.',
    ],
    fig: {
      s: { P: [92, 118], t: -86, A1: [130, 158], A2: [126, 158], W1: ['S', 52, 6] },
      e: { W1: ['P', 28, 16, 'l'] },
      props: [
        { k: 'rect', x: 62, y: 125, w: 46, h: 9 }, { k: 'line', a: [86, 134], b: [86, 164], w: 5 },
        { k: 'pad', a: ['S', -24, 20, 'l'], b: ['S', -6, 20, 'l'], w: 9, z: 'f' },
        { k: 'line', a: [166, 36], b: [166, 164], w: 6 }, { k: 'handle', at: 'W1' },
      ],
    },
  },
  {
    id: 'diverging-low-row', name: 'Diverging Low Row Machine', eq: ['machine'], level: 'Beginner',
    pri: ['lats', 'traps_mid'], sec: ['delt_rear', 'biceps', 'brachialis'], reps: '3 × 8–12',
    rec: { std: [0.38, 0.68, 1.0], per: 'stack' },
    steps: [
      'Set the seat so the handles are level with your lower ribs, rest your chest on the pad and put both feet flat on the floor.',
      'Hold the handles with palms facing each other and long arms. Let your shoulders reach forward a little.',
      'Pull your elbows down and back, close to your body, toward your hip pockets. The handles move apart by themselves: follow them.',
      'Pause when your hands are next to your lower ribs, then let your arms get long again slowly.',
    ],
    avoid: [
      'Lifting your chest off the pad to throw the weight back.',
      'Pulling with your hands and bending your wrists instead of leading with the elbows.',
      'Letting the weight pull your arms forward with a jerk.',
    ],
    fig: {
      s: { P: [92, 118], t: -86, A1: [130, 158], A2: [126, 158], W1: ['S', 47, 23] },
      e: { W1: ['P', 22, 16, 'l'] },
      props: [
        { k: 'rect', x: 62, y: 125, w: 46, h: 9 }, { k: 'line', a: [86, 134], b: [86, 164], w: 5 },
        { k: 'pad', a: ['S', -24, 20, 'l'], b: ['S', -6, 20, 'l'], w: 9, z: 'f' },
        { k: 'line', a: [166, 36], b: [166, 164], w: 6 }, { k: 'handle', at: 'W1' },
      ],
    },
  },
  {
    id: 'assisted-pull-up', name: 'Assisted Pull-Up Machine', eq: ['machine'], level: 'Beginner',
    pri: ['lats'], sec: ['biceps', 'traps_mid', 'delt_rear'], reps: '3 × 8–12',
    rec: { assist: true, per: 'stack', note: 'The weight on the stack is help: more weight makes it easier. Start with enough for 8–12 clean reps and lower it a step at a time.' },
    steps: [
      'Set the assistance weight, kneel on the pad and grab the handles slightly wider than your shoulders.',
      'Start from straight arms with your shoulders pulled down.',
      'Pull until your chin is above the handles, driving your elbows down.',
      'Lower all the way under control.',
    ],
    avoid: [
      'Dropping fast on the way down.',
      'Stopping halfway instead of using the full range.',
    ],
    fig: {
      vb: [0, -56, 240, 236],
      s: { P: [114, 72], t: -88, h: -6, A1: [76, 112], A2: [78, 112], ft1: 180, ft2: 180, W1: [118, -24] },
      e: { P: [105, 38], t: -98, h: -8, A1: [72, 78], A2: [74, 78] },
      props: [
        { k: 'line', a: [118, -24], b: [118, -56], w: 3 }, { k: 'circ', at: [118, -24], r: 4.5, c: 'p2' },
        { k: 'pad', a: ['K1', -36, 9], b: ['K1', 6, 9], w: 8 }, { k: 'line', a: ['K1', -14, 12], b: [70, 164], w: 4 },
      ],
    },
  },
  {
    id: 'tbar-row', name: 'T-Bar Row', eq: ['barbell', 'machine'], level: 'Intermediate',
    pri: ['traps_mid', 'lats'], sec: ['delt_rear', 'biceps', 'lower_back'], reps: '4 × 8–10',
    rec: { std: [0.3, 0.6, 0.9], per: 'stack' },
    steps: [
      'Stand over the bar (or on the platform of a T-bar machine) and grip the handles.',
      'Hinge with a flat back until your torso is at about 45°.',
      'Row the weight to your lower chest, squeezing your shoulder blades.',
      'Lower until your arms are straight without rounding your back.',
    ],
    avoid: [
      'Rounding your back at the bottom.',
      'Standing up more on each rep to swing the weight.',
    ],
    fig: {
      s: { P: [92, 88], t: -34, A1: [116, 158], A2: [112, 158], W1: ['S', 2, 53] },
      e: { W1: ['P', 24, 14, 'l'] },
      props: [{ k: 'bar', at: ['W1', 2, 4] }, { k: 'line', a: ['W1', 0, 0], b: [40, 162], w: 4, z: 'b' }],
    },
  },
  {
    id: 'machine-shoulder-press', name: 'Machine Shoulder Press', eq: ['machine'], level: 'Beginner',
    pri: ['delt_front', 'delt_side'], sec: ['triceps_lat', 'traps_upper'], reps: '3 × 8–12',
    rec: { std: [0.25, 0.45, 0.65], per: 'stack' },
    steps: [
      'Set the seat so the handles start at shoulder height and sit with your back on the pad.',
      'Grip the handles, elbows slightly in front of your body.',
      'Press up until your arms are almost straight.',
      'Lower slowly back to shoulder height.',
    ],
    avoid: [
      'Arching your back off the pad.',
      'Locking the elbows hard at the top.',
    ],
    fig: {
      vb: [0, -30, 240, 210],
      s: { P: [96, 118], t: -92, A1: [136, 158], A2: [132, 158], W1: ['S', 10, -6] },
      e: { W1: ['S', 6, -53] },
      props: [
        { k: 'pad', a: ['P', -2, -13, 'l'], b: ['N', 4, -13, 'l'], w: 8 }, { k: 'rect', x: 66, y: 125, w: 46, h: 9 },
        { k: 'line', a: [88, 134], b: [88, 164], w: 5 }, { k: 'handle', at: 'W1' },
      ],
    },
  },
  {
    id: 'machine-lateral-raise', name: 'Machine Lateral Raise', eq: ['machine'], level: 'Beginner',
    pri: ['delt_side'], sec: ['delt_front', 'traps_upper'], reps: '3 × 12–20',
    rec: { std: [0.15, 0.3, 0.45], per: 'stack' },
    steps: [
      'Sit with the pivot of the machine lined up with your shoulders and the pads on the outside of your arms.',
      'Hold the handles lightly; the pads do the lifting.',
      'Raise your arms out to the sides up to shoulder height.',
      'Lower slowly.',
    ],
    avoid: [
      'Shrugging your shoulders up.',
      'Going above shoulder height.',
    ],
    fig: {
      v: 'front',
      s: { P: [120, 116], t: -90, sc: { th: 0.4 }, A1: [105, 160], A2: [135, 160], W1: ['S1', -6, 50], W2: ['S2', 6, 50] },
      e: { W1: ['S1', -51, -2], W2: ['S2', 51, -2] },
      props: [
        { k: 'rect', x: 98, y: 32, w: 34, h: 86, c: 'p2' }, { k: 'rect', x: 92, y: 118, w: 46, h: 8 },
        { k: 'line', a: [115, 126], b: [115, 164], w: 5 },
        { k: 'circ', at: { seg: ['S1', 'E1'], u: 0.8, v: 11 }, r: 6, z: 'f' }, { k: 'circ', at: { seg: ['S2', 'E2'], u: 0.8, v: -11 }, r: 6, z: 'f' },
      ],
    },
  },
  {
    id: 'cable-lateral-raise', name: 'Cable Lateral Raise', eq: ['cable'], level: 'Beginner',
    pri: ['delt_side'], sec: ['delt_front', 'traps_upper'], reps: '3 × 12–15 each arm',
    rec: { std: [0.03, 0.06, 0.1], per: 'side' },
    steps: [
      'Stand side-on to a low pulley and take the handle in the far hand, cable crossing in front of you.',
      'Hold the machine with your other hand and stand tall.',
      'Raise your arm out to the side to shoulder height, leading with the elbow.',
      'Lower slowly. The cable keeps tension on the shoulder the whole way.',
    ],
    avoid: [
      'Leaning away to swing the weight up.',
      'Shrugging your shoulder.',
    ],
    fig: {
      v: 'front',
      s: { P: [114, 80], t: -90, A1: [106, 158], A2: [122, 158], W1: [60, 70], W2: ['S2', -10, 50] },
      e: { W2: ['S2', 51, 0] },
      props: [{ k: 'line', a: [50, 0], b: [50, 164], w: 6 }, { k: 'cable', from: [54, 154], to: 'W2' }, { k: 'handle', at: 'W2' }],
    },
  },
  {
    id: 'cable-curl', name: 'Cable Biceps Curl', eq: ['cable'], level: 'Beginner',
    pri: ['biceps'], sec: ['brachialis', 'forearms'], reps: '3 × 10–15',
    rec: { std: [0.15, 0.3, 0.45], per: 'stack' },
    steps: [
      'Attach a straight or EZ bar to a low pulley and stand facing it.',
      'Hold the bar with palms up, elbows pinned to your sides.',
      'Curl the bar up to your shoulders.',
      'Lower slowly. The cable keeps the biceps working at the bottom too.',
    ],
    avoid: [
      'Leaning back or swinging.',
      'Letting your elbows drift forward.',
    ],
    fig: {
      s: { ...STAND, W1: ['S', 8, 52] },
      e: { W1: ['S', 16, 4] },
      props: [{ k: 'stack', x: 196, y: 40, h: 124 }, { k: 'cable', from: [196, 152], to: 'W1' }, { k: 'handle', at: 'W1' }],
    },
  },
  {
    id: 'machine-dip', name: 'Seated Dip Machine', eq: ['machine'], level: 'Beginner',
    pri: ['triceps_lat', 'triceps_long'], sec: ['chest_lower', 'delt_front'], reps: '3 × 10–12',
    rec: { std: [0.4, 0.8, 1.2], per: 'stack' },
    steps: [
      'Sit with your back on the pad and grab the handles beside your body.',
      'Start with your elbows bent at about 90°, pointing back.',
      'Press the handles down until your arms are straight.',
      'Let them come up slowly.',
    ],
    avoid: [
      'Flaring your elbows out to the sides.',
      'Leaning forward and rounding your shoulders.',
    ],
    fig: {
      s: { P: [96, 118], t: -92, A1: [136, 158], A2: [132, 158], W1: ['S', 6, 24] },
      e: { W1: ['S', 5, 52] },
      props: [
        { k: 'pad', a: ['P', -2, -13, 'l'], b: ['N', 4, -13, 'l'], w: 8 }, { k: 'rect', x: 66, y: 125, w: 46, h: 9 },
        { k: 'line', a: [88, 134], b: [88, 164], w: 5 }, { k: 'handle', at: 'W1' },
      ],
    },
  },
  {
    id: 'cable-overhead-extension', name: 'Cable Overhead Triceps Extension', eq: ['cable'], level: 'Intermediate',
    pri: ['triceps_long'], sec: ['triceps_lat'], reps: '3 × 10–15',
    rec: { std: [0.12, 0.25, 0.38], per: 'stack' },
    steps: [
      'Attach a rope to a pulley, take it overhead and turn away from the machine in a split stance.',
      'Lean forward slightly with your elbows by your head, hands behind it.',
      'Extend your arms forward and up until they are straight.',
      'Bend only at the elbows to return to a deep stretch.',
    ],
    avoid: [
      'Moving your elbows forward and down, which turns it into a press.',
      'Arching your lower back.',
    ],
    fig: {
      s: { P: [110, 82], t: -72, A1: [128, 158], A2: [92, 158], W1: ['S', -8, -11] },
      e: { W1: ['S', 42, -34] },
      props: [{ k: 'stack', x: 10, y: 0, h: 164 }, { k: 'cable', from: [26, 40], to: 'W1' }, { k: 'circ', at: 'W1', r: 3, c: 'dbk', z: 'f' }],
    },
  },
  {
    id: 'smith-squat', name: 'Smith Machine Squat', eq: ['machine'], level: 'Beginner',
    pri: ['quad_vl', 'quad_rf', 'glute_max'], sec: ['quad_vm', 'adductors'], reps: '4 × 8–12',
    rec: { std: [0.4, 0.8, 1.2], per: 'bar', min: 15 },
    steps: [
      'Set the bar at shoulder height, step under it and rest it on your upper back.',
      'Place your feet slightly in front of the bar, shoulder-width apart.',
      'Unhook the bar and squat down until your thighs are at least parallel.',
      'Drive up through your whole foot, keeping your chest tall.',
    ],
    avoid: [
      'Feet directly under the bar, which puts a lot of stress on the knees.',
      'Forgetting to re-hook the bar safely at the end of the set.',
    ],
    fig: {
      s: { P: [112, 80], t: -90, A1: [126, 158], A2: [122, 158], W1: ['S', 2, -11, 'l'], eb1: -1 },
      e: { P: [96, 124], t: -66 },
      props: [{ k: 'line', a: [105, -2], b: [105, 164], w: 3, c: 'p2', z: 'b' }, { k: 'bar', at: ['S', 4, -9, 'l'] }],
    },
  },
  {
    id: 'glute-kickback-machine', name: 'Glute Kickback Machine', eq: ['machine'], level: 'Beginner',
    pri: ['glute_max'], sec: ['hams_bf', 'glute_med'], reps: '3 × 12–15 each leg',
    rec: { std: [0.2, 0.4, 0.6], per: 'stack' },
    steps: [
      'Rest your chest or forearms on the pad and put the working foot against the foot plate.',
      'Brace your core and keep your hips square.',
      'Push the plate back and up by squeezing your glute until your hip is straight.',
      'Return slowly without letting the weight rest.',
    ],
    avoid: [
      'Arching your lower back to push the leg higher.',
      'Twisting your hips open.',
    ],
    fig: {
      s: { P: [108, 86], t: -38, A1: [116, 140], A2: [114, 158], ft1: 20, ft2: 0, W1: ['S', 18, 20] },
      e: { A1: [50, 100], ft1: 70 },
      props: [
        { k: 'pad', a: ['S', -22, 14, 'l'], b: ['S', 2, 14, 'l'], w: 9 }, { k: 'line', a: [142, 92], b: [142, 164], w: 5 },
        { k: 'circ', at: { seg: ['K1', 'A1'], u: 1.08, v: 6 }, r: 6, z: 'f' },
      ],
    },
  },
  {
    id: 'hip-thrust-machine', name: 'Hip Thrust Machine', eq: ['machine'], level: 'Beginner',
    pri: ['glute_max'], sec: ['glute_med', 'hams_st', 'quad_rf'], reps: '4 × 10–12',
    rec: { std: [0.6, 1.2, 1.8], per: 'stack' },
    steps: [
      'Sit on the seat with your upper back against the pad and fasten the belt tightly across your hip crease.',
      'Put your feet flat on the raised plate, hip-width apart, so your shins are about vertical at the top. Release the safety lever.',
      'Drive through your heels to lift your hips until your body is straight from shoulders to knees.',
      'Squeeze your glutes at the top for a second, then lower under control until you feel a stretch.',
    ],
    avoid: [
      'Arching your lower back at the top.',
      'Pushing through your toes.',
      'A loose belt: it slides up onto your stomach.',
    ],
    fig: {
      s: { P: [98, 122], t: 226, h: 22, A1: [148, 116], A2: [148, 116], ft1: -18, ft2: -18, W1: ['P', -6, 16, 'l'], eb1: -1 },
      e: { P: [112, 90], t: 188, h: 12 },
      props: [],
    },
  },
  {
    id: 'cable-hip-abduction', name: 'Cable Hip Abduction', eq: ['cable'], level: 'Beginner',
    pri: ['glute_med'], sec: ['abductors', 'glute_max'], reps: '3 × 12–15 each leg',
    rec: { std: [0.05, 0.1, 0.16], per: 'stack' },
    steps: [
      'Attach an ankle strap to a low pulley and stand side-on, strap on the leg farther from the machine.',
      'Hold the machine for balance and stand tall on the inside leg.',
      'Lift the strapped leg out to the side, toes pointing forward.',
      'Return slowly until the feet are close together.',
    ],
    avoid: [
      'Leaning your torso sideways to lift the leg higher.',
      'Turning the toes up toward the ceiling.',
    ],
    fig: {
      v: 'front',
      s: { P: [112, 80], t: -90, A1: [104, 158], A2: [124, 158], W1: [60, 72], W2: ['P2', 8, -4] },
      e: { A2: [168, 140] },
      props: [{ k: 'line', a: [52, 0], b: [52, 164], w: 6 }, { k: 'cable', from: [56, 154], to: 'A2' }],
    },
  },
  {
    id: 'ab-crunch-machine', name: 'Ab Crunch Machine', eq: ['machine'], level: 'Beginner',
    pri: ['abs_upper', 'abs_lower'], sec: ['obliques'], reps: '3 × 12–15',
    rec: { std: [0.3, 0.5, 0.75], per: 'stack' },
    steps: [
      'Sit with the pads on your upper chest (or hold the handles by your shoulders) and feet under the rollers.',
      'Exhale and curl your ribs down toward your hips.',
      'Pause and squeeze your abs.',
      'Return slowly until your abs are stretched.',
    ],
    avoid: [
      'Pulling with your arms.',
      'Bending at the hips instead of rounding the spine.',
    ],
    fig: {
      s: { P: [96, 118], t: -96, A1: [138, 158], A2: [134, 158], W1: ['S', 4, 10, 'l'] },
      e: { t: -40, sp: 10, h: 16 },
      props: [
        { k: 'rect', x: 66, y: 125, w: 46, h: 9 }, { k: 'line', a: [88, 134], b: [88, 164], w: 5 },
        { k: 'circ', at: ['S', 2, 12, 'l'], r: 6, z: 'f' }, { k: 'circ', at: ['A1', 4, -8], r: 5.5, z: 'f' },
      ],
    },
  },
  {
    id: 'knee-raise-station', name: "Captain's Chair Knee Raise", eq: ['machine', 'bodyweight'], level: 'Beginner',
    pri: ['abs_lower', 'hip_flexors'], sec: ['abs_upper', 'obliques'], reps: '3 × 10–15',
    rec: { bw: true, note: 'Straighten your legs to make it harder, or hold a dumbbell between your feet.' },
    steps: [
      'Rest your forearms on the pads, back against the backrest, legs hanging.',
      'Brace your core and keep your shoulders down.',
      'Raise your knees toward your chest, curling your pelvis up at the top.',
      'Lower slowly without swinging.',
    ],
    avoid: [
      'Swinging your legs with momentum.',
      'Only lifting the thighs without curling the pelvis.',
    ],
    fig: {
      nofloor: true,
      s: { P: [104, 80], t: -90, A1: [106, 156], A2: [104, 156], ft1: 80, ft2: 80, W1: [130, 64] },
      e: { t: -95, A1: [144, 118], A2: [142, 120], ft1: 20, ft2: 20 },
      props: [
        { k: 'rect', x: 82, y: 26, w: 10, h: 72, c: 'p2' }, { k: 'pad', a: [98, 72], b: [142, 72], w: 7 },
        { k: 'line', a: [87, 98], b: [87, 176], w: 5 }, { k: 'line', a: [140, 76], b: [140, 176], w: 4 },
      ],
    },
  },
  {
    id: 'cable-woodchop', name: 'Cable Woodchop', eq: ['cable'], level: 'Intermediate',
    pri: ['obliques'], sec: ['abs_upper', 'delt_front', 'glute_max'], reps: '3 × 10–12 each side',
    rec: { std: [0.12, 0.22, 0.32], per: 'stack' },
    steps: [
      'Set a pulley high, stand side-on with feet wide and hold the handle with both hands.',
      'Keep your arms long and turn your chest toward the machine.',
      'Pull the handle diagonally down and across your body, rotating through your torso and pivoting the back foot.',
      'Return slowly along the same path.',
    ],
    avoid: [
      'Pulling with your arms instead of rotating the torso.',
      'Rounding your lower back at the bottom.',
    ],
    fig: {
      v: 'front',
      s: { P: [115, 82], t: -94, A1: [94, 158], A2: [138, 158], W1: [70, 24], W2: [74, 26] },
      e: { t: -86, W1: [138, 84], W2: [134, 82] },
      props: [{ k: 'line', a: [16, 0], b: [16, 164], w: 6 }, { k: 'cable', from: [20, 8], to: 'W1' }, { k: 'handle', at: 'W1' }],
    },
  },
  {
    id: 'cable-side-crunch', name: 'Cable Side Crunch', eq: ['cable'], level: 'Beginner',
    pri: ['obliques'], sec: ['abs_upper', 'abs_lower', 'glute_max'], reps: '3 × 12–15 each side',
    rec: { std: [0.1, 0.2, 0.3], per: 'stack' },
    steps: SIDE_STEPS.high, avoid: SIDE_AVOID.high,
    fig: { v: 'front', ...SIDE_FIG('high', 'kneel') },
  },
  // ---------- cardio ----------
  {
    id: 'treadmill', name: 'Treadmill', eq: ['cardio'], level: 'Beginner',
    pri: ['quad_vl', 'glute_max', 'calves_gastroc'], sec: ['hams_bf', 'hip_flexors', 'calves_soleus'], reps: '1 × 20–40 min',
    rec: { bw: true, cardio: true, note: 'Walk briskly, walk uphill (incline 5–12%, great for the glutes) or run. Easy pace: you can talk in full sentences. Harder pace: only short sentences.' },
    steps: [
      'Stand on the side rails, start the belt slowly and step on.',
      'Raise the speed (and incline, if you like) over the first 2–3 minutes.',
      'Walk or run tall, landing under your hips, arms swinging naturally.',
      'Slow down for the last 2–3 minutes before stopping.',
    ],
    avoid: [
      'Holding on to the handrails while walking uphill. It takes the work away from your legs.',
      'Long, reaching strides that land on the heel far in front of you.',
      'Stepping off a moving belt.',
    ],
    fig: {
      s: { P: [118, 74], t: -86, A1: [140, 149], A2: [100, 146], ft1: 0, ft2: 30, W1: ['S1', 14, 36], W2: ['S2', -10, 36] },
      e: { A1: [100, 146], A2: [140, 149], ft1: 30, ft2: 0, W1: ['S1', -10, 36], W2: ['S2', 14, 36] },
      props: [
        { k: 'rect', x: 56, y: 156, w: 136, h: 8 },
        { k: 'line', a: [186, 160], b: [192, 84], w: 5 }, { k: 'line', a: [192, 88], b: [162, 94], w: 3 },
      ],
    },
  },
  {
    id: 'stationary-bike', name: 'Stationary Bike', eq: ['cardio'], level: 'Beginner',
    pri: ['quad_vl', 'quad_rf'], sec: ['glute_max', 'hams_bf', 'calves_gastroc'], reps: '1 × 20–45 min',
    rec: { bw: true, cardio: true, note: 'Gentle on the knees and back. Use a resistance where you can keep about 80–90 pedal turns per minute.' },
    steps: [
      'Set the seat so your knee stays slightly bent with the pedal at the bottom.',
      'Hold the handlebar lightly and keep your back long.',
      'Pedal smoothly in full circles, pushing down and pulling back.',
      'Raise the resistance to make it harder, rather than pedalling frantically.',
    ],
    avoid: [
      'A seat so low that your knees come up past your hips.',
      'Rocking your hips from side to side (the seat is too high).',
      'Leaning your whole weight on the handlebar.',
    ],
    fig: {
      s: { P: [96, 84], t: -78, A1: [135, 132], A2: [109, 132], ft1: 0, ft2: 0, W1: [148, 68] },
      e: { A1: [122, 145], A2: [122, 119], ft1: 10, ft2: -10 },
      props: [
        { k: 'pad', a: [84, 90], b: [106, 90], w: 6 }, { k: 'line', a: [98, 94], b: [104, 160], w: 5 },
        { k: 'line', a: [70, 160], b: [172, 160], w: 5 }, { k: 'line', a: [154, 160], b: [148, 70], w: 5 },
        { k: 'circ', at: [148, 68], r: 3 }, { k: 'circ', at: [154, 130], r: 14 }, { k: 'circ', at: [122, 132], r: 4 },
      ],
    },
  },
  {
    id: 'elliptical', name: 'Elliptical Trainer', eq: ['cardio'], level: 'Beginner',
    pri: ['quad_vl', 'glute_max'], sec: ['hams_bf', 'calves_gastroc', 'chest_mid', 'lats'], reps: '1 × 20–40 min',
    rec: { bw: true, cardio: true, note: 'Low impact for the whole body. Push and pull the handles to use your arms too.' },
    steps: [
      'Step on the pedals while holding the fixed handles, then take the moving handles.',
      'Stand tall with your weight over the middle of your feet.',
      'Move in smooth ovals, pushing and pulling the handles in rhythm with your legs.',
      'Raise the resistance or incline to make it harder.',
    ],
    avoid: [
      'Leaning forward on the handles.',
      'Standing on your toes the whole time. Keep your heels on the pedals.',
      'Very low resistance at a very high speed.',
    ],
    fig: {
      s: { P: [116, 72], t: -86, A1: [138, 146], A2: [98, 138], ft1: 0, ft2: 10, W1: [146, 58], W2: [132, 72] },
      e: { A1: [98, 138], A2: [138, 146], ft1: 10, ft2: 0, W1: [132, 72], W2: [146, 58] },
      props: [
        { k: 'line', a: [66, 158], b: [180, 158], w: 6 }, { k: 'line', a: [174, 158], b: [166, 60], w: 5 },
        { k: 'line', a: ['W1', 0, 0], b: [164, 104], w: 3 }, { k: 'line', a: ['W2', 0, 0], b: [164, 104], w: 3 },
        { k: 'pad', a: ['A1', -8, 4], b: ['A1', 14, 4], w: 4 }, { k: 'pad', a: ['A2', -8, 4], b: ['A2', 14, 4], w: 4 },
      ],
    },
  },
  {
    id: 'rowing-machine', name: 'Rowing Machine', eq: ['cardio'], level: 'Beginner',
    pri: ['quad_vl', 'glute_max', 'lats'], sec: ['hams_bf', 'traps_mid', 'biceps', 'lower_back', 'delt_rear'], reps: '1 × 10–20 min',
    rec: { bw: true, cardio: true, note: 'Works legs, back and arms together. Around 20–26 strokes per minute is a good steady pace.' },
    steps: [
      'Strap your feet in so the strap crosses the widest part of your foot.',
      'Start at the front: shins vertical, arms straight, leaning slightly forward.',
      'Push with your legs first, then lean back a little, then pull the handle to your lower ribs.',
      'Return in reverse order: arms, then body, then bend the knees.',
    ],
    avoid: [
      'Pulling with the arms before the legs have pushed.',
      'Rounding your lower back at the front.',
      'Bending the knees before the handle has passed them on the way back.',
    ],
    fig: {
      lag: 0.45,
      s: { P: [79, 144], t: -70, A1: [126, 148], A2: [124, 150], ft1: -50, ft2: -50, W1: [152, 124] },
      e: { P: [52, 144], t: -112, A1: [126, 148], A2: [124, 150], W1: ['S1', 26, 25] },
      props: [
        { k: 'line', a: [30, 156], b: [190, 156], w: 5 }, { k: 'pad', a: ['P', -10, 8], b: ['P', 10, 8], w: 6 },
        { k: 'pad', a: [147, 137], b: [128, 160], w: 5 }, { k: 'circ', at: [176, 130], r: 14 },
        { k: 'cable', from: [166, 128], to: 'W1' }, { k: 'line', a: [178, 144], b: [182, 164], w: 4 }, { k: 'line', a: [34, 156], b: [34, 164], w: 4 },
      ],
    },
  },
  {
    id: 'stair-climber', name: 'Stair Climber', eq: ['cardio'], level: 'Intermediate',
    pri: ['glute_max', 'quad_vl'], sec: ['hams_bf', 'calves_gastroc', 'calves_soleus'], reps: '1 × 10–20 min',
    rec: { bw: true, cardio: true, note: 'Hard work for glutes and legs. Start slow; a speed where you do not need the handrails is the right one.' },
    steps: [
      'Hold the handrails lightly and start at a slow speed.',
      'Place your whole foot on each step and push through the heel.',
      'Stand tall with your hips under your shoulders.',
      'Let go of the rails as soon as you feel steady.',
    ],
    avoid: [
      'Leaning on the handrails and letting your arms carry you.',
      'Only using your toes on the steps.',
      'Hunching forward over the machine.',
    ],
    fig: {
      vb: [0, -28, 240, 208],
      s: { P: [116, 74], t: -84, A1: [136, 130], A2: [108, 150], ft1: 0, ft2: 0, W1: ['S1', 22, 38], W2: ['S2', 22, 38] },
      e: { A1: [108, 150], A2: [136, 130] },
      props: [
        { k: 'rect', x: 96, y: 150, w: 30, h: 6 }, { k: 'rect', x: 120, y: 128, w: 30, h: 6 }, { k: 'rect', x: 144, y: 106, w: 30, h: 6 },
        { k: 'line', a: [182, 164], b: [182, 46], w: 6 }, { k: 'line', a: [182, 69], b: [124, 69], w: 3 },
      ],
    },
  },
  {
    id: 'jump-rope', name: 'Jump Rope', eq: ['cardio'], level: 'Intermediate',
    pri: ['calves_gastroc', 'calves_soleus'], sec: ['quad_vl', 'delt_front', 'forearms'], reps: '1 × 5–10 min',
    rec: { bw: true, cardio: true, note: 'Intense: break it into rounds, for example 30–60 seconds of jumping and 30 seconds of rest.' },
    steps: [
      'Hold the handles at hip height, elbows close to your sides.',
      'Turn the rope with your wrists, not your whole arms.',
      'Jump just high enough to clear the rope (2–3 cm), landing softly on the balls of your feet.',
      'Keep a steady rhythm and breathe.',
    ],
    avoid: [
      'Jumping high and landing on flat feet.',
      'Swinging the rope with big arm circles.',
      'Bending the knees a lot on every jump.',
    ],
    fig: {
      v: 'front',
      s: { P: [120, 82], t: -90, A1: [112, 158], A2: [128, 158], W1: ['S1', -16, 46], W2: ['S2', 16, 46] },
      e: { P: [120, 74], A1: [112, 150], A2: [128, 150] },
      props: [{ k: 'cable', from: [120, 164], to: 'W1' }, { k: 'cable', from: [120, 164], to: 'W2' }],
    },
  },
];

export const EX = Object.fromEntries(EXERCISES.map(e => [e.id, e]));

// ---------------- FOCUS OPTIONS ----------------
// Same exercise, different setup: each option changes the muscles worked,
// the illustrated position (s/e override the base poses) and the setup cues.
const QUADS = ['quad_vl', 'quad_rf', 'quad_vm'];
// Leg press machine. a, b: footplate corners relative to the foot; foot: the foot's start position.
// The sled rails run along the lower edge of the footplate, in the direction the plate travels, so they never cover the feet.
function legPressProps(a, b, foot) {
  const c = [foot[0] + (a[0] + b[0]) / 2 + 11, foot[1] + (a[1] + b[1]) / 2 + 15], at = k => [Math.round(c[0] + 0.8 * k), Math.round(c[1] - 0.6 * k)];
  return [
    { k: 'line', a: at(-6), b: at(84), w: 5 }, { k: 'line', a: at(-5), b: [at(-5)[0], 160], w: 4 }, { k: 'line', a: [70, 142], b: [70, 164], w: 5 },
    { k: 'line', a: [70, 160], b: [176, 160], w: 4 }, { k: 'line', a: [176, 160], b: at(80), w: 4 },
    { k: 'pad', a: ['P', -4, -13, 'l'], b: ['N', 2, -13, 'l'], w: 8 },
    { k: 'pad', a: ['A1', ...a], b: ['A1', ...b], w: 6, z: 'f' },
  ];
}
const crossoverProps = y => [
  { k: 'line', a: [12, 0], b: [12, 164], w: 5 }, { k: 'line', a: [228, 0], b: [228, 164], w: 5 },
  { k: 'cable', from: [16, y], to: 'W1' }, { k: 'cable', from: [224, y], to: 'W2' },
];
const FOCUS = {
  'bulgarian-split-squat': {
    base: 'Balanced', baseCues: ['Medium stride and a slight forward lean.', 'The front knee can travel a little past the toes.', 'Quads and glutes share the work.'],
    options: [
      { id: 'glutes', label: 'Glutes', pri: ['glute_max'], sec: ['hams_bf', 'glute_med', 'adductors', 'quad_vl'],
        cues: ['Take a longer stride: front foot further from the bench.', 'Hinge your torso forward about 30–45° and hold that angle.', 'Keep the front shin close to vertical and drive through the heel.', 'Go deep. The glute works hardest in the stretched bottom position.'],
        s: { P: [106, 86], t: -68, A1: [138, 158], A2: [70, 120] }, e: { P: [96, 118], t: -48 } },
      { id: 'quads', label: 'Quads', pri: QUADS, sec: ['glute_max', 'adductors'],
        cues: ['Use a shorter stride: front foot closer to the bench.', 'Keep your torso upright and go straight down, like an elevator.', 'Let the front knee travel forward over the toes, heel down.', 'Push through the whole front foot.'],
        s: { P: [100, 82], t: -91, A1: [124, 158], A2: [70, 120] }, e: { P: [100, 120], t: -89 } },
    ],
  },
  'back-squat': {
    base: 'Standard', baseCues: ['Bar on the upper traps, feet shoulder-width.', 'Moderate forward lean. Quads and glutes share the work.'],
    options: [
      { id: 'quads', label: 'Quads (high bar)', pri: QUADS, sec: ['glute_max', 'adductors'],
        cues: ['Bar high on the traps, feet about hip-width, toes slightly out.', 'Stay as upright as you can and let your knees travel well forward.', 'Small plates under the heels (or lifting shoes) help if your ankles are stiff.', 'Go deep while keeping the torso tall.'],
        s: { P: [114, 80], t: -89 }, e: { P: [100, 130], t: -60 } },
      { id: 'glutes', label: 'Glutes (low bar, wide)', pri: ['glute_max', 'adductors'], sec: ['hams_st', 'quad_vl', 'lower_back'],
        cues: ['Bar lower on the back, across the rear shoulders.', 'Wider stance, toes turned out 20–30°.', 'Push your hips back first and lean your chest further forward. Shins stay closer to vertical.', 'Drive your hips up and through and squeeze your glutes at the top.'],
        s: { W1: ['S', -4, -12, 'l'] }, e: { P: [86, 122], t: -34 },
        props: [{ k: 'bar', at: ['S', -3, -10, 'l'] }] },
    ],
  },
  'leg-press': {
    show: 's', base: 'Standard', baseCues: ['Feet in the middle of the platform, shoulder-width.', 'Quads and glutes share the work.'],
    options: [
      { id: 'quads', label: 'Quads (feet low)', pri: QUADS, sec: ['glute_max', 'adductors'],
        cues: ['Place your feet low on the platform, hip-width apart.', 'Let your knees travel forward past your toes as you lower.', 'Keep your heels down the whole time.'],
        s: { A1: [108, 100], A2: [108, 100] }, e: { A1: [132, 82], A2: [132, 82] }, props: legPressProps([-9, -29], [11, -3], [108, 100]) },
      { id: 'glutes', label: 'Glutes & hamstrings (feet high)', pri: ['glute_max', 'hams_st'], sec: ['quad_vl', 'adductors', 'hams_bf'],
        cues: ['Place your feet high on the platform, a bit wider than shoulders, toes slightly out.', 'Push through your heels.', 'Lower until your hips are just about to lift off the seat. Most of the glute work happens in that deep hip bend.'],
        s: { A1: [100, 92], A2: [100, 92] }, e: { A1: [124, 74], A2: [124, 74] }, props: legPressProps([-1, -21], [19, 5], [100, 92]) },
    ],
  },
  'hack-squat': {
    base: 'Standard', baseCues: ['Feet shoulder-width in the middle of the platform.'],
    options: [
      { id: 'quads', label: 'Quads (feet low)', pri: QUADS, sec: ['glute_max'],
        cues: ['Feet low on the platform and hip-width apart.', 'Let your knees travel far forward, heels down.', 'Go as deep as you can with your back flat on the pad.'],
        s: { P: [100, 80], t: -106, A1: [120, 153], A2: [116, 153] }, e: { P: [86, 128], t: -108 } },
      { id: 'glutes', label: 'Glutes (feet high)', pri: ['glute_max', 'adductors'], sec: [...QUADS, 'hams_st'],
        cues: ['Feet high on the platform, wider than shoulders, toes out.', 'Sit back into the pad and push through your heels.', 'Shins stay more vertical, so the hips do more of the bending.'],
        s: { P: [102, 84], t: -110, A1: [140, 148], A2: [136, 148] }, e: { P: [80, 122], t: -116 } },
    ],
  },
  'walking-lunge': {
    base: 'Balanced', baseCues: ['Normal step length, torso tall.'],
    options: [
      { id: 'quads', label: 'Quads (short step)', pri: QUADS, sec: ['glute_max', 'adductors'],
        cues: ['Take a shorter step.', 'Keep your torso upright.', 'Let the front knee travel forward over the toes.'],
        e: { P: [112, 120], t: -92, A1: [140, 158], A2: [84, 150] }, s: { P: [80, 80], A1: [84, 158], A2: [83, 158] } },
      { id: 'glutes', label: 'Glutes (long step)', pri: ['glute_max'], sec: ['hams_bf', 'quad_vl', 'adductors'],
        cues: ['Take a longer step so the front shin stays close to vertical.', 'Lean your torso forward slightly (about 20–30°).', 'Push through the front heel to come up.'],
        e: { P: [104, 118], t: -66, A1: [152, 158], A2: [70, 150] }, s: { P: [66, 80], A1: [70, 158], A2: [69, 158] } },
    ],
  },
  'step-up': {
    show: 's', base: 'Balanced', baseCues: ['Slight forward lean, whole foot on the box.'],
    options: [
      { id: 'quads', label: 'Quads', pri: QUADS, sec: ['glute_max'],
        cues: ['Keep your torso upright.', 'Let the knee travel forward over the toes as you step up.', 'Lower slowly. The quads work hard on the way down too.'],
        s: { P: [114, 84], t: -90 } },
      { id: 'glutes', label: 'Glutes', pri: ['glute_max'], sec: ['hams_bf', 'glute_med', 'quad_vl'],
        cues: ['Lean your chest forward over the front thigh.', 'Drive through the heel of the top foot.', 'Use a slightly higher box, and don\'t push off the back foot.'],
        s: { P: [106, 90], t: -58 }, e: { t: -84 } },
    ],
  },
  'hip-thrust': {
    base: 'Glutes', baseCues: ['Feet placed so your shins are vertical at the top (knees at about 90°).', 'Ribs down, chin tucked, squeeze at the top.'],
    options: [
      { id: 'hams', label: 'Hamstrings (feet farther)', pri: ['hams_st', 'hams_bf', 'glute_max'], sec: ['glute_med'],
        cues: ['Walk your feet further away from the bench.', 'Your knees are less bent at the top (about 110–120°).', 'Drive through the heels. You will feel the back of the thighs more.'],
        s: { A1: [168, 158], A2: [164, 158] } },
      { id: 'quads', label: 'Quads (feet closer)', pri: ['quad_rf', 'quad_vl', 'glute_max'], sec: ['glute_med'],
        cues: ['Bring your feet closer to your hips.', 'Your knees are more bent than 90° at the top.', 'Push through the whole foot.'],
        s: { A1: [138, 158], A2: [134, 158] } },
    ],
  },
  'back-extension': {
    base: 'Lower back', baseCues: ['Pad just below your hip bones, feet straight.', 'Let your spine round slightly at the bottom, then straighten it gradually as you come up.', 'Finish in a straight line, without arching past it.'],
    options: [
      { id: 'glutes', label: 'Glutes', pri: ['glute_max'], sec: ['hams_bf', 'hams_st', 'lower_back'],
        cues: ['Lower the pad to your hip crease so your hips can bend freely.', 'Turn your toes out about 45° and press your hips into the pad.', 'Round your upper back slightly, tuck your chin and keep it that way.', 'Lift by squeezing your glutes. Stop when your hips are straight.'],
        s: { sp: 7, h: 16 }, e: { sp: 7, h: 16 } },
    ],
  },
  'hip-abduction': {
    base: 'Upright', baseCues: ['Sit tall with your back against the pad.', 'Targets the side glute (gluteus medius) and the outer hip.'],
    options: [
      { id: 'lean', label: 'Upper glute (lean forward)', pri: ['glute_max', 'glute_med'], sec: ['abductors'],
        cues: ['Sit on the front of the seat and lean your chest forward over your thighs.', 'Hold the handles or the frame to brace.', 'Push your knees out and hold for a second. You\'ll feel the upper glute.'],
        s: { sc: { th: 0.45, t: 0.7 }, W1: ['P1', -12, 12], W2: ['P2', 12, 12] } },
    ],
  },
  'cable-crossover': {
    base: 'Lower chest (high to low)', baseCues: ['Pulleys set high.', 'Bring your hands down and together in front of your hips.'],
    options: [
      { id: 'mid', label: 'Mid chest (chest height)', pri: ['chest_mid'], sec: ['chest_lower', 'chest_upper', 'delt_front'],
        cues: ['Set the pulleys at about chest height.', 'Bring your hands together straight in front of your chest, like hugging a tree.', 'Keep a soft bend in the elbows.'],
        s: { W1: [54, 66], W2: [186, 66] }, e: { W1: [114, 76], W2: [126, 76], sc: { ua: 0.8, fa: 0.7 } }, props: crossoverProps(66) },
      { id: 'upper', label: 'Upper chest (low to high)', pri: ['chest_upper'], sec: ['delt_front', 'chest_mid'],
        cues: ['Set the pulleys low.', 'Start with your hands low and wide, palms up.', 'Scoop your hands up and together to about chin height.', 'Squeeze the upper chest at the top.'],
        s: { W1: [66, 112], W2: [174, 112] }, e: { W1: [115, 52], W2: [125, 52], sc: { ua: 0.85, fa: 0.8 } }, props: crossoverProps(156) },
    ],
  },
  'dips': {
    base: 'Chest (lean forward)', baseCues: ['Lean your torso forward about 30°.', 'Let your elbows flare slightly out.', 'Go a little deeper for a chest stretch if your shoulders allow.'],
    options: [
      { id: 'triceps', label: 'Triceps (upright)', pri: ['triceps_lat', 'triceps_long'], sec: ['chest_lower', 'delt_front'],
        cues: ['Keep your torso upright, legs under you.', 'Keep your elbows tight to your sides, pointing straight back.', 'Lower until your elbows reach about 90°, then press to straight arms.'],
        s: { P: [110, 62], t: -92, A1: [104, 128], A2: [106, 128] }, e: { P: [108, 98], t: -90, A1: [100, 150], A2: [102, 150] } },
    ],
  },
};
// ---------- cable glute variations: main glute (kickback, pull-through) and side glute (hip abduction) ----------
// work: how hard each area works, 1 to 3. fx: what the variation does to the body.
const link = (id, txt) => `<a href="https://pubmed.ncbi.nlm.nih.gov/${id}/" target="_blank" rel="noopener">${txt}</a>`;
const ALL_4 = { P: [78, 112], t: -2, A1: [40, 156], A2: [42, 156], ft1: 180, ft2: 180, W1: [124, 160] };
FOCUS['cable-kickback'] = {
  word: 'Variation', base: 'Straight back', baseCues: ['Strap around the ankle, pulley at the bottom.', 'Hold the frame and lean forward a little, standing knee soft.', 'Leg goes straight back and stops when the hip is open.'],
  baseWork: { main: 3, side: 1, hams: 2, back: 1 }, baseFx: 'The classic one. The main glute pushes the leg back and the hamstrings help. The cable keeps pulling all the way to the squeeze at the end.',
  areas: { main: 'Main glute', side: 'Side glute', hams: 'Hamstrings', back: 'Lower back' },
  note: `The bars are an estimate. No study we know of compares these six on a cable. What they are based on, all measured without a cable: with the leg 30° out, the main glute worked most and the hamstrings less (${link(23312068, 'Kang et al. 2013')}); movements with the leg going out use the upper part of the glute more (${link(27494053, 'Selkowitz et al. 2016')}); and with the knee bent to 90° the glute did more compared with the hamstrings than at 60° or 120° (${link(42249789, 'Song & Jeon 2026')}).`,
  options: [
    { id: 'out', label: 'Back and out (30°)', pri: ['glute_max', 'glute_med'], sec: ['hams_bf'], work: { main: 3, side: 2, hams: 1, back: 1 },
      fx: 'The leg follows the direction of the glute fibres. The upper and side glute work more, and the hamstrings less than straight back.',
      cues: ['Same set-up as straight back, strap around the ankle.', 'Kick back and out at about 30°, like the 5 or 7 on a clock.', 'Toes turned out a little. Both hip bones keep facing the machine.'],
      e: { A1: [50, 127], ft1: 46 } },
    { id: 'high', label: 'Higher pulley', pri: ['glute_max'], sec: ['hams_bf', 'glute_med', 'abs_lower'], work: { main: 3, side: 1, hams: 2, back: 1 },
      fx: 'The cable pulls your leg forward and up, so you push it back and down. The pull is strongest at the start, when the hip is bent and the glute is stretched, and gets lighter towards the end. With the low pulley you feel the squeeze at the end more.',
      cues: ['Pulley at about hip height (between knee and hip also works), strap around the ankle.', 'Let the cable lift your knee in front of you until the thigh is almost level.', 'Push the foot back and down until the leg is straight behind you. Usually you can use a little more weight than with the low pulley.'],
      steps: ['Set the pulley at about hip height, put the strap around your ankle, face the machine and hold the frame.', 'Lean forward a little, brace your stomach and let the knee come up in front of you, back flat.', 'Push the leg back and down by squeezing the glute until it is straight behind you.', 'Pause, then let the cable bring the knee up again slowly.'],
      s: { P: [100, 81], t: -58, A1: [116, 122], A2: [108, 158], ft1: 14, ft2: 0 }, e: { A1: [48, 132], ft1: 46 } },
    { id: 'bent', label: 'Bent over', pri: ['glute_max'], sec: ['hams_bf', 'glute_med', 'lower_back'], work: { main: 3, side: 1, hams: 2, back: 2 },
      fx: 'Your hip starts more bent, so the glute works from a longer stretch and through a bigger range. Your lower back has to hold you flat.',
      cues: ['Step back and bend forward until your upper body is almost level. Hold the frame at hip height.', 'Let the leg come forward under you for the stretch.', 'Push back until the leg is in line with your body, not higher.'],
      s: { P: [92, 84], t: -20, A1: [112, 149], A2: [104, 158], W1: [164, 90], ft1: 10, ft2: 0 }, e: { A1: [21, 112], ft1: 78 } },
    { id: 'knee', label: 'Bent knee, strap above the knee', pri: ['glute_max'], sec: ['glute_med', 'hams_bf'], work: { main: 3, side: 1, hams: 1, back: 1 },
      fx: 'With the knee bent, the hamstrings are short and can help less, so more is left for the glute. The strap is closer to your hip, so you can use more weight.',
      cues: ['Put the strap just above your knee, not around the ankle.', 'Keep the knee bent at about 90° the whole time.', 'Start with the knee in front of you, then push the thigh back.'],
      steps: ['Put the strap just above your knee, face the low pulley and hold the frame.', 'Lean forward a little and lift the knee in front of you, bent at about 90°.', 'Push the thigh back by squeezing the glute, as if you press the sole of your foot to the wall behind you.', 'Pause, then let the knee come forward slowly.'],
      s: { P: [100, 82], t: -56, A1: [94, 140], A2: [108, 158], ft1: 40, ft2: 0 }, e: { A1: [48, 78], ft1: 140 } },
    { id: 'floor', label: 'On all fours', pri: ['glute_max'], sec: ['hams_bf', 'glute_med', 'obliques'], work: { main: 3, side: 1, hams: 2, back: 1 },
      fx: 'No standing leg and no balance to think about. Hands and knee hold you, so it is easier to keep your back still. The hip moves through a long range.',
      cues: ['Mat on the floor, facing the low pulley, strap around the ankle.', 'Hands under your shoulders, knees under your hips.', 'Kick back until the leg is level with your body, not higher.'],
      steps: ['Kneel on all fours facing the low pulley, strap around one ankle.', 'Brace your stomach and draw the strapped knee a little toward your chest.', 'Push the leg straight back until it is level with your body, squeezing the glute.', 'Pause, then bring the knee back in slowly.'],
      s: { ...ALL_4, A1: [56, 148] }, e: { ...ALL_4, A1: [1, 106], ft1: 92 }, props: [{ k: 'rect', x: 188, y: 14, w: 8, h: 150, c: 'p2' }, { k: 'mat', x: 20, w: 124 }] },
  ],
};
FOCUS['pull-through'] = {
  show: 's',
  word: 'Variation', base: 'Soft knees', baseCues: ['Feet a bit wider than your hips, knees slightly bent.', 'Push the hips back until you feel the back of your thighs.'],
  baseWork: { main: 3, inner: 1, hams: 2, back: 1 }, baseFx: 'Glutes and hamstrings share the work. The cable pulls you back, not down, so your lower back carries less than with a barbell.',
  areas: { main: 'Main glute', hams: 'Hamstrings', inner: 'Inner thigh', back: 'Lower back' },
  note: 'The bars are an estimate from the position of the legs and the way the cable pulls; no study we know of compares these three on a cable.',
  options: [
    { id: 'wide', label: 'Wide stance, toes out', pri: ['glute_max', 'adductors'], sec: ['hams_st', 'glute_med', 'lower_back'], work: { main: 3, inner: 2, hams: 1, back: 1 },
      fx: 'The hips open to the side, so the inner thighs help the glutes, and the hamstrings stretch less.',
      cues: ['Feet clearly wider than your shoulders, toes turned out about 30°.', 'Knees point the same way as your toes.', 'More room for the rope between your legs.'],
      s: { P: [98, 98], t: -32 }, e: { P: [112, 86] } },
    { id: 'hams', label: 'Legs almost straight', pri: ['hams_bf', 'hams_st', 'glute_max'], sec: ['lower_back'], work: { main: 2, inner: 1, hams: 3, back: 2 },
      fx: 'Straighter knees stretch the hamstrings more, so they do more of the work. The lower back also works harder to stay flat.',
      cues: ['Feet hip-width apart, knees only just unlocked.', 'Push the hips far back and stop when the back of your thighs is fully stretched.', 'Use a little less weight than with soft knees.'],
      s: { P: [92, 85], t: -16, W1: [94, 108] } },
  ],
};
FOCUS['cable-hip-abduction'] = {
  word: 'Variation', base: 'Straight to the side', baseCues: ['Strap around the ankle of the leg farther from the machine.', 'Stand tall, toes pointing forward.', 'The cable passes in front of your standing leg.'],
  baseWork: { side: 3, main: 1, tfl: 2, stand: 2 }, baseFx: 'The side glute lifts the leg, and the muscle at the front of the outer hip (TFL) helps. The side glute of your standing leg works too, to keep your hips level.',
  areas: { side: 'Side glute', main: 'Main glute', tfl: 'Outer hip (TFL)', stand: 'Standing leg' },
  note: `The bars are an estimate. No study we know of compares these five on a cable. What they are based on, all measured without a cable: lying on the side, turning the leg in gave more side glute and turning it out gave more TFL (${link(24560168, 'Lee et al. 2014')}, in people with a weak side glute); the upper part of the main glute works more when the leg goes out or turns out (${link(27494053, 'Selkowitz et al. 2016')}); and exercises with bent hips, like the clam and work on all fours, used a lot of glute and little TFL (${link(23160432, 'Selkowitz et al. 2013')}).`,
  options: [
    { id: 'back', label: 'Out and slightly back', pri: ['glute_med', 'glute_max'], sec: ['abductors'], work: { side: 3, main: 2, tfl: 1, stand: 2 },
      fx: 'Going a little back brings in the back part of the side glute and the upper main glute. The TFL pulls the leg forward, so it can help less.',
      cues: ['Let the cable pass behind your standing leg.', 'Lift the leg out and about 20–30° back, toes pointing forward.', 'Keep your upper body still. The range is smaller than you think.'],
      e: { A2: [160, 146] } },
    { id: 'in', label: 'Toes turned in', pri: ['glute_med'], sec: ['abductors', 'glute_max'], work: { side: 3, main: 1, tfl: 1, stand: 2 },
      fx: 'Turning the whole leg in puts the side glute in front: more side glute, less help from the TFL.',
      cues: ['Turn the whole leg in from the hip, so the heel leads the way up.', 'Keep it turned in for the whole rep.', 'Use less weight than with the toes forward.'],
      e: { A2: [160, 146] } },
    { id: 'bent', label: 'Leaning forward', pri: ['glute_med', 'glute_max'], sec: ['lower_back', 'abductors'], work: { side: 3, main: 2, tfl: 1, stand: 3 },
      fx: 'With the hips bent, the upper main glute helps the side glute more and the TFL less. Your standing leg and lower back have to hold you.',
      cues: ['Push your hips back and lean forward about 45°, back flat, standing knee soft.', 'Hold the machine with the near hand.', 'Lift the leg straight out without turning your hips open.'],
      s: { P: [112, 84], sc: { t: 0.74 } }, e: { A2: [162, 144] } },
    { id: 'floor', label: 'On all fours, knee out', pri: ['glute_med', 'glute_max'], sec: ['obliques'], work: { side: 3, main: 2, tfl: 1, stand: 1 },
      fx: 'The "fire hydrant" with a cable. The hip is bent and the leg opens to the side: side glute and upper main glute, with little TFL. No balance needed.',
      cues: ['Mat next to the low pulley, with your side to the machine.', 'Strap just above the knee that is farther from the machine.', 'Hands under your shoulders, knees under your hips.'],
      steps: ['Kneel on all fours side-on to the low pulley, strap just above the far knee.', 'Brace your stomach and keep your weight even on both hands.', 'Lift the knee out to the side, still bent at 90°, as far as your hips stay level.', 'Pause, then lower slowly without resting the knee.'],
      avoid: ['Leaning over to the other side to lift the knee higher.', 'Letting your lower back sag.'],
      fig: { s: ALL_4, e: { h: 0 }, props: [{ k: 'mat', x: 20, w: 124 }] } },
  ],
};

// Every combination of pulley height and body position. work: how hard each area works, 1 to 3.
const SIDE_H = {
  high: { label: 'High', long: 'High pulley', pri: ['obliques'], sec: ['abs_upper', 'abs_lower'], work: { side: 3, front: 2, back: 1 },
    cue: 'Pulley above your head, handle held next to your head with the far hand.',
    fx: 'The cable pulls you up and toward the machine. You curl down and to the side, so the front abs help the side abs. The weight pulls you up instead of pressing down on your spine.' },
  mid: { label: 'Chest height', long: 'Chest-height pulley', pri: ['obliques'], sec: ['abs_upper', 'lower_back', 'delt_front'], work: { side: 3, front: 1, back: 2 },
    cue: 'Pulley level with your chest, both hands on the handle, arms almost straight.',
    fx: 'The cable pulls you around, so this becomes a twist. The side abs on both sides work together to turn you, and the deep back muscles keep your spine steady.' },
  low: { label: 'Low', long: 'Low pulley', pri: ['obliques', 'lower_back'], sec: ['forearms', 'traps_upper'], work: { side: 3, front: 1, back: 3 },
    cue: 'Pulley at the bottom, handle in the hand next to the machine, arm straight. The far side of your waist does the work.',
    fx: 'The cable pulls you down and to the side. The side abs share the work with the muscles beside your spine, and the front abs do little. The weight also presses down on your spine, so start light if your back is sensitive.' },
};
const SIDE_B = {
  kneel: { label: 'Kneeling', sec: ['glute_max'], hips: 2, cue: 'Kneel on a mat with your knees hip-width apart, hips straight and glutes tight.',
    fx: 'Your legs cannot help, and your glutes hold your hips still. A good middle way between sitting and standing.' },
  stand: { label: 'Standing', sec: ['glute_med'], hips: 3, cue: 'Stand with your feet a bit wider than your hips and your knees soft.',
    fx: 'Your whole body has to keep you steady, so the hips work too and the abs usually work harder than sitting. It is also the easiest position to cheat in, by swaying your hips.' },
  sit: { label: 'Seated', sec: [], hips: 1, cue: 'Sit side-on on a bench with both feet flat on the floor, wider than your hips.',
    fx: 'The bench holds your hips, so you can think only about your waist. It is the easiest one to learn. Less of the rest of your body has to work.' },
};
const sideSetup = (h, b) => {
  const H = SIDE_H[h], B = SIDE_B[b];
  return { id: h === 'high' && b === 'kneel' ? '' : `${h}-${b}`, h, short: B.label, label: `${H.long}, ${B.label.toLowerCase()}`, pri: H.pri, sec: [...H.sec, ...B.sec], cues: [H.cue, B.cue], fx: `${H.fx}</p><p class="fx">${B.fx}`, work: { ...H.work, hips: B.hips },
    steps: SIDE_STEPS[h], avoid: SIDE_AVOID[h], ...SIDE_FIG(h, b) };
};
const SIDE_ALL = Object.keys(SIDE_H).flatMap(h => Object.keys(SIDE_B).map(b => sideSetup(h, b)));
FOCUS['cable-side-crunch'] = {
  word: 'Setup', base: SIDE_ALL[0].label, baseCues: SIDE_ALL[0].cues, first: SIDE_ALL[0], options: SIDE_ALL.slice(1),
  // the cards are grouped by pulley height (option.h), with the body position on the card (option.short)
  groups: Object.entries(SIDE_H).map(([k, v]) => [k, v.long]),
  areas: { side: 'Side abs', front: 'Front abs', back: 'Lower back', hips: 'Hips, legs' },
  note: `The bars are an estimate from the way the cable pulls; no study we know of compares these nine setups directly. Two studies that point the same way: side abs worked about 28% less seated than standing in a one-arm shoulder press (${link(21877146, 'Saeterbakken & Fimland 2012')}), and the deep muscles beside the spine were most active when bending to the side (${link(11415651, 'Andersson et al. 1996')}).`,
};

// ---------- what the focus options do to the body ----------
// Per exercise: the areas that are compared, then [work (1 to 3), effect] for the base ('') and each option, and what it is based on.
const LEGS = { quads: 'Quads', main: 'Main glute', hams: 'Hamstrings', side: 'Side glute' };
// ---------- cable grips: the same exercise with another handle ----------
// load: how much of the weight of the first grip is realistic to start with. How to hold each one: js/grips.js
FOCUS['lat-pulldown'] = {
  word: 'Grip', base: 'Wide overhand', first: { short: 'Wide, palms forward' },
  baseCues: ['Long lat bar, hands on the sloping ends, a bit wider than your shoulders.', 'Palms face forward, thumbs point to each other.', 'Elbows go down and out to the sides. The bar comes to your upper chest.'],
  baseWork: { lats: 3, mid: 2, rear: 2, arms: 2 }, baseFx: 'The elbows travel out to the sides, so the lats and the back of the shoulders pull the upper arms down. The palms face forward, where the biceps is weaker, so the back has to do more of the work.',
  areas: { lats: 'Lats', mid: 'Mid back', rear: 'Rear shoulder', arms: 'Biceps' },
  note: `The bars are an estimate. For the lats the handle matters less than people say: palms forward gave a little more than palms toward you, and the width made no difference (${link(20543740, 'Lusk et al. 2010')}); grips from one to two times shoulder width were about the same (${link(24662157, 'Andersen et al. 2014')}). A V-handle worked the lats as much as a bar in front, with more biceps and less rear shoulder (${link(19855327, 'Sperandei et al. 2009')}). Pulling behind the neck had no benefit. So take the handle that feels good for your shoulders and lets you reach a full stretch, or change it every few weeks.`,
  options: [
    { id: 'neutral', label: 'Parallel grip, shoulder width', short: 'Palms facing, medium', pri: ['lats'], sec: ['traps_mid', 'biceps', 'delt_rear', 'brachialis'], work: { lats: 3, mid: 2, rear: 2, arms: 2 }, load: 1,
      fx: 'Palms facing each other is the most relaxed position for shoulders, elbows and wrists. You usually get a long stretch at the top and a strong pull.',
      cues: ['Bar with two parallel grips, about as wide as your shoulders.', 'Palms face each other, thumbs point toward your face.', 'Elbows go down and slightly forward, next to your ribs.'],
      steps: ['Hook on the parallel bar, stand up to take a grip in each hand, then sit down with your thighs under the pads.', 'Arms long, chest up, lean back only a little.', 'Pull your elbows down next to your ribs until the grips are in front of your upper chest.', 'Let the bar rise slowly until your arms are straight again.'] },
    { id: 'close', label: 'Close V-handle', short: 'Close V-handle', pri: ['lats'], sec: ['biceps', 'brachialis', 'traps_mid'], work: { lats: 3, mid: 2, rear: 1, arms: 3 }, load: 1,
      fx: 'The elbows stay in front of the body and bend far, so the biceps helps more and the back of the shoulders less. The lats work about as much as with the wide bar.',
      cues: ['V-handle: two short grips next to each other.', 'Palms face each other, knuckles point to the ceiling.', 'Lean back a little more so the handle passes your face, and pull it to the top of your chest.'],
      steps: ['Hook on the V-handle, take it with both hands and sit down with your thighs under the pads.', 'Arms long, lean back a little and lift your chest to meet the handle.', 'Pull your elbows down in front of you and then past your ribs, until the handle almost touches your upper chest.', 'Let it rise slowly until you feel the stretch at the sides of your back.'],
      e: { t: -112, W1: ['S', 17, 2] } },
    { id: 'under', label: 'Underhand, shoulder width', short: 'Palms toward you', pri: ['lats'], sec: ['biceps', 'traps_mid', 'delt_rear'], work: { lats: 3, mid: 2, rear: 1, arms: 3 }, load: 1,
      fx: 'With the palms toward you the biceps is in its strongest position, and the elbows travel down in front of the body. Many people can use a bit more weight. The lats worked slightly less than with palms forward in one study.',
      cues: ['Straight bar, hands shoulder width apart.', 'Palms face you, thumbs point outwards.', 'Elbows stay close and point down. Stop if your wrists hurt and take the parallel grip.'],
      steps: ['Take the bar with palms toward you, hands as wide as your shoulders, and sit down with your thighs under the pads.', 'Arms long, chest up, lean back only a little.', 'Pull your elbows straight down to your sides until the bar is at your upper chest.', 'Let the bar rise slowly. Don\'t let it pull your shoulders up to your ears with a jerk.'],
      e: { t: -108, W1: ['S', 15, 0] } },
  ],
};
FOCUS['seated-cable-row'] = {
  word: 'Grip', base: 'Close V-handle', first: { short: 'Close V-handle' },
  baseCues: ['V-handle: two short grips next to each other.', 'Palms face each other, thumbs on top.', 'Pull to your belly button, elbows close past your ribs.'],
  baseWork: { lats: 3, mid: 2, rear: 1, arms: 2 }, baseFx: 'With the hands close together the elbows brush past your ribs. The lats do most of the pulling and the muscles between the shoulder blades finish it.',
  areas: { lats: 'Lats', mid: 'Mid back', rear: 'Shoulders', arms: 'Biceps' },
  note: `The bars are an estimate based on close against wide, the only part that was measured. In a row the grip does matter: a narrow grip gave more lats, a wide grip more of the whole trapezius and the side of the shoulder (${link(43081124, 'Padovan et al. 2026')}, 14 trained men), and a review also found more lats with a narrower grip in the seated row (${link(42647355, 'Di Fonza et al. 2026')}). The other muscles still work in each of them.`,
  options: [
    { id: 'lats', label: 'Underhand bar, elbows tucked (lats)', short: 'Palms up, lats', pri: ['lats'], sec: ['biceps', 'traps_mid', 'delt_rear'], work: { lats: 3, mid: 1, rear: 1, arms: 3 }, load: 0.95,
      fx: 'Palms up keeps the elbows tight to the body and puts the biceps in its strongest position. Pulled low, it is mostly lats and biceps.',
      cues: ['Straight bar, hands shoulder width apart, palms up.', 'Pull to your lower belly, elbows close to your sides.', 'Think about driving your elbows toward your back pockets. Wrists stay straight.'],
      steps: ['Take the bar with palms up, hands as wide as your shoulders, feet on the plate and knees a little bent.', 'Sit tall with long arms and let your shoulders reach forward.', 'Pull the bar low to your belly, elbows brushing your sides.', 'Pause, then let your arms get long again slowly.'],
      e: { t: -98, W1: ['P', 14, 17, 'l'] } },
    { id: 'neutral', label: 'Parallel grip, shoulder width', short: 'Palms facing, medium', pri: ['traps_mid', 'lats'], sec: ['biceps', 'delt_rear', 'brachialis'], work: { lats: 2, mid: 2, rear: 2, arms: 2 }, load: 1,
      fx: 'In between close and wide. The elbows travel back at about 45°, so lats, mid back and rear shoulder share the work. Easy on wrists and shoulders.',
      cues: ['Bar with two parallel grips, about as wide as your shoulders.', 'Palms face each other, thumbs on top.', 'Pull to your upper belly with the elbows a little away from your body.'],
      e: { t: -96, W1: ['P', 24, 17, 'l'] } },
    { id: 'upper', label: 'Wide overhand bar (upper back)', short: 'Wide, palms down', pri: ['traps_mid', 'delt_rear'], sec: ['traps_upper', 'lats', 'biceps'], work: { lats: 1, mid: 3, rear: 2, arms: 2 }, load: 0.8,
      fx: 'With a wide grip and the elbows out, the shoulder blades pull together: more mid back and shoulders, less lats. You need less weight than with the V-handle.',
      cues: ['Long bar, hands clearly wider than your shoulders, palms down.', 'Pull to your lower chest with the elbows out, a little below shoulder height.', 'Squeeze your shoulder blades together and pause.'],
      steps: ['Take the long bar wide with palms down, feet on the plate and knees a little bent.', 'Sit tall with long arms and let your shoulder blades spread.', 'Pull the bar to your lower chest, elbows going out and back.', 'Squeeze your shoulder blades together for a moment, then return slowly.'],
      e: { t: -92, W1: ['P', 32, 18, 'l'] } },
  ],
};
FOCUS['triceps-pushdown'] = {
  word: 'Grip', base: 'Straight bar', first: { short: 'Straight bar' },
  baseCues: ['Short straight bar, hands a little narrower than your shoulders, palms down.', 'Push with the heel of your hand. Knuckles and forearm stay in one line.', 'Elbows stay pinned to your sides.'],
  baseWork: { lat: 3, long: 2, fore: 1, sta: 1 }, baseFx: 'The steady, strong version. The bar doesn\'t move in your hands, so you can use the most weight and think only about straightening the elbows.',
  areas: { lat: 'Outer triceps', long: 'Long head', fore: 'Forearms', sta: 'Balance work' },
  note: `The bars are an estimate. We found no study that compares rope, bar, V-bar and reverse grip in the pushdown. What is known: another shape of handle changed the work of the forearms and not that of the triceps (${link(26694502, 'Rendos et al. 2016')}). So choose by comfort of wrists and elbows. What does make a difference for the long head is the arm position: training overhead made it grow more than training with the arms at the sides (${link(35819335, 'Maeo et al. 2023')}), so also do an overhead extension now and then.`,
  options: [
    { id: 'vbar', label: 'V-bar', short: 'V-bar', pri: ['triceps_lat'], sec: ['triceps_long'], work: { lat: 3, long: 2, fore: 1, sta: 1 }, load: 1,
      fx: 'The same exercise for the triceps, but the wrists are turned half way in. That is kinder to wrists and elbows, and most people feel just as strong as with the straight bar.',
      cues: ['Short bar in the shape of a V upside down, one hand on each side.', 'Thumbs higher than little fingers. The rims at the ends stop your hands from sliding off.', 'Push straight down, elbows at your sides.'] },
    { id: 'rope', label: 'Rope', short: 'Rope', pri: ['triceps_lat', 'triceps_long'], sec: ['forearms'], work: { lat: 3, long: 2, fore: 2, sta: 2 }, load: 0.8,
      fx: 'You can spread the ends at the bottom and get your arms completely straight, without a bar hitting your thighs. The rope is less stable, so forearms and grip work more and the weight is lower.',
      cues: ['Hold the rope just above the knobs, palms facing each other, thumbs up.', 'Little fingers rest on the knobs.', 'In the last part pull the ends apart, next to your thighs. Wrists stay straight.'],
      steps: ['Hook a rope to the high pulley and hold it just above the knobs, palms facing each other.', 'Take a small step back, elbows at your sides, lean forward very slightly.', 'Push down, and when your arms are almost straight, pull the ends apart to the outside of your thighs.', 'Squeeze, bring the ends together again and let your forearms rise slowly.'],
      avoid: ['Bending the wrists to move the ends apart. The arms do it.', 'Elbows moving forward and up.', 'Too much weight, so that you can\'t spread the rope.'] },
    { id: 'under', label: 'Reverse grip (palms up)', short: 'Palms up', pri: ['triceps_lat', 'triceps_long'], sec: ['forearms'], work: { lat: 2, long: 2, fore: 2, sta: 1 }, load: 0.7,
      fx: 'With palms up you can\'t lean on the bar, so it is strict and light. The wrists have to hold the bar, which makes the forearms work. A nice last exercise, not one for heavy weight.',
      cues: ['Straight bar, palms up, hands shoulder width apart.', 'Thumbs around the bar, wrists straight. They want to bend back: that\'s the sign to use less weight.', 'Pull the bar down in a curve until your arms are straight.'],
      steps: ['Take the bar from below with palms up, hands shoulder width apart.', 'Elbows at your sides, wrists straight.', 'Straighten your elbows until the bar is in front of your thighs.', 'Let it come up slowly to just above elbow height.'] },
    { id: 'single', label: 'One arm, single handle', short: 'One arm', pri: ['triceps_lat'], sec: ['triceps_long'], work: { lat: 3, long: 2, fore: 1, sta: 2 }, load: 0.45,
      fx: 'Each arm has to do its own work, which shows and evens out a difference between left and right. The weight is a bit less than half.',
      cues: ['Single handle, palm down, thumb around the grip.', 'The other hand rests on your hip.', 'Do all reps with one arm, then the other. Start with the weaker one.'],
      steps: ['Hook on a single handle and take it with your palm down, the other hand on your hip.', 'Stand with the working arm in line with the cable, elbow at your side.', 'Push down until the arm is straight, without turning your body.', 'Come up slowly. After all reps, change arms.'] },
  ],
};
FOCUS['cable-curl'] = {
  word: 'Grip', base: 'Straight bar, palms up', first: { short: 'Straight bar, palms up' },
  baseCues: ['Short straight bar, palms up, hands shoulder width apart.', 'The bar lies across the base of your fingers, thumbs around it.', 'Knuckles in line with your forearms, elbows at your sides.'],
  baseWork: { bi: 3, bra: 2, fore: 1 }, baseFx: 'Palms up is the position in which the biceps pulls best. This grip gave the most biceps work in a study on the cable.',
  areas: { bi: 'Biceps', bra: 'Brachialis', fore: 'Forearms' },
  note: `Measured on a cable in 10 bodybuilders: palms up gave the most biceps, about 19% more than palms down and 12% more than the rope; with the other two grips the front of the shoulder helped more (${link(36976950, 'Coratella et al. 2023')}). The EZ bar and the straight bar were close together (${link(30013836, 'Marcolin et al. 2018')}), so there comfort decides. The bars for the brachialis, the muscle under the biceps, and for the forearms are an estimate.`,
  options: [
    { id: 'ez', label: 'EZ bar', short: 'EZ bar', pri: ['biceps'], sec: ['brachialis', 'forearms'], work: { bi: 3, bra: 2, fore: 1 }, load: 1,
      fx: 'Nearly the same work for the biceps as the straight bar. The bends turn your hands a little toward each other, which many wrists and elbows like better.',
      cues: ['Hands on the sloping parts, palms up and turned a little toward each other.', 'Thumb side higher than the little finger side.', 'Elbows at your sides, wrists straight.'] },
    { id: 'rope', label: 'Rope (hammer grip)', short: 'Rope, palms facing', pri: ['brachialis', 'biceps'], sec: ['forearms', 'delt_front'], work: { bi: 2, bra: 3, fore: 2 }, load: 0.85,
      fx: 'Palms facing each other is the hammer curl on a cable. The muscle under the biceps and the thumb side of the forearm take over a part of the work.',
      cues: ['Hold the rope just below the knobs, palms facing each other.', 'The knobs sit on top, against your thumbs and index fingers.', 'Thumbs go up toward your shoulders. Don\'t turn your palms.'],
      steps: ['Hook a rope to the low pulley and hold it with palms facing each other, the knobs on top of your hands.', 'Stand tall with long arms and your elbows at your sides.', 'Curl up with your thumbs leading until your hands are in front of your shoulders.', 'Lower slowly until your arms are straight.'],
      s: { W1: ['S', 15, 50] } },
    { id: 'over', label: 'Overhand (palms down)', short: 'Palms down', pri: ['brachialis', 'forearms'], sec: ['biceps', 'delt_front'], work: { bi: 1, bra: 3, fore: 3 }, load: 0.6,
      fx: 'With palms down the biceps can pull less, so the forearms and the muscle under the biceps do more. You need clearly less weight.',
      cues: ['Straight bar, palms down, hands shoulder width apart, thumbs around the bar.', 'Knuckles stay in line with your forearms. Don\'t let the wrists drop.', 'Use a light weight and go slowly.'],
      steps: ['Take the bar from above with palms down, hands shoulder width apart.', 'Stand tall with long arms, elbows at your sides and wrists straight.', 'Curl the bar up until your forearms are almost upright, back of the hands toward you.', 'Lower slowly, wrists still straight.'] },
    { id: 'single', label: 'One arm, single handle', short: 'One arm', pri: ['biceps'], sec: ['brachialis', 'forearms'], work: { bi: 3, bra: 2, fore: 1 }, load: 0.45,
      fx: 'The same as with the bar, one arm at a time. You can put your attention on one biceps and even out a difference between left and right.',
      cues: ['Single handle, palm up, thumb around the grip.', 'The other hand rests on your hip.', 'Elbow at your side. Do all reps, then change arms.'],
      steps: ['Hook a single handle to the low pulley and take it with your palm up, the other hand on your hip.', 'Stand with the working arm in line with the cable, arm long.', 'Curl up until your hand is in front of your shoulder, body still.', 'Lower slowly. After all reps, change arms.'] },
  ],
};
FOCUS['straight-arm-pulldown'] = {
  word: 'Grip', base: 'Straight bar', first: { short: 'Straight bar' },
  baseCues: ['Straight bar, palms down, hands shoulder width apart.', 'Elbows a little bent and locked in that position.', 'Press the bar down with your palms until it touches your thighs.'],
  baseWork: { lats: 3, long: 2, rear: 1 }, baseFx: 'Simple and stable. The lats sweep the arms down while the elbows don\'t move, so the biceps can\'t help.',
  areas: { lats: 'Lats', long: 'Triceps, long head', rear: 'Rear shoulder' },
  note: 'The bars are an estimate. We found no study that compares the bar with the rope in this exercise. The difference is how far you can go and what feels better.',
  options: [
    { id: 'rope', label: 'Rope', short: 'Rope', pri: ['lats'], sec: ['triceps_long', 'delt_rear', 'abs_upper'], work: { lats: 3, long: 2, rear: 2 }, load: 0.85,
      fx: 'Your thighs don\'t stop a rope, so the hands can go past the front of your legs, next to your hips, and the lats shorten further. With palms facing each other the shoulders are more relaxed.',
      cues: ['Hold the rope just above the knobs, palms facing each other, thumbs up.', 'Elbows a little bent and locked in that position.', 'At the end pull the rope apart and bring your hands next to your hips.'],
      steps: ['Hook a rope to the high pulley, hold it just above the knobs, step back and hinge forward slightly.', 'Arms long in front of you at about eye level, palms facing each other.', 'Sweep the rope down by squeezing your lats and pull the ends apart until your hands are next to your hips.', 'Let it rise slowly back to eye level.'],
      e: { W1: ['S', 1, 53] } },
  ],
};
FOCUS['face-pull'] = {
  word: 'Grip', base: 'Rope, thumbs back', first: { short: 'Thumbs toward you' },
  baseCues: ['Hold the rope with your thumbs at the knobs, pointing toward you.', 'Palms face each other.', 'Finish like a double biceps pose: hands beside your ears, elbows high.'],
  baseWork: { rear: 3, mid: 2, cuff: 3, up: 1 }, baseFx: 'With the thumbs back you can also turn the arms outwards at the end. That adds the small muscles that keep the shoulder stable to the work of the rear shoulder.',
  areas: { rear: 'Rear shoulder', mid: 'Mid back', cuff: 'Outward rotators', up: 'Upper traps' },
  note: `The bars are an estimate. We found no study on grips in the face pull. In a similar exercise, the reverse fly, palms facing each other gave more rear shoulder and more outward rotator work than palms down (${link(23302754, 'Schoenfeld et al. 2013')}), so that is the first choice here.`,
  options: [
    { id: 'over', label: 'Rope, palms down', short: 'Palms down', pri: ['delt_rear', 'traps_mid'], sec: ['traps_upper', 'biceps'], work: { rear: 2, mid: 3, cuff: 1, up: 2 }, load: 1.1,
      fx: 'More like a high row. The hands stop in front of the face, the shoulder blades squeeze together, and there is less turning in the shoulder. Good if turning the arms back is uncomfortable.',
      cues: ['Hold the rope with palms down, thumbs toward the pulley, little fingers at the knobs.', 'Pull toward your nose with the elbows out to the sides at shoulder height.', 'Hands and elbows stay at the same height.'],
      steps: ['Set the rope at face height and hold it with palms down, little fingers at the knobs.', 'Step back until your arms are straight and the cable is tight.', 'Pull toward your nose, elbows wide, and pull the rope apart.', 'Squeeze your shoulder blades together, then return slowly.'],
      avoid: ['Elbows dropping below the hands.', 'Leaning back and pulling with your body weight.', 'Shrugging your shoulders up to your ears.'],
      e: { W1: ['S', 15, -7] } },
  ],
};
FOCUS['cable-overhead-extension'] = {
  word: 'Grip', base: 'Rope', first: { short: 'Rope' },
  baseCues: ['Hold the rope just below the knobs, palms facing each other, thumbs at the knobs.', 'Elbows next to your head, pointing forward.', 'Pull the ends apart a little when the arms get straight.'],
  baseWork: { long: 3, lat: 2, fore: 2 }, baseFx: 'The arms are overhead, so the long head of the triceps works from a deep stretch. The rope lets the hands go behind your head easily, and the wrists can turn as they like.',
  areas: { long: 'Long head', lat: 'Outer triceps', fore: 'Forearms' },
  note: `The bars are an estimate; we found no study that compares the handles here. What was measured: 12 weeks of overhead extensions made the long head grow 28.5%, against 19.6% with the arms at the sides (${link(35819335, 'Maeo et al. 2023')}). So overhead matters more than the handle.`,
  options: [
    { id: 'bar', label: 'Straight bar', short: 'Straight bar', pri: ['triceps_long'], sec: ['triceps_lat'], work: { long: 3, lat: 2, fore: 1 }, load: 1.1,
      fx: 'More stable than the rope, so you can use a bit more weight. The wrists can\'t turn. If they or your elbows complain, go back to the rope.',
      cues: ['Short bar, hands close together, palms facing the ceiling when your arms are out.', 'Bar low in the palm, thumbs around it, wrists straight.', 'Elbows next to your head. They stay there.'],
      steps: ['Hook a short bar to the pulley, take it overhead with both hands close together and turn away from the machine in a split stance.', 'Lean forward slightly, elbows next to your head, the bar behind it.', 'Straighten your arms forward and up.', 'Bend only at the elbows to return to a deep stretch.'] },
  ],
};
const EFFECTS = {
  'bulgarian-split-squat': { areas: LEGS,
    '': [[2, 2, 1, 2], 'Knee and hip bend about the same, so the quads and the main glute share the work. The side glute keeps you from tipping over.'],
    glutes: [[2, 3, 2, 2], 'A long stride and a forward lean bend the hip more. The main glute and the hamstrings do more. The quads still work.'],
    quads: [[3, 1, 1, 2], 'A short stride with a tall upper body bends the knee more and the hip less, so the quads take over. You will also feel your knee and ankle bend further.'],
    note: `Based on split squats on the floor: a longer stride gave more glute and hamstring work and changed the quads only a little (${link(38026855, 'Song et al. 2023')}), and leaning forward in a lunge gave more glute and hamstring work (${link(18591759, 'Farrokhi et al. 2008')}). With the back foot on a bench it should work the same way, but that was not measured there.` },
  'back-squat': { areas: { quads: 'Quads', main: 'Main glute', inner: 'Inner thigh', back: 'Lower back' },
    '': [[2, 2, 2, 2], 'The middle way: knees and hips share the work.'],
    quads: [[3, 2, 1, 1], 'You stay more upright and the knees go further forward. The quads do more and the lower back has less to hold.'],
    glutes: [[2, 3, 3, 3], 'You lean further forward and the hips bend more. Glutes, inner thighs and lower back do more. Many people can also lift a little more this way.'],
    note: `Based on a review of high-bar and low-bar squats (${link(28570490, 'Glassbrook et al. 2017')}): low bar gave more glute, inner thigh and lower back work, high bar more quads. In a small study of stance width, only the main glute worked more with the feet wide (${link(19130646, 'Paoli et al. 2009')}).` },
  'leg-press': { areas: { quads: 'Quads', main: 'Main glute', hams: 'Hamstrings', inner: 'Inner thigh' },
    '': [[2, 2, 1, 1], 'The quads do most of the pushing and the glutes help. The backrest holds you, so the lower back can rest.'],
    quads: [[3, 1, 1, 1], 'Low feet bend the knees more and the hips less: more quads, less glute. Go up again before your heels lift.'],
    glutes: [[2, 3, 2, 2], 'High feet bend the hips more: more main glute and a little less quads. With the feet wide, the hamstrings and inner thighs help more.'],
    note: `Measured in 14 women with a heavy weight: feet low gave more quads, feet high more main glute (${link(18545207, 'Da Silva et al. 2008')}). With the feet high, a wide stance gave more hamstrings than a narrow one, but always less than in a squat (${link(11528346, 'Escamilla et al. 2001')}). The inner thigh is our estimate.` },
  'hack-squat': { areas: { quads: 'Quads', main: 'Main glute', inner: 'Inner thigh' },
    '': [[2, 2, 1], 'Mostly quads, with help from the glutes. The pad holds your back.'],
    quads: [[3, 1, 1], 'Low feet push the knees far forward, so nearly everything goes to the quads. This is also the most work for your knees.'],
    glutes: [[2, 3, 2], 'High, wide feet keep the shins more upright, so the hips bend more and the glutes and inner thighs help more.'],
    note: `We found no study that compares foot positions on a hack squat. The bars follow the leg press, where feet low gave more quads and feet high more main glute (${link(18545207, 'Da Silva et al. 2008')}).` },
  'walking-lunge': { areas: LEGS,
    '': [[3, 2, 2, 2], 'Quads and main glute share the work, and the side glute keeps you steady while you walk.'],
    quads: [[3, 1, 1, 1], 'A short step bends the hip less. The quads do not work harder than with a long step, but the rest works less, so you feel them most. It also needs less balance.'],
    glutes: [[3, 3, 2, 3], 'A long step with a slight lean works the glutes and hamstrings more, and the quads still work hard. The most complete one, and the most tiring.'],
    note: `Measured with a weight for 12 reps: a long step gave more work in glutes, hamstrings and also quads than a short one (${link(39982282, 'Escamilla et al. 2025')}). Leaning forward added glute and hamstring work (${link(18591759, 'Farrokhi et al. 2008')}). Both tested a step forward and back, not walking.` },
  'step-up': { areas: LEGS,
    '': [[2, 2, 1, 2], 'Quads and main glute share the work. Standing on one leg also trains the side glute.'],
    quads: [[3, 2, 1, 2], 'Upright, with the knee going forward, the knee does more of the lifting and the quads work more.'],
    glutes: [[2, 3, 2, 2], 'Leaning forward and a higher box bend the hip more, so the main glute and hamstrings do more.'],
    note: `Step-ups are among the best exercises for the main glute in general (${link(32132843, 'Neto et al. 2020')}). We found no study that compares these three; the effect of leaning forward comes from lunges (${link(18591759, 'Farrokhi et al. 2008')}).` },
  'hip-thrust': { areas: { main: 'Main glute', hams: 'Hamstrings', quads: 'Quads' },
    '': [[3, 2, 2], 'The strongest position for most people. The main glute does most of the work, and the thighs help from both sides.'],
    hams: [[3, 3, 1], 'With the feet farther away your heels pull as well as push, so the hamstrings help more and the quads less. If they cramp, bring your feet a little closer.'],
    quads: [[3, 1, 3], 'With the feet closer, the knees bend more and you push them straighter, so the quads help more and the hamstrings less.'],
    note: `Moving the feet changed the work of thighs and main glute in seven trainers with a light weight, and left the side glute the same (${link(30335717, 'Collazo García et al. 2020')}). We could only read the summary, which does not say how much each muscle changed, so the bars follow from the position of the knees.` },
  'back-extension': { areas: { back: 'Lower back', main: 'Main glute', hams: 'Hamstrings' },
    '': [[3, 2, 2], 'Your spine bends and straightens, so the muscles beside it do the lifting. Glutes and hamstrings hold and help.'],
    glutes: [[2, 3, 2], 'Your spine stays still and only the hips move, so the lower back holds while the glutes lift.'],
    note: `The bars are an estimate. The 45° back extension works the glutes and hamstrings well in general (${link(33948095, 'Andersen et al. 2021')}). But in a study of three positions on this bench the glutes and back worked the same in all three (${link(19229445, 'da Silva et al. 2009')}), so expect a small difference. How you move matters more than the pad.` },
  'hip-abduction': { areas: { side: 'Side glute', main: 'Main glute', tfl: 'Outer hip (TFL)' },
    '': [[3, 1, 2], 'The side glute pushes the knees apart, and the muscle at the front of the outer hip (TFL) helps.'],
    lean: [[3, 2, 1], 'With the hips bent more, the upper part of the main glute helps more and the TFL less.'],
    note: `The bars are an estimate; we found no study that compares sitting upright with leaning forward on this machine. They follow from other exercises: with bent hips, like the clam, the glutes worked a lot and the TFL little (${link(23160432, 'Selkowitz et al. 2013')}).` },
  'cable-crossover': { areas: { upper: 'Upper chest', mid: 'Mid chest', lower: 'Lower chest', front: 'Shoulders' },
    '': [[1, 2, 3, 1], 'The arms go down and together, in the direction of the lower chest fibres. The front shoulder has little to do.'],
    mid: [[2, 3, 2, 1], 'The arms go straight forward and together: the middle of the chest, with help from above and below.'],
    upper: [[3, 2, 1, 2], 'The arms go up and together, in the direction of the upper chest fibres. The front shoulder helps more, so use less weight.'],
    note: `The bars are an estimate from the direction of the arms; we found no study that compares the three pulley heights. Presses show the same pattern: the upper chest worked most at 30° incline, the middle and lower chest lying flat (${link(33049982, 'Rodríguez-Ridao et al. 2020')}). All parts of the chest work in all three.` },
  dips: { areas: { chest: 'Chest', tri: 'Triceps', front: 'Front shoulder' },
    '': [[3, 2, 2], 'Leaning forward moves the upper arms away from the body under load, so the lower chest does more. The shoulders stretch further: stop if it pinches.'],
    triceps: [[2, 3, 2], 'Upright, with the elbows close, the elbows do more of the pushing, so the triceps work most.'],
    note: `The bars are an estimate; we found no study that compares leaning forward with staying upright. What was measured: the triceps work hard in every bar dip (${link(36293792, 'McKenzie et al. 2022')}), so the difference is in how much the chest helps.` },
};
for (const [id, { areas, note, ...o }] of Object.entries(EFFECTS)) {
  const f = FOCUS[id], work = v => Object.fromEntries(Object.keys(areas).map((k, i) => [k, v[i]]));
  Object.assign(f, { areas, note, baseWork: work(o[''][0]), baseFx: o[''][1] });
  for (const x of f.options) Object.assign(x, { work: work(o[x.id][0]), fx: o[x.id][1] });
}
FOCUS['diverging-low-row'] = {
  word: 'Variation', base: 'Palms facing, elbows close', first: { short: 'Elbows close' },
  baseCues: ['Palms face each other, thumbs on top.', 'Elbows brush past your ribs, down and back.', 'Hands end next to your lower ribs, a little wider than they started.'],
  baseWork: { lats: 3, mid: 2, rear: 1, arms: 2 }, baseFx: 'You pull low with the elbows close, so the lats do most of the work. The handles start close together and move apart, which lets your shoulder blades squeeze together further than with a fixed bar.',
  areas: { lats: 'Lats', mid: 'Mid back', rear: 'Rear shoulders', arms: 'Biceps' },
  note: 'The bars are an estimate from the path of the elbows, as measured for close and wide grips in other rows. No study we know of compares these on this machine.',
  options: [
    { id: 'wide', label: 'Palms down, elbows out', short: 'Elbows out', pri: ['traps_mid', 'delt_rear'], sec: ['lats', 'biceps', 'traps_upper'], work: { lats: 2, mid: 3, rear: 2, arms: 1 }, load: 0.85,
      fx: 'With the elbows further out, the muscles between your shoulder blades and the back of your shoulders take over from the lats. Use a little less weight.',
      cues: ['Turn the handles so that your palms face down.', 'Elbows go out and back, at about 45–60° from your body.', 'Hands end next to your lower chest. Squeeze your shoulder blades together and pause.'],
      steps: ['Set the seat a little lower, so the handles are level with your lower chest, and rest your chest on the pad.', 'Turn the handles until your palms face down. Long arms, shoulders down.', 'Pull your elbows out and back until your hands are next to your chest.', 'Squeeze your shoulder blades together for a moment, then return slowly.'],
      e: { W1: ['P', 30, 16, 'l'] } },
    { id: 'single', label: 'One arm at a time', short: 'One arm', pri: ['lats', 'traps_mid'], sec: ['obliques', 'delt_rear', 'biceps'], work: { lats: 3, mid: 2, rear: 1, arms: 2 }, load: 0.5,
      fx: 'The arms of this machine move on their own, so you can train each side alone. Your stronger side can\'t help, and your trunk works to stay straight on the pad. The weight shown is for one arm.',
      cues: ['Keep hold of the other handle with a long arm, or rest that hand on the pad.', 'Chest stays flat on the pad: don\'t turn toward the pulling arm.', 'Start with your weaker side and do the same reps on the other.'],
      steps: ['Rest your chest on the pad and hold both handles with long arms.', 'Pull one elbow down and back, close to your body, until your hand is next to your lower ribs.', 'The other arm stays long and your chest stays flat on the pad.', 'Return slowly, finish all reps, then change sides.'],
      e: { W2: ['S', 47, 23] } },
  ],
};
for (const [id, f] of Object.entries(FOCUS)) EX[id].focus = f;

// Options for the picker: the base setup first (id '').
export function focusList(ex) {
  return ex.focus ? [{ id: '', label: ex.focus.base, cues: ex.focus.baseCues || [], pri: ex.pri, sec: ex.sec, work: ex.focus.baseWork, fx: ex.focus.baseFx, ...ex.focus.first }, ...ex.focus.options] : [];
}
export const focusLabel = (ex, fid) => focusList(ex).find(o => o.id === (fid || ''))?.label || '';
// The exercise as performed with a given focus (own id, muscles and poses).
const derived = new Map();
export function withFocus(ex, fid) {
  if (!fid || !ex?.focus) return ex;
  const key = ex.id + '@' + fid;
  if (derived.has(key)) return derived.get(key);
  const v = ex.focus.options.find(o => o.id === fid);
  if (!v) return ex;
  const fig = v.fig ? { ...v.fig } : { ...ex.fig, s: { ...ex.fig.s, ...(v.s || {}) }, e: { ...(ex.fig.e || {}), ...(v.e || {}) }, props: v.props || ex.fig.props };
  delete fig.bad;
  const d = { ...ex, id: key, baseId: ex.id, focusId: fid, pri: v.pri, sec: v.sec, steps: v.steps || ex.steps, avoid: v.avoid || ex.avoid, cues: v.cues, fig };
  derived.set(key, d);
  return d;
}

const T = (id, name, desc, items) => ({
  id, name, desc, builtin: true,
  items: items.map(([ex, sets, reps, focus]) => ({ ex, sets, reps, focus: focus || '' })),
});
export const TEMPLATES = [
  T('t-glute-quad', 'Glutes & Quads Day', 'Heavy glute and quad work with hip thrusts and squats.', [
    ['hip-thrust', 4, '8–12'], ['back-squat', 4, '6–10', 'quads'], ['bulgarian-split-squat', 3, '8–12', 'glutes'],
    ['leg-extension', 3, '12–15'], ['hip-abduction', 3, '15–20'], ['cable-kickback', 3, '12–15'],
  ]),
  T('t-glute-ham', 'Glutes & Hamstrings Day', 'The back of the legs: hinges, curls and glute isolation.', [
    ['rdl', 4, '8–10'], ['hip-thrust', 4, '10–12'], ['pull-through', 3, '12–15'],
    ['back-extension', 3, '12–15', 'glutes'], ['lying-leg-curl', 3, '10–12'], ['band-walk', 3, '15'],
  ]),
  T('t-quads', 'Quad Focus Day', 'Squat patterns and machines for the front of the thighs.', [
    ['front-squat', 4, '5–8'], ['leg-press', 4, '10–12', 'quads'], ['hack-squat', 3, '8–12', 'quads'],
    ['walking-lunge', 3, '10', 'quads'], ['leg-extension', 3, '12–15'], ['standing-calf-raise', 4, '10–15'],
  ]),
  T('t-push', 'Push Day (Chest, Shoulders, Triceps)', 'Presses first, then isolation for shoulders and triceps.', [
    ['bench-press', 4, '6–10'], ['incline-db-press', 3, '8–12'], ['ohp', 3, '5–8'],
    ['lateral-raise', 3, '12–20'], ['cable-crossover', 3, '12–15'], ['triceps-pushdown', 3, '10–15'],
    ['overhead-extension', 3, '10–12'],
  ]),
  T('t-pull', 'Pull Day (Back & Biceps)', 'Vertical and horizontal pulls plus arm work.', [
    ['lat-pulldown', 4, '8–12'], ['bb-row', 4, '6–10'], ['seated-cable-row', 3, '10–12', 'upper'],
    ['face-pull', 3, '12–15'], ['bb-curl', 3, '8–12'], ['hammer-curl', 3, '10–12'],
  ]),
  T('t-upper', 'Upper Body', 'A balanced upper-body session.', [
    ['bench-press', 3, '6–10'], ['lat-pulldown', 3, '8–12'], ['seated-db-press', 3, '8–12'],
    ['db-row', 3, '8–12'], ['lateral-raise', 3, '12–20'], ['bb-curl', 3, '8–12'], ['triceps-pushdown', 3, '10–15'],
  ]),
  T('t-full', 'Full Body (Beginner)', 'One exercise per major pattern. Good for 2–3 days a week.', [
    ['goblet-squat', 3, '10–12'], ['machine-chest-press', 3, '10–12'], ['lat-pulldown', 3, '10–12'],
    ['pull-through', 3, '12–15'], ['seated-db-press', 3, '10–12'], ['plank', 3, '30–45'],
  ]),
  T('t-machines', 'Machines Only', 'A full-body session on machines and cables. Easy to learn and safe to push hard.', [
    ['leg-press', 3, '10–12'], ['machine-chest-press', 3, '10–12'], ['machine-row', 3, '10–12'],
    ['machine-shoulder-press', 3, '10–12'], ['seated-leg-curl', 3, '10–12'], ['pec-deck', 3, '12–15'],
    ['reverse-pec-deck', 3, '12–20'], ['ab-crunch-machine', 3, '12–15'],
  ]),
  T('t-waist', 'Waist & Core', 'For a firm, defined waist: exercises that hold the belly in and the trunk steady, then cardio.', [
    ['stomach-vacuum', 3, '15–30 s'], ['dead-bug', 3, '8–10 each side'], ['plank', 3, '30–60 s'], ['side-plank', 3, '20–45 s each side'],
    ['pallof-press', 3, '10–12 each side'], ['stair-climber', 1, '20 min'],
  ]),
  T('t-core', 'Core Blast', 'Abs and obliques from every angle.', [
    ['plank', 3, '45–60'], ['crunch', 3, '15–20'], ['hanging-leg-raise', 3, '8–12'],
    ['cable-crunch', 3, '12–15'], ['side-plank', 3, '30'], ['dead-bug', 3, '8–10'],
  ]),
  T('t-home', 'Home / No Equipment', 'Bodyweight-only session for glutes, legs and core.', [
    ['bw-squat', 3, '15–20'], ['glute-bridge', 3, '15–20'], ['push-up', 3, '10–20'],
    ['donkey-kick', 3, '15'], ['side-lying-abduction', 3, '15–20'], ['wall-sit', 3, '30–60'], ['dead-bug', 3, '8–10'],
  ]),
];
