// How long a workout takes: the work itself, the rest each exercise needs between sets, about a minute
// to get each exercise set up, plus the warm-up and stretching that the workout day adds.
import { EX } from './data.js';
import { parseReps, isTimed } from './store.js';
import { routine, totalMin } from './mobility.js';
import { kind } from './plancheck.js';

// Rest between sets, in seconds: too short before the first number (red), fine for most sets from there (yellow),
// recovered from the second (green), no need to wait longer than the third. Big lifts need more than small ones, and
// few heavy reps more than many lighter ones (Grgic 2018: over 2 min for strength once trained, 1–2 min is enough for
// beginners; Singer 2024: more than 60 s is slightly better for muscle, little difference above 90 s).
export const REST_TYPES = {
  heavy: { label: 'Big lifts with 6 reps or fewer', t: [90, 180, 240] },
  big: { label: 'Big lifts: squats, presses, rows, hip thrusts', t: [60, 120, 180] },
  small: { label: 'Smaller ones: curls, raises, leg curls, kickbacks', t: [45, 90, 120] },
  core: { label: 'Abs and core, holds', t: [30, 60, 90] },
};
const restMem = new Map();
export function restFor(it) {
  const key = `${it.ex}|${it.focus || ''}|${it.reps || ''}`;
  if (restMem.has(key)) return restMem.get(key);
  const ex = EX[it.ex];
  let r = null;
  if (ex && !ex.rec.cardio) {
    const k = kind(it), reps = String(it.reps || ex.reps), [lo, hi] = parseReps(reps);
    r = k.core || (isTimed(reps) && !k.compound) ? 'core' : !k.compound || (ex.rec.bw && lo >= 12) ? 'small' : !isTimed(reps) && (lo + hi) / 2 <= 6 && !ex.rec.bw ? 'heavy' : 'big';
  }
  const out = r && { id: r, ...REST_TYPES[r] };
  restMem.set(key, out);
  return out;
}
const half = s => Math.round(s / 30) / 2;
export const restText = r => { const a = half(r.t[1]), b = half(r.t[2]); return `${a}–${b} min`.replace(/\.5/g, '½').replace(/(^|–)0½/g, '$1½'); };
export const SEC_PER_REP = 3.5;   // a controlled rep, up and down
export const SETUP = [1, 1.5];    // minutes to load and adjust each exercise

const nSets = it => (Array.isArray(it.sets) ? it.sets.length : Number(it.sets) || 0);

// [low, high] minutes for one exercise of a plan or workout
export function exerciseTime(it) {
  const ex = EX[it.ex];
  if (!ex) return [0, 0];
  const sets = nSets(it);
  const reps = String(it.reps || ex.reps.split('×').pop());
  const [a, b] = parseReps(reps);
  const lo = a ?? 10, hi = b ?? lo;
  if (ex.rec.cardio) return [lo * Math.max(1, sets), hi * Math.max(1, sets)];
  const work = setWorkMin(ex, reps);
  const rests = Math.max(0, sets - 1), r = restFor(it).t;
  return [sets * work + rests * r[1] / 60 + SETUP[0], sets * work + rests * r[2] / 60 + SETUP[1]];
}

// A circuit: each round is one set of every exercise with a short change between them, then the round's rest
export function circuitTime(list) {
  const rounds = Math.max(...list.map(nSets)), rest = list[0].circ.rest || 60;
  const round = list.reduce((n, it) => n + (EX[it.ex] ? setWorkMin(EX[it.ex], it.reps) : 0), 0) + (list.length - 1) * 15 / 60;
  const t = rounds * round + Math.max(0, rounds - 1) * rest / 60;
  return [t + SETUP[0], t + SETUP[1]];
}

// Minutes of actual work in one set: the reps (logged, or the middle of the target range) at a controlled
// pace, or the seconds of a hold; both sides for one-sided exercises.
export function setWorkMin(ex, reps, logged) {
  const txt = String(reps || ex.reps.split('×').pop());
  const [a, b] = parseReps(txt);
  const lo = a ?? 10, hi = b ?? lo;
  const n = logged != null && logged !== '' && !isNaN(logged) ? Number(logged) : (lo + hi) / 2;
  const sides = /each|per side/i.test(txt) || /each|per side/i.test(ex.reps) ? 2 : 1;
  return (isTimed(txt) ? (/min/.test(txt) ? n : n / 60) : (n * SEC_PER_REP) / 60) * sides;
}

// Whole workout: { lo, hi } in minutes, with the parts that make it up
// after: minutes of the routine that takes the place of the stretching (yoga, a position, long stretches)
export function workoutTime(items, withRoutine = true, after = 0) {
  let lo = 0, hi = 0;
  const circs = new Map();
  for (const it of items) {
    if (it.circ) { if (!circs.has(it.circ.id)) circs.set(it.circ.id, []); circs.get(it.circ.id).push(it); continue; }
    const [a, b] = exerciseTime(it); lo += a; hi += b;
  }
  for (const [a, b] of [...circs.values()].map(circuitTime)) { lo += a; hi += b; }
  const warm = withRoutine && items.length ? totalMin(routine(items, 'warmup')) : 0;
  const stretch = after ? after : withRoutine && items.length ? totalMin(routine(items, 'stretch')) : 0;
  const r = Math.round;
  return { lo: r(lo + warm + stretch), hi: r(hi + warm + stretch), exercises: [r(lo), r(hi)], warm, stretch };
}

const hm = m => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''}`);
// "45–60 min", "55 min – 1 h 10"
export function fmtRange(lo, hi) {
  if (lo === hi) return hm(lo);
  return hi < 60 ? `${lo}–${hi} min` : `${hm(lo)} – ${hm(hi)}`;
}
