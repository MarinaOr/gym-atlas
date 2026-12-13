// Builds a week of workouts from the profile: goal, area goals, training days, time per workout, level.
// The split follows the frequency evidence (each muscle about twice a week); sets and reps follow the goal;
// cardio is added when the goal calls for it, after the strength work or on the training days you keep for cardio only.
// A first version of the week is built workout by workout; after that single exercises and sets are changed as long
// as that brings the week closer to the targets of the goal (see misfit).
import { EX, MUSCLES, withFocus } from './data.js';
import { likeOf } from './store.js';
import { options, CARDIO, usable, defaultsFor, levelOf } from './plangen.js';
import { bestOrder, kind, groupCredit, groupSets, directCore, pushPull, MAIN, GROUP_MUSCLES, CH_SET } from './plancheck.js';
import { workoutTime, exerciseTime } from './timing.js';
import { GOALS, coreFit } from './goals.js';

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
// With a focus for the week there are more ways to divide it: three days for that half of the body instead of two
const FOCUS_SPLITS = {
  lower: { 2: [['gq', 'gh'], ['fullLower', 'gh']], 3: [['gq', 'upper', 'gh'], ['fullLower', 'fullLower', 'fullLower'], ['gq', 'fullLower', 'gh']], 4: [['gq', 'upper', 'gh', 'fullLower'], ['lower', 'upper', 'gh', 'upper']], 5: [['gq', 'upper', 'gh', 'upper', 'fullLower'], ['gq', 'upper', 'lower', 'upper', 'gh']], 6: [['gq', 'upper', 'gh', 'upper', 'lower', 'upper']] },
  upper: { 3: [['upper', 'fullUpper', 'upper'], ['fullUpper', 'fullUpper', 'fullUpper']], 4: [['upper', 'lower', 'upper', 'fullUpper'], ['push', 'lower', 'pull', 'fullUpper']], 5: [['upper', 'lower', 'upper', 'lower', 'upper'], ['push', 'pull', 'lower', 'upper', 'fullUpper']] },
  balanced: {},
};
const FULL = new Set(['fullA', 'fullB', 'fullC', 'fullLower', 'fullUpper']);

// What a workout is called: its day type, and what else takes a big part of it, e.g. the pull-up challenge on a
// glutes & quads day: "Back + glutes & quads" when the back gets the most sets, "Glutes & quads + back" when less.
// Challenge sets count in full here: they take as much of the workout as any other set.
const LABEL = { back: 'back', chest: 'chest', shoulders: 'shoulders', biceps: 'arms', triceps: 'arms', glutes: 'glutes', quads: 'quads', hamstrings: 'hamstrings', calves: 'calves', thighs: 'inner & outer thigh' };
const cap1 = t => t[0].toUpperCase() + t.slice(1);
export function workoutName(type, items, suffix = '') {
  const base = DAY_TYPES[type][0], LOW = ['glutes', 'quads', 'hamstrings', 'thighs', 'calves'], low = DAY_TYPES[type][1].filter(g => g !== 'core'), half = low.every(g => LOW.includes(g)) ? LOW : low.every(g => !LOW.includes(g)) ? Object.keys(LABEL).filter(g => !LOW.includes(g)) : [];
  const mine = new Set([...DAY_TYPES[type][1], ...half]);      // a glutes & hamstrings day with a squat is still a legs day
  const lifts = items.filter(it => EX[it.ex] && !EX[it.ex].rec.cardio).map(it => ({ ...it, ch: undefined, sets: Array.isArray(it.sets) ? it.sets.length : it.sets }));
  const g = groupSets(lifts), other = {};
  let inside = 0, out = 0;
  for (const [k, v] of Object.entries(g)) {
    if (mine.has(k) || FULL.has(type)) inside += v;
    else if (LABEL[k]) { out += v; other[LABEL[k]] = (other[LABEL[k]] || 0) + v; }
  }
  if (out < Math.max(5, inside * 0.6)) return base + suffix;
  const more = Object.entries(other).sort((a, b) => b[1] - a[1])[0][0];
  return out > inside ? `${cap1(more)} + ${base.toLowerCase()}${suffix}` : `${base}${suffix} + ${more}`;
}
// A saved workout whose name the plan gave it: the name for what is in it now, or null (a name of your own stays)
export function renameWorkout(s) {
  const parts = String(s?.name || '').split(' + ');
  if (!s?.items?.length || parts.length > 2) return null;
  for (const p of parts) {
    const suffix = (p.match(/ [ABC]$/) || [''])[0], bare = p.slice(0, p.length - suffix.length).toLowerCase();
    const type = Object.keys(DAY_TYPES).find(t => DAY_TYPES[t][0].toLowerCase() === bare);
    if (!type) continue;
    const name = workoutName(type, s.items, suffix);
    return name === s.name ? null : name;
  }
  return null;
}

// The smaller areas fit in wherever the rest of that half of the body is trained; without this, "grow calves" or
// "grow arms" had no day to go to in a full-body week.
const SMALL = { calves: ['lower', 'legs', 'gq', 'gh'], thighs: ['lower', 'legs', 'gq', 'gh'], biceps: ['upper', 'pull'], triceps: ['upper', 'push'], core: Object.keys(DAY_TYPES) };
const dayGroups = type => [...DAY_TYPES[type][1], ...Object.keys(SMALL).filter(g => !DAY_TYPES[type][1].includes(g) && (FULL.has(type) || SMALL[g].includes(type)))];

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

// Cardio on a machine you can keep going on for that long (the stair climber and the rower are for short blocks);
// jump rope only when nothing else is available.
function cardioItem(minutes, equip, seed) {
  const most = id => Number(EX[id].reps.match(/(\d+)\s*min/)?.[1]) || 0, all = CARDIO.filter(id => usable(EX[id], equip) && likeOf(id) >= 0);
  const list = [all.filter(id => likeOf(id) > 0), all.filter(id => most(id) >= Math.min(40, minutes)), all.filter(id => id !== 'jump-rope'), all].find(l => l.length);
  return list ? { ex: list[Math.abs(seed) % list.length], focus: '', sets: 1, reps: `${minutes} min` } : null;
}
const plainReps = r => /^\d+(\s*[–-]\s*\d+)?$/.test(String(r).trim());
const isIso = it => { const k = kind(it); return k.isolation || k.core || k.calves; };
// The area goal an exercise serves: 'grow' when one of its main muscle groups is an area to grow,
// 'keep' when all of them are areas to maintain, otherwise 'goal'.
export function areaLevel(it, T) {
  const lv = Object.entries(groupCredit(it.ex, it.focus)).filter(([, w]) => w === 1).map(([g]) => T.groups[g]?.level || 'goal');
  return lv.includes('grow') ? 'grow' : lv.length && lv.every(x => x === 'keep') ? 'keep' : 'goal';
}
// Sets and reps for the goal; timed, per-side and bodyweight exercises keep their own reps (you can't add weight to make 8 squats hard).
// Areas to grow get muscle-building sets and reps (4 sets of the big lifts once past beginner);
// areas to maintain get fewer sets, kept heavy.
export function shapeFor(it, T) {
  const G = T.G, iso = isIso(it), k = iso ? 'iso' : 'compound', reps = defaultsFor(it.ex).reps;
  const lv = areaLevel(it, T);
  const sets = lv === 'grow' ? (iso || !T.level ? 3 : 4) : lv === 'keep' ? Math.min(G.setsPer[k], iso ? 2 : 3) : G.setsPer[k];
  const R = lv === 'grow' ? GOALS.muscle.reps : G.reps;
  return { ex: it.ex, focus: it.focus || '', sets, reps: plainReps(reps) && !EX[it.ex].rec.bw ? R[k] : reps };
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
// set: what is already fixed for that day (the exercises of a challenge).
function dayWorkout(type, { G, T, pool, quota, week, cap, bal, usedWeek, usedType, rnd, cardio, set = [] }) {
  const groups = new Set(dayGroups(type));
  const day = {}, items = [...set];
  for (const o of set) { const pp = pushPull(o); if (pp) bal[pp] += o.shaped.sets * (o.shaped.ch ? CH_SET : 1); for (const [g, w] of Object.entries(o.credit)) day[g] = (day[g] || 0) + o.shaped.sets * w; }
  const fits = list => workoutTime(cardio ? [...list, cardio] : list).hi <= room(T);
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
      const same = items.filter(x => x.sig === o.sig || (o.fam && x.fam === o.fam)).length * 2.5;
      const s = gain - over * 0.8 + ppScore - same - (o.easy ? 1 + T.level / 2 : 0) + (o.compound && items.length < 2 ? 2.5 : 0) - (usedWeek.has(o.ex) ? 1.2 : 0) - (o.adv ? 0.6 : 0) + o.fit * 1.5 + o.pref + rnd() * 1.5;
      if (s > bs) { bs = s; best = o; }
    }
    if (!best) break;
    if (items.length >= 2 + set.length && !fits([...items, best].map(x => x.shaped))) break;
    items.push(best);
    const pp = pushPull(best);
    if (pp) bal[pp] += best.shaped.sets;
    for (const [g, w] of Object.entries(best.credit)) day[g] = (day[g] || 0) + best.shaped.sets * w;
  }
  for (const [g, v] of Object.entries(day)) week[g] = (week[g] || 0) + v;
  items.forEach(o => { usedWeek.add(o.ex); if (!o.fixed) usedType.add(o.ex); });
  return items.map(o => ({ o, sets: o.shaped.sets }));
}
// Exercises that are nearly the same movement: not two of them in one workout
const FAMILY = {};
[['deadlift', 'sumo-deadlift', 'rdl', 'single-leg-rdl', 'good-morning'], ['back-squat', 'front-squat', 'smith-squat', 'goblet-squat', 'bw-squat', 'sumo-squat', 'hack-squat', 'wall-sit'],
  ['hip-thrust', 'hip-thrust-machine', 'glute-bridge'], ['bulgarian-split-squat', 'walking-lunge', 'step-up'], ['lat-pulldown', 'pull-up', 'chin-up', 'assisted-pull-up', 'negative-pull-up', 'scapular-pull-up'],
  ['bb-row', 'tbar-row', 'db-row', 'seated-cable-row', 'machine-row', 'diverging-low-row'], ['bench-press', 'machine-chest-press', 'push-up'], ['dips', 'machine-dip', 'bench-dip'], ['ohp', 'seated-db-press', 'machine-shoulder-press'],
  ['pec-deck', 'db-fly', 'cable-crossover'], ['face-pull', 'reverse-pec-deck', 'db-reverse-fly'], ['lateral-raise', 'machine-lateral-raise', 'cable-lateral-raise'], ['lying-leg-curl', 'seated-leg-curl', 'nordic-curl']]
  .forEach((l, i) => l.forEach(id => { FAMILY[id] = i + 1; }));
// the 10 minutes after a workout take about 4 more than the usual stretching
const room = T => T.minutes + SLACK - (T.studio?.after ? 4 : 0);
const SLACK = 4;      // minutes a workout may take longer than asked, at the longest rests

// ---------- how far a week is from the goal (0 = every target met) ----------
// before: what is already in the week, per weekday; types: day type per weekday; cardio: minutes after the strength work.
// week: { [weekday]: [{ o: exercise from the pool, sets }] }. Changes it, one thing at a time (a set more or less, an
// exercise added, removed or replaced), while that brings it closer to the goal. rounds = 0: only measures.
function improve(week, { T, pool, before, types, cardio, room }, rounds = 60) {
  const GR = Object.keys(T.groups), N = GR.length, tg = GR.map(g => T.groups[g]), main = GR.map(g => MAIN.includes(g)), wds = Object.keys(week).map(Number);
  const weight = tg.map(t => (t.focus ? 2.6 : t.first ? 2.2 : t.level === 'grow' ? 1.6 : 1)), hard = tg.map(t => (t.level === 'keep' ? 6 : 12));
  const BIT = {}; Object.keys(MUSCLES).forEach((m, i) => { BIT[m] = 1 << i; });
  // the parts of each big muscle that should all be trained once it gets a lot of work
  const parts = GR.map((g, i) => (main[i] && tg[i].level !== 'keep' ? GROUP_MUSCLES[g].filter(m => m !== 'traps_upper').map(m => BIT[m]) : []));
  const inDay = {}; for (const wd of wds) { const set = new Set(dayGroups(types[wd])); inDay[wd] = GR.map(g => set.has(g)); }
  for (const o of [...pool, ...wds.flatMap(wd => week[wd].map(x => x.o))]) o.vec ??= GR.flatMap((g, i) => (o.credit[g] ? [[i, o.credit[g]]] : []));
  // what one workout adds up to; own: what is wrong with the workout itself
  const sum = (list, wd) => {
    const g = new Float64Array(N);
    let bars = 0, mus = 0, push = 0, pull = 0, time = cardio, own = 0, lowBack = 0, big = 0;
    for (let i = 0; i < list.length; i++) {
      const { o, sets } = list[i];
      for (const [j, w] of o.vec) { g[j] += sets * w; if (w === 1 && !o.fixed && !inDay[wd][j]) own += 0.8 * sets; }       // trains a group that isn't part of this day
      for (const m of o.pri) mus |= BIT[m];
      const hard = sets * (o.shaped.ch ? CH_SET : 1); if (o.pp === 'push') push += hard; else if (o.pp === 'pull') pull += hard;
      if (o.credit.lowerback === 1) lowBack++;
      if (o.compound) big++;
      if (o.bar) bars++;
      for (let j = 0; j < i; j++) if (list[j].o.sig === o.sig || (o.fam && list[j].o.fam === o.fam)) { own += o.fam && list[j].o.fam === o.fam ? 5 : 2.5; break; }       // a different movement for each exercise
      time += o.time(sets);
      own += o.taste + Math.abs(sets - o.shaped.sets) * 0.4;
    }
    own += Math.max(0, lowBack - 1) * 8 + Math.max(0, bars - 2) * 5 + Math.max(0, Math.min(2, list.length - 1) - big) * 3;
    for (let j = 0; j < N; j++) if (main[j] && g[j] > hard[j]) own += (g[j] - hard[j]) * 1.5;
    return { g, mus, push, pull, own, time };
  };
  const days = {}, limit = {}, zero = new Float64Array(N), base = before.days.map(d => GR.map(g => d[g] || 0));
  for (const wd of wds) { days[wd] = sum(week[wd], wd); limit[wd] = limitFor(week[wd], T, cardio); }
  // the rest of the week without one day, so that only that day has to be counted again
  const others = wd => {
    const r = { sets: new Float64Array(N), freq: new Float64Array(N), near: new Float64Array(N), cost: 0, push: before.push, pull: before.pull, mus: 0, ex: new Set() };
    for (let j = 0; j < N; j++) {
      let prev = 0;
      for (let i = 0; i < 7; i++) {
        const x = i === wd ? 0 : base[i][j] + (days[i]?.g || zero)[j];
        r.sets[j] += x;
        if (x >= 2) r.freq[j]++;
        if (main[j] && x >= 6 && prev >= 6) r.cost += 10;
        if (main[j] && x >= 6 && Math.abs(i - wd) === 1) r.near[j]++;
        prev = x;
      }
    }
    for (const i of wds) {
      if (i === wd) continue;
      const d = days[i];
      r.cost += d.own + Math.max(0, d.time - limit[i]) * 4; r.push += d.push; r.pull += d.pull;
      r.mus |= d.mus;
      for (const x of week[i]) { if (r.ex.has(x.o.ex) && !x.o.fixed) r.cost += 2.5; r.ex.add(x.o.ex); }
    }
    return r;
  };
  const misfit = (d, wd, r, list) => {
    let cost = r.cost + d.own + Math.max(0, d.time - limit[wd]) * 4;
    for (let j = 0; j < N; j++) {
      const t = tg[j], x = base[wd][j] + d.g[j], sets = r.sets[j] + x, freq = r.freq[j] + (x >= 2 ? 1 : 0);
      if (x >= 6 && main[j]) cost += 10 * r.near[j];                                       // hard on two days in a row
      if (sets < t.lo) { const f = (t.lo - sets) / t.lo; cost += weight[j] * (3 + 30 * f + 45 * f * f); }       // a little short everywhere is better than one muscle left behind
      else if (sets < t.plan) cost += (t.focus ? 4 : main[j] ? 0.9 : 0.5) * (t.plan - sets);
      if (t.less && sets > t.plan + 2) cost += 0.6 * (sets - t.plan - 2);                             // the time goes to the focus
      if (sets > t.hi) cost += (t.level === 'keep' ? 2.5 : 1.5) * (sets - t.hi);
      if (t.lo) cost += 5 * weight[j] * Math.max(0, Math.min(t.freq, room) - freq);
      if (GR[j] === 'core' && sets < 2) cost += 5;
      if (sets >= 8) for (const m of parts[j]) if (!((r.mus | d.mus) & m)) cost += 1.5;
    }
    for (const x of list) if (r.ex.has(x.o.ex) && !x.o.fixed) cost += 2.5;
    const push = r.push + d.push, pull = r.pull + d.pull;
    if (push >= 6) cost += 3 * Math.max(0, push * 0.9 - pull);
    if (pull >= 6) cost += 0.5 * Math.max(0, pull * 0.4 - push);
    return cost;
  };
  const now = () => misfit(days[wds[0]], wds[0], others(wds[0]), week[wds[0]]);
  if (!wds.length) return 0;
  const fits = Object.fromEntries(wds.map(wd => [wd, pool.filter(o => o.days.has(types[wd]))])), top = o => (o.compound && !T.level ? 3 : 4);
  let cost = now();
  // day after day the best change, until no day can be made better
  for (let round = 0, calm = 0; round < rounds && calm < wds.length; round++) {
    const wd = wds[round % wds.length], list = week[wd], old = days[wd], r = others(wd), ids = new Set(list.map(x => x.o.ex));
    let best = null, bc = cost - 0.05;
    const test = next => {
      const d = sum(next, wd);
      if (d.time > limit[wd] && d.time >= old.time) return;
      const c = misfit(d, wd, r, next);
      if (c < bc) { bc = c; best = next; }
    };
    const put = (i, x) => { const n = list.slice(); n[i] = x; return n; };
    list.forEach((x, i) => {
      if (x.o.fixed) return;
      if (x.sets < top(x.o)) test(put(i, { ...x, sets: x.sets + 1 }));
      if (x.sets > 2) test(put(i, { ...x, sets: x.sets - 1 }));
      if (list.length > 2) test(list.filter((_, j) => j !== i));
      for (const o of fits[wd]) if (o.ex === x.o.ex ? o !== x.o : !ids.has(o.ex)) test(put(i, { o, sets: o.shaped.sets }));
    });
    for (const o of fits[wd]) if (!ids.has(o.ex)) test([...list, { o, sets: o.shaped.sets }]);
    if (!best) { calm++; continue; }
    calm = 0;
    week[wd] = best; limit[wd] = limitFor(best, T, cardio); days[wd] = sum(best, wd);
    cost = now();
  }
  return cost;
}
// Minutes left for the exercises after the warm-up and the stretches that go with them
const limitFor = (list, T, cardio) => { const items = list.map(x => ({ ...x.o.shaped, sets: x.sets })), t = workoutTime(cardio ? [...items, { ex: 'stair-climber', focus: '', sets: 1, reps: `${cardio} min` }] : items); return room(T) - 0.5 - t.warm - t.stretch; };

// Which of the training days are only for cardio: your own choice first, then a day that already is, then the one that leaves
// the strength days best spread over the week (the later one when it makes no difference).
export function pickCardioDays({ days, n, own = [], start, today, addDays, existing, extra }) {
  const at = wd => addDays(start, wd), only = wd => { const L = existing(at(wd)) || [], e = extra(at(wd)); return L.length ? L.every(it => EX[it.ex]?.rec.cardio) : !e?.strong && e?.cardio >= 20; };
  const lifts = wd => (existing(at(wd)) || []).some(it => EX[it.ex] && !EX[it.ex].rec.cardio) || extra(at(wd))?.strong;
  const out = own.filter(wd => days.includes(wd) && !lifts(wd)).slice(0, n), free = days.filter(wd => at(wd) >= today && !(existing(at(wd)) || []).length && !extra(at(wd))?.strong);
  for (const wd of days) if (out.length < n && !out.includes(wd) && only(wd)) out.push(wd);
  const tight = list => list.reduce((s, wd, i) => s + 1 / (((list[(i + 1) % list.length] - wd + 7) % 7 || 7) ** 2), 0);
  while (out.length < n) {
    const left = (free.some(wd => !out.includes(wd)) ? free : days).filter(wd => !out.includes(wd)), cost = wd => tight(days.filter(x => x !== wd && !out.includes(x)));
    if (!left.length) break;
    out.push(left.sort((a, b) => cost(a) - cost(b) || b - a)[0]);
  }
  return out.sort((a, b) => a - b);
}

// start: Monday of the week (ISO date). existing(date) -> that day's workout items, or null when it is free.
// Days before today and days that already have a workout are kept as they are, and count toward the targets.
// extra(date) -> what activities outside the plans add that day (see dayEffect in energy.js); a class with
// strength work takes the place of that day's workout.
// fixed: date -> items that have to be in that day's workout ({ ex, sets, reps, ch }: the exercises of a challenge); the rest
// of the workout is built around them. like: the split and the cardio of an earlier version of this week (plan.like).
// pref(exercise): + to choose it sooner (favourites, what worked last week), - to choose something else (see likes.js).
// cardioDays: weekdays (0 = Monday) of the training days that are only for cardio, see pickCardioDays. cardioAct: the activity to do
// on them, { type, level, per: minutes that count per minute }, or null for the machines in the gym.
// No day outside the training days ever gets a workout. Cardio days have cardioDay and, for an activity, act and no items.
// Returns [{ date, type, name, items, keep }] for every training day in the profile.
export function buildWeek({ T, start, today, existing, equip = null, seed = 1, maxLevel = 2, addDays, cardioDays = [], cardioAct = null, extra = () => null, fixed = {}, like = null, pref = () => 0 }) {
  const G = T.G;
  const weekdays = T.days.slice(0, 6).filter(wd => !cardioDays.includes(wd)), fitDays = T.days.slice(0, 6).filter(wd => cardioDays.includes(wd));
  const taste = rng(seed * 104729 + 7);
  // carries and holds (distance or seconds) are left out, except for core work
  const usableHere = o => (levelOf(o.ex) <= maxLevel && !/\d\s*m\b/.test(EX[o.ex].reps) && !(/\d\s*s\b/.test(EX[o.ex].reps) && !kind(o).core));
  const make = (o, shaped = shapeFor(o, T), given = false) => {
    const ex = EX[o.ex];
    // easy bodyweight moves are hard to make heavier, so they come in only when nothing else fits as well
    const easy = ex.rec.bw && levelOf(o.ex) === 0 && !kind(o).core, adv = ex.level === 'Advanced', credit = groupCredit(o.ex, o.focus, directCore(T)), times = {};
    if (shaped.ch) for (const g of Object.keys(credit)) credit[g] *= CH_SET;
    const fit = coreFit(T.goals, o.ex);       // core work chosen for the goals
    // with a focus, sooner the exercises that are mostly for that area (a hip thrust for the glutes, not one more squat)
    const aim = !given && T.groups[MUSCLES[o.pri[0]]?.group]?.focus ? 1.2 : 0;
    const want = given ? 0 : pref(o.ex, kind(o).compound) + aim;
    const mine = Object.keys(credit).filter(g => credit[g] === 1 && g !== 'lowerback');
    return { ...o, shaped, credit, pref: want, fixed: given, fit: fit ?? 0, compound: kind(o).compound, adv, easy, sig: [...new Set(o.pri.map(m => MUSCLES[m].group))].sort().join(), pp: pushPull(o), fam: FAMILY[o.ex],
      bar: ex.eq.includes('barbell') && kind(o).compound && (o.pri.includes('lower_back') || o.sec.includes('lower_back') || mine.some(g => ['glutes', 'quads', 'hamstrings'].includes(g))),      // heavy on the back or the legs
      days: new Set(Object.keys(DAY_TYPES).filter(t => mine.some(g => dayGroups(t).includes(g)))),
      time: n => times[n] ??= exerciseTime({ ...shaped, sets: n })[1],
      // a different choice of exercises every time you shuffle
      taste: given ? 0 : (fit == null ? 0 : fit < 0 ? 4 - fit * 4 : (2 - fit) * 2) + (easy ? 1.5 + maxLevel : 0) + (adv ? 0.8 : 0) + taste() * 2.5 - want * 1.2 };
  };
  const pool = options(equip).filter(usableHere).map(o => make(o));
  const given = date => (fixed[date] || []).filter(it => EX[it.ex]).map(it => { const d = withFocus(EX[it.ex], it.focus); return make({ ex: it.ex, focus: it.focus || '', pri: d.pri, sec: d.sec }, { ...it, focus: it.focus || '' }, true); });
  // the week so far: workouts already planned or done count toward the targets
  const week = {};
  const keep = weekdays.map(wd => { const date = addDays(start, wd), items = existing(date); return date < today || (items && items.length) || extra(date)?.strong ? items || [] : null; });
  // every workout already in the week, on any day
  const already = [0, 1, 2, 3, 4, 5, 6].map(wd => existing(addDays(start, wd)) || []);
  for (const items of already) for (const [g, v] of Object.entries(groupSets(items.filter(it => EX[it.ex] && !EX[it.ex].rec.cardio), directCore(T)))) week[g] = (week[g] || 0) + v;
  const acts = [0, 1, 2, 3, 4, 5, 6].map(wd => extra(addDays(start, wd)));
  for (const x of acts) for (const [g, v] of Object.entries(x?.sets || {})) week[g] = (week[g] || 0) + v;
  const W = weekTargets(T), open = weekdays.map((wd, i) => (keep[i] ? null : wd)), nOpen = open.filter(x => x != null).length;
  // a hard day for a group, so the next day can train something else
  const cap = Object.fromEntries(Object.keys(W).map(g => [g, T.groups[g].level === 'keep' ? 5 : Math.max(6, Math.ceil(T.groups[g].hi / 2))]));
  const before = { push: 0, pull: 0, days: already.map((items, wd) => { const g = groupSets(items.filter(it => EX[it.ex] && !EX[it.ex].rec.cardio), directCore(T)); for (const [k, v] of Object.entries(acts[wd]?.sets || {})) g[k] = (g[k] || 0) + v; return g; }) };
  for (const items of already) for (const it of items) { const pp = EX[it.ex] && pushPull(it); if (pp) before[pp] += it.sets * (it.ch ? CH_SET : 1); }

  // ---- cardio from the goal: after the strength work, and on the days that are only for cardio
  const done = already.reduce((s, items) => s + cardioPerSession(items), 0) + acts.reduce((s, x) => s + (x?.cardio || 0), 0) + T.otherCardio;
  // a day with a workout, a class or enough cardio stays as it is
  const free = fitDays.map(wd => addDays(start, wd)).filter(date => date >= today && !(existing(date) || []).length && !extra(date)?.strong && !(extra(date)?.cardio >= 20));
  const k = free.length, longest = Math.min(G.cardioMust ? 60 : 45, T.minutes), f = cardioAct?.per || 1;
  // per: minutes after each strength workout. The cardio days take what is still missing, at least half an hour.
  const cardioPlan = per => {
    const aim = T.goals.includes('lose') ? 200 : G.cardio[0], need = Math.max(0, aim - done - per * nOpen);
    const mins = free.map(() => Math.max(Math.min(30, longest), Math.min(longest, Math.ceil(need / k / f / 5) * 5)));
    const total = done + per * nOpen + mins.reduce((x, y) => x + y * f, 0);
    return { per, mins, cost: (total < G.cardio[0] && G.cardioMust ? 6 + (G.cardio[0] - total) * (T.focus?.length ? 0.4 : 1) * (G.sets[0] >= 10 ? 1.1 : 2) : 0) + Math.max(0, aim - total) * 0.1 + Math.max(0, total - Math.max(aim, done)) * 0.06 };
  };
  const pers = like ? [like.per] : G.sessionCardio && nOpen && done < G.cardio[1] ? [0, 10, 15, 20, 25, 30, 35, 40].filter(m => !m || (m <= T.minutes / 2 && m * nOpen <= Math.max(10 * nOpen, G.cardio[1] - done + 25))) : [0];

  // ---- first versions: every way to divide the body over the days, with every amount of cardio
  const tries = [], names = new Set();
  const more = !like && T.focus?.length ? (FOCUS_SPLITS[T.emphasis][weekdays.length] || []).concat([SPLITS[T.emphasis][weekdays.length]]).map(s => arrange(s, weekdays))
    // part of the week is over or planned: also with the days the other way round, so the focus isn't on a day that is gone
    .flatMap(s => (nOpen < weekdays.length ? [s, [...s.slice(1), s[0]]] : [s])) : [];
  for (const em of like ? [T.emphasis] : [...more, T.emphasis, 'balanced', 'lower', 'upper']) {
    const split = like ? like.split : Array.isArray(em) ? em : splitFor(weekdays, em);
    if (names.has(split.join())) continue;
    names.add(split.join());
    const types = Object.fromEntries(weekdays.map((wd, i) => [wd, split[i]]));
    const weight = (t, g) => dayGroups(t).filter(x => x === g).length;
    const quotaFor = t => {
      const q = {};
      for (const g of Object.keys(W)) {
        const tot = open.reduce((s, wd) => s + (wd == null ? 0 : weight(types[wd], g)), 0);
        if (tot && weight(t, g)) q[g] = Math.max(0, W[g] - (week[g] || 0)) * weight(t, g) / tot;
      }
      return q;
    };
    for (const per of pers) {
      const rnd = rng(seed * 7919 + 13), sofar = { ...week }, bal = { push: before.push, pull: before.pull }, usedWeek = new Set(), usedType = {}, lifts = {};
      for (const wd of open) {
        if (wd == null) continue;
        const type = types[wd], base = DAY_TYPES[type][0];
        lifts[wd] = dayWorkout(type, { G, T, pool, quota: quotaFor(type), week: sofar, cap, bal, usedWeek, usedType: usedType[base] = usedType[base] || new Set(), rnd, cardio: per ? cardioItem(per, equip, seed) : null, set: given(addDays(start, wd)) });
      }
      const ctx = { T, pool, before, types, cardio: per, room: new Set([...Object.keys(lifts).map(Number), ...before.days.map((g, i) => (Object.keys(g).length ? i : -1)).filter(i => i >= 0)]).size };
      const C = cardioPlan(per), extra = C.cost + (em === T.emphasis || Array.isArray(em) ? 0 : T.focus?.length ? 15 : 5);
      tries.push({ split, lifts, ctx, C, extra, first: improve(lifts, ctx, 0) + extra });
    }
  }
  // ---- the most promising ones are worked out, and the one closest to the goal is the plan
  tries.sort((x, y) => x.first - y.first);
  const bySplit = {}, short = tries.filter(x => (bySplit[x.split.join()] = (bySplit[x.split.join()] || 0) + 1) <= 2).slice(0, T.focus?.length ? 5 : 3);
  for (const x of short) x.cost = improve(x.lifts, x.ctx) + x.extra;
  const { split, lifts, C } = short.sort((x, y) => x.cost - y.cost)[0];

  const count = {}, seen = {};
  split.forEach(t => { const b = DAY_TYPES[t][0]; count[b] = (count[b] || 0) + 1; });
  const plan = weekdays.map((wd, i) => {
    const date = addDays(start, wd), type = split[i], base = DAY_TYPES[type][0];
    seen[base] = (seen[base] || 0) + 1;
    const suffix = count[base] > 1 ? ` ${'ABC'[seen[base] - 1]}` : '';
    if (keep[i]) return { date, type, name: base + suffix, keep: true };
    const items = orderFor(lifts[wd].map(x => ({ ...x.o.shaped, sets: x.sets })), T), c = C.per ? cardioItem(C.per, equip, seed + i) : null;
    return { date, type, name: workoutName(type, items, suffix), items: c ? [...items, c] : items };
  });
  for (const wd of fitDays) if (!free.includes(addDays(start, wd))) plan.push({ date: addDays(start, wd), type: 'cardio', name: 'Cardio', keep: true });
  free.forEach((date, j) => {
    const m = C.mins[j], day = { date, type: 'cardio', name: 'Cardio', cardioDay: true, items: [] };
    if (cardioAct) { plan.push({ ...day, act: { type: cardioAct.type, level: cardioAct.level, min: m } }); return; }
    // a long one is split over two machines
    const n = seed + j + 3, half = m > 40 ? Math.ceil(m / 10) * 5 : m, one = (min, i, not) => [0, 1, 2, 3, 4, 5].map(x => cardioItem(min, equip, i + x) || cardioItem(min, null, i + x)).find(x => x && x.ex !== not);
    const A = one(half, n), B = m > half ? one(m - half, n + 1, A?.ex) : null;
    if (A && m > half && !B) A.reps = `${m} min`;
    day.items = [A, B].filter(Boolean);
    if (A) plan.push(day);
  });
  plan.sort((x, y) => (x.date < y.date ? -1 : 1));
  plan.like = { split, per: C.per };
  return plan;
}
export const cardioPerSession = items => items.filter(it => EX[it.ex]?.rec.cardio).reduce((s, it) => s + (parseInt(it.reps) || 0), 0);
