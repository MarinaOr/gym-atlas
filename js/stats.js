// Statistics for the Progress screen, over a chosen period. A session is a workout (the sets ticked off, or the
// whole workout if it was finished without ticking any) or another activity logged on a day (a class, a ride…).
// Finished yoga, Pilates and practice sessions count as activities. Short routines and challenge days only add their
// minutes and kcal and make it an active day; what comes right after a workout belongs to that workout.
import { EX, MUSCLES, GROUPS, withFocus } from './data.js';
import { db, today, addDays, parseISO, iso, e1rm } from './store.js';
import { activityKcal, doneKcal, bodyKg, flowKcal, challengeKcal } from './energy.js';
import { workoutTime, exerciseTime } from './timing.js';
import { FLOW, flowMin, isAfter } from './flows.js';
import { flowsOn, challengesOn, ownSession } from './agenda.js';
import { taskItem } from './challenges.js';

export const PERIODS = [
  { id: 'week', short: 'W', label: 'This week' }, { id: '4w', short: '4W', label: 'Last 4 weeks' }, { id: '12w', short: '12W', label: 'Last 12 weeks' },
  { id: '6m', short: '6M', label: 'Last 6 months' }, { id: 'year', short: 'Y', label: 'Last 12 months' }, { id: 'all', short: 'All', label: 'All time' },
];
const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const weekStart = d => { const p = parseISO(d); p.setDate(p.getDate() - ((p.getDay() + 6) % 7)); return iso(p); };
const monthStart = (d, n = 0) => { const p = parseISO(d); p.setDate(1); p.setMonth(p.getMonth() + n); return iso(p); };
const daysBetween = (a, b) => Math.round((parseISO(b) - parseISO(a)) / 864e5);

// The sets that count in a workout: the ones ticked off, or all of them if it was finished without ticking any
function doneSetsOf(s) {
  const ticked = s.items.some(it => it.sets.some(x => x.done));
  return it => (ticked ? it.sets.filter(x => x.done) : s.done ? it.sets : []);
}
const isWorkout = (d, s, t) => d <= t && s?.items?.length && s.items.some(it => doneSetsOf(s)(it).length);

// Days with a finished routine or session, or a finished challenge day
const extraDays = t => new Set([...Object.entries(db.flows || {}).filter(([, l]) => Object.entries(l).some(([id, f]) => f.all && FLOW[id] && !FLOW[id].one)).map(([d]) => d),
  ...Object.values(db.challenges || {}).flatMap(st => [...Object.values(st.log || {}).filter(x => !x.skip).map(x => x.date), ...Object.values(st.tries || {}).flat()])].filter(d => d && d <= t));

const did = a => !a.plan;      // not an activity that is only planned
// First day with a workout or an activity, or null
export function firstActive() {
  const t = today();
  const w = Object.entries(db.sessions).filter(([d, s]) => isWorkout(d, s, t)).map(([d]) => d);
  const a = Object.entries(db.activities || {}).filter(([d, l]) => d <= t && l?.some(did)).map(([d]) => d);
  return [...w, ...a, ...extraDays(t)].sort()[0] || null;
}

// The chart buckets of a period: days for one week, weeks up to 12 weeks, months beyond (years if very long)
function bucketsFor(period, t) {
  const wk = weekStart(t);
  const weeks = n => Array.from({ length: n }, (_, i) => { const s = addDays(wk, -7 * (n - 1 - i)); return { start: s, end: addDays(s, 6), label: `${parseISO(s).getDate()}/${parseISO(s).getMonth() + 1}` }; });
  const months = (from, n) => Array.from({ length: n }, (_, i) => { const s = monthStart(from, i); return { start: s, end: addDays(monthStart(s, 1), -1), label: MON[parseISO(s).getMonth()] }; });
  if (period === 'week') return { unit: 'day', list: DOW.map((l, i) => ({ start: addDays(wk, i), end: addDays(wk, i), label: l })) };
  if (period === '4w') return { unit: 'week', list: weeks(4) };
  if (period === '12w') return { unit: 'week', list: weeks(12) };
  if (period === '6m') return { unit: 'month', list: months(monthStart(t, -5), 6) };
  if (period === 'year') return { unit: 'month', list: months(monthStart(t, -11), 12) };
  // all time: from the month of the first session
  const first = firstActive() || t;
  const n = (parseISO(t).getFullYear() - parseISO(first).getFullYear()) * 12 + parseISO(t).getMonth() - parseISO(first).getMonth() + 1;
  if (n <= 24) return { unit: 'month', list: months(monthStart(t, -Math.max(n, 3) + 1), Math.max(n, 3)) };
  const y0 = parseISO(first).getFullYear(), y1 = parseISO(t).getFullYear();
  return { unit: 'year', list: Array.from({ length: y1 - y0 + 1 }, (_, i) => ({ start: `${y0 + i}-01-01`, end: `${y0 + i}-12-31`, label: String(y0 + i) })) };
}

export function stats(period = '4w') {
  const t = today(), kg = bodyKg();
  const B = bucketsFor(period, t);
  // all time counts from the first session; the charts still start at the beginning of that month
  const from = period === 'all' ? (firstActive() || t) : B.list[0].start;
  const buckets = B.list.map(b => ({ ...b, workouts: 0, activities: 0, kcalW: 0, kcalA: 0, now: b.start <= t && t <= b.end, future: b.start > t }));
  const bucketOf = d => buckets.find(b => b.start <= d && d <= b.end);

  let sets = 0, reps = 0, volume = 0, workouts = 0, activities = 0, kcalW = 0, kcalA = 0, minW = 0, minA = 0;
  const active = new Set(), weekday = [0, 0, 0, 0, 0, 0, 0];
  const cardio = { sessions: 0, minutes: 0, dist: 0 };
  const groupSets = {}, muscleSets = {}, exUse = {};
  const byActivity = {};

  for (const [d, s] of Object.entries(db.sessions).sort(([a], [b]) => (a < b ? -1 : 1))) {
    if (d < from || !isWorkout(d, s, t)) continue;
    const after = flowsOn(d).filter(x => x.done && isAfter(x.f)).map(x => x.f);
    const ds = doneSetsOf(s), bk = bucketOf(d), k = doneKcal(s, kg) + after.reduce((n, f) => n + flowKcal(f, kg), 0);
    workouts++; active.add(d); kcalW += k;
    if (bk) { bk.workouts++; bk.kcalW += k; }
    const done = s.items.map(it => ({ ...it, sets: ds(it) })).filter(it => it.sets.length && EX[it.ex]);
    const tm = workoutTime(done, true, after.reduce((n, f) => n + flowMin(f), 0)); minW += (tm.lo + tm.hi) / 2;
    for (const it of done) {
      if (EX[it.ex].rec.cardio) {
        cardio.sessions++;
        for (const x of it.sets) { cardio.minutes += Number(x.r) || 0; cardio.dist += Number(x.w) || 0; }
        continue;
      }
      const ex = withFocus(EX[it.ex], it.focus);
      sets += it.sets.length;
      for (const x of it.sets) { reps += Number(x.r) || 0; volume += (Number(x.w) || 0) * (Number(x.r) || 0); }
      for (const m of ex.pri) { muscleSets[m] = (muscleSets[m] || 0) + it.sets.length / ex.pri.length; const g = MUSCLES[m].group; groupSets[g] = (groupSets[g] || 0) + it.sets.length / ex.pri.length; }
      for (const m of ex.sec) { const g = MUSCLES[m].group; groupSets[g] = (groupSets[g] || 0) + it.sets.length / 6; }
      const u = exUse[it.ex] = exUse[it.ex] || { id: it.ex, sessions: 0, sets: 0, points: [] };
      u.sessions++; u.sets += it.sets.length;
      const ws = it.sets.map(x => Number(x.w) || 0).filter(w => w > 0);
      const top = !ws.length ? 0 : EX[it.ex].rec.assist ? Math.min(...ws) : Math.max(...ws);      // assisted: the least help
      const best = Math.max(0, ...it.sets.map(x => e1rm(x.w, x.r) || 0));
      u.points.push({ date: d, top, best });
    }
  }
  for (const [d, all] of Object.entries(db.activities || {})) {
    const list = (all || []).filter(did);
    if (d < from || d > t || !list.length) continue;
    const bk = bucketOf(d);
    for (const a of list) {
      const k = activityKcal(a, kg);
      activities++; kcalA += k; minA += Number(a.min) || 0;
      if (bk) { bk.activities++; bk.kcalA += k; }
      const key = a.name || a.type;
      const x = byActivity[key] = byActivity[key] || { a, n: 0, min: 0, kcal: 0 };
      x.n++; x.min += Number(a.min) || 0; x.kcal += k;
    }
    active.add(d);
  }
  const extra = extraDays(t);
  for (const d of extra) {
    if (d < from) continue;
    const bk = bucketOf(d), gym = isWorkout(d, db.sessions[d], t);
    const add = (min, k) => { minA += min; kcalA += k; if (bk) bk.kcalA += k; };
    for (const { f } of flowsOn(d).filter(x => x.done && !(gym && isAfter(x.f)))) {
      const min = flowMin(f), k = flowKcal(f, kg);
      add(min, k);
      if (!ownSession(f)) continue;
      activities++; if (bk) bk.activities++;
      const key = f.own ? f.id : f.group, x = byActivity[key] = byActivity[key] || { f, n: 0, min: 0, kcal: 0 };
      x.n++; x.min += min; x.kcal += k;
    }
    for (const x of challengesOn(d)) if (x.done && !x.inside) add(x.day.tasks.filter(y => y.ex).reduce((n, y) => { const [a, b] = exerciseTime(taskItem(y)); return n + (a + b) / 2; }, 0), challengeKcal(x, kg));
    active.add(d);
  }
  for (const d of active) weekday[(parseISO(d).getDay() + 6) % 7]++;

  // week streak: weeks in a row with at least one session (this week counts once it has one)
  const anyIn = w => Object.entries(db.sessions).some(([d, s]) => d >= w && d <= addDays(w, 6) && isWorkout(d, s, t))
    || Object.entries(db.activities || {}).some(([d, l]) => d >= w && d <= addDays(w, 6) && d <= t && l?.some(did)) || [...extra].some(d => d >= w && d <= addDays(w, 6));
  let streak = 0;
  const wk = weekStart(t);
  for (let w = anyIn(wk) ? wk : addDays(wk, -7); anyIn(w); w = addDays(w, -7)) streak++;

  // averages per week, over the part of the period since the first session ever (so a recent start isn't diluted)
  const first = firstActive();
  const start = first && first > from ? first : from;
  const spanDays = daysBetween(start, t) + 1;
  const weeks = spanDays / 7;
  const sessions = workouts + activities, kcal = kcalW + kcalA;
  const avg = period !== 'week' && first && weeks >= 1 ? { sessions: sessions / weeks, kcal: kcal / weeks, min: (minW + minA) / weeks, weeks } : null;

  // progression: exercises done on two or more days in the period, first vs latest top weight
  const progress = Object.values(exUse).filter(u => u.points.length >= 2 && u.points.some(p => p.top > 0)).map(u => {
    const pts = u.points.filter(p => p.top > 0);
    const a = pts[0], z = pts[pts.length - 1];
    const less = EX[u.id].rec.assist ? -1 : 1;       // assisted machines: less help is progress
    return { id: u.id, first: a.top, last: z.top, change: a.top ? less * (z.top - a.top) / a.top : 0, best: Math.max(...pts.map(p => p.best)), points: pts };
  }).sort((a, b) => b.change - a.change);

  // personal records in the period: a top weight above every earlier one for that exercise (over all history)
  const prs = [], bestSoFar = {};
  for (const [d, s] of Object.entries(db.sessions).sort(([a], [b]) => (a < b ? -1 : 1))) {
    if (!isWorkout(d, s, t)) continue;
    const ds = doneSetsOf(s);
    for (const it of s.items) {
      if (!EX[it.ex] || EX[it.ex].rec.cardio) continue;
      const ws = ds(it).map(x => Number(x.w) || 0).filter(w => w > 0), help = EX[it.ex].rec.assist;
      if (!ws.length) continue;
      // assisted machines: a record is less help than ever before
      const top = help ? Math.min(...ws) : Math.max(...ws), better = (a, b) => (help ? a < b : a > b);
      if (bestSoFar[it.ex] != null && better(top, bestSoFar[it.ex]) && d >= from) prs.push({ date: d, id: it.ex, kg: top, prev: bestSoFar[it.ex] });
      bestSoFar[it.ex] = bestSoFar[it.ex] == null || better(top, bestSoFar[it.ex]) ? top : bestSoFar[it.ex];
    }
  }

  return {
    period, from, to: t, unit: B.unit, buckets, days: daysBetween(from, t) + 1,
    sessions, workouts, activities, activeDays: active.size, streak, weekday, avg,
    kcal: { total: kcal, workouts: kcalW, activities: kcalA },
    minutes: { total: minW + minA, workouts: minW, activities: minA },
    sets, reps, volume, cardio,
    groups: GROUPS.map(g => ({ id: g.id, name: g.name, sets: Math.round(groupSets[g.id] || 0) })).sort((a, b) => b.sets - a.sets),
    muscles: Object.entries(muscleSets).map(([m, v]) => ({ m, sets: Math.round(v) })).sort((a, b) => b.sets - a.sets),
    exercises: Object.values(exUse).sort((a, b) => b.sets - a.sets),
    otherActivities: Object.values(byActivity).sort((a, b) => b.min - a.min),
    progress, prs: prs.reverse(),
  };
}
