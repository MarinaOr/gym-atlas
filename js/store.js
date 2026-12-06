// Local data (kept on the phone in localStorage), units, history and weight suggestions.
import { EX, GROUPS, MUSCLES, TEMPLATES } from './data.js';

const KEY = 'gymatlas.v1';
const DEFAULT = () => ({
  profile: { bw: 70, sex: 'x', level: 'beginner', unit: 'kg', set: false, useBody: true, goal: '', emphasis: 'auto', days: [0, 2, 4], minutes: 60, otherCardio: 0 },
  templates: [],
  sessions: {},
  body: [],
  activities: {},      // date -> [{ id, type, name, min, level, strength, areas }] done outside the plans
  levels: {},          // user's own difficulty rating per exercise
  levelInfo: {},       // exercise -> { from, last }: the rating before the latest change, and the last day it was logged by then
});

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (raw && raw.profile) return { ...DEFAULT(), ...raw, profile: { ...DEFAULT().profile, ...raw.profile } };
  } catch { /* fall through */ }
  return DEFAULT();
}
export const db = load();
export function save() { localStorage.setItem(KEY, JSON.stringify(db)); }
export function replaceAll(data) {
  const d = { ...DEFAULT(), ...data, profile: { ...DEFAULT().profile, ...(data.profile || {}) } };
  for (const k of Object.keys(db)) delete db[k];
  Object.assign(db, d);
  save(); applyLevels();
}

// ---------- dates ----------
export const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const parseISO = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const today = () => iso(new Date());
export const addDays = (s, n) => { const d = parseISO(s); d.setDate(d.getDate() + n); return iso(d); };
export const fmtDate = (s, o = { weekday: 'short', day: 'numeric', month: 'short' }) => parseISO(s).toLocaleDateString(undefined, o);

// ---------- units ----------
const LB = 2.20462;
export const unit = () => db.profile.unit;
export function disp(kg) {
  if (kg == null || isNaN(kg)) return '';
  const v = unit() === 'lb' ? kg * LB : kg;
  return String(Math.round(v * 10) / 10);
}
export const toKg = v => (v === '' || v == null || isNaN(v)) ? null : (unit() === 'lb' ? Number(v) / LB : Number(v));
export const fmtW = kg => kg == null ? '' : `${disp(kg)} ${unit()}`;

// ---------- templates ----------
export const allTemplates = () => [...db.templates, ...TEMPLATES];
export const getTemplate = id => allTemplates().find(t => t.id === id);
export const uid = () => Math.random().toString(36).slice(2, 9);

// ---------- exercise helpers ----------
export const isLower = ex => ex.pri.some(m => GROUPS.find(g => g.id === MUSCLES[m].group)?.lower);
export function parseReps(s) {
  if (!s) return [null, null];
  const part = String(s).split('×').pop();
  const nums = part.match(/\d+/g)?.map(Number) || [];
  if (!nums.length) return [null, null];
  return [nums[0], nums[1] ?? nums[0]];
}
export const isTimed = s => /\bs\b|sec|min|\bm\b/.test(String(s || '').split('×').pop());

function step(ex, kg) {
  const lb = unit() === 'lb';
  const per = ex.rec?.per;
  if (per === 'each' || per === 'one') return lb ? (kg * LB < 15 ? 2.5 : 5) / LB : (kg < 10 ? 1 : 2);
  return lb ? 5 / LB : 2.5;
}
export function roundTo(ex, kg) {
  const s = step(ex, kg);
  return Math.max(s, Math.round(kg / s) * s);
}
export function increment(ex, kg) {
  const lb = unit() === 'lb', lower = isLower(ex);
  const per = ex.rec?.per;
  if (per === 'each' || per === 'one') return step(ex, kg);
  if (per === 'bar') return lb ? (lower ? 10 : 5) / LB : (lower ? 5 : 2.5);
  return lb ? (lower ? 10 : 5) / LB : (lower ? 5 : 2.5);
}
export const PER_LABEL = {
  bar: 'total, including the bar', each: 'per dumbbell', one: 'one weight', stack: 'on the machine', side: 'per side',
};

// ---------- body composition (smart scale) ----------
export const latestBody = () => (db.body?.length ? db.body[db.body.length - 1] : null);
export function leanMass(b) {
  if (!b?.weight) return null;
  if (b.lean) return b.lean;
  if (b.fat != null) return b.weight * (1 - b.fat / 100);
  if (b.muscleKg && b.muscleKg > 0.55 * b.weight) return b.muscleKg + 0.045 * b.weight; // soft lean mass + bone
  return null;
}
const REF_FAT = { m: 18, f: 28, x: 23 }; // typical body fat the strength ratios assume
// Bodyweight used for weight estimates: with scale data, scale the lean mass to a typical body-fat level,
// so a lean, muscular person gets higher estimates and a person with more body fat gets lower ones.
export function effectiveBW() {
  const p = db.profile;
  const b = p.useBody !== false ? latestBody() : null;
  const bw = Number(b?.weight || p.bw) || 70;
  const lbm = leanMass(b);
  if (!lbm) return { kg: bw, basis: b ? 'scale' : 'profile', b };
  const ref = REF_FAT[p.sex] ?? 23;
  const kg = Math.min(bw * 1.25, Math.max(bw * 0.75, lbm / (1 - ref / 100)));
  return { kg, basis: 'lean', lbm, b, bw };
}
export function addBody(entries) {
  const map = new Map((db.body || []).map(e => [e.date, e]));
  for (const e of entries) map.set(e.date, { ...(map.get(e.date) || {}), ...e });
  db.body = [...map.values()].sort((a, b) => (a.date < b.date ? -1 : 1));
  const last = latestBody();
  if (last?.weight) { db.profile.bw = last.weight; db.profile.set = true; }
  save();
}

// Starting estimate from bodyweight (or body composition), sex, experience and difficulty. The strength
// ratios (std) are for the three experience levels. Difficulty moves the estimate half a level per step:
// down when the exercise is rated above the user's level or the user finds it harder than its default
// rating, up when they find it easier.
const LV = { Beginner: 0, Intermediate: 1, Advanced: 2 };
export function recWeight(ex, rated = ex.level) {
  const r = ex.rec;
  if (!r || r.bw || r.band) return null;
  const p = db.profile;
  const lvl = { beginner: 0, intermediate: 1, advanced: 2 }[p.level] ?? 0;
  const lower = isLower(ex);
  const f = p.sex === 'f' ? (lower ? 0.75 : 0.6) : p.sex === 'm' ? 1 : (lower ? 0.87 : 0.8);
  const def = LV[ex._level ?? ex.level] ?? 0;
  const pos = lvl + 0.5 * (def - (LV[rated] ?? def)) - 0.5 * Math.max(0, def - lvl);
  const i = Math.min(1, Math.max(0, Math.floor(pos)));
  const ratio = pos < 0 ? r.std[0] * 0.8 ** (-pos * 2) : pos > 2 ? r.std[2] * 1.1 ** ((pos - 2) * 2) : r.std[i] + (r.std[i + 1] - r.std[i]) * (pos - i);
  let kg = ratio * effectiveBW().kg * f;
  if (r.min) kg = Math.max(kg, r.min);
  return roundTo(ex, kg);
}
export function bandRec(ex, rated = ex?.level) {
  const lvl = { beginner: 0, intermediate: 1, advanced: 2 }[db.profile.level] ?? 0;
  const def = LV[ex?._level ?? ex?.level] ?? 0;
  return ['Light band', 'Medium band', 'Heavy band'][Math.min(2, Math.max(0, lvl + def - (LV[rated] ?? def)))];
}

// ---------- history ----------
const logged = s => s && (s.w != null || s.r != null);
export function sessionDates() { return Object.keys(db.sessions).sort(); }

// Most recent logged performance before a date. With a focus, prefer sessions done with the same focus.
export function lastPerf(exId, before, focus) {
  const dates = sessionDates().filter(d => d < before).reverse();
  let any = null;
  for (const d of dates) {
    for (const it of db.sessions[d].items || []) {
      if (it.ex !== exId) continue;
      const sets = it.sets.filter(logged);
      if (!sets.length) continue;
      const hit = { date: d, sets, reps: it.reps, focus: it.focus || '' };
      if (focus === undefined || hit.focus === (focus || '')) return hit;
      any = any || hit;
    }
  }
  return any;
}
export function history(exId) {
  const out = [];
  for (const d of sessionDates()) {
    for (const it of db.sessions[d].items || []) {
      if (it.ex !== exId) continue;
      const sets = it.sets.filter(logged);
      if (sets.length) out.push({ date: d, sets, focus: it.focus || '', top: Math.max(0, ...sets.map(s => s.w || 0)) });
    }
  }
  return out;
}
export const e1rm = (w, r) => (w && r) ? w * (1 + Math.min(r, 12) / 30) : null;
export const fmtSet = s => {
  const w = s.w != null ? disp(s.w) : '';
  const r = s.r != null ? s.r : '';
  if (w && r !== '') return `${w}×${r}`;
  return w ? `${w}` : r !== '' ? `${r} reps` : '—';
};

// Suggest the next working weight from last time (falls back to the profile estimate).
// Weight suggestion. `last` is the previous session for this exercise, `prev` the one before it.
// Returns { last: last top weight, kg: recommended weight, up: true when it is time to increase }.
// `rated` is the difficulty to suggest for (the current rating unless the difficulty sheet is previewing another).
export function suggest(ex, last, reps, prev, rated = ex.level) {
  const base = suggestFromLog(ex, last, reps, prev, rated);
  if (base.last == null) return base;
  // A changed rating moves the weight once: only while the latest session is from before the change.
  // After that, the log already shows weights chosen with the new rating.
  const steps = (LV[ratingBasis(ex, last.date)] ?? 0) - (LV[rated] ?? 0);   // + easier, - harder
  if (!steps || ex.rec.bw || ex.rec.band) return base;
  const top = base.last, inc = increment(ex, top);
  if (steps > 0) {
    const kg = Math.max(base.kg, top + inc, roundTo(ex, top * (1 + 0.05 * steps)));
    return { kg, last: top, up: true, why: 'you rated this easier than before' };
  }
  if (base.up && steps === -1) return { kg: top, last: top, up: false, why: 'you hit your reps but find it harder now, so stay here until it feels steady' };
  const kg = Math.max(ex.rec.min || 0, Math.min(roundTo(ex, top * (1 + 0.1 * steps)), roundTo(ex, top - inc)));
  return kg < top ? { kg, last: top, up: false, down: true, why: 'you rated this harder than before' } : { ...base, kg: top, up: false, why: 'this is already the lightest weight' };
}
// The rating the weights in the log were lifted with
function ratingBasis(ex, lastDate) {
  const info = db.levelInfo?.[ex.baseId || ex.id];
  return info && lastDate <= info.last ? info.from : ex.level;
}
function suggestFromLog(ex, last, reps, prev, rated) {
  const base = recWeight(ex, rated);
  const withW = last?.sets.filter(s => s.w != null) || [];
  if (!withW.length) return { kg: base, last: null, why: base != null ? 'starting estimate' : '' };
  const top = Math.max(...withW.map(s => s.w));
  const [lo, hi] = parseReps(reps || last.reps || ex.reps);
  const atTop = withW.filter(s => Math.abs(s.w - top) < 0.01);
  const timed = isTimed(reps || ex.reps);
  const inc = increment(ex, top);
  // 1) every set at the top weight reached the top of the rep range
  if (!timed && hi && atTop.length && atTop.every(s => (s.r || 0) >= hi)) {
    return { kg: top + inc, last: top, up: true, why: `you hit ${hi} reps on every set last time` };
  }
  // 2) two sessions in a row at this weight with all target reps done
  const prevSets = prev?.sets.filter(s => s.w != null) || [];
  const prevTop = prevSets.length ? Math.max(...prevSets.map(s => s.w)) : null;
  if (!timed && lo && prevTop != null && Math.abs(prevTop - top) < 0.01 &&
      atTop.every(s => (s.r || 0) >= lo) && prevSets.filter(s => Math.abs(s.w - top) < 0.01).every(s => (s.r || 0) >= lo)) {
    return { kg: top + inc, last: top, up: true, why: `two sessions in a row at ${disp(top)} ${unit()} with all reps done` };
  }
  return { kg: top, last: top, up: false, why: hi && !timed ? `get ${hi} reps on every set, then the app suggests going up` : 'try to beat last time' };
}

// ---------- difficulty ratings ----------
// The user's own rating replaces an exercise's default level everywhere in the app.
export function applyLevels() {
  for (const ex of Object.values(EX)) {
    if (ex._level == null) ex._level = ex.level;
    ex.level = db.levels?.[ex.id] || ex._level;
  }
}
export function setLevel(id, level) {
  db.levels = db.levels || {};
  db.levelInfo = db.levelInfo || {};
  const ex = EX[id], last = history(id).at(-1)?.date;
  const from = last ? ratingBasis(ex, last) : null, to = level || ex._level;
  if (last && from !== to) db.levelInfo[id] = { from, last }; else delete db.levelInfo[id];
  if (level) db.levels[id] = level; else delete db.levels[id];
  save(); applyLevels();
}
applyLevels();

// ---------- sessions ----------
export function getSession(date) { return db.sessions[date]; }
export function ensureSession(date, name) {
  if (!db.sessions[date]) db.sessions[date] = { name: name || 'Workout', items: [], done: false };
  return db.sessions[date];
}
export function newItem(exId, sets = 3, reps, focus = '') {
  const ex = EX[exId];
  return { ex: exId, focus, reps: reps || ex.reps.split('×').pop().trim(), sets: Array.from({ length: sets }, () => ({ w: null, r: null, done: false })) };
}
export function applyTemplate(date, t, replace) {
  const s = ensureSession(date, t.name);
  if (replace || !s.items.length) { s.items = []; s.name = t.name; s.done = false; }
  for (const it of t.items) if (EX[it.ex]) s.items.push(newItem(it.ex, it.sets, it.reps, it.focus || ''));
  s.tpl = t.id;
  save();
  return s;
}
