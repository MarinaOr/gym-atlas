// Guided routines for days with or without a workout: mobility, flexibility and the way to each cool position.
// Days they were done are kept in db.flows: date -> { routine: { move: true, all: true } }.
import { MOVES, MOVE, totalMin } from './mobility.js';
import { db, save, today, addDays } from './store.js';

export const KINDS = {
  mobility: { name: 'Mobility', tag: 'Mobility', one: 'drill', note: 'Move slowly through the biggest range you control. No pain, no forcing.',
    intro: 'Move your joints through their full range. Good on any day, before training or after a lot of sitting.' },
  flex: { name: 'Flexibility', tag: 'Flexibility', one: 'stretch', note: 'Go to a clear but calm stretch, hold it and breathe slowly. Pain means: go back a little.',
    intro: 'Longer stretches that make you more flexible over the weeks. Do them warm: after training, a walk or 5 minutes of mobility.' },
  pose: { name: 'Positions', tag: 'Position', one: 'position', note: 'Only when you are warm. Leave the position while you still control it, not when you fall out of it.',
    intro: 'Splits, bridge, crow, handstand and more. Each one shows the steps that get you there.' },
};
export const AREA_NAME = { hips: 'Hips', legs: 'Legs', spine: 'Back and spine', shoulders: 'Shoulders and chest', ankles: 'Ankles', wrists: 'Wrists' };
export const POSE_LEVEL = { 1: 'Start here', 2: 'Next step', 3: 'Big goals' };
// the stretches of the workouts (mobility.js) are in the flexibility list too
const AREA_OF = { 'st-quad': 'legs', 'st-hip-flexor': 'hips', 'st-hamstring': 'legs', 'st-figure-4': 'hips', 'st-butterfly': 'hips', 'st-calf': 'legs', 'st-chest': 'shoulders', 'st-cross-body': 'shoulders', 'st-triceps': 'shoulders', 'st-cobra': 'spine', 'st-side-bend': 'spine', 'st-knees-chest': 'spine', 'st-neck': 'shoulders', 'st-childs-pose': 'spine', 'wu-cat-cow': 'spine', 'wu-leg-swings': 'hips', 'wu-side-swings': 'hips', 'wu-arm-circles': 'shoulders', 'wu-inchworm': 'legs' };
export const areaOf = m => m.area || AREA_OF[m.id] || null;
export const listOf = kind => MOVES.filter(m => m.kind === kind || (areaOf(m) && ((kind === 'flex' && m.kind === 'stretch') || (kind === 'mobility' && m.kind === 'warmup'))));
// one side after the other, so the timer says when to switch (not for moves that change sides with every rep)
const EVERY_REP = new Set(['mo-90-90', 'mo-cossack', 'wu-dead-bug', 'co-dead-bug', 'co-bird-dog']);
export const twoSided = m => /each (side|leg|way|arm)/i.test(m.dose) && !EVERY_REP.has(m.id);

export const FLOWS = [
  { id: 'morning', kind: 'mobility', name: 'Morning mobility', sub: 'Wakes up your spine, hips and shoulders', moves: ['wu-cat-cow', 'mo-open-book', 'mo-90-90', 'mo-lunge-turn', 'mo-squat-hold', 'mo-roll-down'] },
  { id: 'desk', kind: 'mobility', name: 'After a day of sitting', sub: 'Front of the hips, upper back, chest and neck', moves: ['mo-lunge-turn', 'st-hip-flexor', 'mo-wall-slide', 'mo-open-book', 'st-chest', 'st-neck'] },
  { id: 'deep-squat', kind: 'mobility', name: 'Deeper squat', sub: 'Ankles and hips. Good before leg day', moves: ['mo-ankle-wall', 'mo-90-90', 'mo-cossack', 'mo-squat-hold'] },
  { id: 'shoulders', kind: 'mobility', name: 'Free shoulders', sub: 'Shoulders and upper back. Good before upper body', moves: ['wu-arm-circles', 'mo-pass-through', 'mo-wall-slide', 'mo-thread-needle', 'fl-puppy'] },
  { id: 'hips', kind: 'flex', name: 'Open hips', sub: 'All sides of the hips', moves: ['mo-90-90', 'fl-lizard', 'fl-pigeon', 'fl-couch', 'fl-frog'] },
  { id: 'full', kind: 'flex', name: 'Full-body stretch', sub: 'Legs, hips, back and shoulders', moves: ['fl-down-dog', 'fl-half-split', 'fl-pigeon', 'fl-seated-fold', 'fl-twist', 'fl-puppy', 'st-childs-pose'] },
  { id: 'relax', kind: 'flex', name: 'Relaxed back', sub: 'Slow and easy, for the evening', moves: ['wu-cat-cow', 'mo-thread-needle', 'fl-twist', 'st-figure-4', 'st-knees-chest', 'st-childs-pose'] },
  { id: 'toes', kind: 'flex', name: 'Touch your toes', sub: 'Back of the legs', moves: ['wu-leg-swings', 'mo-roll-down', 'fl-strap', 'fl-half-split', 'fl-seated-fold'] },
  { id: 'split-1', kind: 'flex', name: 'Splits: the base', sub: 'Back of the legs and front of the hips', moves: ['wu-leg-swings', 'fl-lizard', 'fl-strap', 'fl-half-split', 'fl-couch'] },
  { id: 'waist', kind: 'mobility', name: 'Waist and deep core', sub: 'Holds your belly in and your trunk steady', moves: ['co-vacuum', 'co-dead-bug', 'co-bird-dog', 'co-side-plank', 'co-plank'] },
  { id: 'balance', kind: 'pose', name: 'Balance', sub: 'Three positions on one leg', moves: ['mo-90-90', 'po-tree', 'po-warrior-3', 'st-quad', 'po-dancer'] },
  { id: 'bridge-1', kind: 'pose', name: 'Bridge: shoulders first', sub: 'Opens shoulders, chest and hips', moves: ['fl-wrist', 'wu-cat-cow', 'fl-puppy', 'st-cobra', 'fl-couch'] },
  { id: 'bridge-2', kind: 'pose', name: 'Bridge: stronger arch', sub: 'Tabletop, bow and camel', moves: ['fl-wrist', 'fl-puppy', 'fl-couch', 'fl-table', 'po-bow', 'po-camel'] },
  { id: 'arms-1', kind: 'pose', name: 'On your hands: the base', sub: 'Wrists, shoulders and belly for crow and handstand', moves: ['fl-wrist', 'mo-squat-hold', 'fl-down-dog', 'co-plank', 'co-hollow'] },
];
// The way to a position: what prepares it, then the position itself
const CORE = { 'x:plank': 'co-plank', 'x:hollow-hold': 'co-hollow', 'x:side-plank': 'co-side-plank', 'x:dead-bug': 'co-dead-bug' };
export const FLOW = Object.fromEntries(FLOWS.map(f => [f.id, f]));
for (const p of MOVES.filter(m => m.kind === 'pose')) FLOW['to-' + p.id] = { id: 'to-' + p.id, kind: 'pose', name: `${p.name}: step by step`, sub: 'Preparation, then the position', pose: p.id, moves: [...new Set(p.way.map(w => CORE[w] || w))].filter(w => MOVE[w]).concat(p.id) };
for (const m of MOVES) FLOW['one-' + m.id] = { id: 'one-' + m.id, kind: m.kind, name: m.name, sub: m.dose, one: m.id, moves: [m.id] };
export const flowMoves = f => f.moves.map(id => MOVE[id]).filter(Boolean);
export const flowMin = f => totalMin(flowMoves(f));

export const flowDone = (id, date = today()) => db.flows[date]?.[id] || {};
export function setFlowDone(id, move, on, date = today()) {
  const day = db.flows[date] = db.flows[date] || {}, f = day[id] = day[id] || {};
  if (on) f[move] = true; else { delete f[move]; delete f.all; }
  const all = FLOW[id].moves.every(m => f[m]), first = all && !f.all;
  if (all) f.all = true;
  if (!Object.keys(f).length) delete day[id];
  if (!Object.keys(day).length) delete db.flows[date];
  save();
  return first;                        // true when this finished the routine
}
// Minutes of stretching in the last 7 days per area (for two-sided moves: per side), from routines and from the
// stretching of workouts. Only holds count, not drills.
export function stretchMinutes(to = today()) {
  const out = { hips: 0, legs: 0, spine: 0, shoulders: 0 };
  const take = id => { const m = MOVE[id], a = m && areaOf(m); if (a in out && (m.kind === 'flex' || m.kind === 'stretch')) out[a] += m.sec / 60 / (twoSided(m) ? 2 : 1); };
  for (let i = 0; i < 7; i++) {
    const d = addDays(to, -i);
    for (const f of Object.values(db.flows[d] || {})) Object.keys(f).forEach(take);
    for (const [id, on] of Object.entries(db.sessions[d]?.routine?.stretch || {})) if (on) take(id);
  }
  return out;
}
// Research behind the advice on the flexibility page
export const FLEX_SOURCES = [
  { text: 'Holding stretches for about 4 minutes per session and 10 minutes per week gives most of the gain in flexibility. More time adds little.', cite: 'Ingram et al. 2025, Sports Med', url: 'https://pubmed.ncbi.nlm.nih.gov/39614059/' },
  { text: 'Strength training through a full range made people about as flexible as stretching did. So deep, controlled reps in your workouts count too.', cite: 'Afonso et al. 2021, Healthcare', url: 'https://pubmed.ncbi.nlm.nih.gov/33917036/' },
];
