// How long a workout takes: the work itself, 2–3 minutes of rest between sets, about a minute
// to get each exercise set up, plus the warm-up and stretching that the workout day adds.
import { EX } from './data.js';
import { parseReps, isTimed } from './store.js';
import { routine, totalMin } from './mobility.js';

export const REST = [2, 3];       // minutes between sets (low, high)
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
  const rests = Math.max(0, sets - 1);
  return [sets * work + rests * REST[0] + SETUP[0], sets * work + rests * REST[1] + SETUP[1]];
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
export function workoutTime(items, withRoutine = true) {
  let lo = 0, hi = 0;
  for (const it of items) { const [a, b] = exerciseTime(it); lo += a; hi += b; }
  const warm = withRoutine && items.length ? totalMin(routine(items, 'warmup')) : 0;
  const stretch = withRoutine && items.length ? totalMin(routine(items, 'stretch')) : 0;
  const r = Math.round;
  return { lo: r(lo + warm + stretch), hi: r(hi + warm + stretch), exercises: [r(lo), r(hi)], warm, stretch };
}

const hm = m => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''}`);
// "45–60 min", "55 min – 1 h 10"
export function fmtRange(lo, hi) {
  if (lo === hi) return hm(lo);
  return hi < 60 ? `${lo}–${hi} min` : `${hm(lo)} – ${hm(hi)}`;
}
