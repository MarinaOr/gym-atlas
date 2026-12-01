// Statistics for the dashboard, computed from the logged workouts (sets marked done).
import { EX, MUSCLES, GROUPS, withFocus } from './data.js';
import { db, today, addDays, parseISO, iso, e1rm } from './store.js';

const doneSets = it => it.sets.filter(s => s.done);
const weekStart = d => { const p = parseISO(d); p.setDate(p.getDate() - ((p.getDay() + 6) % 7)); return iso(p); };

// days: 28, 91, 365 or null for everything
export function stats(days) {
  const t = today();
  const from = days ? addDays(t, -days + 1) : '0000-00-00';
  const sessions = Object.entries(db.sessions)
    .filter(([d, s]) => d >= from && d <= t && s.items.some(it => doneSets(it).length))
    .sort(([a], [b]) => (a < b ? -1 : 1));

  let sets = 0, reps = 0, volume = 0;
  const cardio = { sessions: 0, minutes: 0, dist: 0, days: new Set() };
  const groupSets = {}, muscleSets = {}, exUse = {}, weekday = [0, 0, 0, 0, 0, 0, 0];
  for (const [d, s] of sessions) {
    weekday[(parseISO(d).getDay() + 6) % 7]++;
    for (const it of s.items) {
      const ds = doneSets(it);
      if (!ds.length || !EX[it.ex]) continue;
      if (EX[it.ex].rec.cardio) {
        cardio.sessions++; cardio.days.add(d);
        for (const x of ds) { cardio.minutes += x.r || 0; cardio.dist += x.w || 0; }
        continue;
      }
      const ex = withFocus(EX[it.ex], it.focus);
      sets += ds.length;
      for (const x of ds) { reps += x.r || 0; volume += (x.w || 0) * (x.r || 0); }
      for (const m of ex.pri) { muscleSets[m] = (muscleSets[m] || 0) + ds.length / ex.pri.length; const g = MUSCLES[m].group; groupSets[g] = (groupSets[g] || 0) + ds.length / ex.pri.length; }
      for (const m of ex.sec) { const g = MUSCLES[m].group; groupSets[g] = (groupSets[g] || 0) + ds.length / 6; }
      const u = exUse[it.ex] = exUse[it.ex] || { id: it.ex, sessions: 0, sets: 0, points: [] };
      u.sessions++; u.sets += ds.length;
      const top = Math.max(0, ...ds.map(x => x.w || 0));
      const best = Math.max(0, ...ds.map(x => e1rm(x.w, x.r) || 0));
      u.points.push({ date: d, top, best, reps: ds.reduce((n, x) => n + (x.r || 0), 0) });
    }
  }

  // workouts per week for the last 12 weeks
  const thisWeek = weekStart(t);
  const weeks = Array.from({ length: 12 }, (_, i) => addDays(thisWeek, -7 * (11 - i)));
  const allSessions = Object.entries(db.sessions).filter(([, s]) => s.items.some(it => doneSets(it).length)).map(([d]) => d);
  const perWeek = weeks.map(w => ({ week: w, n: allSessions.filter(d => d >= w && d < addDays(w, 7)).length }));
  // streak: consecutive weeks with at least one workout (this week counts if it has one, otherwise start from last week)
  let streak = 0;
  for (let w = allSessions.some(d => d >= thisWeek) ? thisWeek : addDays(thisWeek, -7); allSessions.some(d => d >= w && d < addDays(w, 7)); w = addDays(w, -7)) streak++;

  // progression: exercises with at least two sessions, compared first vs latest
  const progress = Object.values(exUse).filter(u => u.points.length >= 2 && u.points.some(p => p.top > 0)).map(u => {
    const pts = u.points.filter(p => p.top > 0);
    const first = pts[0], last = pts[pts.length - 1];
    return { id: u.id, first: first.top, last: last.top, change: first.top ? (last.top - first.top) / first.top : 0, best: Math.max(...pts.map(p => p.best)), points: pts };
  }).sort((a, b) => b.change - a.change);

  // personal records: sessions that beat every earlier top weight for that exercise (over all history)
  const prs = [];
  const bestSoFar = {};
  for (const [d, s] of Object.entries(db.sessions).sort(([a], [b]) => (a < b ? -1 : 1))) {
    for (const it of s.items) {
      if (EX[it.ex]?.rec.cardio) continue;
      const top = Math.max(0, ...doneSets(it).map(x => x.w || 0));
      if (!top) continue;
      if (bestSoFar[it.ex] != null && top > bestSoFar[it.ex] && d >= from) prs.push({ date: d, id: it.ex, kg: top, prev: bestSoFar[it.ex] });
      bestSoFar[it.ex] = Math.max(bestSoFar[it.ex] || 0, top);
    }
  }

  const groups = GROUPS.map(g => ({ id: g.id, name: g.name, sets: Math.round(groupSets[g.id] || 0) })).sort((a, b) => b.sets - a.sets);
  const muscles = Object.entries(muscleSets).map(([m, v]) => ({ m, sets: Math.round(v) })).sort((a, b) => b.sets - a.sets);
  const exercises = Object.values(exUse).sort((a, b) => b.sets - a.sets);
  const spanWeeks = days ? days / 7 : Math.max(1, sessions.length ? (parseISO(t) - parseISO(sessions[0][0])) / 6048e5 : 1);
  return {
    workouts: sessions.length, sets, reps, volume, streak, perWeek, weekday, groups, muscles, exercises, progress,
    cardio: { sessions: cardio.sessions, days: cardio.days.size, minutes: cardio.minutes, dist: cardio.dist },
    prs: prs.reverse(), perWeekAvg: sessions.length / Math.max(1, spanWeeks),
  };
}
