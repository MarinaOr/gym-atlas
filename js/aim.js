// What to do today, from the goals and from the log: how many sets and reps fit the goals (weekplan.js, shapeFor), the reps
// to aim for in each set (one more than last time until the weight can go up, see load.js), how close to the limit to stop,
// and which exercises don't need to get heavier because their area is on Keep.
import { EX } from './data.js';
import { db, parseISO, iso, parseReps, isTimed } from './store.js';
import { targetsFor, coreFit } from './goals.js';
import { defaultsFor } from './plangen.js';
import { shapeFor, areaLevel } from './weekplan.js';
import { repsWith } from './load.js';
import { focusOf } from './focus.js';

const monday = d => { const p = parseISO(d); p.setDate(p.getDate() - ((p.getDay() + 6) % 7)); return iso(p); };
// The targets of that week, or null while there is no goal in the profile
export const targetsOn = date => (db.profile.goal || db.profile.areas ? targetsFor(db.profile, focusOf(monday(date))) : null);
// { sets, reps } for an exercise you add: for your goals, or its own when there are none
export function goalShape(ex, focus, date) {
  const T = targetsOn(date), d = defaultsFor(ex);
  if (!T || EX[ex].rec.cardio) return d;
  const { sets, reps } = shapeFor({ ex, focus: focus || '' }, T);
  return { sets, reps };
}
// Exercises of a workout with clearly other reps than the goals ask for, not started: [{ it, reps }]
export function otherReps(items, date) {
  const T = targetsOn(date);
  return !T ? [] : items.filter(it => EX[it.ex] && !EX[it.ex].rec.cardio && !it.ch && !isTimed(it.reps) && !it.sets.some(x => x.done)).map(it => ({ it, reps: shapeFor(it, T).reps })).filter(({ it, reps }) => {
    const [a, b] = parseReps(it.reps), [c, d] = parseReps(reps);
    return a && c && !isTimed(reps) && (Math.abs(a - c) >= 3 || Math.abs(b - d) >= 4);
  });
}

// grow, goal (define) or keep; light: for a waist goal, better many reps than more weight
const aimLevel = (it, T) => (!T ? 'goal' : coreFit(T.goals, it.ex) < 0 ? 'light' : areaLevel(it, T));
// Reps to leave in the tank: stop each set when you could still do this many more
export const spareText = (it, T) => `Stop each set when you could still do ${spare(it, T)} more`;
export function spare(it, T) {
  const lv = aimLevel(it, T);
  return lv === 'grow' || (lv === 'goal' && T?.base.includes('muscle')) ? '1–2' : lv === 'goal' && T && T.base.join() !== 'health' ? '2' : '2–3';
}
// An area on Keep doesn't need more weight. A first weight that was far too light and the way back after a break still count.
export function forGoal(sg, it, T) {
  const lv = aimLevel(it, T);
  if (!sg?.up || sg.free || (lv !== 'keep' && lv !== 'light')) return sg;
  return { ...sg, up: false, kg: sg.last, hold: lv, why: lv === 'keep' ? 'this area is on Keep, so the same weight and reps are enough' : 'for your waist goal, this one stays light' };
}
// { kg, reps: [per set] | null, range, fewer } to aim for today. d: last, sg, tip, bw, as in itemDefaults.
// With the same weight it never asks for fewer reps than last time. Fewer happen only for a reason, given in fewer:
// 'up' (heavier weight), 'back' (after a break), 'moved' (another rep target or grip) or 'down' (lighter, to build up again).
export function aimFor(it, { last, sg, tip, bw }) {
  const ex = EX[it.ex], n = it.sets.length, [lo, hi] = parseReps(it.reps), timed = isTimed(it.reps);
  if (!lo || ex.rec.cardio || it.ch || !n) return null;
  const all = r => Array.from({ length: n }, () => r), kg = bw ? null : sg.kg;
  if (!last || (!bw && sg.last == null)) return { kg, reps: null, range: it.reps };
  const lastLow = Math.min(...last.sets.map(x => x.r ?? lo)), why = (reps, reason) => ({ kg, reps, ...(Math.min(...reps) < lastLow ? { fewer: reason } : {}) });
  if (tip?.back) return why(all(tip.r), 'back');
  if (tip?.up) return null;                                       // a harder version comes first
  if (!bw && (sg.back || sg.moved || sg.down)) return why(all(lo), sg.back ? 'back' : sg.moved ? 'moved' : 'down');
  // the sets with the top weight; a lighter warm-up set says nothing about them
  const heavy = Math.max(0, ...last.sets.map(x => x.w || 0)), work = bw ? last.sets : last.sets.filter(x => Math.abs((x.w || 0) - heavy) < 0.01), low0 = Math.min(...work.map(x => x.r ?? lo));
  const was = all(0).map((_, i) => (work.length === last.sets.length ? work[i]?.r : null) ?? low0), low = Math.min(...was);
  if (!bw && sg.up) return why(all(timed ? lo : repsWith(ex, sg.last, low || lo, sg.kg, lo)), 'up');
  const top = timed || bw || !sg.plan ? hi : Math.max(sg.plan.goal, low >= sg.plan.goal ? Math.min(low, sg.plan.full) : 0), more = timed ? Math.floor(low / 5) * 5 + 5 : low + 1;
  // hard last time, or the area only needs keeping: the same reps again
  if (last.feel === 'hard' || sg.hold) return { kg, reps: was.map(r => Math.max(1, r)) };
  // one more in the weakest sets, up to the goal; never fewer than you did with this weight
  return { kg, reps: was.map(r => Math.max(r, Math.min(top, more))) };
}
export const repsText = r => (r.every(x => x === r[0]) ? `${r[0]}` : r.join(', '));
// One sentence for the whole workout
export function effortText(T) {
  const fat = T.base.some(g => ['define', 'waist', 'lose'].includes(g)), R = T.G.reps;
  return `${R.compound} reps in the big lifts and ${R.iso} in the small ones${T.grow.length && R.compound !== '6–10' ? '; 6–10 and 10–15 for what you want to grow' : ''}. ${fat ? 'While you lose fat, keep the weights up: that is what keeps your muscle, and you can still get stronger.' : T.base.includes('muscle') ? 'Stop close to your limit, with 1–2 reps left, and add reps or weight when you can.' : 'Stop with 2–3 reps left and add a little when it gets easy.'}`;
}
