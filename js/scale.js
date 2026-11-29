// Reads body-composition exports from smart-scale apps (CSV). Column names vary by brand and
// language (Zepp Life / Mi Fit, Renpho, Withings, Fitdays, Eufy...), so columns are matched by keywords.
import { iso } from './store.js';

const plain = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/"/g, '').trim();

export function parseNum(s) {
  if (s == null) return null;
  let t = String(s).replace(/[^\d,.\-]/g, '');
  if (!t || t === '-') return null;
  if (t.includes(',') && t.includes('.')) t = t.lastIndexOf(',') > t.lastIndexOf('.') ? t.replace(/\./g, '').replace(',', '.') : t.replace(/,/g, '');
  else if (t.includes(',')) t = t.replace(',', '.');
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

const MONTHS = { jan: 1, ene: 1, feb: 2, mar: 3, apr: 4, abr: 4, may: 5, jun: 6, jul: 7, aug: 8, ago: 8, sep: 9, set: 9, oct: 10, nov: 11, dec: 12, dic: 12 };
const ymd = (y, m, d) => {
  const dt = new Date(Number(y), Number(m) - 1, Number(d));
  return isNaN(dt) || dt.getMonth() !== Number(m) - 1 ? null : iso(dt);
};
const NUM_DATE = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})/;
// order: 'dmy' (day first, e.g. Spain) or 'mdy' (month first, e.g. US); an impossible order is swapped.
export function parseDate(s, order = 'dmy') {
  s = String(s || '').replace(/"/g, '').trim();
  if (/^\d{10}$/.test(s)) return iso(new Date(Number(s) * 1000));
  if (/^\d{13}$/.test(s)) return iso(new Date(Number(s)));
  let m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (m) return ymd(m[1], m[2], m[3]);
  m = s.match(NUM_DATE);
  if (m) {
    const y = m[3].length === 2 ? '20' + m[3] : m[3];
    const a = Number(m[1]), b = Number(m[2]);
    const mdy = order === 'mdy' ? a <= 12 : b > 12;
    return mdy ? ymd(y, a, b) : ymd(y, b, a);
  }
  m = plain(s).match(/(\d{1,2})\s+(?:de\s+)?([a-z]{3})[a-z]*\.?\s+(?:de\s+)?(\d{4})/) || null;
  if (m && MONTHS[m[2]]) return ymd(m[3], MONTHS[m[2]], m[1]);
  m = plain(s).match(/([a-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})/);
  if (m && MONTHS[m[1]]) return ymd(m[3], MONTHS[m[1]], m[2]);
  return null;
}

// Map a header to a field. Returns [field, unitHint].
function classify(raw) {
  const h = plain(raw);
  const pct = /%|rate|percent|porcentaje|ratio|tasa/.test(h), kg = /\bkg\b|\(kg|mass|masa/.test(h), lb = /\blbs?\b/.test(h);
  if (/visceral/.test(h)) return ['visceral'];
  if (/\b(bmi|imc)\b/.test(h)) return ['bmi'];
  if (/subcut/.test(h)) return null;
  if (/lean|magra|fat[- ]?free|libre de grasa|sin grasa/.test(h)) return ['lean', lb ? 'lb' : 'kg'];
  if (/fat|grasa|gordura/.test(h)) return kg && !pct ? ['fatKg', lb ? 'lb' : 'kg'] : ['fat'];
  if (/skeletal|esquel/.test(h)) return [pct ? 'skeletal' : kg ? 'skeletalKg' : 'skeletal?'];
  if (/muscle|musc/.test(h)) return [pct ? 'muscle' : kg ? 'muscleKg' : 'muscle?', lb ? 'lb' : 'kg'];
  if (/water|agua|hydrat|hidrat/.test(h)) return [kg && !pct ? 'waterKg' : 'water'];
  if (/bone|osea|oseo|hueso/.test(h)) return [pct ? 'bonePct' : 'bone'];
  if (/protein|proteina|metabol|bmr|tmb|age|edad|height|altura|imped|heart|pulso|goal|objetivo|ideal|comment/.test(h)) return null;
  if (/weight|peso|\bwt\b/.test(h)) return ['weight', lb ? 'lb' : 'kg'];
  if (/date|fecha|timestamp|\bday\b|\bdia\b|measure|medicion|tiempo|^time$/.test(h)) return ['date'];
  return null;
}

function splitLine(line, d) {
  const out = []; let cur = '', q = false;
  for (const ch of line) {
    if (ch === '"') q = !q;
    else if (ch === d && !q) { out.push(cur); cur = ''; }
    else cur += ch;
  }
  out.push(cur);
  return out.map(s => s.trim());
}

const LB = 2.20462;
export function parseScaleCSV(text) {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter(l => l.trim());
  if (!lines.length) return { entries: [], fields: [], error: 'The file is empty.' };
  // header = first line (within the first 10) that has both a date column and a weight column
  let hi = -1, d = ',', cols = null;
  for (let i = 0; i < Math.min(10, lines.length) && hi < 0; i++) {
    for (const dl of [',', ';', '\t']) {
      const c = splitLine(lines[i], dl).map(classify);
      const f = c.map(x => x?.[0]);
      if (f.includes('date') && f.includes('weight')) { hi = i; d = dl; cols = c; break; }
    }
  }
  if (hi < 0) return { entries: [], fields: [], error: 'No date and weight columns were found.', headers: lines[0] };
  // the first matching column wins for each field
  const idx = {};
  cols.forEach((c, i) => { if (c && idx[c[0]] == null) idx[c[0]] = i; });
  const rows = lines.slice(hi + 1).map(line => {
    const v = splitLine(line, d);
    // an unquoted date like "Oct 31, 2026 11:43" splits into two fields; join them back
    if (d === ',' && v.length === cols.length + 1) {
      const joined = `${v[idx.date]}, ${v[idx.date + 1]}`;
      if (parseDate(joined)) v.splice(idx.date, 2, joined);
    }
    return v;
  });
  // day/month or month/day: decided once for the whole file from dates where only one reading is possible
  let dmy = 0, mdy = 0;
  for (const v of rows) {
    const m = String(v[idx.date] || '').replace(/"/g, '').trim().match(NUM_DATE);
    if (m) { if (Number(m[1]) > 12) dmy++; if (Number(m[2]) > 12) mdy++; }
  }
  const order = mdy > dmy ? 'mdy' : 'dmy';
  const byDate = new Map();
  for (const v of rows) {
    const date = parseDate(v[idx.date], order);
    let weight = parseNum(v[idx.weight]);
    if (!date || !weight) continue;
    if (cols[idx.weight][1] === 'lb') weight /= LB;
    if (weight < 25 || weight > 300) continue;
    const e = { date, weight: +weight.toFixed(2) };
    const num = k => (idx[k] != null ? parseNum(v[idx[k]]) : null);
    const kgOf = (k, n) => (n != null && cols[idx[k]][1] === 'lb' ? n / LB : n);
    let fat = num('fat');
    const fatKg = kgOf('fatKg', num('fatKg'));
    if (fat == null && fatKg) fat = (fatKg / weight) * 100;
    if (fat != null && fat > 2 && fat < 70) e.fat = +fat.toFixed(1);
    const lean = kgOf('lean', num('lean'));
    if (lean && lean < weight) e.lean = +lean.toFixed(1);
    // muscle: percent or kg; when the header doesn't say, decide from the value
    let mp = num('muscle'), mk = kgOf('muscleKg', num('muscleKg'));
    const mu = num('muscle?');
    if (mu != null) { if (mu < weight && mu / weight >= 0.55) mk = mk ?? mu; else mp = mp ?? mu; }
    if (mp == null && mk && mk / weight < 0.55) mp = (mk / weight) * 100;
    if (mk && mk < weight) e.muscleKg = +mk.toFixed(1);
    if (mp != null && mp > 10 && mp < 95) e.muscle = +mp.toFixed(1);
    let sk = num('skeletal'), skk = num('skeletalKg'), sku = num('skeletal?');
    if (sku != null) { if (sku > 60) skk = skk ?? sku; else sk = sk ?? sku; }
    if (sk == null && skk) sk = (skk / weight) * 100;
    if (sk != null && sk > 10 && sk < 70) e.skeletal = +sk.toFixed(1);
    for (const k of ['water', 'bone', 'visceral', 'bmi']) { const n = num(k); if (n != null && n > 0) e[k] = +n.toFixed(1); }
    const wk = num('waterKg');
    if (e.water == null && wk && wk < weight) e.water = +((wk / weight) * 100).toFixed(1);
    byDate.set(date, { ...(byDate.get(date) || {}), ...e }); // several weigh-ins on a day: keep the latest row
  }
  const entries = [...byDate.values()].sort((a, b) => (a.date < b.date ? -1 : 1));
  const fields = [...new Set(entries.flatMap(Object.keys))].filter(k => k !== 'date');
  return { entries, fields, error: entries.length ? null : 'No rows with a valid date and weight.' };
}
