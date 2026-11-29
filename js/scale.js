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

// ---------- screenshots of scale reports (e.g. the Renpho share image) ----------
// Text recognition runs in the browser with Tesseract.js (loaded on first use); the image is not uploaded.
const TESSERACT = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
let tessLoading = null;
function loadTesseract() {
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  return (tessLoading ||= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = TESSERACT;
    s.onload = () => resolve(window.Tesseract);
    s.onerror = () => { tessLoading = null; reject(new Error('Could not load the text reader. Check your internet connection and try again.')); };
    document.head.append(s);
  }));
}
// Small screenshots are enlarged so the text is easier to read. Options: crop = [top, bottom] band
// as fractions of the height; light = threshold that turns light text on a colored header into
// black text on white (pixels whose darkest channel is above it become text).
async function toCanvas(file, { crop = [0, 1], light = 0 } = {}) {
  const img = await createImageBitmap(file);
  const sy = Math.round(img.height * crop[0]), sh = Math.round(img.height * (crop[1] - crop[0]));
  const scale = light ? Math.min(6, Math.max(1, 2400 / img.width)) : Math.min(3, Math.max(1, 1200 / img.width));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * scale); c.height = Math.round(sh * scale);
  const g = c.getContext('2d', { willReadFrequently: !!light });
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  g.imageSmoothingQuality = 'high';
  g.drawImage(img, 0, sy, img.width, sh, 0, 0, c.width, c.height);
  if (light) {
    const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      const v = Math.min(p[i], p[i + 1], p[i + 2]) > light ? 0 : 255;
      p[i] = p[i + 1] = p[i + 2] = v;
    }
    g.putImageData(d, 0, 0);
  }
  return c;
}
// Reads a scale report image: one pass over the whole image for the values; if no date was found,
// a few passes over the colored header where apps like Renpho print the date in small light text.
export async function readReport(file, onProgress) {
  const T = await loadTesseract();
  let pass = 0;
  const worker = await T.createWorker('eng', 1, {
    logger: m => { if (m.status === 'recognizing text') onProgress?.(pass === 0 ? m.progress * 0.8 : 0.8 + (pass - 1 + m.progress) * 0.066); },
  });
  try {
    const out = parseReportText((await worker.recognize(await toCanvas(file))).data.text);
    for (const light of [200, 185, 215]) {
      if (out.date) break;
      pass++;
      const d = findDate((await worker.recognize(await toCanvas(file, { crop: [0.04, 0.14], light }))).data.text);
      if (d) out.date = d;
    }
    return out;
  } finally { await worker.terminate(); }
}
export async function ocrImage(file) {
  const T = await loadTesseract();
  const worker = await T.createWorker('eng', 1);
  try { return (await worker.recognize(await toCanvas(file))).data.text; }
  finally { await worker.terminate(); }
}
function findDate(text) {
  for (const l of text.split(/\r?\n/)) {
    const m = l.match(/[A-Za-z]{3,9}\.?\s+\d{1,2},?\s+\d{4}|\d{4}[-/.]\d{1,2}[-/.]\d{1,2}|\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4}/);
    const d = m && parseDate(m[0]);
    if (d) return d;
  }
  return null;
}

// Each line with a known label takes the first number that follows it (same line or the next lines,
// skipping words like "Average"). Whether a value is a percentage or a mass comes from its unit.
const FAMILIES = [
  ['lean', /fat[- ]?free|libre de grasa|masa magra|lean/],
  ['skip', /subcut|protein|proteina|metabolic|metabol|\bbmr\b|\btmb\b|edad/],
  ['skeletal', /skeletal|esquel/],
  ['visceral', /visceral/],
  ['fat', /body ?fat|grasa|\bfat\b/],
  ['muscle', /muscle|muscul/],
  ['water', /water|agua|\bwa\b|hidrat/],
  ['bone', /bone|osea|oseo/],
  ['bmi', /\bbmi\b|\bimc\b/],
  ['weight', /weight|peso/],
];
const NUM = /(\d{1,4}(?:[.,]\d{1,2})?)\s*(%|kg|lbs?|kcal)?/i;
export function parseReportText(text) {
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const famOf = l => FAMILIES.find(([, re]) => re.test(plain(l)))?.[0];
  const out = {};
  for (let i = 0; i < lines.length; i++) {
    const fam = famOf(lines[i]);
    if (!fam) continue;
    // value: after the label on this line, else the following lines until the next label
    let found = null;
    const label = lines[i].match(/^[^\d]*/)[0];
    const rest = lines[i].slice(label.length);
    found = rest.match(NUM);
    for (let j = i + 1; !found && j < Math.min(lines.length, i + 4); j++) {
      if (famOf(lines[j]) && !/^(average|excellent|below|above|high|low|standard|normal|ideal|good)/i.test(lines[j])) break;
      found = lines[j].match(NUM);
    }
    if (!found || fam === 'skip') continue;
    const v = parseNum(found[1]), unit = (found[2] || '').toLowerCase();
    const set = (k, val) => { if (out[k] == null && val != null) out[k] = val; };
    const kg = unit.startsWith('lb') ? v / LB : v;
    if (fam === 'weight' && unit !== '%') set('weight', +kg.toFixed(2));
    else if (fam === 'bmi') set('bmi', v);
    else if (fam === 'visceral') set('visceral', v);
    else if (fam === 'lean' && unit !== '%') set('lean', +kg.toFixed(2));
    else if (fam === 'fat') set(unit === '%' ? 'fat' : 'fatKg', unit === '%' ? v : +kg.toFixed(2));
    else if (fam === 'muscle') set(unit === '%' ? 'muscle' : 'muscleKg', unit === '%' ? v : +kg.toFixed(2));
    else if (fam === 'skeletal') set(unit === '%' ? 'skeletal' : 'skeletalKg', unit === '%' ? v : +kg.toFixed(2));
    else if (fam === 'water') set(unit === '%' ? 'water' : 'waterKg', unit === '%' ? v : +kg.toFixed(2));
    else if (fam === 'bone' && unit !== '%') set('bone', +kg.toFixed(2));
  }
  const date = findDate(text);
  if (date) out.date = date;
  // Text recognition sometimes drops a decimal point ("44.2" read as "442"). Values outside a
  // plausible range are divided by 10 (or 100) when that brings them into range, otherwise dropped.
  const RANGES = { weight: [25, 300], fat: [2, 70], muscle: [10, 95], skeletal: [10, 70], water: [20, 85], visceral: [1, 40], bmi: [10, 70] };
  const fit = (v, [lo, hi]) => [v, v / 10, v / 100].find(x => x >= lo && x <= hi);
  for (const [k, r] of Object.entries(RANGES)) if (out[k] != null) { const v = fit(out[k], r); if (v == null) delete out[k]; else out[k] = +v.toFixed(2); }
  for (const k of ['lean', 'fatKg', 'muscleKg', 'skeletalKg', 'waterKg', 'bone']) {
    if (out[k] == null || !out.weight) continue;
    const v = fit(out[k], [0.5, out.weight]);
    if (v == null) delete out[k]; else out[k] = +v.toFixed(2);
  }
  if (out.fat == null && out.fatKg && out.weight) out.fat = +((out.fatKg / out.weight) * 100).toFixed(1);
  if (out.water == null && out.waterKg && out.weight) out.water = +((out.waterKg / out.weight) * 100).toFixed(1);
  return out;
}
