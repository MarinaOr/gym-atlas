// Which weight to use: the first time, the next time, and after a break. Sources are in LOAD_SOURCES below.
//
//  Start:    strength ratios per exercise x body size x sex (by body area) x age, for the reps of the day, and moved
//            towards what the log shows for similar exercises.
//  Progress: every exercise has a pace. Big lifts go up sooner and in bigger steps; small muscles stay longer and
//            collect extra reps first, because the next dumbbell can be 20% heavier.
//  Break:    nothing is lost in about 3 weeks. After that the weight drops with the length of the break, unless
//            other training kept the same muscles working. Coming back goes faster than the first time.
import { EX, MUSCLES } from './data.js';
import { db, today, parseISO, unit, disp, parseReps, isTimed, effectiveBW, roundTo, stepOf, myLevel, profileLevel, sessionDates, performed, latestBody } from './store.js';
import { minOf } from './bars.js';
import { activitiesOn, activityEffect } from './energy.js';

export const LOAD_SOURCES = [
  ['When and how much to add', 'ACSM position stand 2009: add 2–10%, less for small muscles and more for big ones, after 1–2 extra reps in two sessions in a row.', 'https://pubmed.ncbi.nlm.nih.gov/19204579/'],
  ['Extra reps count too', 'Plotkin 2022 and Chaves 2024: adding reps or adding weight gave similar muscle and strength.', 'https://pubmed.ncbi.nlm.nih.gov/36199287/'],
  ['How close to the limit', 'Robinson 2024, meta-regressions: muscle grows more when a set ends closer to the last possible rep; for strength it makes little difference.', 'https://pubmed.ncbi.nlm.nih.gov/38970765/'],
  ['While losing fat', 'Murphy and Koehler 2022: people who ate less gained as much strength from training, but less muscle.', 'https://pubmed.ncbi.nlm.nih.gov/34623696/'],
  ['Progress slows down', 'Steele 2023, 14,690 people: about 30–50% stronger in the first year, then mostly flat after 1–2 years.', 'https://pubmed.ncbi.nlm.nih.gov/35591809/'],
  ['Starting weights', 'Piper 2021 and 2022: 10-rep strength of 1,095 men and 371 women aged 18–25, by body weight.', 'https://journal.iusca.org/index.php/Journal/article/view/138'],
  ['Reps and weight', 'Nuzzo 2024, 269 studies: how many reps people can do at each share of their maximum; more on the leg press.', 'https://pubmed.ncbi.nlm.nih.gov/37792272/'],
  ['Similar exercises', 'Wong 2013: the bench press predicted the weights of four other upper-body exercises well.', 'https://pubmed.ncbi.nlm.nih.gov/24149723/'],
  ['Strength and age', 'van den Hoek 2024, 809,986 competition results: strongest at 18–35, lower after that.', 'https://pubmed.ncbi.nlm.nih.gov/39060209/'],
  ['Short breaks', 'McMaster 2013 and Ogasawara 2011: strength holds for about 3 weeks without training.', 'https://pubmed.ncbi.nlm.nih.gov/23529287/'],
  ['Long breaks', 'Lemmer 2000: after 31 weeks off, 8% less strength in young adults and 14% less at 65–75. Bosquet 2013, 103 studies: the longer the break, the bigger the loss.', 'https://pubmed.ncbi.nlm.nih.gov/10949019/'],
  ['Coming back', 'Halonen 2024: what was lost in 10 weeks off came back quickly, faster than it was first gained.', 'https://pubmed.ncbi.nlm.nih.gov/39364857/'],
  ['Training less often', 'Spiering 2021: one hard session a week can keep strength for months.', 'https://pubmed.ncbi.nlm.nih.gov/33629972/'],
  ['Assisted pull-up: first help', 'Strength Level, about 730,000 logged lat pulldowns: the best pull a beginner, intermediate and advanced lifter makes is about 0.35, 0.75 and 0.95 times body weight for women and 0.5, 1.0 and 1.5 for men. The StairMaster assist machine manual: women lift about 20–25% of their body weight, men 50–55%.', 'https://strengthlevel.com/strength-standards/lat-pulldown/kg'],
];

// ---------- what kind of exercise it is ----------
// family: exercises whose weights say something about each other. pace: how soon the weight goes up.
const TABLE = {
  squat: { area: 'lower', fast: 'back-squat smith-squat hack-squat leg-press', mid: 'front-squat goblet-squat sumo-squat bulgarian-split-squat walking-lunge step-up', slow: 'leg-extension' },
  hinge: { area: 'lower', fast: 'deadlift sumo-deadlift rdl hip-thrust hip-thrust-machine', mid: 'pull-through kb-swing single-leg-rdl', slow: 'good-morning' },
  legcurl: { area: 'lower', mid: 'lying-leg-curl seated-leg-curl' },
  hip: { area: 'lower', mid: 'hip-abduction hip-adduction glute-kickback-machine', slow: 'cable-kickback cable-hip-abduction' },
  calves: { area: 'lower', mid: 'standing-calf-raise seated-calf-raise' },
  press: { area: 'chest', mid: 'bench-press incline-db-press machine-chest-press machine-dip' },
  fly: { area: 'chest', slow: 'db-fly cable-crossover pec-deck' },
  pull: { area: 'pull', mid: 'lat-pulldown bb-row db-row seated-cable-row machine-row diverging-low-row tbar-row', slow: 'straight-arm-pulldown' },
  shoulder: { area: 'arms', mid: 'ohp seated-db-press machine-shoulder-press', slow: 'upright-row' },
  delts: { area: 'arms', slow: 'lateral-raise front-raise machine-lateral-raise cable-lateral-raise reverse-pec-deck db-reverse-fly face-pull' },
  curl: { area: 'arms', slow: 'bb-curl hammer-curl preacher-curl cable-curl' },
  triceps: { area: 'arms', slow: 'triceps-pushdown overhead-extension skull-crusher cable-overhead-extension' },
  grip: { area: 'pull', mid: 'shrug farmers-carry' },
  core: { area: 'core', slow: 'cable-crunch ab-crunch-machine cable-woodchop cable-side-crunch pallof-press' },
};
const KIND = {};
for (const [family, t] of Object.entries(TABLE)) for (const pace of ['fast', 'mid', 'slow']) for (const id of (t[pace] || '').split(' ').filter(Boolean)) KIND[id] = { family, area: t.area, pace };
const idOf = ex => ex.baseId || ex.id;
// With another grip the same person uses more or less weight (data.js, load of the option): the rope is less stable than a bar, one arm has half of it
const gripLoad = (ex, focus) => EX[idOf(ex)]?.focus?.options.find(o => o.id === focus)?.load || 1;
export const kindOfLift = ex => KIND[idOf(ex)] || { family: idOf(ex), area: 'core', pace: 'slow' };
export const PACE = {
  fast: { name: 'Goes up quickly', text: 'A big lift that uses a lot of muscle, so one step is a small change. The weight goes up as soon as you have a few reps to spare.' },
  mid: { name: 'Goes up steadily', text: 'Reach the top of the rep range first, then take a small step up.' },
  slow: { name: 'Stays longer', text: 'A small muscle, so one step up is a big change. Keep the weight, add reps first, and expect to stay here for a while.' },
};

const LV = { Beginner: 0, Intermediate: 1, Advanced: 2 };
const userLv = profileLevel;
const age = () => { const y = Number(db.profile.born); const a = y ? parseISO(today()).getFullYear() - y : null; return a >= 10 && a <= 100 ? a : null; };

// ---------- reps and weight ----------
// With weight w you can do r reps: w x (1 + r k) is constant. k fits the reps at 70, 80 and 90% of the maximum in Nuzzo 2024.
const kOf = ex => (['leg-press', 'hack-squat'].includes(idOf(ex)) ? 1 / 45 : 1 / 35);
const convert = (ex, w, from, to) => w * (1 + from * kOf(ex)) / (1 + to * kOf(ex));

// Reps to aim for with a new weight: the bottom of the range, or what is realistic after a big step
export const repsWith = (ex, w, r, next, lo) => (next > w * 1.1 ? Math.min(lo, Math.max(Math.ceil(lo * 0.5), Math.floor((w * (1 + r * kOf(ex)) / next - 1) / kOf(ex)))) : lo);

// ---------- starting weight ----------
// The ratios (rec.std) are a working weight for a man of 85 kg, per experience level. They match the average 10-rep
// strength of the 1,095 men in Piper 2021. The share for women comes from the same test in women (Piper 2022), by area:
// closer to men in legs and back than in pressing. With years of training the gap in the upper body gets smaller.
const FEMALE = { lower: [0.83, 0.83, 0.83], pull: [0.7, 0.7, 0.72], chest: [0.5, 0.55, 0.65], arms: [0.62, 0.62, 0.67], core: [0.7, 0.7, 0.7] };
const REF_BW = { m: 85, f: 69, x: 77 };
// Strength grows more slowly than body weight (power 2/3); in the same tests a person twice as heavy was not twice as strong.
const bodyScale = () => { const ref = REF_BW[db.profile.sex] || 77; return ref * (effectiveBW().kg / ref) ** 0.67; };
const sexFactor = (area, lvl) => { const f = (FEMALE[area] || FEMALE.core)[lvl]; return db.profile.sex === 'm' ? 1 : db.profile.sex === 'f' ? f : (1 + f) / 2; };
// Highest until 35, then about half a percent a year, and one percent a year after 50 (van den Hoek 2024)
const ageFactor = (a = age()) => (a == null ? 1 : 1 - 0.005 * Math.max(0, Math.min(a, 50) - 35) - 0.01 * Math.max(0, Math.min(a, 85) - 50));

// From the profile alone, not rounded, for a level in this exercise (level: Beginner, Intermediate or Advanced).
// With only the level from the profile, an exercise that is harder to learn than that starts up to a level lower.
function profileWeight(ex, lo, level) {
  const r = ex.rec, lvl = LV[level] ?? userLv();
  const pos = lvl - (lvl === userLv() ? 0.5 * Math.max(0, (LV[ex.level] ?? 0) - lvl) : 0), i = Math.min(1, Math.max(0, Math.floor(pos)));
  // a beginner starts at 60% of the average or more: the weakest tenth of the women in Piper 2022 managed about 70%
  const std = [Math.max(r.std[0], 0.6 * r.std[1]), r.std[1], r.std[2]];
  const ratio = pos < 0 ? std[0] * 0.8 ** (-pos * 2) : std[i] + (std[i + 1] - std[i]) * (pos - i);
  const kg = ratio * bodyScale() * sexFactor(kindOfLift(ex).area, lvl) * ageFactor();
  const own = parseReps(ex.reps)[0];
  return lo && own && !isTimed(ex.reps) ? convert(ex, kg, own + 2, lo + 2) : kg;     // 2 reps in reserve
}
// How the log compares with the profile estimate for exercises of the same family: 1.2 = 20% stronger than expected
function fromSimilar(ex, ref) {
  const fam = kindOfLift(ex).family, found = [];
  for (const id of Object.keys(KIND)) {
    if (id === idOf(ex) || KIND[id].family !== fam || !EX[id]?.rec.std) continue;
    const x = sessionsOf(EX[id], ref)[0];
    if (!x || days(x.date, ref) > 182 || !x.reps1 || isTimed(x.reps)) continue;
    const exp = profileWeight(EX[id], x.reps1, myLevel(EX[id]));
    found.push({ id, date: x.date, f: x.top / gripLoad(EX[id], x.focus) * (1 - lossSince(EX[id], x.date, ref)) / Math.max(exp, minOf(EX[id])) });
  }
  if (!found.length) return null;
  found.sort((a, b) => (a.date < b.date ? 1 : -1));
  const use = found.slice(0, 3), avg = use.reduce((s, x) => s + x.f, 0) / use.length;
  // only part of the way: being strong in one exercise predicts the next one well, not perfectly
  return { f: Math.min(1.6, Math.max(0.6, 1 + 0.6 * (avg - 1))), ids: use.map(x => x.id) };
}
// { kg, ids } - ids are the similar exercises from the log that were used
export function startWeight(ex, { reps, level = myLevel(ex), before, focus } = {}) {
  if (!ex.rec?.std) return null;
  const ref = refDay(before), lo = isTimed(reps) ? null : parseReps(reps || ex.reps)[0];
  const sim = fromSimilar(ex, ref);
  const kg = profileWeight(ex, lo, level) * (sim?.f || 1) * gripLoad(ex, focus);
  return { kg: roundTo(ex, Math.max(kg, minOf(ex))), ids: sim?.ids || [] };
}
export const bandRec = (ex, level = myLevel(ex)) => ['Light band', 'Medium band', 'Heavy band'][LV[level] ?? 0];

// ---------- the log ----------
const days = (a, b) => Math.round((parseISO(b) - parseISO(a)) / 864e5);
// Breaks are measured up to today: a workout planned for next month is not a month off.
const refDay = before => (!before || before > today() ? today() : before);
// Sessions with this exercise, newest first. `other`: no session with this option yet, so another one is used.
export function sessionsOf(ex, before, focus) {
  const all = [];
  for (const date of sessionDates().reverse()) {
    if (before && date >= before) continue;
    const s = db.sessions[date];
    for (const it of s.items || []) {
      if (it.ex !== idOf(ex)) continue;
      const sets = it.sets.filter(x => performed(x, s));
      if (!sets.length) continue;
      const top = Math.max(0, ...sets.map(x => x.w || 0)), work = sets.filter(x => Math.abs((x.w || 0) - top) < 0.01), r = work.map(x => x.r || 0);
      all.push({ date, reps: it.reps, focus: it.focus || '', feel: it.feel || '', sets, top, r, reps1: Math.min(...r), avg: r.reduce((a, b) => a + b, 0) / r.length });
    }
  }
  if (focus === undefined) return all;
  const own = all.filter(x => x.focus === (focus || ''));
  return own.length ? own : all.slice(0, 1).map(x => ({ ...x, other: true }));
}

// ---------- breaks ----------
// How much lighter to start after a break, by weeks off. Strength itself falls less than this (8% in 31 weeks in young
// adults). The rest is a margin chosen for this app: muscles that rested for months get sore easily.
const LOSS = [[3, 0], [4, 0.05], [8, 0.1], [13, 0.15], [26, 0.25], [52, 0.35], [104, 0.45]];
export function breakLoss(weeks) {
  let v = 0;
  if (weeks >= 104) v = 0.45;
  else for (let i = 1; i < LOSS.length; i++) if (weeks > LOSS[i - 1][0] && weeks <= LOSS[i][0]) v = LOSS[i - 1][1] + (LOSS[i][1] - LOSS[i - 1][1]) * (weeks - LOSS[i - 1][0]) / (LOSS[i][0] - LOSS[i - 1][0]);
  return Math.min(0.5, v * (age() >= 65 ? 1.4 : 1));     // older people lose more (Bosquet 2013, Lemmer 2000)
}
// Days on which the main muscles of an exercise were trained with weights, in a workout or in a class
function trainedDays(ex, from, to) {
  const groups = new Set(ex.pri.map(m => MUSCLES[m].group)), out = [];
  for (const d of sessionDates()) {
    if (d <= from || d >= to) continue;
    const s = db.sessions[d];
    if (s.items?.some(it => EX[it.ex] && !EX[it.ex].rec.cardio && EX[it.ex].pri.some(m => groups.has(MUSCLES[m].group)) && it.sets.some(x => performed(x, s)))) out.push(d);
  }
  for (const d of Object.keys(db.activities || {})) {
    if (d <= from || d >= to || out.includes(d)) continue;
    if (activitiesOn(d).some(a => { const e = activityEffect(a); return e.strong && [...groups].some(g => e.sets[g]); })) out.push(d);
  }
  return out.sort();
}
// What is left of the loss since the last time, after the longest break of these muscles and the training after it.
// It takes about half the length of the break to get back (10 weeks off, 5 weeks back: Halonen 2024).
function lossSince(ex, last, ref) {
  const marks = [last, ...trainedDays(ex, last, ref), ref];
  let loss = 0;
  for (let i = 1; i < marks.length; i++) {
    const off = days(marks[i - 1], marks[i]) / 7, back = days(marks[i], ref) / 7;
    loss = Math.max(loss, breakLoss(off) * Math.max(0, 1 - back / Math.min(8, Math.max(2, off / 2))));
  }
  return loss;
}
const span = n => (n < 14 ? `${n} days` : n < 60 ? `${Math.round(n / 7)} weeks` : n < 700 ? `${Math.round(n / 30.4)} months` : `${Math.round(n / 365)} years`);
// The whole workout after time off: null under 2 weeks
export function layoff(date) {
  const ref = refDay(date);
  let last = null;
  for (const d of sessionDates()) if (d < ref && db.sessions[d].items?.some(it => EX[it.ex] && !EX[it.ex].rec.cardio && it.sets.some(x => performed(x, db.sessions[d])))) last = d;
  for (const d of Object.keys(db.activities || {})) if (d < ref && (!last || d > last) && activitiesOn(d).some(a => activityEffect(a).strong)) last = d;
  if (!last) return null;
  const n = days(last, ref);
  return n < 14 ? null : { days: n, text: span(n), loss: breakLoss(n / 7) };
}

// ---------- the next weight ----------
// One step up: a share of the weight by pace and experience, at least the smallest step of the equipment
const SHARE = { fast: [0.075, 0.05, 0.025], mid: [0.05, 0.035, 0.025], slow: [0.04, 0.03, 0.02] };
export function jump(ex, kg, share = SHARE[kindOfLift(ex).pace][userLv()]) {
  const s = stepOf(ex, kg);
  return Math.max(s, Math.round(kg * share / s) * s);
}
// What has to happen before the weight goes up
export function plan(ex, kg, reps) {
  const { pace } = kindOfLift(ex), lvl = userLv(), [lo, hi] = parseReps(reps || ex.reps), timed = isTimed(reps || ex.reps);
  const inc = jump(ex, kg), rel = inc / kg;
  // Reps needed now so that the next weight still gives the bottom of the range. After a big step (over 10%) fewer are fine.
  const floor = rel > 0.1 ? Math.ceil(lo * 0.7) : lo;
  const need = timed ? hi : Math.ceil(((1 + floor * kOf(ex)) * (1 + rel) - 1) / kOf(ex) - 0.01);
  let goal = rel > 0.1 && need > hi ? Math.min(need, Math.max(hi, 25)) : hi;     // the top of the range, unless the step is big
  if (!timed && need <= hi && ((pace === 'fast' && lvl < 2) || (pace === 'mid' && lvl === 0))) goal = Math.min(hi, Math.max(lo + 2, need));
  const times = pace === 'slow' ? [2, 2, 3][lvl] : pace === 'mid' ? [2, 2, 3][lvl] : 2;
  const quick = pace === 'fast' || (pace === 'mid' && lvl < 2);      // the top of the range on every set once is enough
  // rough pace of getting stronger per week: fast in the first year, then much slower
  const weeks = rel / ([0.015, 0.005, 0.002][lvl] * { fast: 1.3, mid: 1, slow: 0.8 }[pace]);
  return { pace, inc, rel, next: kg + inc, lo, hi, goal, full: Math.max(hi, goal), times, quick, timed, weeks, need, big: rel > 0.1 };
}
export const everyText = w => (w < 2 ? 'every 1–2 weeks' : w < 4 ? 'every 2–4 weeks' : w < 8 ? 'every 1–2 months' : w < 17 ? 'every 2–4 months' : w < 40 ? 'a few times a year' : 'about once a year');
const kgText = kg => `${disp(kg)} ${unit()}`;
const pct = v => `${Math.round(v * 100)}%`;

// The suggestion for one exercise: { kg, last, fill, up, down, back, why }
//  kg: suggested weight. last: top weight last time (null without a log). fill: what to put in the boxes.
export function suggest(ex, { before, focus, reps, level = myLevel(ex) } = {}) {
  if (ex.rec?.assist) return assistSuggest(ex, { before, reps, level });
  return fromLog(ex, { before, focus, reps, level });
}
function fromLog(ex, { before, focus, reps, level }) {
  const ref = refDay(before), S = sessionsOf(ex, before, ex.focus ? focus : undefined).filter(x => x.top > 0), x = S[0];
  if (!ex.rec.std) return { kg: null, last: null, why: '' };
  if (!x) { const s = startWeight(ex, { reps, level, before, focus }); return { kg: s.kg, last: null, fill: s.kg, ids: s.ids, why: 'starting estimate' }; }
  const top = x.top, P = plan(ex, top, reps || x.reps), { lo, hi, timed } = P, min = minOf(ex);
  const res = o => ({ kg: top, last: top, fill: o.kg ?? top, date: x.date, up: false, down: false, plan: P, ...o });
  // free: a correction (too light, or on the way back), so it also counts for an area on Keep (aim.js)
  const up = (kg, why, free = false) => (off >= 14 ? res({ why: `${span(off)} since last time, so repeat this weight first` }) : res({ kg, up: true, free, fill: top, why }));
  const off = days(x.date, ref);

  // Never done with this grip: the weight of the other one, adjusted
  const ratio = x.other ? gripLoad(ex, focus) / gripLoad(ex, x.focus) : 1;
  if (ratio !== 1) {
    const kg = Math.max(min, roundTo(ex, top * ratio * (1 - lossSince(ex, x.date, ref))));
    return res({ kg, moved: true, why: kg === top ? 'another grip than last time, so see how it feels' : `with this grip most people use ${ratio < 1 ? 'less' : 'more'} weight than with the one from last time` });
  }

  // 1. After a break: lighter, and in the boxes right away
  const loss = lossSince(ex, x.date, ref);
  if (loss >= 0.03) {
    const kg = Math.max(min, Math.min(top, roundTo(ex, top * (1 - loss))));
    return res({ kg, back: true, why: kg < top ? `last time was ${span(off)} ago (${kgText(top)})` : `last time was ${span(off)} ago. Keep the weight, but do fewer reps or sets today` });
  }
  if (off > 56) {       // these muscles were trained, but not with this exercise
    const kg = Math.max(min, Math.min(top, roundTo(ex, top * 0.95)));
    return res({ kg, back: true, why: `you trained these muscles, but last did this exercise ${span(off)} ago` });
  }
  // 2. A different number of reps today: the weight that fits it
  const was = parseReps(x.reps)[0];
  if (!timed && !isTimed(x.reps) && lo && was && Math.abs(lo - was) >= 3 && x.reps1 > 0) {
    const kg = Math.max(min, roundTo(ex, Math.min(top * 1.25, Math.max(top * 0.7, convert(ex, top, x.reps1 + 2, lo + 2)))));
    if (Math.abs(kg - top) > 0.01) return res({ kg, moved: true, why: `you did ${x.reps1} reps with ${kgText(top)}, and today the target is ${lo}–${hi}`.replace(`${lo}–${lo}`, lo) });
  }
  if (x.other) return res({ why: 'this is the first time with this option, so start with the weight you know' });

  const same = []; for (const s of S) { if (Math.abs(s.top - top) > 0.01 || (same.length && days(s.date, same[same.length - 1].date) > 28)) break; same.push(s); }
  const before1 = S[same.length];          // the session before this weight
  const bonus = s => (s.feel === 'easy' ? 2 : 0);
  const hit = (s, n) => s.feel !== 'hard' && s.r.every(r => r + bonus(s) >= n);
  // After a step up, fewer reps are expected: up to a third fewer after more than 10%, one or two in a narrow range
  const rose = before1 && before1.top < top ? top / before1.top - 1 : 0, floor = rose > 0.1 ? Math.ceil(lo * 0.7) : rose && P.need > hi ? Math.max(1, lo - 2) : lo;
  const missed = s => s.r.filter(r => r < floor).length > s.r.length / 2;
  // a heavier weight that was too much in the last 3 months: earn it with more reps before trying again
  const wall = Math.min(Infinity, ...S.slice(same.length).filter(s => s.top > top + 0.01 && days(s.date, ref) < 91 && s.r.filter(r => r < lo).length > s.r.length / 2).map(s => s.top));
  const blocked = P.next > wall - 0.01, goal = blocked && !timed ? Math.max(P.goal, Math.min(P.need + 2, 30)) : P.goal, full = Math.max(hi, goal), times = P.times + (blocked ? 1 : 0);
  const row = n => { let c = 0; for (const s of same) { if (!hit(s, n)) break; c++; } return c; };
  const enough = n => `${timed ? hi : n}${timed ? '' : ' reps'} on every set`;

  // 3. Still below the weight from before a break: go back up in bigger steps
  const peak = comeback(S, ref);
  if (peak > top + 0.01 && lo && !blocked && hit(x, timed ? lo : lo + 1)) return up(Math.min(peak, timed ? P.next : Math.max(top + stepOf(ex, top), roundTo(ex, Math.min(top * 1.1, convert(ex, top, x.reps1 + 1, lo + 1))))), `you are on the way back to ${kgText(peak)}, and that goes faster than the first time`, true);

  // 4. Too heavy
  if (!timed && lo && missed(x)) {
    const badly = x.avg < floor * 0.6, fit = badly ? Math.max(top * 0.6, convert(ex, top, x.avg, lo + 2)) : top * 0.93;
    const down = Math.max(min, Math.min(roundTo(ex, top - stepOf(ex, top)), roundTo(ex, fit)));
    const twice = same.length > 1 && missed(same[1]), tries = P.big ? 3 : 2;
    const often = same.slice(0, tries).length === tries && same.slice(0, tries).every(missed);
    if (down < top && (badly || often || (x.feel === 'hard' && twice))) return res({ kg: down, fill: top, down: true, why: badly ? `you were far from ${lo} reps last time` : `you missed ${floor} reps ${same.filter(missed).length} times in a row. Build up again from here` });
    return res({ why: same.length === 1 && before1 && before1.top < top ? `fewer reps are normal with a new weight. Stay here and build up to ${lo} on every set` : `get ${lo} reps on every set. One weaker day is normal` });
  }

  // 5. Ready for more
  if (lo) {
    const lowest = Math.min(...x.r) + bonus(x);
    const fresh = S.length <= 3;       // the first weights are only an estimate, so correct them in bigger steps
    if (!timed && x.feel !== 'hard' && !blocked && lowest >= (fresh ? Math.max(hi + 1, P.need) : full + 3)) {
      const fit = convert(ex, top, lowest + (fresh ? 2 : 0), lo + 2), cap = fresh ? 1.25 : 1.1;
      const kg = Math.max(top + stepOf(ex, top), roundTo(ex, Math.min(fit, top * cap)));
      return up(kg, `you did ${Math.min(...x.r)} reps or more${x.feel === 'easy' ? ' and it felt easy' : ''}, so this is too light for you`, true);
    }
    const n = row(goal), tail = P.need > 25 ? `. It is a very big step (+${pct(P.rel)}): try it for the first set only, or ask for a small add-on plate` : P.big ? `. It is a big step (+${pct(P.rel)}), so fewer reps at first is fine` : '';
    if (P.quick && !blocked && hit(x, full)) return up(P.next, `you did ${enough(full)}${tail}`);
    if (n >= Math.max(1, times - (x.feel === 'easy' ? 1 : 0))) return up(P.next, `you did ${enough(goal)}${n > 1 ? `, ${n} sessions in a row` : ' and it felt easy'}${tail}`);
    // the same reps ticked off every time: nothing shows whether there was more in the tank, so suggest a try
    const wait = { fast: 3, mid: 4, slow: 6 }[P.pace] + userLv() + (blocked ? 4 : 0), flat = same.slice(0, wait);
    if (!P.big && flat.length === wait && flat.every(s => hit(s, lo) && s.r.join() === x.r.join())) return up(P.next, `${wait} sessions in a row with every rep done. Try it, and go back if you can't get ${lo}`);
    if (n) return res({ why: x.feel === 'hard' ? '' : `${enough(goal)} once more, then ${kgText(P.next)}` });
    if (x.feel === 'hard') return res({ why: 'last time was hard, so stay here until you have a rep or two to spare' });
    const sum = s => s.r.reduce((a, b) => a + b, 0) / s.r.length, stuck = { fast: 5, mid: 7, slow: 10 }[P.pace];
    if (same.length >= stuck && sum(same[stuck - 1]) >= sum(x)) return res({ why: `no change in ${stuck} sessions. Rest longer between sets or add a set; if that doesn't help, go 10% lighter and build up again` });
  }
  if (!lo) return res({ why: 'try to beat last time' });
  return res({ why: `${enough(goal)}${times > 1 && (blocked || !(P.quick && goal === full)) ? `, ${times} sessions in a row` : ''}, then ${kgText(P.next)}${blocked ? ', which was too heavy before' : ''}` });
}
// The best weight from the 3 months before a break of 4 weeks or more, if it ended less than 3 months ago
function comeback(S, ref) {
  for (let i = 0; i + 1 < S.length && days(S[i].date, ref) < 91; i++) {
    if (days(S[i + 1].date, S[i].date) < 28 || S[i].top >= S[i + 1].top) continue;
    return Math.max(...S.slice(i + 1).filter(s => days(s.date, S[i + 1].date) < 91).map(s => s.top));
  }
  return 0;
}

// ---------- assisted machines ----------
// The weight on the stack is help: you lift your body weight minus the help, so less help is harder.
// Start: your body weight minus what you can pull for the target reps, taken from the lat pulldown (your log, or its
// starting estimate), with a 20% margin because hanging free is harder than sitting under a thigh pad (this app's
// margin). The start is never below START_HELP of your body weight: a first time on the machine needs real help. Then one step less help at a time, after the top of the rep range on every set in two sessions in a row.
export const isAssist = ex => !!ex?.rec?.assist;
export const massKg = () => Number(latestBody()?.weight || db.profile.bw) || 70;
const PULL_SHARE = 0.8, START_HELP = 0.3;
// Without lat pulldowns in the log, what you can pull is taken from the pulldown standards for your sex and level
// (best single pull as a share of body weight, Strength Level), for the reps of the day with 2 in reserve (Epley).
// A beginner woman then gets about 80% of her body weight as help, a beginner man about 70%, an intermediate woman
// about 55%: in line with the StairMaster manual (women lift 20–25% of their weight on the machine, men 50–55%).
const PULLDOWN_STD = { f: [0.35, 0.75, 0.95], m: [0.5, 1.0, 1.5] };
const sexName = { f: 'woman', m: 'man' };
function standardPull(reps, level) {
  const lv = Math.min(2, LV[level] ?? userLv()), sex = db.profile.sex, n = (parseReps(reps)[0] || 8) + 2;
  const ratio = PULLDOWN_STD[sex]?.[lv] ?? (PULLDOWN_STD.f[lv] + PULLDOWN_STD.m[lv]) / 2;
  return { kg: ratio * massKg() / (1 + n / 30), basis: `the lat pulldown standards for a${lv ? 'n' : ''} ${['beginner', 'intermediate', 'advanced'][lv]}${sexName[sex] ? ` ${sexName[sex]}` : ''}` };
}
const helpRound = (ex, kg) => (kg < stepOf(ex, 0) / 2 ? 0 : Math.min(roundTo(ex, massKg() * 0.85), roundTo(ex, kg)));
// What you can pull for these reps: { kg, log } (log: from your lat pulldowns, not only the estimate)
function pullFor(ex, { before, reps, level }) {
  const pd = EX['lat-pulldown'], r = reps && !isTimed(reps) ? reps : ex.reps;
  const logged = sessionsOf(pd, before).some(x => x.top > 0);
  const std = logged ? null : standardPull(r, level);
  const kg = logged ? suggest(pd, { before, reps: r }).kg : std.kg;
  return { kg: (kg || 0) * PULL_SHARE, log: logged, basis: std?.basis };
}
// The help used in a session: the least help among the sets done (the hardest sets), with their reps
function helpSessions(ex, before) {
  return sessionsOf(ex, before).map(x => {
    const sets = x.sets.filter(q => q.w != null && Number(q.w) >= 0);      // 0 = done without help
    if (!sets.length) return null;
    const help = Math.min(...sets.map(q => Number(q.w))), r = sets.filter(q => Math.abs(q.w - help) < 0.01).map(q => q.r || 0);
    return { ...x, help, r, avg: r.reduce((a, b) => a + b, 0) / r.length };
  }).filter(Boolean);
}
function assistSuggest(ex, { before, reps, level }) {
  const ref = refDay(before), bw = massKg(), S = helpSessions(ex, before), x = S[0];
  const [lo, hi] = parseReps(reps || ex.reps);
  const start = () => {
    const pull = pullFor(ex, { before, reps, level }), kg = Math.max(helpRound(ex, bw - pull.kg), roundTo(ex, bw * START_HELP));
    return { kg, pull: Math.max(0, bw - kg), ids: pull.log ? ['lat-pulldown'] : [], basis: pull.basis, share: Math.round(kg / bw * 100) };
  };
  if (!x) { const st = start(); return { ...st, last: null, fill: st.kg, assist: true, bw, why: 'starting estimate' }; }
  const help = x.help, step = stepOf(ex, help), off = days(x.date, ref);
  const res = o => ({ kg: help, last: help, fill: o.kg ?? help, date: x.date, up: false, down: false, assist: true, bw, ...o });
  // after a break: more help, by what you would lose of the weight you pull
  const loss = lossSince(ex, x.date, ref);
  if (loss >= 0.03) {
    const kg = Math.max(help, helpRound(ex, bw - (bw - help) * (1 - loss)));
    return res({ kg, back: true, why: kg > help ? `last time was ${span(off)} ago (${kgText(help)} of help)` : `last time was ${span(off)} ago. Keep the help, but do fewer reps today` });
  }
  if (!lo) return res({ why: 'try to beat last time' });
  // Reps and help together: what you pull is body weight minus help, and the reps say how close to your best that was
  // (Epley: best ≈ pulled × (1 + reps / 30)). cap: the best of the session's sets, so a set with more help also counts.
  const best = q => (bw - Number(q.w)) * (1 + (q.r || 0) / 30), cap = Math.max(...x.sets.filter(q => q.w != null && q.r > 0).map(best), 0);
  const helpFor = n => helpRound(ex, Math.max(0, bw - cap / (1 + n / 30)));
  // other reps than last time (a challenge goes from 8 to 6 to 4): the same effort for the new reps
  const [plo] = parseReps(x.reps || '');
  if (plo && plo !== lo && !isTimed(x.reps)) {
    const kg = helpRound(ex, Math.max(0, bw - (bw - help) * (1 + plo / 30) / (1 + lo / 30)));
    if (Math.abs(kg - help) >= step / 2) return res({ kg, moved: true, up: kg < help, down: kg > help, fill: kg, why: `${lo} reps today instead of ${plo}, so ${kg < help ? 'less' : 'more'} help for the same effort` });
  }
  const same = []; for (const s of S) { if (Math.abs(s.help - help) > 0.01) break; same.push(s); }
  const bonus = s => (s.feel === 'easy' ? 2 : 0);
  const hit = s => s.feel !== 'hard' && s.r.every(r => r + bonus(s) >= hi);
  const missed = s => s.r.filter(r => r < lo).length > s.r.length / 2;
  // too hard: more help. Without help and short of the reps: back to real help, as at the start
  if (missed(x) && help === 0) { const kg = Math.max(start().kg, stepOf(ex, 0)); return res({ kg, down: true, fill: kg, why: `you did fewer than ${lo} reps without help` }); }
  if (missed(x)) {
    const badly = x.avg < lo * 0.6;
    if (badly || (same[1] && missed(same[1]))) {
      const kg = helpRound(ex, help + step * (badly ? 2 : 1));
      return res({ kg, down: true, why: badly ? `you were far from ${lo} reps last time` : `you missed ${lo} reps twice in a row` });
    }
    // you added help during the session to get the reps: start where your sets say you can do them
    const more = helpFor(lo);
    if (x.sets.some(q => Number(q.w) > help && q.r >= lo) && more - help >= step / 2) { const kg = Math.min(more, helpRound(ex, help + step)); return res({ kg, down: true, why: `you got ${lo} reps only with more help` }); }
    return res({ why: `get ${lo} reps on every set. One weaker day is normal` });
  }
  const less = helpRound(ex, help - step);
  const next = less > 0 ? kgText(less) : 'no help';
  // much too easy: 3 or more reps over the top on every set. The reps say how much less help (1 to 3 steps; in the
  // first sessions the start was only an estimate, later progress is slower, so at most 2)
  if (x.feel !== 'hard' && Math.min(...x.r) >= hi + 3) {
    const most = S.length <= 3 ? 3 : 2, kg = Math.max(helpRound(ex, help - most * step), Math.min(less, helpFor(hi)));
    return res({ kg, up: true, free: true, fill: help, why: `you did ${Math.min(...x.r)} reps or more, so you need less help` });
  }
  const n = (() => { let c = 0; for (const s of same) { if (!hit(s)) break; c++; } return c; })();
  if (n >= (x.feel === 'easy' ? 1 : 2)) return res({ kg: less, up: true, fill: help, why: less > 0 ? `you did ${hi} reps on every set${n > 1 ? `, ${n} sessions in a row` : ' and it felt easy'}` : `you did ${hi} reps on every set with very little help. Try a few pull-ups without help` });
  if (n === 1) return res({ why: `${hi} reps on every set once more, then ${next}` });
  return res({ why: `${hi} reps on every set, two sessions in a row, then ${next}` });
}

// Bodyweight and band exercises: reps first, then a harder version
export function bodyweightTip(ex, { before, focus, reps } = {}) {
  const S = sessionsOf(ex, before, ex.focus ? focus : undefined), x = S[0], [lo, hi] = parseReps(reps || ex.reps);
  if (!x || ex.rec.cardio || !lo || !(x.avg > 0)) return null;
  const ref = refDay(before), loss = lossSince(ex, x.date, ref), u = isTimed(reps || ex.reps) ? (/\bm\b/.test(reps || ex.reps) ? ' m' : ' s') : ' reps';
  if (loss >= 0.03) return { r: Math.max(1, Math.round(x.avg * (1 - 1.5 * loss))), back: true, text: `Last time was ${span(days(x.date, ref))} ago. Start with about ${Math.max(1, Math.round(x.avg * (1 - 1.5 * loss)))}${u} and stop before it gets very hard.` };
  const full = s => s.feel !== 'hard' && s.sets.every(q => (q.r || 0) + (s.feel === 'easy' ? 2 : 0) >= hi);
  if (full(x) && S[1] && full(S[1])) return { up: true, text: ex.rec.band ? `You did ${hi}${u} on every set twice. Take the next stronger band.` : `You did ${hi}${u} on every set twice. Make it harder: ${ex.rec.note}` };
  return { text: `Goal: ${hi}${u} on every set, two sessions in a row. Then make it harder.` };
}
