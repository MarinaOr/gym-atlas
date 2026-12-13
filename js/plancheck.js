// Evaluates a plan (list of {ex, focus, sets, reps}) and suggests changes the user can apply.
// Every suggestion carries an `apply(items) -> newItems` function; nothing changes unless the user taps it.
import { EX, MUSCLES, withFocus } from './data.js';
import { alternatives, defaultsFor, levelOf, groupsOf, cardioItem } from './plangen.js';
import { likeOf } from './store.js';
import { workoutTime, fmtRange } from './timing.js';
import { SOURCES, WAIST_BEST, coreFit, cardioMax } from './goals.js';
import { cardioFactor } from './cardio.js';
import { routine } from './mobility.js';
import { flowStretch, AREA_NAME } from './flows.js';
const cardioOf = it => !!EX[it.ex]?.rec.cardio;

const full = it => withFocus(EX[it.ex], it.focus);
const groupsIn = ms => new Set(ms.map(m => MUSCLES[m].group));
const name = it => EX[it.ex].name;
const item = (ex, focus = '') => ({ ex, focus, ...defaultsFor(ex) });

// Single-joint moves, even when several muscles help (face pulls, flyes, raises, curls...).
const ISOLATION = new Set(['face-pull', 'reverse-pec-deck', 'db-reverse-fly', 'pec-deck', 'db-fly', 'cable-crossover', 'lateral-raise',
  'machine-lateral-raise', 'cable-lateral-raise', 'front-raise', 'bb-curl', 'hammer-curl', 'preacher-curl', 'cable-curl', 'triceps-pushdown',
  'overhead-extension', 'cable-overhead-extension', 'skull-crusher', 'leg-extension', 'lying-leg-curl', 'seated-leg-curl', 'cable-kickback',
  'glute-kickback-machine', 'hip-abduction', 'hip-adduction', 'cable-hip-abduction', 'side-lying-abduction', 'band-walk', 'donkey-kick',
  'standing-calf-raise', 'seated-calf-raise', 'shrug', 'straight-arm-pulldown']);

// Big lifts that stay big lifts in an option with fewer muscles (hip thrust for hamstrings, close pulldown...).
const MULTI = new Set(['hip-thrust', 'step-up', 'hack-squat', 'lat-pulldown', 'glute-bridge']);

// Multi-joint exercises that use several big muscle groups go first.
export function kind(it) {
  const d = full(it);
  const span = groupsOf([...d.pri, ...d.sec]).length;
  const priG = groupsIn(d.pri);
  const core = [...priG].every(g => g === 'core');
  const calves = [...priG].every(g => g === 'calves');
  const lowBackIso = d.pri.includes('lower_back') && span <= 3 && !EX[it.ex].eq.includes('barbell');
  const iso = ISOLATION.has(it.ex);
  const compound = (span >= 3 || MULTI.has(it.ex)) && !core && !calves && !iso;
  return { span, core, calves, compound, lowBackIso, isolation: (iso || span <= 2) && !compound && !core && !calves };
}
// Higher = should come earlier.
function priority(it) {
  const k = kind(it), eq = EX[it.ex].eq;
  let p = 0;
  if (k.compound) p += 4;
  if (eq.includes('barbell')) p += 2;
  else if (eq.includes('dumbbell') || eq.includes('kettlebell')) p += 1;
  p += levelOf(it.ex) * 0.6;
  p += Math.min(k.span, 5) * 0.3;
  if (k.isolation) p -= 2;
  if (k.lowBackIso) p -= 2;
  if (k.calves) p -= 4;
  if (k.core) p -= 5;
  return p;
}
// boost(item): extra priority, e.g. for the areas the user wants to grow
export function bestOrder(items, boost = () => 0) {
  return items.map((it, i) => ({ it, i, p: priority(it) + boost(it) })).sort((a, b) => b.p - a.p || a.i - b.i).map(x => x.it);
}

// Sets per muscle, counted for primary muscles (helpers count a third).
function setsPer(items) {
  const m = {};
  for (const it of items) {
    const d = full(it);
    d.pri.forEach(x => { m[x] = (m[x] || 0) + it.sets; });
    d.sec.forEach(x => { m[x] = (m[x] || 0) + it.sets / 3; });
  }
  return m;
}
const sum = (m, keys) => keys.reduce((s, k) => s + (m[k] || 0), 0);

// First exercise (within the user's level and not already in the plan) that targets a muscle.
function pickFor(muscles, items, maxLevel, prefer = []) {
  const used = new Set(items.map(i => i.ex));
  const fine = id => !used.has(id) && levelOf(id) <= maxLevel && likeOf(id) >= 0;
  for (const ex of Object.values(EX)) if (likeOf(ex.id) > 0 && fine(ex.id) && ex.pri.some(m => muscles.includes(m))) return item(ex.id);
  for (const id of prefer) if (EX[id] && fine(id)) return item(id);
  for (const ex of Object.values(EX)) {
    if (!fine(ex.id)) continue;
    if (ex.pri.some(m => muscles.includes(m))) return item(ex.id);
    const f = ex.focus?.options.find(o => o.pri.some(m => muscles.includes(m)));
    if (f) return item(ex.id, f.id);
  }
  return null;
}
function similarAlt(it, items, maxLevel, extra = () => true) {
  const k = kind(it), pri = full(it).pri;
  return alternatives(it, items.map(x => x.ex), maxLevel).find(o => levelOf(o.ex) <= maxLevel && o.pri.some(m => pri.includes(m) && m !== 'lower_back') &&
    kind({ ex: o.ex, focus: o.focus }).compound === k.compound && extra(o));
}
function insertBest(items, it) {
  const p = priority(it);
  const out = items.map(x => ({ ...x }));
  const at = out.findIndex(x => priority(x) < p - 0.5);
  out.splice(at < 0 ? out.length : at, 0, it);
  return out;
}
function replaceAt(items, i, repl) {
  const out = items.map(x => ({ ...x }));
  out[i] = { ...repl, sets: items[i].sets };
  return out;
}

export function evaluate(items, maxLevel = 2) {
  const F = [];
  const good = t => F.push({ type: 'good', title: t });
  const all = items.filter(it => EX[it.ex]);
  // Cardio is checked on its own; the strength rules see only the strength exercises. A suggested change
  // works on those, and the cardio goes back where it was (before or after the strength work).
  const firstLift = all.findIndex(it => !cardioOf(it));
  const cardioBefore = all.filter((it, i) => cardioOf(it) && (firstLift < 0 || i < firstLift));
  const cardioAfter = all.filter((it, i) => cardioOf(it) && firstLift >= 0 && i > firstLift);
  const withCardio = apply => xs => { const lift = xs.filter(it => !cardioOf(it)); return [...xs.filter(it => cardioOf(it) && cardioBefore.includes(it)), ...apply(lift), ...xs.filter(it => cardioOf(it) && !cardioBefore.includes(it))]; };
  const add = (type, title, text, action) => F.push({ type, title, text, action: action && action.apply ? { ...action, apply: withCardio(action.apply) } : action });
  items = all.filter(it => !cardioOf(it));
  const n = items.length;
  const totalSets = items.reduce((s, it) => s + (Array.isArray(it.sets) ? it.sets.length : Number(it.sets) || 0), 0);
  const tm = workoutTime(all);
  const minutes = fmtRange(tm.lo, tm.hi);
  const longFirst = cardioBefore.find(it => (Number(String(it.reps).match(/\d+/)?.[0]) || 0) > 15);
  if (longFirst && n) {
    F.push({ type: 'warn', title: `Long cardio before lifting`, text: 'More than 15 minutes of cardio first tires your legs and lowers your strength. Keep 5–10 minutes as a warm-up, or move it to the end.',
      action: { label: 'Move the cardio to the end', apply: xs => [...xs.filter(it => !cardioBefore.includes(it)), ...cardioBefore] } });
  } else if (cardioAfter.length && n) good('Cardio after the strength work: the right order.');
  if (!n && all.length) return { score: 100, label: 'Cardio', minutes, sets: 0, findings: [{ type: 'good', title: `Cardio session, about ${minutes}.` }] };
  if (!n) return { score: 0, label: 'Empty', minutes: 0, findings: [{ type: 'warn', title: 'This plan has no exercises yet.' }] };

  // ---- duplicates
  const seen = new Map();
  items.forEach((it, i) => {
    const key = it.ex + '@' + (it.focus || '');
    if (seen.has(key)) {
      add('warn', `${name(it)} is in the plan twice`, 'Doing the same exercise twice adds fatigue without a new stimulus.',
        { label: 'Remove the second one', apply: xs => xs.filter((_, j) => j !== i) });
    } else seen.set(key, i);
  });

  // ---- order
  const ideal = bestOrder(items);
  const pr = items.map(priority);
  let worst = null;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const gap = pr[j] - pr[i];
    const clear = (kind(items[i]).isolation && kind(items[j]).compound && gap >= 2) || gap >= 3.5;
    if (clear && (!worst || gap > worst.gap)) worst = { i, j, gap };
  }
  const coreEarly = items.findIndex((it, i) => kind(it).core && items.slice(i + 1).some(x => kind(x).compound));
  if (coreEarly >= 0) {
    add('warn', `Move ${name(items[coreEarly])} to the end`, 'Core exercises tire the muscles that protect your spine during the big lifts that come after them.',
      { label: 'Reorder the plan', apply: xs => bestOrder(xs) });
  } else if (worst) {
    const a = items[worst.i], b = items[worst.j];
    add('warn', `Do ${name(b)} before ${name(a)}`,
      `${name(b)} is a bigger, more demanding lift. Doing it first, while you're fresh, lets you lift more and move with better technique; ${kind(a).isolation ? 'isolation exercises work best at the end' : 'lighter work fits better afterwards'}.`,
      { label: 'Reorder the plan', apply: xs => bestOrder(xs) });
  } else if (n > 1) good('Big compound lifts come first and isolation work comes later.');

  // ---- balance
  const S = setsPer(items);
  const push = sum(S, ['chest_upper', 'chest_mid', 'chest_lower', 'delt_front', 'triceps_lat', 'triceps_long']);
  const pull = sum(S, ['lats', 'traps_mid', 'delt_rear', 'biceps']);
  if (push >= 8 && pull < push / 3) {
    const pick = pickFor(['delt_rear', 'traps_mid'], items, maxLevel, ['face-pull', 'seated-cable-row', 'reverse-pec-deck', 'db-row']);
    add('warn', 'Lots of pushing, very little pulling',
      'Balancing presses with rows or rear-shoulder work keeps the shoulders healthy and posture upright.',
      pick && { label: `Add ${EX[pick.ex].name}`, apply: xs => insertBest(xs, pick) });
  } else if (pull >= 8 && push < pull / 3 && push > 0) {
    add('info', 'Mostly pulling', 'That is fine for a pull day. On other days, make sure you train pushing as well.');
  } else if (push >= 6 && pull >= 6) good('Pushing and pulling are balanced.');

  const quads = sum(S, ['quad_rf', 'quad_vl', 'quad_vm']), hams = sum(S, ['hams_bf', 'hams_st']);
  if (quads >= 8 && hams < 2) {
    const pick = pickFor(['hams_bf', 'hams_st'], items, maxLevel, maxLevel >= 1 ? ['rdl', 'lying-leg-curl'] : ['lying-leg-curl', 'seated-leg-curl']);
    add('warn', 'Quads without hamstrings',
      'Training the back of the thigh too keeps the knee balanced and lowers the risk of hamstring strains.',
      pick && { label: `Add ${EX[pick.ex].name}`, apply: xs => insertBest(xs, pick) });
  } else if (quads >= 6 && hams >= 4) good('Front and back of the thigh are both trained.');

  // ---- coverage inside a muscle group that gets a lot of work
  const COVER = [
    [['chest_upper', 'chest_mid', 'chest_lower'], ['chest_upper'], 'upper chest', ['incline-db-press']],
    [['delt_front', 'delt_side', 'delt_rear'], ['delt_side'], 'side shoulders', ['lateral-raise', 'machine-lateral-raise']],
    [['lats', 'traps_mid'], ['lats'], 'lats', ['lat-pulldown']],
    [['lats', 'traps_mid'], ['traps_mid'], 'mid back', ['seated-cable-row', 'machine-row']],
    [['glute_max', 'glute_med'], ['glute_med'], 'upper / side glutes', ['hip-abduction', 'cable-hip-abduction', 'band-walk']],
  ];
  for (const [groupMs, need, label, prefer] of COVER) {
    const groupSets = items.filter(it => full(it).pri.some(m => groupMs.includes(m))).reduce((s, it) => s + it.sets, 0);
    if (groupSets >= 8 && !items.some(it => full(it).pri.some(m => need.includes(m)))) {
      const pick = pickFor(need, items, maxLevel, prefer);
      add('info', `Nothing targets the ${label}`, `The plan trains this area a lot but no exercise focuses on the ${label}. Adding one gives a more complete, rounder result.`,
        pick && { label: `Add ${EX[pick.ex].name}${pick.focus ? ` (${pick.focus} focus)` : ''}`, apply: xs => insertBest(xs, pick) });
    }
  }

  // ---- redundancy: three or more exercises with nearly the same main muscles
  const sig = it => [...full(it).pri].sort().join(',');
  const bySig = {};
  items.forEach((it, i) => { (bySig[sig(it)] = bySig[sig(it)] || []).push(i); });
  for (const idx of Object.values(bySig)) {
    if (idx.length < 3 || new Set(idx.map(i => kind(items[i]).compound)).size > 1) continue;
    const last = idx[idx.length - 1], it = items[last];
    const alt = alternatives(it, items.map(x => x.ex), maxLevel).find(o => o.pri.join() !== full(it).pri.join() && levelOf(o.ex) <= maxLevel);
    add('info', `${idx.length} exercises do almost the same job`,
      `${idx.map(i => name(items[i])).join(', ')} all target the same muscles. Swapping one for a different angle trains the muscle more completely.`,
      alt && { label: `Swap ${name(it)} for ${EX[alt.ex].name}`, apply: xs => replaceAt(xs, last, item(alt.ex, alt.focus)) });
  }

  // ---- lower-back fatigue
  const heavyBack = items.map((it, i) => ({ it, i })).filter(({ it }) => {
    const d = full(it), eq = EX[it.ex].eq;
    return d.pri.includes('lower_back') || (eq.includes('barbell') && d.sec.includes('lower_back') && levelOf(it.ex) >= 1);
  });
  if (heavyBack.length >= 3) {
    const { it, i } = heavyBack[heavyBack.length - 1];
    const alt = similarAlt(it, items, maxLevel, o => EX[o.ex].eq.some(q => q === 'machine' || q === 'cable') && !o.pri.includes('lower_back') && !o.sec.includes('lower_back'));
    add('warn', 'A lot of load on the lower back',
      `${heavyBack.map(x => name(x.it)).join(', ')} all load the lower back. Its endurance runs out before the bigger muscles do, so form suffers on the later ones.`,
      alt ? { label: `Swap ${name(it)} for ${EX[alt.ex].name}`, apply: xs => replaceAt(xs, i, item(alt.ex, alt.focus)) }
        : { label: `Remove ${name(it)}`, apply: xs => xs.filter((_, j) => j !== i) });
  }

  // ---- level
  items.forEach((it, i) => {
    if (levelOf(it.ex) <= maxLevel) return;
    const alt = similarAlt(it, items, maxLevel);
    add('info', `${name(it)} is above your level`, `It is a ${EX[it.ex].level === 'Advanced' ? 'hard' : 'medium-hard'} exercise to learn. An easier exercise for the same muscles lets you train them hard with less technique risk.`,
      alt && { label: `Swap for ${EX[alt.ex].name}`, apply: xs => replaceAt(xs, i, item(alt.ex, alt.focus)) });
  });

  // ---- length
  if (totalSets < 9) {
    add('info', 'Short session', `${totalSets} sets in total (about ${minutes}). Fine for a quick day; for steady progress most sessions have 12–25 working sets.`);
  } else if (totalSets > 28 || n > 9) {
    // drop the exercise that adds least: an isolation move for the most-trained muscle
    const counts = setsPer(items);
    let drop = -1, dropScore = -Infinity;
    items.forEach((it, i) => {
      const k = kind(it);
      const s = (k.isolation ? 2 : 0) + Math.max(...full(it).pri.map(m => counts[m] || 0)) / 10 - priority(it) / 5;
      if (s > dropScore) { dropScore = s; drop = i; }
    });
    add('warn', 'Very long session', `${totalSets} sets (about ${minutes}). Quality usually drops after roughly an hour of hard training.`,
      drop >= 0 && { label: `Remove ${name(items[drop])}`, apply: xs => xs.filter((_, j) => j !== drop) });
  } else good(`Good length: ${totalSets} sets, about ${minutes}.`);

  const penalty = F.reduce((s, f) => s + (f.type === 'warn' ? 14 : f.type === 'info' ? 6 : 0), 0);
  const score = Math.max(0, Math.min(100, 100 - penalty));
  const label = score >= 85 ? 'Excellent' : score >= 70 ? 'Good' : score >= 50 ? 'Could be better' : 'Needs work';
  F.sort((a, b) => ({ warn: 0, info: 1, good: 2 }[a.type] - { warn: 0, info: 1, good: 2 }[b.type]));
  return { score, label, minutes, sets: totalSets, findings: F };
}

// ---------------- weekly check ----------------
// days: [{ date, label, done, items: [{ex, focus, sets(number), reps}] }] for one week (Mon..Sun).
// A day can also carry act: what activities outside the plans add ({ any, strong, cardio, sets, names }, see energy.js).
// opts: { T: targetsFor(profile), maxLevel, dayLabel, today }
// Suggestions never change the past: they only touch days from today on that are not finished.
// They return an action descriptor the app carries out:
//   { type: 'move', from, to } | { type: 'add', date, ex, focus, sets?, reps? } | { type: 'plan' } (open the week planner)
export const MAIN = ['glutes', 'quads', 'hamstrings', 'chest', 'back', 'shoulders'];
export const GROUP_MUSCLES = {};
for (const [m, v] of Object.entries(MUSCLES)) if (m !== 'lower_back') (GROUP_MUSCLES[v.group] = GROUP_MUSCLES[v.group] || []).push(m);
export const GROUP_NAME = { glutes: 'Glutes', quads: 'Quads', hamstrings: 'Hamstrings', chest: 'Chest', back: 'Back', shoulders: 'Shoulders', core: 'Core', thighs: 'Inner & outer thigh', calves: 'Calves', biceps: 'Biceps', triceps: 'Triceps' };
const LOWER_G = new Set(['glutes', 'quads', 'hamstrings', 'thighs', 'calves']);
// Sets per muscle group, counted the way the volume studies do (Pelland et al.): a set counts fully for
// every group among the exercise's main muscles, and half for groups that only help. The lower back is
// kept apart from "back" (lats and upper back), which is what the volume studies measured.
const wkGroup = m => (m === 'lower_back' ? 'lowerback' : MUSCLES[m].group);
// direct: for the core, count only core exercises and not the lifts where it just helps (a goal with core work of its own)
export function groupCredit(ex, focus, direct = false) {
  const d = withFocus(EX[ex], focus), c = {};
  for (const m of d.sec) if (!direct || wkGroup(m) !== 'core') c[wkGroup(m)] = 0.5;
  for (const m of d.pri) c[wkGroup(m)] = 1;
  return c;
}
// The sets of a challenge stop well before the limit (about half to 80% of your best), so they count for half
export const CH_SET = 0.5;
export const directCore = T => !!T?.groups?.core?.first;
export function groupSets(items, direct = false) {
  const g = {};
  for (const it of items) for (const [x, k] of Object.entries(groupCredit(it.ex, it.focus, direct))) g[x] = (g[x] || 0) + it.sets * k * (it.ch ? CH_SET : 1);
  return g;
}
// a vigorous level counts double, as in the WHO guideline (cardio.js)
export const cardioMinutes = items => items.filter(cardioOf).reduce((s, it) => s + (Number(String(it.reps).match(/\d+/)?.[0]) || 0) * Math.max(1, it.sets || 1) * cardioFactor(it), 0);

// Whether an exercise is mainly a push (presses, dips) or a pull (rows, pulldowns, curls), by its main muscles.
const PUSH_M = ['chest_upper', 'chest_mid', 'chest_lower', 'delt_front', 'triceps_lat', 'triceps_long'], PULL_M = ['lats', 'traps_mid', 'delt_rear', 'biceps'];
export function pushPull(it) {
  const pri = withFocus(EX[it.ex], it.focus).pri;
  const a = pri.filter(m => PUSH_M.includes(m)).length, b = pri.filter(m => PULL_M.includes(m)).length;
  return a > b ? 'push' : b > a ? 'pull' : '';
}

export function evaluateWeek(days, { T, maxLevel = 2, dayLabel = d => d, today = '0000-00-00' }) {
  const G = T.G, has = id => T.goals.includes(id);
  const editable = d => d.date >= today && !d.done;
  days = days.map(d => ({ ...d, items: d.items.filter(it => EX[it.ex]) }));
  const cardioMin = days.reduce((s, d) => s + cardioMinutes(d.items), 0);
  const actCardio = days.reduce((s, d) => s + (d.act?.cardio || 0), 0);
  days = days.map(d => ({ ...d, lift: d.items.filter(it => !cardioOf(it)) }));
  const F = [];
  const seenActions = new Set();
  const add = (type, title, text, action, src) => {
    const key = action ? JSON.stringify(action.action) : null;
    if (key && seenActions.has(key)) action = null;   // one button per change
    if (key) seenActions.add(key);
    F.push({ type, title, text, action, src: src && SOURCES[src] });
  };
  const good = (t, src) => add('good', t, '', null, src);
  const tip = (t, text, src) => add('tip', t, text, null, src);
  const train = days.filter(d => d.items.length || d.act?.any);
  const lift = days.filter(d => d.lift.length);
  // strength days: workouts from the app, and classes with enough strength work
  const strong = days.filter(d => d.lift.length || d.act?.strong).length;
  // free days from today on, on the user's training days first
  const openDays = days.filter(d => d.date >= today && !d.items.length && !d.act?.strong);
  const planAction = openDays.length ? { label: 'Plan the rest of the week', action: { type: 'plan' } } : null;
  const intended = T.days.length, only = Math.min(T.cardioN || 0, cardioMax(intended), days.filter(d => !d.lift.length && !d.act?.strong && cardioMinutes(d.items) + (d.act?.cardio || 0) >= 20).length);      // training days you keep for cardio only
  const ofCardio = only ? ` and ${only} cardio day${only > 1 ? 's' : ''}` : '';

  if (!train.length) {
    const skipped = days.filter(d => d.missed);
    if (skipped.length) tip(`Not counted: ${skipped.map(d => `${d.label} (${dayLabel(d.date)})`).join(', ')}`, 'These past workouts have no sets ticked off. If you did one, open that day and tick your sets or tap "Finish workout", and it counts.');
    add('info', skipped.length ? 'No workouts done or planned this week.' : 'No workouts planned this week.', `Your profile says ${intended} training day${intended === 1 ? '' : 's'} a week.`, planAction);
    return { score: 0, label: 'Nothing planned', sessions: 0, cardio: 0, findings: F };
  }

  const perDay = days.map(d => {
    const g = groupSets(d.lift, directCore(T));
    for (const [k, v] of Object.entries(d.act?.sets || {})) g[k] = (g[k] || 0) + v;
    return { ...d, g };
  });
  const week = {};
  perDay.forEach(d => Object.entries(d.g).forEach(([k, v]) => { week[k] = (week[k] || 0) + v; }));
  const daysWith = g => perDay.filter(d => (d.g[g] || 0) >= 2 || d.act?.sets?.[g]).length;

  // ---- how many days
  if (strong < G.minDays) {
    add('warn', `${strong || 'No'} strength day${strong === 1 ? '' : 's'} this week`,
      `For "${G.label.toLowerCase()}" plan at least ${G.minDays} days of strength training${has('lose') ? ', so the weight you lose comes from fat and not muscle' : ''}.`, planAction, has('lose') ? 'aerobicfat' : 'who');
  } else if (strong + only < intended) {
    add('info', `${strong + only} of your ${intended} training days planned`, 'Your profile says how many days you want to train. Fill the free days with a plan built for your goal.', planAction);
  } else good(strong + only === intended ? `${strong} strength day${strong === 1 ? '' : 's'}${ofCardio}, matching your profile.` : `${strong} strength days${ofCardio}, more than the ${intended} in your profile.`, T.base.join() === 'health' ? 'who' : 'acsm');
  // cardio-only days count as active rest
  const maxDays = [4, 5, 6][T.level];
  if (strong === 7) add('warn', 'No rest day', 'Muscles adapt while they recover. Plan at least one or two days without strength training.', null, 'acsm');
  else if (strong > maxDays) add('info', `${strong} strength days for a${T.level ? 'n' : ''} ${['beginner', 'intermediate', 'advanced'][T.level]}`, `The ACSM suggests ${['2–3', '3–4', '4–6'][T.level]} days at your level; more days mostly add fatigue until you have more experience.`, null, 'acsm');

  // ---- recovery: the same group trained hard on two days in a row
  let flagged = 0;
  for (let i = 0; i < 6 && flagged < 2; i++) {
    const a = perDay[i], b = perDay[i + 1];
    if (!a.lift.length || !b.lift.length) continue;
    const both = MAIN.filter(g => (a.g[g] || 0) >= 6 && (b.g[g] || 0) >= 6);
    if (!both.length) continue;
    flagged++;
    let to = null;
    if (editable(b)) {
      // a free day from today on whose neighbours don't train those groups hard
      const free = perDay.map((d, j) => ({ d, j })).filter(({ d, j }) => !d.items.length && !d.act?.any && d.date >= today && j !== i + 1 &&
        both.every(g => ![j - 1, j + 1].some(k => k >= 0 && k < 7 && k !== i + 1 && (perDay[k].g[g] || 0) >= 6)));
      to = free.sort((x, y) => Math.abs(x.j - (i + 1)) - Math.abs(y.j - (i + 1)))[0];
    }
    const past = !editable(b);
    add('warn', `${both.map(g => GROUP_NAME[g]).join(' & ')} on two days in a row`,
      `${dayLabel(a.date)} and ${dayLabel(b.date)} both train ${both.map(g => GROUP_NAME[g].toLowerCase()).join(' and ')} hard. Muscles need about 48 hours before they are trained hard again.${past ? ' Keep a day between them next week.' : ''}`,
      to && { label: `Move ${b.label} to ${dayLabel(to.d.date)}`, action: { type: 'move', from: b.date, to: to.d.date } }, 'acsm');
  }
  if (!flagged && lift.length > 1) good('Every muscle group gets about 48 hours to recover.', 'acsm');

  // ---- volume and frequency per main group, from the goal
  const volSrc = G.sets[0] < 8 ? 'maintain' : 'volume';
  const missing = [], low = [], once = [], tooMuch = [];
  const tg = g => T.groups?.[g] || { level: 'goal', lo: G.sets[0], hi: G.sets[1], freq: G.freq };
  // the main groups, plus the smaller areas the user wants to grow
  const checked = [...MAIN, ...['thighs', 'calves', 'biceps', 'triceps', 'core'].filter(g => tg(g).level === 'grow' || (g === 'core' && tg(g).lo > 0))];
  for (const g of checked) {
    const sets = week[g] || 0, freq = daysWith(g), t = tg(g);
    if (MAIN.includes(g) && sets < 2 && !freq) missing.push(g);
    else if (sets < t.lo) low.push([g, sets, t.lo]);
    else if (t.level === 'keep' && sets > t.hi + 4) tooMuch.push([g, sets]);
    else if (sets > t.hi + 6) add('info', `Very high volume for ${GROUP_NAME[g].toLowerCase()}`, `About ${Math.round(sets)} sets this week. Past roughly ${t.hi} sets, extra sets add more fatigue than results.`, null, 'volume2');
    if (sets >= 2 && t.freq >= 2 && freq < t.freq && sets >= 6) once.push(g);
  }
  if (tooMuch.length) add('info', `More than you need to keep: ${tooMuch.map(([g, n]) => `${GROUP_NAME[g].toLowerCase()} ${Math.round(n)}`).join(', ')} sets`,
    `You set ${tooMuch.map(([g]) => GROUP_NAME[g].toLowerCase()).join(' and ')} to Keep: ${tg(tooMuch[0][0]).lo}–${tg(tooMuch[0][0]).hi} hard sets a week keep ${tooMuch.length > 1 ? 'them' : 'it'}. Extra sets add fatigue and can make ${tooMuch.length > 1 ? 'them' : 'it'} grow. Swap one exercise for one that trains your other areas.`, null, 'maintain');
  function suggestAdd(g, prefer) {
    const lower = LOWER_G.has(g);
    // a training day from today on: same half of the body first, then the shortest session
    const day = lift.filter(editable).sort((a, b) => {
      const fit = d => d.lift.filter(it => [...groupsIn(full(it).pri)].some(x => LOWER_G.has(x) === lower)).length;
      return fit(b) - fit(a) || a.lift.reduce((s, x) => s + x.sets, 0) - b.lift.reduce((s, x) => s + x.sets, 0);
    })[0];
    const pick = pickFor(GROUP_MUSCLES[g], days.flatMap(d => d.lift), maxLevel, prefer);
    return day && pick && { label: `Add ${EX[pick.ex].name} to ${dayLabel(day.date)}`, action: { type: 'add', date: day.date, ex: pick.ex, focus: pick.focus } };
  }
  if (missing.length) {
    add(missing.length >= 2 ? 'warn' : 'info', `Not trained this week: ${missing.map(x => GROUP_NAME[x].toLowerCase()).join(', ')}`,
      'The guidelines call for strength work for every major muscle group each week.', suggestAdd(missing[0]) || planAction, 'who');
  }
  if (low.length) {
    const [g, sets, want] = low.sort((a, b) => a[1] / a[2] - b[1] / b[2])[0];
    const names = low.map(([x, s]) => `${GROUP_NAME[x].toLowerCase()} ${Math.round(s)}`).join(', ');
    const why = low.map(([x, , w]) => `${GROUP_NAME[x].toLowerCase()} ${w}+${tg(x).level === 'grow' ? ' (to grow)' : tg(x).level === 'keep' ? ' (to keep)' : ''}`).join(', ');
    const growLow = low.some(([x]) => tg(x).level === 'grow');
    add((low.length >= 3 && sets < want / 2) || (growLow && sets < want * 0.6) ? 'warn' : 'info', `Below your goal's volume: ${names} sets`,
      `For "${G.label.toLowerCase()}" and your area goals, aim for ${why} hard sets a week. Add an exercise or a set to the exercises you have.`,
      suggestAdd(g, g === 'core' && has('waist') ? WAIST_BEST : undefined), growLow ? 'volume2' : volSrc);
  } else if (!missing.length) good(`Every muscle group reaches its weekly sets${T.grow?.length ? ', including the areas you want to grow' : ''}.`, T.grow?.length ? 'volume2' : volSrc);
  if (once.length) add('info', `Only once a week: ${once.map(g => GROUP_NAME[g].toLowerCase()).join(', ')}`,
    'Splitting the same sets over two days makes it easier to do them all well and usually gives better results.', null, 'freq');
  if ((week.core || 0) < 2 && lift.length >= 2) {
    add('info', 'No core work this week', 'A few sets of planks, crunches or leg raises once or twice a week round out the plan.', suggestAdd('core', ['plank', 'dead-bug', 'crunch']), 'who');
  }
  const sides = has('waist') ? lift.flatMap(d => d.items.filter(it => coreFit(T.goals, it.ex) < -1).map(it => [d, it])) : [];
  if (sides.length) {
    add('info', `${name(sides[0][1])} doesn't fit a waist goal well`, 'Heavy side bends can make the side muscles bigger, and that can\'t make the waist narrower. Choose an exercise that keeps the trunk steady, or use a light weight and 15–20 reps.', null, 'balance');
  }

  // ---- cardio
  const totalCardio = cardioMin + actCardio + T.otherCardio;
  const parts = [[cardioMin, 'in workouts'], [actCardio, 'from activities'], [T.otherCardio, 'from your profile']].filter(x => x[0]);
  const other = parts.length > 1 || actCardio || T.otherCardio ? ` (${parts.map(([n, t]) => `${n} ${t}`).join(' + ')})` : '';
  const cardioDay = lift.filter(editable).sort((a, b) => cardioMinutes(a.items) - cardioMinutes(b.items))[0] || null;
  const cardioAction = minutes => cardioDay && (c => c && { label: `Add ${minutes} min of ${EX[c.ex].name.toLowerCase()} to ${dayLabel(cardioDay.date)}`, action: { type: 'add', date: cardioDay.date, ex: c.ex, focus: '', sets: 1, reps: `${minutes} min` } })(cardioItem(minutes, null, cardioDay.date.length + Number(cardioDay.date.slice(-2))));
  const cSrc = has('lose') ? 'weightloss' : 'who';
  if (G.cardioMust) {
    if (totalCardio < G.cardio[0]) {
      const need = Math.min(40, Math.max(15, Math.ceil((G.cardio[0] - totalCardio) / Math.max(1, lift.filter(editable).length || 1) / 5) * 5));
      add(totalCardio < G.cardio[0] / 2 ? 'warn' : 'info', `${totalCardio} min of cardio this week${other}`,
        has('lose') ? `For weight loss aim for at least ${G.cardio[0]} min a week, ideally more than ${G.cardio[1]}. Cardio burns more fat than lifting alone; diet still matters most.`
          : `Aim for at least ${G.cardio[0]} min a week of moderate cardio (brisk walking counts). You can add it after your strength work.`, cardioAction(need), cSrc);
    } else if (totalCardio < G.cardio[1]) add('good', `${totalCardio} min of cardio${other}: enough. ${G.cardio[1]}+ min gives more.`, '', null, cSrc);
    else good(`${totalCardio} min of cardio${other}.`, cSrc);
  } else if (totalCardio < G.cardio[0]) {
    tip(`${totalCardio} min of cardio this week`, `Not needed to build muscle, and it doesn't hold back growth. For heart health the guideline is ${G.cardio[0]} min a week; walking counts.`, 'concurrent');
  }

  const missed = days.filter(d => d.missed);
  if (missed.length) tip(`Not counted: ${missed.map(d => `${d.label} (${dayLabel(d.date)})`).join(', ')}`, 'These past workouts have no sets ticked off. If you did one, open that day and tick your sets or tap "Finish workout", and it counts.');
  const acts = days.filter(d => d.act?.any);
  if (acts.length) good(`Also counted: ${acts.map(d => `${d.act.names.join(', ')} (${dayLabel(d.date)})`).join(', ')}.`);

  // ---- flexibility and positions
  if (has('flex')) {
    const M = { legs: 0, hips: 0, spine: 0, shoulders: 0 };
    for (const d of days) {
      for (const [a, v] of Object.entries(d.act?.stretch || {})) if (a in M) M[a] += v;
      if (d.lift.length && d.date >= today && !d.done && !d.act?.after) for (const [a, v] of Object.entries(flowStretch({ moves: routine(d.items, 'stretch').map(m => m.id) }))) if (a in M) M[a] += v;
    }
    const low = Object.entries(M).filter(([, v]) => v < 5), total = Object.values(M).reduce((a, b) => a + b, 0);
    const list = Object.entries(M).map(([a, v]) => `${AREA_NAME[a].toLowerCase()} ${Math.round(v)} min`).join(', ');
    if (total < 12) add('info', 'Little stretching for your flexibility goal', `This week: ${list}. The first minutes bring the most, and about 10 a week for an area is enough. Add a yoga session or the 10 minutes after your workouts.`, planAction, 'flex');
    else if (low.length) tip(`Stretching: ${list}`, `About 10 minutes a week for an area is enough. If you want more for ${low.map(([a]) => AREA_NAME[a].toLowerCase()).join(' and ')}, add a short routine on any day.`, 'flex');
    else good(`Stretching: ${list}.`, 'flex');
  }
  if (has('skill')) {
    const n = days.filter(d => d.act?.poses?.length).length;
    if (n >= 3) good(`You practise your positions on ${n} days.`, 'practise');
    else add('info', n ? `Only ${n} day${n > 1 ? 's' : ''} of practice for your positions` : 'No practice for your positions', 'Short and often works best: 3 or more days a week, 10 minutes each. After a workout you are already warm.', planAction, 'practise');
  }

  // ---- balance across the week
  const all = days.flatMap(d => d.lift);
  const S = setsPer(all);
  let push = 0, pull = 0;
  for (const it of all) { const pp = pushPull(it), n = it.sets * (it.ch ? CH_SET : 1); if (pp === 'push') push += n; else if (pp === 'pull') pull += n; }
  push = Math.round(push); pull = Math.round(pull);
  if (push >= 8 && pull < push * 0.6) {
    const day = lift.filter(editable).sort((a, b) => (groupSets(b.lift).chest || 0) - (groupSets(a.lift).chest || 0))[0];
    const pick = pickFor(['traps_mid', 'delt_rear', 'lats'], all, maxLevel, ['seated-cable-row', 'face-pull', 'lat-pulldown']);
    add('warn', 'More pushing than pulling this week', `${push} sets of pressing and ${pull} of pulling. Roughly as much rowing and pulling as pressing keeps the shoulders healthy.`,
      day && pick && { label: `Add ${EX[pick.ex].name} to ${dayLabel(day.date)}`, action: { type: 'add', date: day.date, ex: pick.ex, focus: pick.focus } }, 'balance');
  } else if (push >= 6 && pull >= 6) good('Pushing and pulling are balanced over the week.', 'balance');
  const quads = sum(S, ['quad_rf', 'quad_vl', 'quad_vm']), hams = sum(S, ['hams_bf', 'hams_st']);
  if (quads >= 10 && hams < quads / 4) add('info', 'Hamstrings lag behind the quads', 'Add a hinge (Romanian deadlift) or a leg curl to one of your leg days.', suggestAdd('hamstrings', ['rdl', 'lying-leg-curl']), 'balance');

  // ---- the sessions still to come
  for (const d of lift.filter(editable)) {
    const r = evaluate(d.items, maxLevel);
    if (r.score < 70) add('info', `${dayLabel(d.date)}: "${d.label}" scores ${r.score}`, r.findings.filter(x => x.type !== 'good').slice(0, 2).map(x => x.title).join(' · ') + '. Open the day and use "Check this workout" for details.');
  }

  // ---- goal notes (they don't change the score)
  if (has('define') && !has('waist')) tip('Definition comes from losing fat', 'Training a muscle does not burn the fat on top of it, so more ab or arm work won\'t make them show sooner. Lose about 0.5–1% of your bodyweight a week with a small calorie deficit and plenty of protein, and keep lifting hard so you keep the muscle.', 'cut');
  if (has('waist')) tip(has('define') ? 'What makes a waist smaller and the rest more defined' : 'What makes a waist smaller', 'Core exercises make it firm, but they don\'t burn the fat on top. Cardio, a small calorie deficit and plenty of protein do that. Measure your waist at the navel every two weeks, after breathing out, at the same time of day: it shows more than the scale.' + (has('define') ? ' Lose about 0.5–1% of your bodyweight a week, not faster, and keep lifting hard so you keep the muscle.' : ''), 'waist');
  if (has('lose')) tip('Most of the weight loss comes from diet', 'Exercise helps and keeps the weight off, but a calorie deficit drives the loss. Keep the strength work so the weight you lose is fat.', 'weightloss');

  const penalty = F.reduce((s, x) => s + (x.type === 'warn' ? 14 : x.type === 'info' ? 6 : 0), 0);
  const score = Math.max(0, Math.min(100, 100 - penalty));
  const label = score >= 85 ? 'Excellent' : score >= 70 ? 'Good' : score >= 50 ? 'Could be better' : 'Needs work';
  F.sort((a, b) => ({ warn: 0, info: 1, tip: 2, good: 3 }[a.type] - { warn: 0, info: 1, tip: 2, good: 3 }[b.type]));
  return { score, label, sessions: train.length, cardio: totalCardio, sets: week, findings: F };
}
