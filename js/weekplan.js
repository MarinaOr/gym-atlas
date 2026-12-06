// Builds a week of workouts from the profile: goal, area goals, training days, time per workout, level.
// The split follows the frequency evidence (each muscle about twice a week); sets and reps follow the goal;
// cardio is added after the strength work when the goal calls for it.
import { EX, MUSCLES } from './data.js';
import { options, cardioItem as anyCardio, defaultsFor, levelOf } from './plangen.js';
import { bestOrder, kind, groupCredit, groupSets, pushPull, MAIN } from './plancheck.js';
import { workoutTime } from './timing.js';
import { GOALS } from './goals.js';

const DAY_TYPES = {
  fullA: ['Full body', ['quads', 'back', 'chest', 'hamstrings', 'shoulders', 'glutes', 'core']],
  fullB: ['Full body', ['hamstrings', 'chest', 'back', 'glutes', 'shoulders', 'quads', 'core']],
  fullC: ['Full body', ['glutes', 'back', 'shoulders', 'quads', 'chest', 'hamstrings', 'core']],
  fullLower: ['Full body, legs focus', ['glutes', 'quads', 'back', 'hamstrings', 'chest', 'glutes', 'shoulders', 'core']],
  fullUpper: ['Full body, upper focus', ['chest', 'back', 'quads', 'shoulders', 'back', 'glutes', 'chest', 'hamstrings', 'core']],
  upper: ['Upper body', ['back', 'chest', 'shoulders', 'back', 'chest', 'triceps', 'biceps', 'core']],
  lower: ['Lower body', ['quads', 'hamstrings', 'glutes', 'quads', 'hamstrings', 'calves', 'core']],
  push: ['Push', ['chest', 'shoulders', 'triceps', 'chest', 'shoulders', 'triceps']],
  pull: ['Pull', ['back', 'biceps', 'back', 'back', 'biceps', 'core']],
  legs: ['Legs', ['quads', 'hamstrings', 'glutes', 'calves', 'quads', 'hamstrings', 'core']],
  gq: ['Glutes & quads', ['glutes', 'quads', 'glutes', 'quads', 'thighs', 'core']],
  gh: ['Glutes & hamstrings', ['glutes', 'hamstrings', 'glutes', 'hamstrings', 'thighs', 'core']],
};
const SPLITS = {
  balanced: { 1: ['fullA'], 2: ['fullA', 'fullB'], 3: ['fullA', 'fullB', 'fullC'], 4: ['upper', 'lower', 'upper', 'lower'], 5: ['upper', 'lower', 'push', 'pull', 'legs'], 6: ['push', 'pull', 'legs', 'push', 'pull', 'legs'] },
  lower: { 1: ['fullLower'], 2: ['fullLower', 'fullLower'], 3: ['fullLower', 'upper', 'fullLower'], 4: ['gq', 'upper', 'gh', 'upper'], 5: ['gq', 'upper', 'gh', 'upper', 'lower'], 6: ['gq', 'push', 'gh', 'pull', 'lower', 'upper'] },
  upper: { 1: ['fullUpper'], 2: ['fullUpper', 'fullUpper'], 3: ['upper', 'lower', 'fullUpper'], 4: ['upper', 'lower', 'upper', 'lower'], 5: ['push', 'pull', 'legs', 'upper', 'lower'], 6: ['push', 'pull', 'legs', 'push', 'pull', 'legs'] },
};
const FULL = new Set(['fullA', 'fullB', 'fullC', 'fullLower', 'fullUpper']);

// Day types for the chosen weekdays (0 = Monday). Full-body days on back-to-back days would train the
// same muscles without 48 hours of rest, so those pairs become an upper and a lower day.
export function splitFor(weekdays, emphasis) {
  const n = Math.min(6, weekdays.length);
  const split = [...SPLITS[emphasis][n]];
  const adj = i => i > 0 && weekdays[i] - weekdays[i - 1] === 1;
  const pairs = weekdays.filter((_, i) => adj(i)).length;
  if (n <= 3 && pairs) {
    // one back-to-back pair in three days: upper and lower on the pair, full body on the other day
    if (n === 3 && pairs === 1) return arrange([{ balanced: 'fullA', lower: 'fullLower', upper: 'fullUpper' }[emphasis], 'upper', 'lower'], weekdays);
    const first = emphasis === 'upper' ? 'upper' : 'lower', second = first === 'upper' ? 'lower' : 'upper';
    return weekdays.slice(0, n).map((_, i) => (i % 2 ? second : first));
  }
  return arrange(split, weekdays);
}
// Put the day types on the weekdays so back-to-back days share as few muscle groups as possible.
const overlap = (a, b) => MAIN.reduce((s, g) => s + Math.min(DAY_TYPES[a][1].filter(x => x === g).length, DAY_TYPES[b][1].filter(x => x === g).length), 0);
function arrange(split, weekdays) {
  const cost = p => p.reduce((s, t, i) => s + (i && weekdays[i] - weekdays[i - 1] === 1 ? overlap(p[i - 1], t) : 0), 0);
  let best = split, bc = cost(split);
  const perm = (rest, acc) => {
    if (!rest.length) { const c = cost(acc); if (c < bc) { bc = c; best = acc; } return; }
    new Set(rest).forEach(t => { const i = rest.indexOf(t); perm([...rest.slice(0, i), ...rest.slice(i + 1)], [...acc, t]); });
  };
  if (bc > 0) perm(split, []);
  return best;
}

// Longer cardio on a machine that is easy on the joints; jump rope only when nothing else is available.
function cardioItem(minutes, equip, seed) {
  for (let k = 0; k < 6; k++) { const c = anyCardio(minutes, equip, seed + k); if (!c || c.ex !== 'jump-rope') return c; }
  return anyCardio(minutes, equip, seed);
}
const plainReps = r => /^\d+(\s*[–-]\s*\d+)?$/.test(String(r).trim());
const isIso = it => { const k = kind(it); return k.isolation || k.core || k.calves; };
// The area goal an exercise serves: 'grow' when one of its main muscle groups is an area to grow,
// 'keep' when all of them are areas to maintain, otherwise 'goal'.
export function areaLevel(it, T) {
  const lv = Object.entries(groupCredit(it.ex, it.focus)).filter(([, w]) => w === 1).map(([g]) => T.groups[g]?.level || 'goal');
  return lv.includes('grow') ? 'grow' : lv.length && lv.every(x => x === 'keep') ? 'keep' : 'goal';
}
// Sets and reps for the goal; timed and per-side exercises keep their own reps.
// Areas to grow get muscle-building sets and reps (4 sets of the big lifts once past beginner);
// areas to maintain get fewer sets, kept heavy.
export function shapeFor(it, T) {
  const G = GOALS[T.goal], iso = isIso(it), k = iso ? 'iso' : 'compound', reps = defaultsFor(it.ex).reps;
  const lv = areaLevel(it, T);
  const sets = lv === 'grow' ? (iso || !T.level ? 3 : 4) : lv === 'keep' ? Math.min(G.setsPer[k], iso ? 2 : 3) : G.setsPer[k];
  const R = lv === 'grow' ? GOALS.muscle.reps : G.reps;
  return { ex: it.ex, focus: it.focus || '', sets, reps: plainReps(reps) ? R[k] : reps };
}
// Areas to grow go first in the workout, while you are fresh.
export const orderFor = (items, T) => bestOrder(items, it => (areaLevel(it, T) === 'grow' ? 2 : 0));
function rng(seed) {
  let a = seed >>> 0 || 1;
  return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
}

// Weekly set targets per muscle group, from the goal and the area goals (see targetsFor in goals.js).
const weekTargets = T => Object.fromEntries(Object.entries(T.groups).map(([g, t]) => [g, t.plan]));

// One workout: exercises picked one at a time for the muscle groups furthest from today's share of the
// weekly target, until the time per workout is used up.
function dayWorkout(type, { G, T, pool, quota, week, cap, bal, usedWeek, usedType, rnd, cardioMin, equip, seed }) {
  const groups = new Set(DAY_TYPES[type][1]);
  const day = {}, items = [];
  const cardio = cardioMin ? cardioItem(cardioMin, equip, seed) : null;
  const fits = list => workoutTime(cardio ? [...list, cardio] : list).hi <= T.minutes + 4;
  for (let k = 0; k < 12; k++) {
    let best = null, bs = 0.8;
    for (const o of pool) {
      if (items.some(x => x.ex === o.ex) || usedType.has(o.ex)) continue;
      const it = o.shaped, c = o.credit;
      // no second lower-back-heavy lift on the same day
      if (c.lowerback === 1 && items.some(x => x.credit.lowerback === 1)) continue;
      let gain = 0, over = 0;
      for (const [g, w] of Object.entries(c)) {
        const add = it.sets * w;
        if (groups.has(g)) gain += Math.min(Math.max(0, (quota[g] || 0) - (day[g] || 0)), add) +
          (w === 1 && MAIN.includes(g) && !(week[g] || 0) && !(day[g] || 0) ? 4 : 0);   // every main group at least once a week
        else if (w === 1) over += add;                       // trains a group that isn't part of this day
        over += Math.max(0, (day[g] || 0) + add - (cap[g] ?? 99)) + Math.max(0, (week[g] || 0) + (day[g] || 0) + add - (T.groups[g]?.hi ?? G.sets[1]) - 2);
      }
      // as much pulling as pushing over the week
      const pp = pushPull(o);
      const ppScore = pp === 'pull' && bal.pull < bal.push ? 1.5 : pp === 'push' && bal.push > bal.pull + 4 ? -2 : 0;
      // a different movement for each exercise of the day
      const same = items.filter(x => x.sig === o.sig).length * 2.5;
      const s = gain - over * 0.8 + ppScore - same - (o.easy ? 1.5 : 0) + (o.compound && items.length < 2 ? 2.5 : 0) - (usedWeek.has(o.ex) ? 1.2 : 0) - (o.adv ? 0.6 : 0) + rnd() * 1.5;
      if (s > bs) { bs = s; best = o; }
    }
    if (!best) break;
    if (items.length >= 3 && !fits([...items, best].map(x => x.shaped))) break;
    items.push(best);
    const pp = pushPull(best);
    if (pp) bal[pp] += best.shaped.sets;
    for (const [g, w] of Object.entries(best.credit)) day[g] = (day[g] || 0) + best.shaped.sets * w;
  }
  for (const [g, v] of Object.entries(day)) week[g] = (week[g] || 0) + v;
  items.forEach(o => { usedWeek.add(o.ex); usedType.add(o.ex); });
  const out = orderFor(items.map(o => o.shaped), T);
  if (cardio) out.push(cardio);
  return out;
}

// start: Monday of the week (ISO date). existing(date) -> that day's workout items, or null when it is free.
// Days before today and days that already have a workout are kept as they are, and count toward the targets.
// extra(date) -> what activities outside the plans add that day (see dayEffect in energy.js); a class with
// strength work takes the place of that day's workout.
// Returns [{ date, type, name, items, keep }] for every training day in the profile.
export function buildWeek({ T, start, today, existing, equip = null, seed = 1, maxLevel = 2, addDays, restCardio = true, extra = () => null }) {
  const G = GOALS[T.goal];
  const weekdays = T.days.slice(0, 6);
  const split = splitFor(weekdays, T.emphasis);
  const rnd = rng(seed * 7919 + 13);
  // carries and holds (distance or seconds) are left out, except for core work
  const pool = options(equip).filter(o => levelOf(o.ex) <= maxLevel && !/\d\s*m\b/.test(EX[o.ex].reps) && !(/\d\s*s\b/.test(EX[o.ex].reps) && !kind(o).core)).map(o => {
    const shaped = shapeFor(o, T), ex = EX[o.ex];
    return { ...o, shaped, credit: groupCredit(o.ex, o.focus), compound: kind(o).compound, adv: ex.level === 'Advanced', sig: [...new Set(o.pri.map(m => MUSCLES[m].group))].sort().join(),
      // easy bodyweight moves are hard to make heavier, so experienced lifters get them only when nothing else fits
      easy: maxLevel >= 1 && ex.rec.bw && levelOf(o.ex) === 0 && !kind(o).core };
  });
  // the week so far: workouts already planned or done count toward the targets
  const week = {};
  const keep = weekdays.map(wd => { const date = addDays(start, wd), items = existing(date); return date < today || (items && items.length) || extra(date)?.strong ? items || [] : null; });
  // every workout already in the week, on any day
  const already = [0, 1, 2, 3, 4, 5, 6].map(wd => existing(addDays(start, wd)) || []);
  for (const items of already) for (const [g, v] of Object.entries(groupSets(items.filter(it => EX[it.ex] && !EX[it.ex].rec.cardio)))) week[g] = (week[g] || 0) + v;
  const acts = [0, 1, 2, 3, 4, 5, 6].map(wd => extra(addDays(start, wd)));
  for (const x of acts) for (const [g, v] of Object.entries(x?.sets || {})) week[g] = (week[g] || 0) + v;
  // each day's share of the weekly target: by how often the group appears in that day's list
  const W = weekTargets(T);
  const weight = (t, g) => DAY_TYPES[t][1].filter(x => x === g).length;
  const open = split.map((t, i) => (keep[i] ? null : t));
  const quotaFor = t => {
    const q = {};
    for (const g of Object.keys(W)) {
      const tot = open.reduce((s, x) => s + (x ? weight(x, g) : 0), 0);
      if (tot && weight(t, g)) q[g] = Math.max(0, W[g] - (week[g] || 0)) * weight(t, g) / tot;
    }
    return q;
  };
  const quotas = open.map(t => t && quotaFor(t));
  // a hard day for a group, so the next day can train something else
  const cap = Object.fromEntries(Object.keys(W).map(g => [g, T.groups[g].level === 'keep' ? 5 : Math.max(6, Math.ceil(T.groups[g].hi / 2))]));
  // cardio from the goal, spread over the open days, minus the other activity in the profile
  const nOpen = open.filter(Boolean).length;
  const done = already.reduce((s, items) => s + cardioPerSession(items), 0) + acts.reduce((s, x) => s + (x?.cardio || 0), 0);
  const want = G.sessionCardio ? Math.max(0, Math.min(G.cardio[1], 200) - T.otherCardio - done) : 0;
  // at most about a third of the workout, so the strength work keeps its time
  const per = want && nOpen ? Math.min(40, Math.floor(T.minutes / 3 / 5) * 5, Math.max(10, Math.round(want / nOpen / 5) * 5)) : 0;
  const bal = { push: 0, pull: 0 };
  for (const items of already) for (const it of items) { const pp = EX[it.ex] && pushPull(it); if (pp) bal[pp] += it.sets; }

  const count = {}, seen = {}, usedWeek = new Set(), usedType = {};
  split.forEach(t => { count[t] = (count[t] || 0) + 1; });
  const plan = weekdays.map((wd, i) => {
    const date = addDays(start, wd), type = split[i], base = DAY_TYPES[type][0];
    seen[type] = (seen[type] || 0) + 1;
    const name = base + (count[type] > 1 ? ` ${'ABC'[seen[type] - 1]}` : '');
    if (keep[i]) return { date, type, name, keep: true };
    const items = dayWorkout(type, { G, T, pool, quota: quotas[i], week, cap, bal, usedWeek, usedType: usedType[base] = usedType[base] || new Set(), rnd, cardioMin: per, equip, seed: seed + i });
    return { date, type, name, items };
  });
  // cardio the strength days can't hold goes on free days, keeping at least one full rest day
  if (restCardio && G.cardioMust) {
    const planned = done + plan.reduce((s, d) => s + (d.items ? cardioPerSession(d.items) : 0), 0);
    let need = Math.max(0, (T.goal === 'lose' ? 200 : G.cardio[0]) - T.otherCardio - planned);
    const free = [0, 1, 2, 3, 4, 5, 6].filter(wd => !weekdays.includes(wd)).map(wd => addDays(start, wd))
      .filter(date => date >= today && !(existing(date) || []).length && !extra(date)?.any);
    // days with nothing at all in them after this plan: at least one stays a full rest day
    const restDays = [0, 1, 2, 3, 4, 5, 6].filter(wd => !weekdays.includes(wd) && !already[wd].length && !acts[wd]?.any).length;
    const k = Math.min(free.length, Math.max(0, restDays - 1), Math.ceil(need / 45));
    // spread over the free days
    const pick = k ? Array.from({ length: k }, (_, j) => free[Math.floor((j + 0.5) * free.length / k)]) : [];
    for (const [j, date] of pick.entries()) {
      const m = Math.min(45, Math.max(20, Math.ceil(need / (k - j) / 5) * 5));
      const c = cardioItem(m, equip, seed + j + 3);
      if (!c) break;
      need -= m;
      plan.push({ date, type: 'cardio', name: 'Cardio', items: [c], cardioDay: true });
    }
  }
  return plan.sort((a, b) => (a.date < b.date ? -1 : 1));
}
export const cardioPerSession = items => items.filter(it => EX[it.ex]?.rec.cardio).reduce((s, it) => s + (parseInt(it.reps) || 0), 0);
