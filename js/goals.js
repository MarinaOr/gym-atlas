// Training goals, the weekly targets that come from them, and the studies those targets are based on.
// The week check (plancheck.js) and the weekly plan (weekplan.js) both read their numbers from here.

// Studies and guidelines. `ev` is how strong the support is: 'strong' (meta-analysis or position stand),
// 'moderate' (randomized trial or review), 'practice' (coaching practice with limited direct evidence).
export const SOURCES = {
  volume: { cite: 'Schoenfeld, Ogborn & Krieger 2017, J Sports Sci', ev: 'strong', url: 'https://doi.org/10.1080/02640414.2016.1210197',
    finding: 'Meta-analysis: muscle growth rises with weekly sets; 10 or more sets per muscle per week gave the most growth.' },
  volume2: { cite: 'Pelland et al. 2026, Sports Med (preprint 2024)', ev: 'strong', url: 'https://sportrxiv.org/index.php/server/preprint/view/460',
    finding: 'Meta-regression of 67 studies: more weekly sets keep adding muscle, with diminishing returns; strength levels off sooner.' },
  freq: { cite: 'Schoenfeld, Ogborn & Krieger 2016, Sports Med', ev: 'strong', url: 'https://doi.org/10.1007/s40279-016-0543-8',
    finding: 'Meta-analysis: training a muscle at least twice a week gave more growth than once. Later work shows this is mostly because it makes more weekly sets possible.' },
  acsm: { cite: 'ACSM position stand 2009, Med Sci Sports Exerc', ev: 'strong', url: 'https://doi.org/10.1249/MSS.0b013e3181915670',
    finding: 'Beginners 2–3 days a week, more experienced 3–6; multi-joint lifts before single-joint ones; about 48 hours before training the same muscles hard again.' },
  who: { cite: 'WHO guidelines 2020 (Bull et al.), Br J Sports Med', ev: 'strong', url: 'https://doi.org/10.1136/bjsports-2020-102955',
    finding: 'Adults: 150–300 min of moderate (or 75–150 min of vigorous) aerobic activity a week, plus muscle-strengthening for all major muscle groups on 2 or more days.' },
  weightloss: { cite: 'ACSM position stand 2009 (Donnelly et al.), Med Sci Sports Exerc', ev: 'strong', url: 'https://pubmed.ncbi.nlm.nih.gov/19127177/',
    finding: '150–250 min a week of moderate activity gives modest weight loss; more than 250 min a week gives clinically meaningful loss and helps keep it off. Diet matters most.' },
  aerobicfat: { cite: 'Willis et al. 2012, J Appl Physiol', ev: 'moderate', url: 'https://pubmed.ncbi.nlm.nih.gov/23019316/',
    finding: '8-month trial: cardio lost more fat and body weight than weights; weights (alone or with cardio) kept and built lean mass.' },
  maintain: { cite: 'Spiering et al. 2021, J Strength Cond Res', ev: 'moderate', url: 'https://pubmed.ncbi.nlm.nih.gov/33629972/',
    finding: 'Muscle size and strength can be kept with far less work, as long as the sets stay hard: about 1–2 sessions and a few sets per muscle a week.' },
  cut: { cite: 'Helms, Aragon & Fitschen 2014, J Int Soc Sports Nutr', ev: 'moderate', url: 'https://doi.org/10.1186/1550-2783-11-20',
    finding: 'To keep muscle while losing fat: keep training hard, lose about 0.5–1% of bodyweight a week, and eat plenty of protein.' },
  concurrent: { cite: 'Schumann et al. 2022, Sports Med', ev: 'strong', url: 'https://doi.org/10.1007/s40279-021-01587-7',
    finding: 'Meta-analysis of 43 studies: adding cardio did not reduce muscle growth or maximal strength (it can blunt explosive power).' },
  sex: { cite: 'Roberts, Nuckols & Krieger 2020, J Strength Cond Res', ev: 'strong', url: 'https://pubmed.ncbi.nlm.nih.gov/32218059/',
    finding: 'Meta-analysis: men and women on the same program gain muscle at the same relative rate; women gain upper-body strength slightly faster.' },
  spot: { cite: 'Vispute et al. 2011, J Strength Cond Res', ev: 'moderate', url: 'https://doi.org/10.1519/JSC.0b013e3181fb4a46',
    finding: '6 weeks of ab exercises did not reduce belly fat: training a muscle does not burn the fat on top of it.' },
  waist: { cite: 'Armstrong et al. 2022, Obes Rev', ev: 'strong', url: 'https://pubmed.ncbi.nlm.nih.gov/35383401/',
    finding: 'Meta-analysis of 25 trials in people with overweight: regular cardio made the waist 3.2 cm smaller on average.' },
  deepcore: { cite: 'Martins Rodrigues et al. 2024, J Bodyw Mov Ther', ev: 'practice', url: 'https://pubmed.ncbi.nlm.nih.gov/38763553/',
    finding: 'Review of 5 studies of breathing exercises that pull the belly in: the waist got smaller, but the studies are small and weak, so this is a possible extra and not a sure effect.' },
  loads: { cite: 'Schoenfeld et al. 2017, J Strength Cond Res', ev: 'strong', url: 'https://doi.org/10.1519/JSC.0000000000002200',
    finding: 'Muscle grows similarly with light or heavy weights when sets are taken close to failure; heavy weights build more maximal strength.' },
  order: { cite: 'Simão et al. 2012, Sports Med', ev: 'moderate',
    finding: 'Review: exercises done early in a workout get more reps and bigger strength gains than the same exercises done late, so train the muscles you care most about first.' },
  flex: { cite: 'Ingram et al. 2025, Sports Med', ev: 'strong', url: 'https://pubmed.ncbi.nlm.nih.gov/39614059/',
    finding: 'Meta-analysis: about 4 minutes of stretching per session and 10 minutes a week give most of the gain in flexibility.' },
  stretchafter: { cite: 'Chaabene et al. 2019, Front Physiol', ev: 'moderate', url: 'https://doi.org/10.3389/fphys.2019.01468',
    finding: 'Review: stretching a muscle for more than 60 seconds right before lifting lowers strength by about 4–7.5%. So long stretches come after the weights.' },
  vary: { cite: 'Kassiano et al. 2022, J Strength Cond Res', ev: 'moderate', url: 'https://pubmed.ncbi.nlm.nih.gov/35438660/',
    finding: 'Systematic review of 8 studies: changing some exercises in a planned way helps strength and the growth of different parts of a muscle. Changing them too often and at random can cost muscle.' },
  practise: { cite: 'Coaching practice', ev: 'practice',
    finding: 'Positions are skills: several short practices a week, rested and warm, usually work better than one long one. Trials about these positions are rare.' },
  balance: { cite: 'Coaching practice', ev: 'practice',
    finding: 'Matching pushing with pulling and quads with hamstrings is standard practice to keep joints balanced; direct trial evidence is limited.' },
};

// Weekly targets per goal. sets: [low, high] hard sets per main muscle group per week;
// freq: days each main group should be trained; cardio: weekly minutes [enough, ideal] (0 = optional);
// cardioMust: whether falling short counts against the score.
export const GOALS = {
  muscle: {
    label: 'Gain muscle', short: 'Build muscle size',
    desc: 'More muscle size. The most important thing is enough hard sets for every muscle, spread over the week.',
    sets: [10, 20], freq: 2, minDays: 2, cardio: [150, 150], cardioMust: false,
    reps: { compound: '6–10', iso: '10–15' }, setsPer: { compound: 3, iso: 3 }, sessionCardio: 0,
    src: ['volume', 'volume2', 'freq', 'loads', 'concurrent'],
  },
  define: {
    label: 'Definition', short: 'Lose fat, keep muscle',
    desc: 'A leaner, more defined look: losing fat while keeping (or slowly building) muscle. Keep lifting hard, add cardio, and eat in a small calorie deficit.',
    sets: [10, 20], freq: 2, minDays: 2, cardio: [150, 200], cardioMust: true,
    reps: { compound: '8–12', iso: '12–15' }, setsPer: { compound: 3, iso: 3 }, sessionCardio: 1,
    src: ['cut', 'volume', 'who', 'concurrent', 'spot'],
  },
  waist: {
    label: 'Define waist', short: 'A leaner waist, a firm core',
    desc: 'A slimmer, firmer waist. Three things work together: less fat (cardio and a small calorie deficit), core exercises that hold the belly in and the trunk steady instead of heavy side bends, and back, shoulder and glute work, which makes the waist look narrower. Ab exercises alone don\'t burn belly fat.',
    sets: [8, 20], freq: 2, minDays: 2, cardio: [150, 200], cardioMust: true, core: { lo: 6, hi: 18, freq: 2, plan: 9, first: true },
    reps: { compound: '8–12', iso: '12–15' }, setsPer: { compound: 3, iso: 3 }, sessionCardio: 1,
    src: ['waist', 'spot', 'cut', 'deepcore', 'volume'],
  },
  lose: {
    label: 'Lose weight', short: 'Lower body weight',
    desc: 'Lower body weight. Diet does most of the work; cardio adds to the calories you burn, and strength training makes sure the weight you lose is fat, not muscle.',
    sets: [4, 15], freq: 1, minDays: 2, cardio: [150, 250], cardioMust: true,
    reps: { compound: '8–12', iso: '12–15' }, setsPer: { compound: 3, iso: 2 }, sessionCardio: 1,
    src: ['weightloss', 'aerobicfat', 'maintain', 'who'],
  },
  health: {
    label: 'General fitness', short: 'Stay fit and healthy',
    desc: 'Health and fitness: the WHO guideline amount of strength training and cardio.',
    sets: [4, 15], freq: 2, minDays: 2, cardio: [150, 300], cardioMust: true,
    reps: { compound: '8–12', iso: '10–15' }, setsPer: { compound: 3, iso: 2 }, sessionCardio: 1,
    src: ['who', 'acsm', 'maintain'],
  },
};
// Goals on top of the ones above: they add stretching, yoga, Pilates and practice, not sets. Alone they go with general fitness.
GOALS.flex = { label: 'Flexibility', short: 'Looser hips, legs and back', plus: true,
  desc: 'More range in your hips, legs, back and shoulders. Long stretches after your workouts and a yoga session. About 10 minutes a week for an area gives most of the gain.', src: ['flex', 'stretchafter'] };
GOALS.skill = { label: 'Body control', short: 'Learn and hold positions', plus: true,
  desc: 'Learn cool positions and hold them: splits, bridge, crow, handstand and more. Choose one or more below. Short, regular practice gets you there, so your week has at least 3.', src: ['practise', 'flex'] };
export const GOAL_IDS = ['muscle', 'define', 'waist', 'lose', 'health', 'flex', 'skill'];
// The goals in the profile (one or more). Older profiles have only `goal`, which stays the first of the list.
export const goalsOf = p => GOAL_IDS.filter(id => (Array.isArray(p.goals) ? p.goals : [p.goal]).includes(id));
// Several goals at the same time: the week has to be enough for each of them, so the highest target counts.
// Reps come from the first one in the order of GOAL_IDS; with a definition goal, only the areas to grow get the reps for size.
export function mixGoals(ids) {
  const L = ids.map(id => GOALS[id]), most = f => Math.max(...L.map(f)), core = L.find(g => g.core)?.core;
  if (L.length === 1) return L[0];
  return {
    label: L.map(g => g.label).join(' + '), sets: [most(g => g.sets[0]), most(g => g.sets[1])], freq: most(g => g.freq), minDays: most(g => g.minDays),
    cardio: [most(g => g.cardio[0]), most(g => g.cardio[1])], cardioMust: L.some(g => g.cardioMust), ...(core ? { core } : {}),
    reps: (L.find(g => g === GOALS.define || g === GOALS.waist) || L[0]).reps, setsPer: { compound: most(g => g.setsPer.compound), iso: most(g => g.setsPer.iso) }, sessionCardio: most(g => g.sessionCardio),
    src: [...new Set(L.flatMap(g => g.src))],
  };
}
// What several goals mean together, for the profile
export function mixText(all) {
  const set = all.filter(id => !GOALS[id].plus), ids = set.length ? set : ['health'], G = mixGoals(ids), fat = ids.some(id => ['define', 'waist', 'lose'].includes(id));
  return `Together: ${G.sets[0]}–${G.sets[1]} hard sets a week for each main muscle${G.core ? `, ${G.core.lo}+ sets of core work for a firm waist` : ''}${G.cardioMust ? `, and ${G.cardio[0]}+ min of cardio` : ''}.${ids.includes('muscle') && fat ? ' Building muscle and losing fat at the same time is possible, but slower than going for one of them.' : ''}${all.includes('flex') ? ' Stretching after your workouts makes you flexible without costing strength.' : ''}${all.includes('skill') ? ' Your positions get at least 3 short practices a week.' : ''}`;
}

// Core work for a defined waist. 2: holds the belly in or the trunk steady; 1: fine; below 0: loads the side muscles
// heavily (a muscle that grows there can't make the waist narrower) or is mostly bending with weight.
const WAIST = { 'stomach-vacuum': 2, 'pallof-press': 2, 'side-plank': 2, plank: 2, 'dead-bug': 2, 'bird-dog': 2, 'hollow-hold': 2, 'weighted-dead-bug': 2, 'roller-dead-bug': 2, 'ab-wheel': 1, 'reverse-crunch': 1, 'flutter-kicks': 1, 'mountain-climber': 1, 'lying-leg-raise': 1, 'knee-raise-station': 1, 'hanging-knee-raise': 1, 'hanging-leg-raise': 1,
  crunch: 0, 'weighted-crunch': 0, 'roller-crunch': 0, 'weighted-toe-reach': 0, 'v-up': 0, 'bicycle-crunch': 0, 'cable-crunch': 0, 'russian-twist': -1, 'ab-crunch-machine': 0, 'toes-to-bar': 0, 'cable-woodchop': -1, 'hanging-oblique-raise': -1, 'cable-side-crunch': -2 };
export const WAIST_BEST = Object.keys(WAIST).filter(id => WAIST[id] === 2);
// How well a core exercise fits the goals: a number from -2 to 2, or null when they have no wishes for it
export const coreFit = (goals, id) => (goals.includes('waist') ? WAIST[id] ?? null : null);
export const coreFitText = (goals, id) => {
  const f = coreFit(goals, id);
  return f == null || f === 0 ? null : f > 0 ? { good: true, text: f > 1 ? 'A first choice for your waist: it trains the muscles that hold your belly in and your trunk steady.' : 'Fits your waist goal: it works the abs without loading the sides.' }
    : { good: false, text: f < -1 ? 'For your waist goal, keep this one light with many reps, or skip it: heavy side bends can make the side muscles bigger.' : 'For your waist goal, use a light weight and many reps: this works the side muscles with load.' };
};

export const EMPHASIS = {
  balanced: { label: 'Balanced', groups: [] },
  lower: { label: 'Glutes & legs', groups: ['glutes', 'quads', 'hamstrings'] },
  upper: { label: 'Upper body', groups: ['chest', 'back', 'shoulders'] },
};
// "Default for my sex": the most common preference, not a physiological need (see SOURCES.sex).
// Only used until the user sets their own area goals.
export const emphasisFor = p => (p.emphasis && p.emphasis !== 'auto' ? p.emphasis : p.sex === 'f' ? 'lower' : p.sex === 'm' ? 'upper' : 'balanced');

// What you want for each body area: grow it (more weekly sets, muscle-building reps), define it (firm and in shape, with the
// sets and reps of your goals) or keep it as it is (fewer sets). "Arms" covers biceps and triceps. 'goal' = define, the
// name in the data from when an area could follow "the main goal"; it is the default.
export const AREAS = [
  { id: 'glutes', name: 'Glutes', groups: ['glutes'], lower: true },
  { id: 'quads', name: 'Quads', groups: ['quads'], lower: true },
  { id: 'hamstrings', name: 'Hamstrings', groups: ['hamstrings'], lower: true },
  { id: 'thighs', name: 'Inner & outer thigh', groups: ['thighs'], lower: true },
  { id: 'calves', name: 'Calves', groups: ['calves'], lower: true },
  { id: 'chest', name: 'Chest', groups: ['chest'] },
  { id: 'back', name: 'Back', groups: ['back'] },
  { id: 'shoulders', name: 'Shoulders', groups: ['shoulders'] },
  { id: 'arms', name: 'Arms', groups: ['biceps', 'triceps'] },
  { id: 'core', name: 'Core', groups: ['core'] },
];
export const AREA_LEVELS = {
  grow: { label: 'Grow', short: 'Bigger and rounder, with the most sets and first in the workout' },
  goal: { label: 'Define', short: 'Firm and in shape, with enough sets to build and keep muscle' },
  keep: { label: 'Keep', short: 'Stays as it is, with few sets so it doesn’t get bigger' },
};
export const AREA_PRESETS = [
  ['Define everything', {}],
  ['Glutes', { glutes: 'grow' }],
  ['Glutes & legs', { glutes: 'grow', quads: 'grow', hamstrings: 'grow' }],
  ['Glutes, not quads', { glutes: 'grow', hamstrings: 'grow', quads: 'keep' }],
  ['Upper body', { chest: 'grow', back: 'grow', shoulders: 'grow' }],
  ['Shoulders & back', { shoulders: 'grow', back: 'grow' }],
  ['Curves for a narrower waist', { glutes: 'grow', shoulders: 'grow', back: 'grow' }],
];
const MAIN_G = ['glutes', 'quads', 'hamstrings', 'chest', 'back', 'shoulders'];
// The area goals in the profile; before the user sets any, the old priority area (by default from sex).
export function areasFor(p) {
  if (p.areas && typeof p.areas === 'object') {
    const out = {};
    for (const a of AREAS) if (AREA_LEVELS[p.areas[a.id]] && p.areas[a.id] !== 'goal') out[a.id] = p.areas[a.id];
    return out;
  }
  return Object.fromEntries(EMPHASIS[emphasisFor(p)].groups.map(g => [g, 'grow']));
}
const areaOfGroup = g => AREAS.find(a => a.groups.includes(g));

// Weekly targets per muscle group, from the goals and what you want for each area.
// lo/hi: hard sets a week; freq: days a week; plan: what "Plan my week" aims for.
function groupTargets(g, level, G) {
  const big = G.sets[0] >= 10;
  if (g === 'core' && G.core && level !== 'keep') return level === 'grow' ? { ...G.core, lo: 9, plan: 12 } : { ...G.core };
  if (MAIN_G.includes(g)) {
    if (level === 'grow') { const lo = Math.max(12, G.sets[0] + 4); return { lo, hi: Math.max(20, G.sets[1]), freq: 2, plan: lo + 2 }; }
    if (level === 'keep') return { lo: 4, hi: 8, freq: 1, plan: 6 };
    return { lo: G.sets[0], hi: G.sets[1], freq: G.freq, plan: G.sets[0] + (big ? 2 : 1) };
  }
  // smaller areas also get sets from the big lifts (rows for biceps, presses for triceps, squats for core)
  const base = { core: big ? 5 : 4, biceps: big ? 6 : 3, triceps: big ? 6 : 3, calves: big ? 4 : 2, thighs: 3 }[g];
  if (level === 'grow') { const lo = g === 'core' ? 8 : 10; return { lo, hi: 20, freq: 2, plan: lo + 1 }; }
  if (level === 'keep') return { lo: 0, hi: 6, freq: 1, plan: Math.min(base, 2) };
  return { lo: 0, hi: Math.max(12, G.sets[1]), freq: 1, plan: base };
}

export const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const SESSION_MINUTES = [30, 45, 60, 75, 90, 105, 120];

// A focus for one week: that area gets the most sets and comes first. The other half of the body gets clearly less, but
// enough to keep it (SOURCES.maintain), so the week fits in the same time and you can recover from it. A small area (core,
// arms, calves) needs little time, so then the rest loses only a little.
export const MAX_FOCUS = 2;
function withFocusOn(groups, on, goal, lvl) {
  const half = g => (g === 'core' ? 'core' : areaOfGroup(g).lower ? 'lower' : 'upper'), near = on.map(half);
  for (const [g, t] of Object.entries(groups)) {
    if (on.includes(g)) { const grow = groupTargets(g, 'grow', goal); Object.assign(t, { level: 'grow', focus: true, freq: 2, lo: Math.max(t.lo, grow.lo), hi: Math.max(t.hi, 20 + 2 * lvl) }); t.plan = Math.max(t.plan, MAIN_G.includes(g) ? 18 + 2 * lvl : 13); }
    else if (t.level === 'keep' || t.first) continue;
    else if (MAIN_G.includes(g)) { const same = near.includes(half(g)) || !on.some(x => MAIN_G.includes(x)), lo = Math.min(t.lo, same ? 8 : 6); Object.assign(t, { level: 'goal', lo, plan: Math.min(t.plan, same ? lo + 4 : Math.max(lo + 1, Math.round(t.plan * 0.65))), less: true }); }
    else Object.assign(t, { level: 'goal', lo: 0, plan: Math.min(t.plan, g === 'core' ? 4 : 2), less: true });
  }
}

// Everything the week check and the week plan need from the profile. focus: areas with extra attention that week.
export function targetsFor(p, focus = []) {
  const set = goalsOf(p), goals = set.length ? set : ['health'], lift = goals.filter(id => !GOALS[id].plus), base = lift.length ? lift : ['health'];
  const g = mixGoals(base);
  const lvl = { beginner: 0, intermediate: 1, advanced: 2 }[p.level] ?? 0;
  const areas = areasFor(p), F = AREAS.filter(a => focus?.includes(a.id));
  const levelOf = gr => areas[areaOfGroup(gr)?.id] || 'goal';
  const groups = {};
  for (const gr of [...MAIN_G, 'thighs', 'calves', 'biceps', 'triceps', 'core']) groups[gr] = { level: levelOf(gr), ...groupTargets(gr, levelOf(gr), g) };
  // with more experience a muscle needs (and takes) more sets to keep growing, when there is time for them
  if (g.sets[0] >= 10) for (const gr of MAIN_G) { const t = groups[gr]; if (t.level !== 'keep') t.plan = Math.min(t.hi - 2, t.plan + 2 * lvl); }
  if (F.length) {
    withFocusOn(groups, F.flatMap(a => a.groups), g, lvl);
    for (const a of AREAS) if (F.includes(a)) areas[a.id] = 'grow'; else if (areas[a.id] === 'grow') delete areas[a.id];
  }
  // the split leans toward the half of the body with more areas to grow
  const growN = lower => AREAS.filter(a => !!a.lower === lower && areas[a.id] === 'grow').length;
  const emphasis = growN(true) > growN(false) ? 'lower' : growN(false) > growN(true) ? 'upper' : 'balanced';
  return {
    goals, base, G: g, ...g, label: goals.map(id => GOALS[id].label).join(' + '), studio: studioOf(p), level: lvl, emphasis, areas, groups, focus: F.map(a => a.id),
    grow: AREAS.filter(a => areas[a.id] === 'grow').map(a => a.id),
    keep: AREAS.filter(a => areas[a.id] === 'keep').map(a => a.id),
    days: (p.days?.length ? p.days : [0, 2, 4]).slice().sort((a, b) => a - b),
    minutes: Number(p.minutes) || 60,
    cardioN: Number(p.cardioDay?.n) || 0,
    otherCardio: Math.max(0, Number(p.otherCardio) || 0),
  };
}
// How many of the training days can be only for cardio: at least two stay for strength
export const cardioMax = days => Math.max(0, Math.min(2, days - 2));
// ---------- yoga, Pilates and positions next to the workouts ----------
export const STUDIO_HOW = { off: ['Off', 'Only the short stretching of each workout'], after: ['After workouts', 'About 10 minutes after each strength workout'], one: ['+ 1 session', 'About 10 minutes after each strength workout, and one session on a day without weights'], two: ['+ 2 sessions', 'About 10 minutes after each strength workout, and two sessions on days without weights'] };
export const STUDIO_KINDS = { pilates: ['Pilates', 'Core, waist, glutes'], yoga: ['Yoga', 'Mobility, balance, stretching'], learn: ['Positions', 'Practise what you chose'] };
// The choices in the profile, with defaults from the goals
export function studioOf(p) {
  const s = p.studio || {}, G = goalsOf(p), has = id => G.includes(id);
  const how = STUDIO_HOW[s.how] ? s.how : has('flex') || has('skill') ? 'one' : 'off';
  const auto = [has('flex') && 'yoga', (has('waist') || has('define')) && 'pilates', has('skill') && 'learn'].filter(Boolean);
  const kinds = (s.kinds?.length ? s.kinds : auto.length ? auto : ['pilates', 'yoga']).filter(k => STUDIO_KINDS[k]);
  const poses = s.poses || [];
  return { how, own: { one: 1, two: 2 }[how] || 0, after: how !== 'off', min: [15, 30, 45].includes(s.min) ? s.min : 30, kinds, auto: !s.kinds?.length, chosen: poses,
    poses: poses.length ? poses : has('skill') || kinds.includes('learn') ? [p.level === 'beginner' || !p.level ? 'po-boat' : 'po-crow'] : [] };
}
const areaNames = ids => ids.map(id => AREAS.find(a => a.id === id).name.toLowerCase()).join(', ');
// "grow glutes · keep quads", or '' when every area is to be defined
export function areaSummary(T) {
  return [T.grow.length && (T.focus?.length ? `focus this week: ${areaNames(T.focus)}` : `grow ${areaNames(T.grow)}`), T.keep.length && `keep ${areaNames(T.keep)}`].filter(Boolean).join(' · ');
}
// Sets and days for one area in words, for the profile
export function areaTargetText(T, id) {
  const a = AREAS.find(x => x.id === id), t = T.groups[a.groups[0]];
  if (t.level === 'keep') return MAIN_G.includes(a.groups[0]) ? `${t.lo}–${t.hi} sets a week` : 'no direct work, only the big lifts';
  if (!t.lo) return 'a few direct sets a week';
  return `${t.lo}–${t.hi} sets a week${t.freq >= 2 ? ', on 2+ days' : ''}${a.groups.length > 1 ? ' each' : ''}`;
}

// The criteria list shown under "How this is judged".
export function criteria(T) {
  const G = T.G, has = id => T.goals.includes(id);
  const lift = G.sets[0] < 8 ? 'maintain' : 'volume';
  const grow = T.grow.filter(id => MAIN_G.includes(id)), growSmall = T.grow.filter(id => !MAIN_G.includes(id));
  const keep = T.keep.filter(id => MAIN_G.includes(id));
  const out = [
    [`${T.days.length} training day${T.days.length === 1 ? '' : 's'} a week (your plan), at least ${G.minDays}`, T.base.join() === 'health' ? 'who' : 'acsm'],
    T.focus?.length ? [`This week's focus is ${areaNames(T.focus)}. The other main muscle groups get less, about ${Math.min(6, G.sets[0])} or more hard sets a week, and that is enough to keep them`, 'maintain']
      : [`${G.sets[0]}–${G.sets[1]} hard sets a week for each main muscle group you want to define`, lift],
  ];
  if (grow.length) { const t = T.groups[grow[0]]; out.push([`${t.lo}–${t.hi} hard sets a week, on 2+ days, for ${T.focus?.length ? 'the focus' : 'the areas you want to grow'} (${areaNames(grow)})`, 'volume2']); }
  if (G.core && T.groups.core.level !== 'keep') out.push([`${T.groups.core.lo}+ sets of core work a week on 2+ days, mostly exercises that hold the belly in and the trunk steady`, 'deepcore'], ['No heavy side bends: bigger side muscles can\'t make the waist narrower', 'balance']);
  if (growSmall.length) out.push([`${areaNames(growSmall)[0].toUpperCase() + areaNames(growSmall).slice(1)}: ${T.groups[AREAS.find(a => a.id === growSmall[0]).groups[0]].lo}+ sets a week of direct work`, 'volume2']);
  if (keep.length) out.push([`4–8 hard sets a week, on 1+ day, to keep ${areaNames(keep)} as ${keep.length > 1 ? 'they are' : 'it is'}`, 'maintain']);
  out.push(
    [G.freq >= 2 ? 'Each main muscle group on at least 2 days (1 is enough for areas you keep as they are)' : 'Each main muscle group at least once a week', G.freq >= 2 ? 'freq' : 'maintain'],
    ['About 48 hours before the same muscles are trained hard again', 'acsm'],
    [G.cardioMust ? `${G.cardio[0]}+ min of cardio a week${G.cardio[1] > G.cardio[0] ? `, ideally ${G.cardio[1]}` : ''} (including the ${T.otherCardio} min of other activity in your profile)` : `Cardio is optional for muscle gain; ${G.cardio[0]} min a week is the health guideline`, has('lose') ? 'weightloss' : has('waist') ? 'waist' : G.cardioMust ? 'who' : 'concurrent'],
    ['Pushing balanced with pulling, quads with hamstrings', 'balance'],
  );
  if (T.grow.length) out.push([`Exercises for the ${T.focus?.length ? 'focus' : 'areas you want to grow'} come first in each workout`, 'order']);
  if (has('flex')) out.push(['Several minutes of stretching a week for legs, hips, back and shoulders. About 10 each gives most of the gain', 'flex'], ['Long stretches after the weights, not right before', 'stretchafter']);
  if (has('skill')) out.push(['At least 3 short practices of your positions a week', 'practise']);
  out.push(['Main exercises stay for weeks so you can add weight; some smaller ones change now and then', 'vary']);
  out.push(['The same targets for men and women; which areas to grow is your choice', 'sex']);
  return out.map(([t, s]) => ({ t, src: SOURCES[s] }));
}
