// How much to choose an exercise for a new week: favourites first, and the mix of the same and the new. The main lifts stay for
// about two months, so you can add weight; smaller exercises change after 3 to 5 weeks, one at a time. Disliked exercises
// are never in the pool (options in plangen.js). Why: SOURCES.vary in goals.js.
import { EX, withFocus } from './data.js';
import { db, addDays, likeOf } from './store.js';
import { alternatives, usable, levelOf } from './plangen.js';
import { kind } from './plancheck.js';

const nr = id => [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
export const longest = (id, big) => (big ? 8 : 3 + nr(id) % 3);        // weeks in a row
// weeks in a row, up to the week before `start`, that an exercise was in the workouts; 0 when it wasn't there last week
export function streaks(start) {
  const weeks = Array.from({ length: 9 }, (_, w) => { const a = addDays(start, -7 * (w + 1)), z = addDays(a, 6), s = new Set(); for (const [d, x] of Object.entries(db.sessions)) if (d >= a && d <= z) for (const it of x.items || []) if (!it.ch) s.add(it.ex); return s; });
  const out = {};
  for (const id of weeks[0]) { let n = 1; while (weeks[n]?.has(id)) n++; out[id] = n; }
  return out;
}
export function prefFor(start, vary = true) {
  const S = streaks(start);
  return (id, big) => {
    const like = likeOf(id) > 0 ? 2.5 : 0, n = S[id] || 0;
    if (!n) return like;
    return like || !vary || n < longest(id, big) ? Math.max(like, 2) + (big ? 0.5 : 0) : -2.5;
  };
}
// The same workouts later in the month: from the third week a few smaller exercises make room for another one that trains the
// same muscle. shape(item) gives it sets and reps. Returns new items; `was` = what it replaces.
export function varied(items, { seed = 1, maxLevel = 2, equip = null, shape = it => it, goodFor = () => 0 } = {}) {
  const small = items.map((it, i) => ({ it, i })).filter(({ it }) => !it.ch && EX[it.ex] && !EX[it.ex].rec.cardio && !kind(it).compound && likeOf(it.ex) <= 0);
  const n = Math.min(2, Math.ceil(small.length / 3)), out = items.map(it => ({ ...it })), used = new Set(items.map(it => it.ex));
  for (const { it, i } of small.sort((a, b) => nr(a.it.ex + seed) - nr(b.it.ex + seed)).slice(0, n)) {
    const k = kind(it), main = withFocus(EX[it.ex], it.focus).pri[0];
    const alt = alternatives(it, [...used], maxLevel).find(o => o.ex !== it.ex && o.pri.includes(main) && kind(o).compound === k.compound && kind(o).core === k.core && goodFor(o.ex) >= 0 && usable(EX[o.ex], equip) && levelOf(o.ex) <= maxLevel && !/\d\s*m\b/.test(EX[o.ex].reps));
    if (alt) { used.add(alt.ex); out[i] = { ...shape({ ex: alt.ex, focus: alt.focus || '' }), sets: it.sets, was: it.ex }; }
  }
  return out;
}
