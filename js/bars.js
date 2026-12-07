// The bars in the gym: what each one weighs, how to recognise it, and which plates go on each side when a weight
// includes the bar. Each exercise remembers the bar that is used for it; each kind of bar remembers its weight.
import { db, unit, disp, fmtW } from './store.js';

const LB = 2.20462;
// kg / lb: the usual weight; range: what is found in gyms; look: how to recognise it
export const BARS = {
  oly: { name: 'Olympic bar', kg: 20, lb: 45, len: 220, range: [20, 20], look: 'The long standard bar, 2.2 m, with thick turning ends (5 cm). In most racks.' },
  oly15: { name: "Women's Olympic bar", kg: 15, lb: 35, len: 201, range: [15, 15], look: 'About 2 m, thick ends too, but a little shorter and thinner in the hand (2.5 cm).' },
  short: { name: 'Light or short bar', kg: 10, lb: 25, len: 150, range: [5, 12], look: 'A training bar, or a straight bar of 1.2–1.8 m. The weight differs a lot: check it.' },
  ez: { name: 'EZ bar (bent)', kg: 10, lb: 25, len: 120, range: [7, 12.5], look: 'Short, with bends in the middle where you hold it.' },
  trap: { name: 'Trap bar (hexagon)', kg: 25, lb: 55, len: 190, range: [20, 30], look: 'A hexagon you stand inside, with handles at your sides.' },
  fixed: { name: 'Fixed barbell', kg: 0, lb: 0, len: 110, range: null, fixed: true, look: 'Plates that don\'t come off, with a number on the end. That number is the total, bar included.' },
  smith: { name: 'Smith machine bar', kg: 15, lb: 35, len: 200, range: [3, 25], look: 'The bar on rails. With a counterweight it can feel like only 3–10 kg, without one 15–25 kg. Look for a sticker on the frame.' },
};
const FOR = {
  'smith-squat': ['smith'],
  'skull-crusher': ['ez', 'short', 'oly15', 'fixed'], 'bb-curl': ['ez', 'short', 'oly15', 'oly', 'fixed'], 'preacher-curl': ['ez', 'short', 'fixed'],
  'upright-row': ['oly15', 'ez', 'short', 'oly', 'fixed'],
  deadlift: ['oly', 'oly15', 'trap', 'short'],
};
const USUAL = ['oly', 'oly15', 'short', 'fixed'];
export const barsFor = ex => FOR[ex.id] || USUAL;
export const usesBar = ex => ex?.rec?.per === 'bar';
const usual = id => (unit() === 'lb' ? BARS[id].lb / LB : BARS[id].kg);
export const barKg = id => (BARS[id].fixed ? 0 : db.barKg?.[id] ?? usual(id));
// The bar used for an exercise: { id, name, kg, fixed, checked }
export function barFor(ex) {
  const list = barsFor(ex), own = db.bars?.[ex.id], id = list.includes(own) ? own : list[0];
  return { id, ...BARS[id], kg: barKg(id), checked: db.barKg?.[id] != null };
}
// The lightest weight an exercise starts at: the empty bar (fixed barbells start at about 10 kg)
export const minOf = ex => (usesBar(ex) ? barFor(ex).kg || 10 : ex.rec?.min || 0);

const PLATES = { kg: [25, 20, 15, 10, 5, 2.5, 1.25], lb: [45, 35, 25, 10, 5, 2.5] };
// Plates for one side: { side (kg), list (in the user's unit), rest (what can't be made, kg, both sides together) }
export function platesFor(total, kg) {
  const f = unit() === 'lb' ? LB : 1, list = [];
  let left = (total - kg) * f / 2;
  const side = left;
  for (const p of PLATES[unit()]) while (left >= p - 0.02) { list.push(p); left -= p; }
  return { side: side / f, list, rest: Math.abs(left) < 0.05 ? 0 : left * 2 / f };
}
const num = v => String(Math.round(v * 100) / 100);
// "20 kg bar + 10 kg on each side (10)"
export function loadText(ex, total, short) {
  const b = barFor(ex);
  if (total == null || isNaN(total) || !total) return '';
  if (b.fixed) return short ? `${fmtW(total)} fixed barbell` : `Take the fixed barbell marked ${fmtW(total)}. The number includes the bar.`;
  if (total < b.kg - 0.05) return short ? `lighter than the ${fmtW(b.kg)} bar` : `That is lighter than the empty bar (${fmtW(b.kg)}). Use a lighter bar.`;
  const p = platesFor(total, b.kg);
  if (!p.list.length) return p.rest ? `${fmtW(b.kg)} bar, no plates (${num(disp(p.rest))} ${unit()} short)` : `only the empty bar, ${fmtW(b.kg)}`;
  const made = (p.side - p.rest / 2) * (unit() === 'lb' ? LB : 1);
  const sum = p.list.length > 1 ? ` (${p.list.map(num).join(' + ')})` : '';
  return `${fmtW(b.kg)} bar + ${num(made)} ${unit()} on each side${sum}${p.rest ? `, ${num(disp(b.kg + (p.side - p.rest / 2) * 2))} ${unit()} in total` : ''}`;
}

// ---------- pictures ----------
const PC = { kg: { 25: ['#c8383c', 46], 20: ['#3565b8', 46], 15: ['#d9a82f', 42], 10: ['#3f9a5c', 36], 5: ['#e8e4e2', 28], 2.5: ['#b64a4e', 22], 1.25: ['#a9a4a8', 17] },
  lb: { 45: ['#3565b8', 46], 35: ['#d9a82f', 42], 25: ['#3f9a5c', 36], 10: ['#e8e4e2', 28], 5: ['#6f86b5', 22], 2.5: ['#a9a4a8', 17] } };
// A bar with its plates, from the front; without plates it shows the kind of bar
// (end: only the right half, bigger)
export function barPic(id, plates = [], end = false) {
  const W = 300, y = 30, L = BARS[id].len / 220 * 270, x0 = (W - L) / 2, x1 = W - x0, sl = id === 'fixed' || id === 'ez' ? 34 : L * 0.19;
  const steel = '#b9b4b9', dark = '#8d878d';
  const mid = id === 'ez' ? `<path d="M${x0 + sl} ${y}H${W / 2 - 34}l12 -8 12 14 10 -6 10 6 12 -14 12 8H${x1 - sl}" transform="translate(0 0)" fill="none" stroke="${steel}" stroke-width="4" stroke-linejoin="round"/>`
    : id === 'trap' ? `<path d="M${x0 + sl} ${y}h14l26 -21h${L - 2 * sl - 80}l26 21h14M${x0 + sl + 14} ${y}l26 21h${L - 2 * sl - 80}l26 -21" fill="none" stroke="${steel}" stroke-width="4" stroke-linejoin="round"/>`
      : `<path d="M${x0 + sl} ${y}H${x1 - sl}" stroke="${steel}" stroke-width="${id === 'oly15' ? 3 : 4}"/>`;
  const rails = id === 'smith' ? [x0 + sl - 8, x1 - sl + 8].map(x => `<rect x="${x - 3}" y="0" width="6" height="60" rx="3" fill="${dark}" opacity=".6"/>`).join('') : '';
  let out = '', fixedP = id === 'fixed';
  for (const s of [-1, 1]) {
    const edge = s < 0 ? x0 + sl : x1 - sl, end = s < 0 ? x0 : x1;
    out += `<path d="M${edge} ${y}H${end}" stroke="${dark}" stroke-width="${fixedP ? 5 : 8}" stroke-linecap="butt"/><rect x="${edge - 2}" y="${y - 8}" width="4" height="16" rx="1.5" fill="${steel}"/>`;
    let x = edge + s * 3;
    const list = fixedP ? [['#4a464c', 34, 12], ['#5c575e', 34, 12]] : plates.map(p => [...PC[unit()][p], p >= 10 ? 8 : 6]);
    for (const [c, h, w] of list) { out += `<rect x="${s > 0 ? x : x - w}" y="${y - h / 2}" width="${w}" height="${h}" rx="2" fill="${c}" stroke="rgba(0,0,0,.35)"/>`; x += s * (w + 1); }
  }
  return `<svg class="barpic" viewBox="${end ? `${x1 - sl - 45} 3 ${sl + 50} 54` : `0 0 ${W} 60`}" role="img" aria-label="${BARS[id].name}${plates.length ? ', each side ' + plates.join(' + ') : ''}">${rails}${mid}${out}</svg>`;
}
