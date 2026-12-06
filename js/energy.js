// Activities done outside the workout plans (classes, hikes, bike rides, pilates...) and calorie estimates.
// kcal = MET x body weight (kg) x hours. MET values: 2024 Adult Compendium of Physical Activities
// (pacompendium.com); the 5-digit codes are noted next to each value. The result includes what the body
// would burn at rest, and it is a rough estimate: real values differ from person to person.
import { EX } from './data.js';
import { db, today, latestBody, unit, addDays } from './store.js';
import { exerciseTime } from './timing.js';

// met: [easy, moderate, hard]. strength: the part of the time that is strength work by default.
// areas: what that strength work trains by default. rate: sets credited per strength minute (see activityEffect).
export const ACTIVITIES = {
  bootcamp: { name: 'Bootcamp / HIIT class', emoji: '🔥', min: 50, met: [5, 7, 7.7], strength: 0.5, areas: 'full', rate: 0.3, hint: "e.g. Barry's, F45" }, // 02035, 02210, average of running 12050 and weights 02050
  bike: { name: 'Bike ride', emoji: '🚴', min: 60, met: [4, 6.8, 8], strength: 0 },                    // 01010, 01020, 01030
  spin: { name: 'Spinning class', emoji: '🚲', min: 45, met: [5, 6.8, 9], strength: 0 },               // 01216, 01200, 01270
  hike: { name: 'Hiking', emoji: '🥾', min: 120, met: [3.8, 5.3, 6], strength: 0 },                    // 17081, 17082, 17080
  pilates: { name: 'Pilates', emoji: '🤸', min: 50, met: [1.8, 2.8, 3.5], strength: 1, areas: 'core', rate: 0.15 }, // 02103, 02105, 02034 (closest)
  yoga: { name: 'Yoga', emoji: '🧘', min: 60, met: [2.3, 2.7, 4], strength: 0 },                       // 02175, 02185, 02160
  run: { name: 'Running', emoji: '🏃', min: 30, met: [7.5, 9.3, 11], strength: 0 },                    // 12020, 12050, 12070
  walk: { name: 'Walking', emoji: '🚶', min: 45, met: [3, 4.8, 5.5], strength: 0 },                    // 17170, 17200, 17220
  swim: { name: 'Swimming', emoji: '🏊', min: 40, met: [5.8, 8, 9.8], strength: 0 },                   // 18240, 18290, 18230
  dance: { name: 'Dance / Zumba', emoji: '💃', min: 50, met: [4.8, 6.5, 8], strength: 0 },             // 02005, 02310, 02006
  sport: { name: 'Tennis, football, other sport', emoji: '🎾', min: 60, met: [6, 6.8, 8], strength: 0 }, // 15500, 15675, 15676
  climb: { name: 'Climbing', emoji: '🧗', min: 60, met: [5, 5.8, 7.3], strength: 1, areas: 'upper', rate: 0.15 }, // 15540, 15537, 15535
  gym: { name: 'Strength training', emoji: '🏋️', min: 45, met: [3.5, 5, 6], strength: 1, areas: 'full', rate: 0.5, hint: 'not from a plan' }, // 02054, 02052, 02050
  other: { name: 'Something else', emoji: '⭐', min: 45, met: [3, 5, 7], strength: 0, rate: 0.2 },
};
export const INTENSITY = ['Easy', 'Moderate', 'Hard'];
export const AREAS = {
  full: { name: 'Full body', groups: ['glutes', 'quads', 'hamstrings', 'chest', 'back', 'shoulders', 'core'] },
  lower: { name: 'Legs & glutes', groups: ['glutes', 'quads', 'hamstrings'] },
  upper: { name: 'Upper body', groups: ['chest', 'back', 'shoulders'] },
  core: { name: 'Core & glutes', groups: ['core', 'glutes'] },
};
export const kindOf = a => ACTIVITIES[a.type] || ACTIVITIES.other;
export const activityName = a => a.name || kindOf(a).name;
export const activitiesOn = date => db.activities?.[date] || [];

export const bodyKg = () => Number(latestBody()?.weight || db.profile.bw) || 70;
export const metOf = a => kindOf(a).met[a.level] ?? kindOf(a).met[1];
export const activityKcal = (a, kg = bodyKg()) => metOf(a) * kg * (a.min / 60);

// What an activity adds to the week:
//  cardio: minutes of moderate cardio. WHO: one vigorous minute (6 MET or more) counts as two moderate ones;
//          light activity (under 3 MET) doesn't count.
//  sets:   an approximation, not from a study. Class sets are usually lighter and further from failure than
//          plan sets, so they get a small credit, spread over the areas trained.
//  strong: at least 20 minutes of strength work counts as a strength day.
export function activityEffect(a) {
  const strengthMin = Math.min(a.min, Math.max(0, a.strength || 0)), rest = a.min - strengthMin, met = metOf(a);
  const cardio = Math.round(rest * (met >= 6 ? 2 : met >= 3 ? 1 : 0));
  const sets = {};
  if (strengthMin) {
    const gs = AREAS[a.areas]?.groups || AREAS.full.groups;
    for (const g of gs) sets[g] = strengthMin * (kindOf(a).rate || 0.2) / gs.length;
  }
  return { cardio, sets, strong: strengthMin >= 20, strengthMin };
}
export function dayEffect(date) {
  const list = activitiesOn(date), out = { any: list.length > 0, cardio: 0, sets: {}, strong: false, names: list.map(activityName) };
  for (const a of list) {
    const e = activityEffect(a);
    out.cardio += e.cardio;
    out.strong = out.strong || e.strong;
    for (const [g, v] of Object.entries(e.sets)) out.sets[g] = (out.sets[g] || 0) + v;
  }
  return out;
}

// ---- workouts from the app
const LIFT_MET = 3.5;   // 02054: multiple exercises, 8-15 reps; covers the rests between sets
const CARDIO_MET = { treadmill: 4.8, 'stationary-bike': 6.8, elliptical: 5, 'rowing-machine': 5, 'stair-climber': 9.3, 'jump-rope': 11 }; // 17358, 01200, 02048, 02071, 02065, 02068
// treadmill with a logged distance: the MET follows the speed (km/h)
const paceMet = v => (v >= 11.2 ? 11 : v >= 9.6 ? 9.3 : v >= 8 ? 8.5 : v >= 7.2 ? 7.5 : v >= 6.4 ? 5.8 : v >= 5.6 ? 4.8 : 3);
const km = w => (unit() === 'lb' ? w * 2.20462 * 1.609 : w);   // distances are stored like weights
const mid = ([a, b]) => (a + b) / 2;

// Planned items ({ex, sets: number or array, reps}), without warm-up and stretching
export function planKcal(items, kg = bodyKg()) {
  return items.reduce((s, it) => {
    const ex = EX[it.ex];
    if (!ex) return s;
    return s + (ex.rec.cardio ? CARDIO_MET[it.ex] || 5 : LIFT_MET) * kg * (mid(exerciseTime(it)) / 60);
  }, 0);
}
// A day's workout as the week check and the planner count it, as plan items ({ex, focus, sets, reps}).
// Today and later: the whole plan. Past or finished: only what was done, meaning the sets ticked off, or
// everything if the workout was finished without ticking any. A past workout that wasn't done gives [].
export function countedItems(date) {
  const s = db.sessions[date];
  if (!s?.items?.length) return [];
  const plan = it => ({ ex: it.ex, focus: it.focus || '', sets: it.sets.length, reps: it.reps });
  if (date >= today() && !s.done) return s.items.map(plan);
  if (!s.items.some(it => it.sets.some(x => x.done))) return s.done ? s.items.map(plan) : [];
  return s.items.map(it => {
    const sets = it.sets.filter(x => x.done), p = { ...plan(it), sets: sets.length };
    // cardio: the minutes that were logged
    if (EX[it.ex]?.rec.cardio && sets.length && sets.every(x => Number(x.r))) { p.sets = 1; p.reps = `${sets.reduce((n, x) => n + Number(x.r), 0)} min`; }
    return p;
  }).filter(p => p.sets);
}
export const missedWorkout = date => date < today() && !!db.sessions[date]?.items?.length && !countedItems(date).length;
// What was actually done: sets ticked off (all of them if the workout was finished without ticking any)
export function doneKcal(s, kg = bodyKg()) {
  if (!s?.items?.length) return 0;
  const ticked = s.items.some(it => it.sets.some(x => x.done));
  if (!ticked) return s.done ? planKcal(s.items, kg) : 0;
  return s.items.reduce((sum, it) => {
    const ex = EX[it.ex], sets = it.sets.filter(x => x.done);
    if (!ex || !sets.length) return sum;
    if (!ex.rec.cardio) return sum + planKcal([{ ...it, sets }], kg);
    return sum + sets.reduce((m, x) => {
      const min = Number(x.r) || mid(exerciseTime({ ...it, sets: 1 }));
      const met = it.ex === 'treadmill' && x.w ? paceMet(km(x.w) / (min / 60)) : CARDIO_MET[it.ex] || 5;
      return m + met * kg * (min / 60);
    }, 0);
  }, 0);
}
// One day: burned so far, and what the plan would still add (today and later)
export function dayKcal(date) {
  const s = db.sessions[date], t = today(), kg = bodyKg();
  const acts = activitiesOn(date).reduce((n, a) => n + activityKcal(a, kg), 0);
  const done = doneKcal(s, kg);
  const left = s?.items?.length && date >= t && !s.done ? Math.max(0, planKcal(s.items, kg) - done) : 0;
  return { done: done + (date <= t ? acts : 0), planned: left + (date > t ? acts : 0), workout: done, activities: acts };
}
export function weekKcal(start) {
  const days = [0, 1, 2, 3, 4, 5, 6].map(n => ({ date: addDays(start, n), ...dayKcal(addDays(start, n)) }));
  return { days, done: days.reduce((s, d) => s + d.done, 0), planned: days.reduce((s, d) => s + d.planned, 0) };
}
export const fmtKcal = k => `${(Math.round(k / 10) * 10).toLocaleString('en-US')} kcal`;
