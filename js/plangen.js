// Plan generator, exercise alternatives (swap) and plan resizing.
import { EXERCISES, EX, MUSCLES, GROUPS, withFocus } from './data.js';
import { LEVELS, myLevel, profileLevel, likeOf } from './store.js';
import { sameMove } from './moves.js';

// The experience an exercise asks for (0 beginner, 1 intermediate, 2 advanced). Where users set their own level in an
// exercise, it moves with it, so that it is above the profile level exactly when the exercise is too hard for them.
export const levelOf = exId => {
  const ex = EX[exId];
  return ex ? Math.min(3, Math.max(0, LEVELS.indexOf(ex.level) + profileLevel() - LEVELS.indexOf(myLevel(ex)))) : 0;
};

export const groupsOf = ms => [...new Set(ms.map(m => MUSCLES[m].group))];

// Equipment check: a bench or box is needed only in addition to the main equipment.
const AUX = ['bench', 'box'];
export function usable(ex, equip) {
  if (!equip) return true;
  const main = ex.eq.filter(e => !AUX.includes(e));
  return (!main.length || main.some(e => equip.includes(e))) && ex.eq.filter(e => AUX.includes(e)).every(e => equip.includes(e));
}

export const isCardio = id => !!EX[id]?.rec.cardio;
export const CARDIO = EXERCISES.filter(e => e.rec.cardio).map(e => e.id);

// Every strength exercise in every focus option (cardio is added separately), without the ones the user dislikes.
export function options(equip, cardio = false) {
  const out = [];
  for (const ex of EXERCISES) {
    if (!usable(ex, equip) || !!ex.rec.cardio !== cardio || likeOf(ex.id) < 0) continue;
    for (const fid of ['', ...(ex.focus?.options || []).map(o => o.id)]) {
      const d = withFocus(ex, fid);
      out.push({ ex: ex.id, focus: fid, pri: d.pri, sec: d.sec, span: groupsOf([...d.pri, ...d.sec]).length });
    }
  }
  return out;
}

function rng(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function defaultsFor(exId) {
  const r = EX[exId].reps;
  if (EX[exId].rec.cardio) return { sets: 1, reps: r.split('×').pop().trim() };
  const sets = Number(r.match(/^(\d+)\s*×/)?.[1]) || 3;
  return { sets: Math.min(sets, 4), reps: r.split('×').pop().trim() };
}

// Pick n different exercises spread over the chosen muscle groups, covering different
// muscles inside each group and putting big multi-muscle lifts first.
export function generate({ groups, n, equip = null, seed = Date.now(), exclude = [], maxLevel = 2, prefer = () => 0 }) {
  if (!groups.length) return [];
  const rnd = rng(seed);
  const all = options(equip);
  const within = all.filter(o => levelOf(o.ex) <= maxLevel);
  let pool = within;
  const used = new Set(exclude);
  const covered = {};
  const picks = [];
  const pickFor = g => {
    const gm = GROUPS.find(x => x.id === g).muscles;
    const cov = covered[g] || (covered[g] = new Set());
    let best = null, bs = -Infinity;
    for (const o of pool) {
      if (used.has(o.ex)) continue;
      const hit = o.pri.filter(m => gm.includes(m));
      if (!hit.length) continue;
      const fresh = hit.filter(m => !cov.has(m)).length;
      const spec = hit.length / o.pri.length;
      const s = fresh * 3 + spec * 2 + (cov.size === 0 ? o.span * 0.8 : 0) + rnd() * 2.5 - (EX[o.ex].level === 'Advanced' ? 0.8 : 0) + prefer(o.ex) * 2 + likeOf(o.ex) * 4;
      if (s > bs) { bs = s; best = o; }
    }
    if (best) { used.add(best.ex); best.pri.forEach(m => cov.add(m)); picks.push(best); }
    return best;
  };
  for (let i = 0; i < n; i++) pickFor(groups[i % groups.length]);
  // not enough exercises at this level: allow harder ones as a last resort
  if (picks.length < n && within.length < all.length) pool = all;
  for (let round = 0; picks.length < n && round < 6; round++) {
    for (const g of groups) { if (picks.length >= n) break; pickFor(g); }
  }
  return picks
    .map((o, i) => ({ o, i }))
    .sort((a, b) => (b.o.span >= 3) - (a.o.span >= 3) || a.i - b.i)
    .map(({ o }) => ({ ex: o.ex, focus: o.focus, ...defaultsFor(o.ex) }));
}

// Exercises that can replace an item: the same movement first (a squat for a squat), then the same main muscles,
// then the same muscle group. same: true for the same movement.
export function alternatives(item, exclude = [], maxLevel = 2) {
  const cur = withFocus(EX[item.ex], item.focus);
  const gs = groupsOf(cur.pri);
  const best = new Map();
  for (const o of options(null, isCardio(item.ex))) {
    if (o.ex === item.ex && o.focus === (item.focus || '')) continue;
    if (o.ex !== item.ex && exclude.includes(o.ex)) continue;
    const gHit = groupsOf(o.pri).filter(g => gs.includes(g)).length;
    if (!gHit) continue;
    const s = o.pri.filter(m => cur.pri.includes(m)).length * 3 + gHit * 2 +
      o.sec.filter(m => cur.sec.includes(m)).length * 0.5 - Math.abs(o.pri.length - cur.pri.length) * 0.3 -
      (levelOf(o.ex) > maxLevel ? 20 : 0) + likeOf(o.ex) * 1.5 + (sameMove(o.ex, item.ex) ? 8 : 0);
    const key = o.ex === item.ex ? o.ex + '@' + o.focus : o.ex;
    if (!best.has(key) || best.get(key).s < s) best.set(key, { ...o, s, same: sameMove(o.ex, item.ex) || o.ex === item.ex });
  }
  return [...best.values()].sort((a, b) => b.s - a.s).slice(0, 20);
}

// A plan with n exercises: shorter keeps the first ones, longer adds exercises for the same muscle groups.
// A cardio block for a plan: which machine depends on the equipment and the seed.
export function cardioItem(minutes, equip = null, seed = 1) {
  const all = CARDIO.filter(id => usable(EX[id], equip) && likeOf(id) >= 0), fav = all.filter(id => likeOf(id) > 0), list = fav.length ? fav : all;
  if (!list.length) return null;
  return { ex: list[Math.abs(seed) % list.length], focus: '', sets: 1, reps: `${minutes} min` };
}

export function resize(items, n, seed = 1, maxLevel = 2) {
  if (n <= items.length) return items.slice(0, n);
  const count = {};
  for (const it of items) for (const g of groupsOf(withFocus(EX[it.ex], it.focus).pri)) count[g] = (count[g] || 0) + 1;
  const groups = Object.keys(count).sort((a, b) => count[b] - count[a]);
  return [...items, ...generate({ groups, n: n - items.length, seed, exclude: items.map(i => i.ex), maxLevel })];
}

export const GROUP_PRESETS = [
  ['Glutes & quads', ['glutes', 'quads']],
  ['Glutes & hamstrings', ['glutes', 'hamstrings']],
  ['Lower body', ['quads', 'glutes', 'hamstrings', 'thighs', 'calves']],
  ['Upper body', ['chest', 'back', 'shoulders', 'biceps', 'triceps']],
  ['Push', ['chest', 'shoulders', 'triceps']],
  ['Pull', ['back', 'biceps']],
  ['Full body', ['quads', 'glutes', 'hamstrings', 'chest', 'back', 'shoulders', 'core']],
  ['Core', ['core']],
];
