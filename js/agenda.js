// What is on a day next to the workout (yoga, Pilates, practice, challenge days), the link between a workout and the
// challenges in it, and moving all of that to other days.
// - db.agenda: date -> [session, ...]. db.sessions[date].chs: the challenges that are part of that workout; their exercises have `ch`.
// - One tick counts for both: syncWorkout copies the sets of the workout to the challenge, tickWorkout the other way round.
// - Days of a challenge always stay in order. Moving one only changes its dates (st.on), so refreshLinks updates the
//   sets and reps of the workouts it is in.
import { EX } from './data.js';
import { db, save, today, addDays, newItem } from './store.js';
import { FLOW, agendaOf, setAgenda, isSession, isAfter } from './flows.js';
import { CHALLENGE, CHALLENGES, aheadOf, challengeOn, planOf, statusOf, taskItem } from './challenges.js';

export const hasItems = date => !!db.sessions[date]?.items?.length;
export const started = date => { const s = db.sessions[date]; return !!s && (!!s.done || (s.items || []).some(it => it.sets.some(x => x.done))); };
// The sessions and routines of a day: [{ f, id (as planned), planned, done }]
export function flowsOn(date) {
  const fin = Object.entries(db.flows[date] || {}).filter(([id, f]) => f.all && FLOW[id] && !FLOW[id].one).map(([id]) => id), used = new Set();
  const out = agendaOf(date).map(id => {
    const by = fin.find(x => x === id) || fin.find(x => !used.has(x) && FLOW[id].group && FLOW[x].group === FLOW[id].group);   // another length or level counts too
    if (by) used.add(by);
    return { f: FLOW[by || id], id, planned: true, done: !!by };
  });
  return [...out, ...fin.filter(id => !used.has(id)).map(id => ({ f: FLOW[id], id, planned: false, done: true }))];
}
// A session of its own, not the 10 minutes after a workout
export const ownSession = f => isSession(f) && !isAfter(f);
const inWorkout = (date, id) => { const s = db.sessions[date]; return !!s?.chs?.includes(id) && s.items.some(it => it.ch === id); };
// The challenge days on a date: [{ c, st, i, day, done, inside }], inside = its exercises are in the workout
export function challengesOn(date) {
  const out = [];
  for (const c of CHALLENGES) {
    const st = db.challenges[c.id], x = st?.start ? challengeOn(c, st, date, today()) : null;
    if (x?.day) out.push({ c, st, ...x, inside: inWorkout(date, c.id) });
  }
  return out;
}

// ---------- workout and challenge ----------
export function unlink(date, id, remove = true) {
  const s = db.sessions[date];
  if (!s) return;
  s.chs = (s.chs || []).filter(x => x !== id);
  if (!s.chs.length) delete s.chs;
  if (remove) s.items = s.items.filter(it => it.ch !== id || it.sets.some(x => x.done));
  for (const it of s.items) if (it.ch === id) delete it.ch;
  if (!s.items.length) delete db.sessions[date];
}
export function link(date, id) { const s = db.sessions[date]; if (!s) return; s.chs = [...new Set([...(s.chs || []), id])]; refreshLinks(); }
// Brings the challenge exercises of workouts that are not started up to date: the right day, sets and reps
export function refreshLinks() {
  const now = today(), list = Object.keys(db.sessions).filter(d => d >= now && db.sessions[d].chs?.length && !db.sessions[d].done).sort();
  if (!list.length) return false;
  const before = JSON.stringify(list.map(d => db.sessions[d])), ahead = {};
  for (const date of list) {
    const s = db.sessions[date];
    for (const id of [...s.chs]) {
      const c = CHALLENGE[id], st = db.challenges[id];
      if (!c || !st?.start) { unlink(date, id, false); continue; }                                        // the challenge was stopped: the exercises stay
      const mine = s.items.filter(it => it.ch === id);
      if (mine.some(it => it.sets.some(x => x.done)) || Object.values(st.log).some(x => x.date === date && !x.skip) || Object.values(st.tries || {}).some(l => l.includes(date))) continue;
      const x = (ahead[id] ||= aheadOf(c, st, now, list.at(-1))).find(y => y.date === date);
      if (!x) { unlink(date, id, false); continue; }                                                         // it is over by then: ordinary exercises
      const P = planOf(c, st), want = P[x.i].k === 'do' ? P[x.i].tasks.filter(t => t.ex).map(t => taskItem(t, id)) : [];
      let at = s.items.findIndex(it => it.ch === id);
      if (at < 0) at = Math.max(0, s.items.findLastIndex(it => EX[it.ex] && !EX[it.ex].rec.cardio) + 1);
      const rest = s.items.filter(it => it.ch !== id), pos = s.items.slice(0, at).filter(it => it.ch !== id).length;
      const fresh = want.filter(w => !rest.some(it => it.ex === w.ex)).map(w => {
        const old = mine.find(it => it.ex === w.ex);
        const ck = `${x.i}:${w.sets}x${w.reps}`;                                                             // your own changes to the sets stay
        return old?.ck === ck ? old : { ...newItem(w.ex, w.sets, w.reps), ch: id, ck };
      });
      s.items = mine.length && fresh.length === mine.length && fresh.every(f => mine.some(m => m.ex === f.ex)) ? s.items.map(it => (it.ch === id ? fresh.find(f => f.ex === it.ex) : it)) : [...rest.slice(0, pos), ...fresh, ...rest.slice(pos)];
    }
  }
  const changed = before !== JSON.stringify(list.map(d => db.sessions[d] || null));
  if (changed) save();
  return changed;
}
// After a set of today's workout: counts it in the challenges too. cardioMin: minutes of cardio done today.
// Returns the challenge days that became complete: [{ c, i }]
export function syncWorkout(date, cardioMin = 0) {
  if (date !== today()) return [];
  const s = db.sessions[date], all = s?.done && !s.items.some(it => it.sets.some(x => x.done)), out = [];
  let changed = false;
  for (const c of CHALLENGES) {
    const st = db.challenges[c.id];
    if (!st?.start) continue;
    const k = Object.keys(st.log).find(x => st.log[x].date === date && st.log[x].w), now = statusOf(c, st, date);
    if (k === undefined && (now.i === null || now.doneToday || !(now.isDue || st.early === now.i))) continue;
    const i = k === undefined ? now.i : Number(k), D = now.P[i];
    if (D.k !== 'do') continue;
    const part = structuredClone(k !== undefined ? st.log[k].w : st.part?.i === i ? st.part : { i, done: {} });
    let diff = false;
    const put = (j, n) => { if ((part.done[j] || 0) !== n) { part.done[j] = n; diff = true; } };
    D.tasks.forEach((t, j) => {
      const it = t.ex && s?.chs?.includes(c.id) && s.items.find(x => x.ch === c.id && x.ex === t.ex);
      if (it) { const n = all ? it.sets.length : it.sets.filter(x => x.done).length; put(j, n === it.sets.length ? t.sets : Math.min(t.sets, n)); }
      else if (t.min && cardioMin >= t.min && !part.done[j]) { put(j, 1); (part.auto ||= {})[j] = 1; }
      else if (t.min && cardioMin < t.min && part.auto?.[j]) { put(j, 0); delete part.auto[j]; }
    });
    if (!diff) continue;
    changed = true;
    const full = D.tasks.every((t, j) => (part.done[j] || 0) >= (t.sets || 1));
    if (full) {
      st.log[i] = { date, w: part }; delete st.part; delete st.early;
      if (k === undefined) { if (statusOf(c, st, date).i === null) st.done = date; out.push({ c, i }); }
    } else { if (k !== undefined) { delete st.log[k]; delete st.done; st.early = i; } st.part = part; }
  }
  if (changed) { refreshLinks(); save(); }
  return out;
}
// The other way round: n sets of a task were ticked on the page of the challenge
export function tickWorkout(id, t, n) {
  const s = db.sessions[today()], it = t.ex && s && !s.done && s.chs?.includes(id) && s.items.find(x => x.ch === id && x.ex === t.ex);
  if (!it) return;
  it.sets.forEach((x, j) => { x.done = j < n; if (x.done) x.r ??= t.n; });
  save();
}

// ---------- moving ----------
// The dates a challenge is planned for become fixed up to `last`, so one of them can change
function pin(id, last) {
  const c = CHALLENGE[id], st = db.challenges[id], now = today(), ahead = aheadOf(c, st, now, last).map(x => x.date);
  st.on = [...new Set([...(st.on || []).filter(d => d < now || d > last), ...ahead])].sort();
}
function changeDate(id, from, to) {
  const st = db.challenges[id], now = today();
  if (!st?.start || st.done) return false;
  pin(id, [from, to, now].sort().at(-1));
  if (st.on.includes(to)) return false;
  st.on = [...st.on.filter(d => d !== from || d < now), to].sort();
  return true;
}
// Why a workout can't go there, or ''
export function blocked(from, to) {
  if (to < today()) return 'That day is over';
  if (from === to) return 'It is already on that day';
  if (started(from)) return 'This workout is already started';
  if (hasItems(to) && started(to)) return 'The workout on that day is already started';
  return '';
}
// A workout goes to another day, with the challenges in it and the stretching after it. Two workouts change places.
export function moveWorkout(from, to) {
  const a = db.sessions[from], b = hasItems(to) ? db.sessions[to] : null;
  if (b && from < today()) return pushLater(from, to);                       // a missed workout never sends another one into the past
  const after = d => flowsOn(d).filter(x => x.planned && !x.done && isAfter(x.f)).map(x => x.id), fa = after(from), fb = b ? after(to) : [];
  const ca = a.chs || [], cb = b?.chs || [];
  db.sessions[to] = a;
  if (b) db.sessions[from] = b; else delete db.sessions[from];
  setAgenda(from, [...agendaOf(from).filter(x => !fa.includes(x)), ...fb]);
  setAgenda(to, [...agendaOf(to).filter(x => !fb.includes(x)), ...fa]);
  for (const id of ca) if (!cb.includes(id)) changeDate(id, from, to);
  for (const id of cb) if (!ca.includes(id)) changeDate(id, to, from);
  refreshLinks(); save();
  return [{ name: a.name, to }, ...(b ? [{ name: b.name, to: from }] : [])];
}
// Every workout from this one on goes one day later, until a day without a workout takes up the difference.
// to: where the first one goes (the next day when left out).
export function pushChain(from, to = null) {
  const next = d => { let n = addDays(d, 1); while (n < today() || (hasItems(n) && started(n))) n = addDays(n, 1); return n; }, out = [];
  for (let d = from, n = to || next(from); ; d = n, n = next(n)) { out.push({ name: db.sessions[d].name, from: d, to: n }); if (!hasItems(n)) return out; }
}
export function pushLater(from, to = null) { const L = pushChain(from, to); for (const x of [...L].reverse()) moveWorkout(x.from, x.to); return L; }
export function moveFlow(id, from, to) { setAgenda(from, agendaOf(from).filter(x => x !== id)); setAgenda(to, [...agendaOf(to), id]); save(); }
export function moveChallenge(id, from, to) {
  if (!changeDate(id, from, to)) return false;
  if (db.sessions[from]?.chs?.includes(id) && from >= today()) unlink(from, id);
  refreshLinks(); save();
  return true;
}
// Activities that are still to come
export const openActs = date => (db.activities?.[date] || []).filter(a => a.plan || date > today());
const setActs = (date, list) => { db.activities ||= {}; if (list.length) db.activities[date] = list; else delete db.activities[date]; };
export function moveAct(id, from, to) {
  const L = db.activities?.[from] || [], a = L.find(x => x.id === id);
  setActs(from, L.filter(x => x !== a)); setActs(to, [...(db.activities?.[to] || []), a]); save();
}
// Why these two days can't change places, or ''
export const noSwitch = (a, b) => (a === b ? 'This is the same day' : b < today() || a < today() ? 'That day is over' : [a, b].some(d => hasItems(d) && started(d)) ? 'A workout on these days is already started' : '');
// Two days change places with everything that is planned on them. What is already done stays where it is.
export function switchDays(a, b) {
  const flows = d => flowsOn(d).filter(x => x.planned && !x.done).map(x => x.id), chs = d => challengesOn(d).filter(x => !x.done).map(x => x.c.id);
  const S = [a, b].map(d => (hasItems(d) ? db.sessions[d] : null)), F = [a, b].map(flows), C = [a, b].map(chs), A = [a, b].map(openActs);
  [a, b].forEach((d, i) => {
    const o = 1 - i;
    if (S[o]) db.sessions[d] = S[o]; else delete db.sessions[d];
    setAgenda(d, [...agendaOf(d).filter(x => !F[i].includes(x)), ...F[o]]);
    setActs(d, [...(db.activities?.[d] || []).filter(x => !A[i].includes(x)), ...A[o]]);
  });
  // the other days of these challenges stay where they are
  for (const id of new Set(C.flat())) if (C[0].includes(id) !== C[1].includes(id)) pin(id, addDays(a > b ? a : b, 7));
  for (const id of C[0]) if (!C[1].includes(id)) changeDate(id, a, b);
  for (const id of C[1]) if (!C[0].includes(id)) changeDate(id, b, a);
  refreshLinks(); save();
}
// To undo a move
export function snapshot() {
  const from = addDays(today(), -21), keep = JSON.stringify([Object.entries(db.sessions).filter(([d]) => d >= from), db.agenda, db.challenges, db.activities || {}]);
  return () => {
    const [s, a, c, o] = JSON.parse(keep);
    for (const d of Object.keys(db.sessions)) if (d >= from) delete db.sessions[d];
    Object.assign(db.sessions, Object.fromEntries(s)); db.agenda = a; db.challenges = c; db.activities = o; save();
  };
}
