// Guided routines for days with or without a workout: mobility, flexibility and the way to each cool position.
// Days they were done are kept in db.flows: date -> { routine: { move: true, all: true } }.
import { MOVES, MOVE, totalMin } from './mobility.js';
import { EX, MUSCLES } from './data.js';
import { SESSIONS, LENGTHS, sessionId, poseDay, MAKE_KINDS, PARTS } from './sessions.js';
import { db, save, today, addDays, profileLevel } from './store.js';

export const KINDS = {
  mobility: { name: 'Mobility', tag: 'Mobility', one: 'drill', note: 'Move slowly through the biggest range you control. No pain, no forcing.',
    intro: 'Move your joints through their full range. Good on any day, before training or after a lot of sitting.' },
  flex: { name: 'Flexibility', tag: 'Flexibility', one: 'stretch', note: 'Go to a clear but calm stretch, hold it and breathe slowly. Pain means: go back a little.',
    intro: 'Longer stretches that make you more flexible over the weeks. Do them warm: after training, a walk or 5 minutes of mobility.' },
  pose: { name: 'Positions', tag: 'Position', one: 'position', note: 'Only when you are warm. Leave the position while you still control it, not when you fall out of it.',
    intro: 'Splits, bridge, crow, handstand and more. Each one shows the steps that get you there.' },
  pilates: { name: 'Pilates', tag: 'Pilates', one: 'exercise', note: 'Slow and exact. Breathe out on the hard part and keep your belly button pulled in.', intro: '' },
  yoga: { name: 'Yoga', tag: 'Yoga', one: 'pose', note: 'Breathe through your nose, slowly. Go only as far as your breath stays calm.', intro: '' },
};
export const AREA_NAME = { hips: 'Hips', legs: 'Legs', spine: 'Back and spine', shoulders: 'Shoulders and chest', ankles: 'Ankles', wrists: 'Wrists' };
export const POSE_LEVEL = { 1: 'Start here', 2: 'Next step', 3: 'Big goals' };
// the stretches of the workouts (mobility.js) are in the flexibility list too
const AREA_OF = { 'st-quad': 'legs', 'st-hip-flexor': 'hips', 'st-hamstring': 'legs', 'st-figure-4': 'hips', 'st-butterfly': 'hips', 'st-calf': 'legs', 'st-chest': 'shoulders', 'st-cross-body': 'shoulders', 'st-triceps': 'shoulders', 'st-cobra': 'spine', 'st-side-bend': 'spine', 'st-knees-chest': 'spine', 'st-neck': 'shoulders', 'st-childs-pose': 'spine', 'wu-cat-cow': 'spine', 'wu-leg-swings': 'hips', 'wu-side-swings': 'hips', 'wu-arm-circles': 'shoulders', 'wu-inchworm': 'legs' };
export const areaOf = m => m.area || AREA_OF[m.id] || null;
export const listOf = kind => MOVES.filter(m => m.kind === kind || (areaOf(m) && ((kind === 'flex' && m.kind === 'stretch') || (kind === 'mobility' && m.kind === 'warmup'))));
// one side after the other, so the timer says when to switch (not for moves that change sides with every rep)
const EVERY_REP = new Set(['mo-90-90', 'mo-cossack', 'wu-dead-bug', 'co-dead-bug', 'co-bird-dog']);
export const twoSided = m => /each (side|leg|way|arm)/i.test(m.dose) && !EVERY_REP.has(m.id) && !m.every;

export const FLOWS = [
  { id: 'after-legs', kind: 'flex', name: 'After leg day', sub: 'Long stretches for hips and legs while they are warm', moves: ['fl-down-dog', 'fl-lizard', 'fl-half-split', 'fl-pigeon', 'fl-frog'] },
  { id: 'after-upper', kind: 'flex', name: 'After upper body', sub: 'Shoulders, chest and back while they are warm', moves: ['fl-wrist', 'fl-puppy', 'mo-thread-needle', 'st-chest', 'fl-table', 'st-cobra', 'fl-twist', 'st-childs-pose'] },
  { id: 'after-full', kind: 'flex', name: 'After a full-body workout', sub: 'The big areas: legs, hips, back and shoulders', moves: ['fl-down-dog', 'fl-half-split', 'fl-pigeon', 'fl-puppy', 'fl-twist'] },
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
export const FLOW = { ...Object.fromEntries(FLOWS.map(f => [f.id, f])), ...SESSIONS };
for (const p of MOVES.filter(m => m.kind === 'pose')) FLOW['to-' + p.id] = { id: 'to-' + p.id, kind: 'pose', name: `${p.name}: step by step`, sub: 'Preparation, then the position', pose: p.id, moves: [...new Set(p.way.map(w => CORE[w] || w))].filter(w => MOVE[w]).concat(p.id) };
for (const m of MOVES) FLOW['one-' + m.id] = { id: 'one-' + m.id, kind: m.kind, name: m.name, sub: m.dose, one: m.id, moves: [m.id] };
// The sessions the user made. A deleted one that was done stays known, for the days in the log (gone).
export function loadOwn() {
  for (const id of Object.keys(FLOW)) if (id.startsWith('my-')) delete FLOW[id];
  for (const s of db.mySessions || []) {
    const moves = s.moves.filter(id => MOVE[id]);
    if (moves.length && MAKE_KINDS[s.make]) FLOW[s.id] = { id: s.id, own: true, gone: s.gone, name: s.name, make: s.make, focus: s.focus, built: s.built, level: s.level, moves, group: s.make, kind: { stretch: 'flex', mix: 'yoga' }[s.make] || s.make,
      sub: [s.built && s.make === 'mix' ? 'Yoga and Pilates' : MAKE_KINDS[s.make][0], s.focus.map(p => PARTS[p]).join(', '), ['', 'Easy', 'Medium', 'Hard'][s.level]].filter(Boolean).join(' · ') };
  }
}
loadOwn();
export const ownFlows = () => (db.mySessions || []).filter(s => !s.gone && FLOW[s.id]).map(s => FLOW[s.id]);
export function saveOwn(s) { const L = db.mySessions ||= [], i = L.findIndex(x => x.id === s.id); if (i < 0) L.unshift(s); else L[i] = s; loadOwn(); save(); }
export function dropOwn(id) {
  for (const d of Object.keys(db.agenda)) if (d >= today() && !db.flows[d]?.[id]?.all) setAgenda(d, db.agenda[d].filter(x => x !== id));
  const used = Object.values(db.flows).some(d => d[id]) || Object.values(db.agenda).some(l => l.includes(id));
  db.mySessions = used ? db.mySessions.map(s => (s.id === id ? { ...s, gone: true } : s)) : db.mySessions.filter(s => s.id !== id);
  loadOwn(); save();
}
export const flowMoves = f => f.moves.map(id => MOVE[id]).filter(Boolean);
export const flowMin = f => f.min || totalMin(flowMoves(f));
export { LENGTHS, sessionId, poseDay };

// What a routine adds to the week. Guided sets are easier than the sets of a workout, so each counts for half a set
// (this app's own cautious estimate). MET: Pilates 2.8 (02105), yoga 2.7 (02185), stretching and mobility 2.3 (02175).
export function flowSets(f) {
  const out = {};
  for (const m of flowMoves(f)) for (const g of m.trains || (m.kind === 'core' ? [...new Set(EX[m.use].pri.map(x => MUSCLES[x].group))] : [])) out[g] = (out[g] || 0) + 0.5;
  delete out.back;                                   // the lower back is not what the back targets measure
  return out;
}
export const flowMet = f => ({ pilates: 2.8, yoga: 2.7 })[f.kind] || 2.3;
// Minutes of holding stretches per area, per side for two-sided ones
export function flowStretch(f, out = {}) {
  for (const m of flowMoves(f)) { const a = areaOf(m); if (a && (m.kind === 'flex' || m.kind === 'stretch' || (m.kind === 'yoga' && m.id !== 'yo-rest'))) out[a] = (out[a] || 0) + m.sec / 60 / (twoSided(m) ? 2 : 1); else if (m.id === 'po-front-split' || m.id === 'po-middle-split') for (const x of ['legs', 'hips']) out[x] = (out[x] || 0) + m.sec / 120; }
  return out;
}
// ---------- planned sessions ----------
export const agendaOf = date => (db.agenda?.[date] || []).filter(id => FLOW[id]);
export function setAgenda(date, ids) { if (ids.length) db.agenda[date] = [...new Set(ids)]; else delete db.agenda[date]; }
export const isSession = f => !!f.group;              // yoga, Pilates or position practice
export const isAfter = f => f.id.startsWith('after-') || (f.pose && f.min === 10);      // meant for right after a workout
// How often a kind of session was finished, and the level that goes with it: your experience, plus one after 8 sessions
export const timesDone = group => Object.values(db.flows).reduce((n, d) => n + Object.entries(d).filter(([id, f]) => f.all && FLOW[id] && (FLOW[id].group === group || (group.startsWith('learn.') && id === 'to-' + group.slice(6)))).length, 0);
export function levelFor(group) {
  const own = db.profile.studio?.level?.[group];
  if (own) return own;
  const n = timesDone(group);
  return group.startsWith('learn.') ? (n < 6 ? 1 : n < 18 ? 2 : 3) : Math.min(3, 1 + Math.min(1, profileLevel()) + Math.floor(n / 8));
}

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
  const take = id => { const m = MOVE[id], a = m && areaOf(m); if (a in out && (m.kind === 'flex' || m.kind === 'stretch' || (m.kind === 'yoga' && m.id !== 'yo-rest'))) out[a] += m.sec / 60 / (twoSided(m) ? 2 : 1); };
  for (let i = 0; i < 7; i++) {
    const d = addDays(to, -i);
    for (const f of Object.values(db.flows[d] || {})) new Set(Object.keys(f)).forEach(take);
    for (const [id, on] of Object.entries(db.sessions[d]?.routine?.stretch || {})) if (on) take(id);
  }
  return out;
}
// Research behind the advice on the flexibility page
export const FLEX_SOURCES = [
  { text: 'Holding stretches for about 4 minutes per session and 10 minutes per week gives most of the gain in flexibility. More time adds little.', cite: 'Ingram et al. 2025, Sports Med', url: 'https://pubmed.ncbi.nlm.nih.gov/39614059/' },
  { text: 'Strength training through a full range made people about as flexible as stretching did. So deep, controlled reps in your workouts count too.', cite: 'Afonso et al. 2021, Healthcare', url: 'https://pubmed.ncbi.nlm.nih.gov/33917036/' },
];
