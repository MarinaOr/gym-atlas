// Puts challenges, yoga, Pilates and position practice into the week of workouts (weekplan.js):
// - the exercises of a challenge go inside the workouts and take the place of similar work; its days move to fit the training;
// - about 10 minutes of stretching or practice come after the strength workouts, matched to what was trained;
// - sessions of their own go on days without weights, and one full rest day is left.
import { EX, MUSCLES } from './data.js';
import { groupSets, groupCredit, CH_SET } from './plancheck.js';
import { FLOW, flowSets, flowStretch, levelFor, sessionId, poseDay, isSession, isAfter } from './flows.js';
import { aheadOf, statusOf, taskItem, perWeek, inARow } from './challenges.js';

const LOWER = ['glutes', 'quads', 'hamstrings', 'thighs', 'calves'], UPPER = ['chest', 'back', 'shoulders', 'biceps', 'triceps'];
// What a day mostly trains: 'lower', 'upper' or 'full'
export function dayPart(items) {
  const g = groupSets(items.filter(it => EX[it.ex] && !EX[it.ex].rec.cardio).map(it => ({ ...it, sets: Array.isArray(it.sets) ? it.sets.length : it.sets })));
  const a = LOWER.reduce((s, x) => s + (g[x] || 0), 0), b = UPPER.reduce((s, x) => s + (g[x] || 0), 0);
  return a > b * 2 ? 'lower' : b > a * 2 ? 'upper' : 'full';
}
const addSets = (a, b) => { for (const [g, v] of Object.entries(b)) a[g] = (a[g] || 0) + v; return a; };
// Sets of the tasks of a challenge day, for days it is not part of a workout
export function taskSets(tasks) {
  const out = {};
  for (const t of tasks) {
    if (t.flow && FLOW[t.flow]) addSets(out, flowSets(FLOW[t.flow]));
    else if (t.ex && EX[t.ex]) for (const [g, w] of Object.entries(groupCredit(t.ex, '', true))) if (g !== 'lowerback') out[g] = (out[g] || 0) + t.sets * w * CH_SET;
  }
  return out;
}

// build(options) -> plan (buildWeek with everything else filled in). challenges: [{ c, st }] to plan. existing(date) -> items,
// extra(date) -> what that day already has besides workouts, agenda(date) -> sessions already planned.
// Returns { plan, mix: { date: { flows: [id], ch: [{ id, i, k, in }] } }, on: { challenge: [dates] } }; in: part of that day's workout.
export function mixWeek({ T, start, today, addDays, build, challenges = [], existing, extra, agenda }) {
  const dates = [0, 1, 2, 3, 4, 5, 6].map(n => addDays(start, n)), end = dates[6], S = T.studio;
  let plan = build({ extra });
  const mix = Object.fromEntries(dates.map(d => [d, { flows: [], ch: [] }])), on = {}, fixed = {}, sets = {};
  if (!challenges.length && !S.after) return { plan, mix, on };
  const look = () => dates.map(date => {
    const p = plan.find(x => x.date === date && x.items), old = existing(date) || [], items = p ? p.items : old, lift = items.filter(it => EX[it.ex] && !EX[it.ex].rec.cardio), e = extra(date);
    return { date, has: new Set(p ? [] : old.map(it => it.ch).filter(Boolean)), open: date >= today, fresh: !!p && !p.cardioDay, lift: lift.length > 0, cardio: (items.length > 0 || !!p?.act) && !lift.length, g: groupSets(lift), act: !!e?.any, part: lift.length ? dayPart(lift) : '' };
  });
  let D = look();

  // ---- challenges: the best days of the week for each of them
  for (const { c, st } of [...challenges].sort((a, b) => (a.c.group === 'Strength' ? 0 : 1) - (b.c.group === 'Strength' ? 0 : 1))) {
    const now = statusOf(c, st, today), first = start > today ? start : now.doneToday ? addDays(today, 1) : today;
    const before = start > today ? aheadOf(c, st, today, addDays(start, -1)).map(x => x.date) : (st.on || []).filter(d => d < first);
    const days = D.filter(d => d.date >= first), P = now.P, todo = P.map((x, i) => (x.k !== 'rest' && i >= now.i && !st.log[i] ? i : -1)).filter(i => i >= 0).slice(start > today ? before.length : 0);
    const want = Math.min(todo.length, days.length, Math.max(1, Math.round(perWeek(c) * days.length / 7))), row = inARow(c);
    if (!todo.length || !days.length) continue;
    const main = P[todo[0]].tasks.find(t => t.ex) || (c.test?.ex ? { ex: c.test.ex } : null), strong = c.group === 'Strength' && main;
    const mine = main ? [...new Set(EX[main.ex].pri.map(m => MUSCLES[m].group))] : [], core = mine.includes('core');
    const part = !strong ? poseDay(c.pic) : '', rest = D.filter(d => !d.lift && !d.cardio && !d.act && !mix[d.date].ch.length).length;
    let best = null, bc = Infinity;
    for (let m = 1; m < 1 << days.length; m++) {
      const pick = days.filter((_, i) => m >> i & 1);
      if (pick.length > want + 1) continue;
      let cost = Math.abs(pick.length - want) * 6, run = 0, prev = null, used = 0;
      pick.forEach((d, n) => {
        const near = prev && addDays(prev, 1) === d.date;
        run = near ? run + 1 : 1; prev = d.date;
        if (run > row) cost += 6;
        if (d.has.has(c.id)) cost -= 9;                                                                      // already in the workout of that day
        if (near && P[todo[n]]?.k === 'test') cost += 3;                                                     // rested for a test
        if (!d.lift && !d.cardio && !d.act && !mix[d.date].ch.length) { used++; cost += strong ? 2 : 0.8; }       // a day off
        if (strong) {
          const hit = mine.reduce((s, g) => s + (d.g[g] || 0), 0);
          cost += d.fresh ? (core ? -2 : hit >= 3 ? -3.5 : 1.5) : d.lift ? 1 : 0;       // next to a workout for other muscles: on its own, see apart
          // the same muscles hard the day before or after, in another workout
          if (!core) for (const x of D) if (x.lift && Math.abs(dates.indexOf(x.date) - dates.indexOf(d.date)) === 1 && mine.some(g => (x.g[g] || 0) >= 5)) cost += 2.5;
        } else if (d.lift) cost += part === 'any' || d.part === part || d.part === 'full' ? -2 : -0.5;
      });
      if (rest - used < 1) cost += rest ? 9 : 0;
      if (cost < bc - 1e-9) { bc = cost; best = pick; }
    }
    on[c.id] = [...new Set([...(st.on || []).filter(d => d < first), ...before, ...best.map(d => d.date), ...(st.on || []).filter(d => d > end)])].sort();
    // a workout that trains none of its muscles keeps its time for its own exercises (the goal), and the challenge is done on its own that day
    const apart = d => strong && !core && d.fresh && !d.has.has(c.id) && mine.reduce((s, g) => s + (d.g[g] || 0), 0) < 3;        // a little from a deadlift doesn't count
    best.forEach((d, n) => {
      const i = todo[n], day = P[i], ex = day.tasks.filter(t => t.ex), inside = (d.fresh || d.has.has(c.id)) && day.k === 'do' && ex.length > 0 && !apart(d);
      mix[d.date].ch.push({ id: c.id, i, k: day.k, in: inside });
      if (inside && d.fresh) (fixed[d.date] ||= []).push(...ex.filter(t => !(fixed[d.date] || []).some(x => x.ex === t.ex)).map(t => taskItem(t, c.id)));
      addSets(sets[d.date] ||= {}, taskSets(day.tasks.filter(t => !inside || !t.ex)));
    });
  }
  const flowsOf = d => mix[d].ch.flatMap(x => challenges.find(y => y.c.id === x.id).c && statusOf(challenges.find(y => y.c.id === x.id).c, challenges.find(y => y.c.id === x.id).st, today).P[x.i].tasks.filter(t => t.flow).map(t => FLOW[t.flow]));

  // ---- sessions of their own, on days without weights
  if (S.after) {
    const times = Object.fromEntries(S.poses.map(p => [p, 0])), learn = S.poses.length && (T.goals.includes('skill') || S.kinds.includes('learn'));
    for (const { c } of challenges) if (c.pic in times && on[c.id]) times[c.pic] += 3;                           // a challenge already practises it
    const least = part => S.poses.filter(p => !part || part === 'full' || [part, 'any'].includes(poseDay(p))).sort((a, b) => times[a] - times[b])[0];
    const pays = d => flowsOf(d).some(f => Object.values(flowStretch(f)).reduce((a, b) => a + b, 0) >= 3 || (f.kind === 'pose' && !T.goals.includes('flex')));      // the challenge of that day is already stretching or practice
    const spots = D.filter(d => d.open && d.lift && !agenda(d.date).length && !pays(d.date)).length;
    const practices = () => spots + Object.values(times).reduce((a, b) => a + b, 0);
    const turn = Math.round(Date.parse(start) / 6048e5) * S.own;                                                     // the kinds take turns from week to week
    const own = dates.flatMap(d => agenda(d).filter(id => isSession(FLOW[id]) && !isAfter(FLOW[id])).map(() => d));
    const open = D.filter(d => d.open && !agenda(d.date).length), n = Math.max(0, Math.min(S.own, start < today ? Math.ceil(open.length / 7 * S.own) : S.own) - own.length);
    const offDay = d => !d.lift && !d.cardio && !d.act && !mix[d.date].ch.length && !mix[d.date].flows.length && !agenda(d.date).length;
    for (let j = 0; j < n; j++) {
      const free = D.filter(offDay).length;
      const score = d => (d.lift ? 40 : offDay(d) ? (free > 1 ? 0 : 90) : d.cardio ? 1 : 0.5) + mix[d.date].ch.length * 0.8 + (mix[d.date].flows.length ? 60 : 0) + own.filter(x => Math.abs(dates.indexOf(x) - dates.indexOf(d.date)) <= 1).length * 3;
      const d = [...open].sort((a, b) => score(a) - score(b))[0];
      if (!d || score(d) >= 60) break;
      const kinds = S.kinds.filter(k => k !== 'learn' || learn), few = learn && T.goals.includes('skill') && (n - j <= 3 - practices() || S.poses.filter(p => !times[p]).length > spots), kind = few ? 'learn' : kinds[(own.length + turn) % kinds.length] || 'yoga', min = d.lift ? 15 : S.min, pose = kind === 'learn' ? least() : null;
      if (pose) times[pose]++;
      const group = pose ? `learn.${pose}` : kind, id = sessionId(group, min, levelFor(group));
      mix[d.date].flows.push(id); own.push(d.date);
      addSets(sets[d.date] ||= {}, flowSets(FLOW[id]));
    }
    // ---- after the workouts: what was just trained is warm
    const after = D.filter(d => d.open && d.lift && !mix[d.date].flows.length && !agenda(d.date).length && !pays(d.date));
    const plain = { lower: ['after-legs'], upper: ['after-upper'], full: ['after-full', 'after-legs', 'after-upper'] }, have = { legs: 0, hips: 0, spine: 0, shoulders: 0 };
    for (const d of dates) for (const f of [...mix[d].flows.map(id => FLOW[id]), ...flowsOf(d), ...agenda(d).map(id => FLOW[id])]) flowStretch(f, have);
    const gain = id => Object.entries(flowStretch(FLOW[id])).reduce((s, [a, v]) => s + (a in have ? Math.max(0, Math.min(v, 10 - have[a])) / (3 + have[a]) : 0), 0);
    const doneBy = () => Object.values(times).reduce((a, b) => a + b, 0), both = T.goals.includes('flex');
    after.forEach((d, i) => {
      const pose = learn && !(both && doneBy() >= 3) && (least(d.part) || (doneBy() + (after.length - i) <= 3 ? least() : null));            // at least 3 practices a week
      if (pose) times[pose]++;
      const id = pose ? sessionId(`learn.${pose}`, 10, levelFor(`learn.${pose}`)) : [...plain[d.part]].sort((a, b) => gain(b) - gain(a))[0];
      flowStretch(FLOW[id], have);
      mix[d.date].flows.push(id);
      addSets(sets[d.date] ||= {}, flowSets(FLOW[id]));
    });
  }
  // ---- the workouts again, around what is fixed now
  if (Object.keys(fixed).length || Object.values(sets).some(s => Object.keys(s).length)) {
    const more = date => { const e = extra(date) || { any: false, cardio: 0, sets: {}, strong: false, names: [] }; return { ...e, sets: addSets({ ...e.sets }, sets[date] || {}) }; };
    plan = build({ extra: more, fixed, like: plan.like });
  }
  return { plan, mix, on };
}
