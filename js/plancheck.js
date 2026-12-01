// Evaluates a plan (list of {ex, focus, sets, reps}) and suggests changes the user can apply.
// Every suggestion carries an `apply(items) -> newItems` function; nothing changes unless the user taps it.
import { EX, MUSCLES, withFocus } from './data.js';
import { alternatives, defaultsFor, levelOf, groupsOf } from './plangen.js';
import { workoutTime, fmtRange } from './timing.js';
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

// Multi-joint exercises that use several big muscle groups go first.
function kind(it) {
  const d = full(it);
  const span = groupsOf([...d.pri, ...d.sec]).length;
  const priG = groupsIn(d.pri);
  const core = [...priG].every(g => g === 'core');
  const calves = [...priG].every(g => g === 'calves');
  const lowBackIso = d.pri.includes('lower_back') && span <= 3 && !EX[it.ex].eq.includes('barbell');
  const iso = ISOLATION.has(it.ex);
  const compound = span >= 3 && !core && !calves && !iso;
  return { span, core, calves, compound, lowBackIso, isolation: (iso || span <= 2) && !core && !calves };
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
export function bestOrder(items) {
  return items.map((it, i) => ({ it, i, p: priority(it) })).sort((a, b) => b.p - a.p || a.i - b.i).map(x => x.it);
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
  for (const id of prefer) if (!used.has(id) && levelOf(id) <= maxLevel) return item(id);
  for (const ex of Object.values(EX)) {
    if (used.has(ex.id) || levelOf(ex.id) > maxLevel) continue;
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
    add('info', `${name(it)} is above your level`, `It's rated ${EX[it.ex].level}. An easier exercise for the same muscles lets you train them hard with less technique risk.`,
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
// days: [{ date, label, items: [{ex, focus, sets(number), reps}] }] for one week (Mon..Sun).
// Suggestions return an action descriptor the app carries out:
//   { type: 'move', from, to } | { type: 'add', date, ex, focus } | { type: 'remove', date, ex }
const MAIN = ['glutes', 'quads', 'hamstrings', 'chest', 'back', 'shoulders', 'core'];
const GROUP_MUSCLES = {};
for (const [m, v] of Object.entries(MUSCLES)) (GROUP_MUSCLES[v.group] = GROUP_MUSCLES[v.group] || []).push(m);
const GROUP_NAME = { glutes: 'Glutes', quads: 'Quads', hamstrings: 'Hamstrings', chest: 'Chest', back: 'Back', shoulders: 'Shoulders', core: 'Core', thighs: 'Inner & outer thigh', calves: 'Calves', biceps: 'Biceps', triceps: 'Triceps' };
const LOWER_G = new Set(['glutes', 'quads', 'hamstrings', 'thighs', 'calves']);
function groupSets(items) {
  const g = {};
  for (const it of items) {
    const d = full(it);
    for (const m of d.pri) g[MUSCLES[m].group] = (g[MUSCLES[m].group] || 0) + it.sets / d.pri.length * Math.min(2, d.pri.length) / 1;
    for (const m of d.sec) g[MUSCLES[m].group] = (g[MUSCLES[m].group] || 0) + it.sets / 6;
  }
  return g;
}

export function evaluateWeek(days, maxLevel = 2, dayLabel = d => d) {
  days = days.map(d => ({ ...d, items: d.items.filter(it => !cardioOf(it)) }));
  const F = [];
  const good = t => F.push({ type: 'good', title: t });
  const seenActions = new Set();
  const add = (type, title, text, action) => {
    const key = action ? JSON.stringify(action.action) : null;
    if (key && seenActions.has(key)) action = null;   // one button per change
    if (key) seenActions.add(key);
    F.push({ type, title, text, action });
  };
  const train = days.filter(d => d.items.length);
  if (!train.length) return { score: 0, label: 'Nothing planned', sessions: 0, findings: [{ type: 'info', title: 'No workouts planned this week.', text: 'Load a plan on a few days, then check the week again.' }] };

  const perDay = days.map(d => ({ ...d, g: groupSets(d.items) }));
  const week = {};
  perDay.forEach(d => Object.entries(d.g).forEach(([k, v]) => { week[k] = (week[k] || 0) + v; }));
  const daysWith = g => perDay.filter(d => (d.g[g] || 0) >= 3);

  // ---- rest days
  const rest = 7 - train.length;
  if (rest === 0) add('warn', 'No rest day', 'Muscles get stronger while they recover. Plan at least one or two days off.');
  else if (rest === 1) add('info', 'Only one rest day', 'That can work with light sessions, but most people progress better with 2–3 rest days.');
  else good(`${train.length} workouts and ${rest} rest days.`);

  // ---- recovery: the same group trained hard on two days in a row
  let flagged = 0;
  for (let i = 0; i < 6 && flagged < 2; i++) {
    const a = perDay[i], b = perDay[i + 1];
    if (!a.items.length || !b.items.length) continue;
    const both = MAIN.filter(g => (a.g[g] || 0) >= 6 && (b.g[g] || 0) >= 6);
    if (!both.length) continue;
    flagged++;
    // a free day for b whose neighbours don't train those groups hard
    const free = perDay.map((d, j) => ({ d, j })).filter(({ d, j }) => !d.items.length && j !== i + 1 &&
      both.every(g => ![j - 1, j + 1].some(k => k >= 0 && k < 7 && k !== i + 1 && (perDay[k].g[g] || 0) >= 6)));
    const to = free.sort((x, y) => Math.abs(x.j - (i + 1)) - Math.abs(y.j - (i + 1)))[0];
    add('warn', `${both.map(g => GROUP_NAME[g]).join(' & ')} on two days in a row`,
      `${dayLabel(a.date)} and ${dayLabel(b.date)} both train ${both.map(g => GROUP_NAME[g].toLowerCase()).join(' and ')} hard. A muscle needs about 48 hours to recover before it is trained hard again.`,
      to && { label: `Move ${b.label} to ${dayLabel(to.d.date)}`, action: { type: 'move', from: b.date, to: to.d.date } });
  }
  if (!flagged && train.length > 1) good('Every muscle group gets time to recover between sessions.');

  // ---- volume and frequency per main group
  const missing = [];
  for (const g of MAIN) {
    const sets = week[g] || 0, freq = daysWith(g).length;
    if (sets < 3) { missing.push(g); continue; }
    if (sets > 26) add('info', `Very high volume for ${GROUP_NAME[g].toLowerCase()}`, `About ${Math.round(sets)} sets this week. Above roughly 20–25 hard sets, extra work mostly adds fatigue.`);
    else if (sets < 8 && g !== 'core') add('info', `Little work for ${GROUP_NAME[g].toLowerCase()}`, `About ${Math.round(sets)} sets this week. Around 10–20 sets a week works best for most people.`, suggestAdd(g));
    else if (freq === 1 && sets >= 10 && g !== 'core') add('info', `${GROUP_NAME[g]} only once a week`, 'Spreading the same sets over two days usually gives better results than one big session.');
  }
  function suggestAdd(g) {
    const lower = LOWER_G.has(g);
    // the training day that fits best: same half of the body, then the shortest session
    const day = [...train].sort((a, b) => {
      const fit = d => d.items.filter(it => [...groupsIn(full(it).pri)].some(x => LOWER_G.has(x) === lower)).length;
      return fit(b) - fit(a) || a.items.reduce((s, x) => s + x.sets, 0) - b.items.reduce((s, x) => s + x.sets, 0);
    })[0];
    const all = days.flatMap(d => d.items);
    const pick = pickFor(GROUP_MUSCLES[g], all, maxLevel);
    return day && pick && { label: `Add ${EX[pick.ex].name} to ${dayLabel(day.date)}`, action: { type: 'add', date: day.date, ex: pick.ex, focus: pick.focus } };
  }
  if (missing.length) {
    const g = missing[0];
    add(missing.length >= 3 ? 'warn' : 'info', `Not trained this week: ${missing.map(x => GROUP_NAME[x].toLowerCase()).join(', ')}`,
      'Training every major muscle group at least once (ideally twice) a week keeps your body balanced.', suggestAdd(g));
  } else good('Every major muscle group is trained this week.');

  // ---- balance across the week
  const all = days.flatMap(d => d.items);
  const S = setsPer(all);
  const push = sum(S, ['chest_upper', 'chest_mid', 'chest_lower', 'delt_front', 'triceps_lat', 'triceps_long']);
  const pull = sum(S, ['lats', 'traps_mid', 'delt_rear', 'biceps']);
  if (push >= 10 && pull < push / 2) {
    const day = [...train].sort((a, b) => groupSets(b.items).chest - groupSets(a.items).chest || 0)[0];
    const pick = pickFor(['traps_mid', 'delt_rear', 'lats'], all, maxLevel, ['seated-cable-row', 'face-pull', 'lat-pulldown']);
    add('warn', 'More pushing than pulling this week', 'Roughly as much rowing and pulling as pressing keeps the shoulders healthy.',
      day && pick && { label: `Add ${EX[pick.ex].name} to ${dayLabel(day.date)}`, action: { type: 'add', date: day.date, ex: pick.ex, focus: pick.focus } });
  } else if (push >= 6 && pull >= 6) good('Pushing and pulling are balanced over the week.');
  const quads = sum(S, ['quad_rf', 'quad_vl', 'quad_vm']), hams = sum(S, ['hams_bf', 'hams_st']);
  if (quads >= 10 && hams < quads / 4) add('info', 'Hamstrings lag behind the quads', 'Add a hinge (Romanian deadlift) or a leg curl to one of your leg days.', suggestAdd('hamstrings'));

  // ---- the sessions themselves
  for (const d of train) {
    const r = evaluate(d.items, maxLevel);
    if (r.score < 70) add('info', `${dayLabel(d.date)}: "${d.label}" scores ${r.score}`, r.findings.filter(x => x.type !== 'good').slice(0, 2).map(x => x.title).join(' · ') + '. Open the day and use "Check this workout" for details.');
  }

  const penalty = F.reduce((s, x) => s + (x.type === 'warn' ? 14 : x.type === 'info' ? 6 : 0), 0);
  const score = Math.max(0, Math.min(100, 100 - penalty));
  const label = score >= 85 ? 'Excellent' : score >= 70 ? 'Good' : score >= 50 ? 'Could be better' : 'Needs work';
  F.sort((a, b) => ({ warn: 0, info: 1, good: 2 }[a.type] - { warn: 0, info: 1, good: 2 }[b.type]));
  return { score, label, sessions: train.length, findings: F };
}
