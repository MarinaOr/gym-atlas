// Movement patterns: exercises that do the same job, so one can stand in for another (a busy machine, missing
// equipment, a sore joint). Used to put the closest swaps first.
const PATTERNS = {
  squat: { name: 'Squat', ids: 'back-squat front-squat goblet-squat bw-squat leg-press hack-squat smith-squat sumo-squat wall-sit' },
  lunge: { name: 'Lunge', ids: 'bulgarian-split-squat step-up walking-lunge' },
  'knee-ext': { name: 'Knee extension', ids: 'leg-extension' },
  hinge: { name: 'Hip hinge', ids: 'rdl deadlift good-morning single-leg-rdl sumo-deadlift kb-swing pull-through back-extension' },
  bridge: { name: 'Hip thrust', ids: 'hip-thrust hip-thrust-machine glute-bridge' },
  kickback: { name: 'Kickback', ids: 'cable-kickback donkey-kick glute-kickback-machine' },
  abduct: { name: 'Hip abduction', ids: 'hip-abduction band-walk side-lying-abduction cable-hip-abduction' },
  adduct: { name: 'Hip adduction', ids: 'hip-adduction' },
  'leg-curl': { name: 'Leg curl', ids: 'lying-leg-curl seated-leg-curl nordic-curl' },
  calf: { name: 'Calf raise', ids: 'standing-calf-raise seated-calf-raise' },
  'h-press': { name: 'Chest press', ids: 'bench-press incline-db-press push-up machine-chest-press dips machine-dip' },
  fly: { name: 'Chest fly', ids: 'db-fly cable-crossover pec-deck' },
  'v-pull': { name: 'Pull-down / pull-up', ids: 'pull-up chin-up negative-pull-up assisted-pull-up lat-pulldown straight-arm-pulldown scapular-pull-up' },
  row: { name: 'Row', ids: 'bb-row db-row seated-cable-row machine-row diverging-low-row tbar-row' },
  'rear-delt': { name: 'Rear delts', ids: 'face-pull reverse-pec-deck db-reverse-fly' },
  'v-press': { name: 'Shoulder press', ids: 'ohp seated-db-press machine-shoulder-press' },
  raise: { name: 'Shoulder raise', ids: 'lateral-raise machine-lateral-raise cable-lateral-raise upright-row front-raise' },
  shrug: { name: 'Shrug / carry', ids: 'shrug farmers-carry dead-hang' },
  curl: { name: 'Biceps curl', ids: 'bb-curl hammer-curl preacher-curl cable-curl' },
  triceps: { name: 'Triceps', ids: 'triceps-pushdown overhead-extension skull-crusher bench-dip cable-overhead-extension' },
  brace: { name: 'Core bracing', ids: 'plank hollow-hold dead-bug ab-wheel bird-dog stomach-vacuum' },
  twist: { name: 'Core rotation', ids: 'pallof-press side-plank cable-woodchop' },
  crunch: { name: 'Crunch', ids: 'crunch cable-crunch ab-crunch-machine cable-side-crunch' },
  'leg-raise': { name: 'Leg raise', ids: 'hanging-leg-raise hanging-knee-raise hanging-oblique-raise toes-to-bar lying-leg-raise knee-raise-station' },
};
const OF = {};
for (const [id, p] of Object.entries(PATTERNS)) for (const ex of p.ids.split(' ')) OF[ex] = id;

export const patternOf = exId => OF[exId] || null;
export const patternName = exId => PATTERNS[OF[exId]]?.name || '';
export const sameMove = (a, b) => !!OF[a] && OF[a] === OF[b];
