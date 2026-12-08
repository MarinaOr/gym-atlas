// The focus of a week: an area that gets extra attention in "Plan my week" (the targets are in goals.js, withFocusOn).
// Here: which focus belongs to which week, what a week trains in numbers, and which focus makes sense.
// db.weekFocus: Monday -> [area, ...]
import { EX, MUSCLES, withFocus } from './data.js';
import { db, addDays, today } from './store.js';
import { AREAS } from './goals.js';
import { groupSets, directCore } from './plancheck.js';
import { countedItems } from './energy.js';

export const focusOf = monday => (db.weekFocus?.[monday] || []).filter(id => AREAS.some(a => a.id === id));
export function setFocus(monday, ids) { db.weekFocus ||= {}; if (ids.length) db.weekFocus[monday] = [...ids]; else delete db.weekFocus[monday]; }
// The same focus in the weeks right before: { ids, weeks }
export function focusRun(monday) {
  const ids = focusOf(addDays(monday, -7));
  let weeks = 0;
  if (ids.length) while (weeks < 20 && focusOf(addDays(monday, -7 * (weeks + 1))).join() === ids.join()) weeks++;
  return { ids, weeks };
}

const areaOfGroup = g => AREAS.find(a => a.groups.includes(g));
// What the workouts train: sets per muscle group (helpers count half, as in the week check), and the sets of the exercises
// that are mainly for an area (main), for the lower and for the upper body.
export function weekSets(lists, T) {
  const items = lists.flat().filter(it => EX[it.ex] && !EX[it.ex].rec.cardio), out = { g: groupSets(items, directCore(T)), main: {}, lower: 0, upper: 0 };
  for (const it of items) {
    const m = withFocus(EX[it.ex], it.focus).pri[0], a = m !== 'lower_back' && areaOfGroup(MUSCLES[m].group);
    if (a) out.main[a.id] = (out.main[a.id] || 0) + it.sets;
    if (a && a.id !== 'core') out[a.lower ? 'lower' : 'upper'] += it.sets;
  }
  return out;
}
export const areaSets = (S, id) => { const gs = AREAS.find(a => a.id === id).groups; return Math.round(gs.reduce((n, g) => n + (S.g[g] || 0), 0) / gs.length); };
// Sets really done per week in the three weeks before, or null with too little to go by
function lately(monday, T) {
  const weeks = [1, 2, 3].map(w => [0, 1, 2, 3, 4, 5, 6].map(d => countedItems(addDays(monday, d - 7 * w)))).filter(w => w.some(x => x.length));
  return weeks.length < 2 ? null : { weeks: weeks.length, g: Object.fromEntries(Object.entries(weekSets(weeks.flat(), T).g).map(([g, n]) => [g, n / weeks.length])) };
}

// The focus that makes the most sense, or none. T: the targets without a focus; S: weekSets of the week without a focus.
// Returns { ids, why } (ids = [] when the week is fine as it is).
export function suggestFocus(T, S, monday) {
  const now = focusOf(monday), gone = T.days.some(i => addDays(monday, i) < today() && !countedItems(addDays(monday, i)).length);
  if (now.length) return { ids: now, why: 'It is the focus of the workouts in the calendar.' };
  const run = focusRun(monday), low = id => AREAS.find(a => a.id === id).name.toLowerCase();
  if (run.weeks >= 8) return { ids: [], why: `You had the same focus for ${run.weeks} weeks (${run.ids.map(low).join(' and ')}). Now a normal week is a good idea, so the other muscles catch up.` };
  if (run.weeks) return { ids: run.ids, why: `It was also your focus ${run.weeks > 1 ? `in the last ${run.weeks} weeks` : 'last week'}. A muscle needs about 6 to 8 weeks to change visibly, so it makes sense to go on.` };
  const past = lately(monday, T), list = [];
  for (const id of ['glutes', 'back', 'shoulders', 'hamstrings', 'quads', 'chest']) {
    const a = AREAS.find(x => x.id === id), t = T.groups[id], why = [];
    if (t.level === 'keep') continue;
    let n = id === 'glutes' ? 0.5 : 0;
    const mine = a.lower ? S.lower : S.upper, other = a.lower ? S.upper : S.lower;
    if (t.level === 'grow') { n += 2; why.push(`your profile says you want to grow your ${low(id)}`); }
    // not in a week with a training day that is already lost: its balance says little
    if (!gone && other > mine * 1.1 && (t.level === 'grow' || T.emphasis !== (a.lower ? 'upper' : 'lower'))) { n += Math.min(3, 1.5 + (other / Math.max(1, mine) - 1.1) * 3); why.unshift(`this week has ${S.upper} sets for the upper body and ${S.lower} for glutes and legs`); }
    if (past && t.lo && (past.g[id] || 0) < t.lo * 0.6) { n += 2; why.push(`in the last weeks you did only about ${Math.round(past.g[id] || 0)} sets a week for your ${low(id)}, and your goal asks for ${t.lo} or more`); }
    if (T.goals.includes('waist') && (id === 'glutes' || id === 'shoulders')) { n += id === 'glutes' ? 1 : 0.5; if (why.length) why.push(`${id === 'glutes' ? 'rounder glutes' : 'wider shoulders'} make the waist look narrower`); }
    if (why.length) list.push({ id, n, why });
  }
  const best = list.sort((x, y) => y.n - x.n)[0];
  if (!best || best.n < 2) return { ids: [], why: 'This week fits your goals as it is, so no focus is needed. Choose one if you want an area to get more.' };
  const w = best.why.slice(0, 3), text = w.length > 1 ? `${w.slice(0, -1).join(', ')}, and ${w.at(-1)}` : w[0];
  return { ids: [best.id], why: `${text[0].toUpperCase()}${text.slice(1)}.` };
}
