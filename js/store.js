// Local data (kept on the phone in localStorage), units and history. The weight suggestions are in load.js.
import { EX, GROUPS, MUSCLES, TEMPLATES } from './data.js';
import { usesBar, barFor } from './bars.js';

const KEY = 'gymatlas.v1';
const DEFAULT = () => ({
  profile: { bw: 70, sex: 'x', level: 'beginner', unit: 'kg', set: false, useBody: true, goal: '', emphasis: 'auto', days: [0, 2, 4], minutes: 60, otherCardio: 0 },
  templates: [],
  sessions: {},
  body: [],
  activities: {},      // date -> [{ id, type, name, min, level, strength, areas }] done outside the plans
  mine: {},            // exercise -> the user's own level in it (Beginner, Intermediate, Advanced), where it differs from the profile
  bars: {},            // exercise -> the kind of bar used for it (bars.js)
  barKg: {},           // kind of bar -> its weight, where the user checked it
  flows: {},           // date -> { routine: { move: true, all: true } } guided routines done (flows.js)
  challenges: {},      // challenge -> start, first result, days done (challenges.js)
  likes: {},           // exercise -> 1 favourite, -1 disliked (never suggested)
  agenda: {},          // date -> [routine, ...] yoga, pilates, position and stretching sessions planned for that day (flows.js)
  weekFocus: {},       // Monday -> [area, ...] with extra attention that week (focus.js)
  mySessions: [],      // yoga, Pilates and stretching sessions made by the user: { id, name, make, focus, level, moves } (flows.js)
  mySetup: {},         // exercise (or exercise@variation) -> { v: { Seat: '4' }, note }: the user's own machine settings (mysetup.js)
  mineInfo: {},        // exercise -> { from, last }: the level before the latest change, and the last day it was logged by then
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
  save();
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

// The smallest step of the equipment
export function stepOf(ex, kg) {
  const lb = unit() === 'lb';
  const per = ex.rec?.per;
  if (per === 'each' || per === 'one') return lb ? (kg * LB < 15 ? 2.5 : 5) / LB : (kg < 10 ? 1 : 2);
  return lb ? 5 / LB : 2.5;
}
export function roundTo(ex, kg) {
  const s = stepOf(ex, kg);
  // a barbell weighs the bar plus plates in pairs, so count the steps from the empty bar
  if (usesBar(ex)) { const b = barFor(ex).kg; if (b) return b + Math.max(0, Math.round((kg - b) / s)) * s; }
  return Math.max(s, Math.round(kg / s) * s);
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

// ---------- history ----------
// A set counts when it was ticked off, when its reps were typed in, or when the workout was finished. Numbers filled in
// by a button (auto) don't count on their own: that workout may never have happened.
export const performed = (s, session) => !!s && (s.done || (session?.done ? s.w != null || s.r != null : s.r != null && !s.auto));
export function sessionDates() { return Object.keys(db.sessions).sort(); }

// Most recent logged performance before a date. With a focus, prefer sessions done with the same focus.
export function lastPerf(exId, before, focus) {
  const dates = sessionDates().filter(d => d < before).reverse();
  let any = null;
  for (const d of dates) {
    for (const it of db.sessions[d].items || []) {
      if (it.ex !== exId) continue;
      const sets = it.sets.filter(x => performed(x, db.sessions[d]));
      if (!sets.length) continue;
      const hit = { date: d, sets, reps: it.reps, focus: it.focus || '', feel: it.feel || '' };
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
      const sets = it.sets.filter(x => performed(x, db.sessions[d]));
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

// ---------- levels ----------
// Two different things: how hard an exercise is to learn (ex.level in data.js, shown as Easy, Medium or Hard) and
// the user's own level in it. Beginner = hard for me, lightest weight. Advanced = easy for me, heaviest weight.
// Without an own choice it is the experience level from the profile.
// (Up to v31 an own rating was the difficulty of the exercise, in db.levels. Those are no longer used.)
export const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
export const profileLevel = () => Math.max(0, LEVELS.findIndex(l => l.toLowerCase() === db.profile.level));
export const myLevel = ex => db.mine?.[ex.baseId || ex.id] || LEVELS[profileLevel()];
// The level the weights in the log were lifted with
export function levelBasis(ex, lastDate) {
  const info = db.mineInfo?.[ex.baseId || ex.id];
  return info && lastDate <= info.last ? info.from : myLevel(ex);
}
// '' = follow the profile
export function setLevel(id, level) {
  const ex = EX[id], last = history(id).at(-1)?.date;
  const from = last ? levelBasis(ex, last) : null, to = level || LEVELS[profileLevel()];
  if (last && from !== to) db.mineInfo[id] = { from, last }; else delete db.mineInfo[id];
  if (level) db.mine[id] = level; else delete db.mine[id];
  save();
}

// ---------- favourites and dislikes ----------
export const likeOf = id => db.likes?.[id] || 0;
export function setLike(id, v) { if (v) db.likes[id] = v; else delete db.likes[id]; save(); }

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
  if (replace || !s.items.length) { s.items = []; delete s.chs; s.name = t.name; s.done = false; }
  for (const it of t.items) if (EX[it.ex]) s.items.push(newItem(it.ex, it.sets, it.reps, it.focus || ''));
  s.tpl = t.id;
  save();
  return s;
}
