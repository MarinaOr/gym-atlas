// The user's own machine settings per exercise, and where to start from their height when nothing is saved yet.
// Body heights are shares of the total height, from the averages of 1,986 women and 4,082 men in ANSUR II (Gordon 2014).
// Seat numbers differ per brand, so for those the app says where to start (low, middle, high), never a number.
import { EX, focusLabel } from './data.js';
import { db, save, unit } from './store.js';

const SHARE = { armpit: 0.76, chest: 0.725, hip: 0.516, knee: 0.277, shoulder: 0.82, eye: 0.934, crotch: 0.48 };
export const SETUP_SOURCES = [
  ['Body measurements: Gordon et al. 2014, ANSUR II (1,986 women and 4,082 men)', 'https://www.openlab.psu.edu/ansur2/'],
  ['Bench height for hip thrusts: Contreras, 13 to 19 inches fits almost everyone, about 16 for most', 'https://bretcontreras.com/how-to-hip-thrust/'],
  ['Bike seat height: 88.3% of your inside leg is a common start, then adjust by feel', 'https://www.cyclingweekly.com/fitness/bike-fit/set-saddle-height-how-to-25379'],
];

// ---------- the body ----------
export const okHeight = h => h >= 120 && h <= 220;
export const okLeg = (leg, h) => leg / h >= 0.41 && leg / h <= 0.55;
// all = height in cm; leg and torso = the height that would fit this person's legs or upper body
export function bodyOf(p = db.profile) {
  const h = Number(p.height), leg = Number(p.inleg);
  if (!okHeight(h)) return null;
  const own = leg && okLeg(leg, h);
  return { all: h, leg: own ? leg / SHARE.crotch : h, torso: own ? (h - leg) / (1 - SHARE.crotch) : h, own };
}
const at = (b, k) => (['knee', 'hip'].includes(k) ? SHARE[k] * b.leg : SHARE.hip * b.leg + (SHARE[k] - SHARE.hip) * b.torso);
const IN = 2.54, inch = () => unit() === 'lb';
export const fmtHeight = cm => { if (!inch()) return `${Math.round(cm)} cm`; const n = Math.round(cm / IN); return `${Math.floor(n / 12)}′${n % 12}″`; };
const len = (a, b, step = 5) => { const r = v => (inch() ? Math.round(v / IN / (step > 1 ? 2 : 1)) * (step > 1 ? 2 : 1) : Math.round(v / step) * step), x = r(a), y = b ? r(b) : x; return `${x === y ? x : `${x}–${y}`} ${inch() ? 'in' : 'cm'}`; };
// "165", "1.65", "1,65", 5'5", "5 5" (only in pounds); returns cm or null
export function parseHeight(v) {
  const s = String(v).trim().replace(',', '.'), m = s.match(/^(\d)\s*(?:['′’]|ft|feet)\s*(\d{1,2}(?:\.\d+)?)?/i) || (inch() && s.match(/^(\d)\s+(\d{1,2})$/)), n = parseFloat(s);
  const cm = m ? (Number(m[1]) * 12 + Number(m[2] || 0)) * IN : n > 1 && n < 2.3 ? n * 100 : inch() && n >= 48 && n <= 86 ? n * IN : n;
  return okHeight(cm) ? Math.round(cm * 10) / 10 : null;
}
export const showLen = cm => (cm ? (inch() ? Math.round(cm / IN * 2) / 2 : Math.round(cm * 10) / 10) : '');
export const readLen = v => { const n = parseFloat(String(v).replace(',', '.')); return n > 0 ? (inch() ? n * IN : n) : null; };

// ---------- where to start ----------
const WORDS = {
  up: ['close to the lowest setting', 'a little below the middle', 'in the middle', 'a little above the middle', 'close to the highest setting'],
  back: ['close to the front', 'a little in front of the middle', 'in the middle', 'a little behind the middle', 'close to the back'],
  out: ['close to the shortest setting', 'a little shorter than the middle', 'in the middle', 'a little longer than the middle', 'close to the longest setting'],
};
// Machines are made for people of about 150 to 190 cm. dir -1: a taller person needs a lower setting (handles or pivot at a fixed height).
const place = (way, part, dir = 1) => b => { const f = Math.min(1, Math.max(0, (b[part] - 150) / 40)), x = dir > 0 ? f : 1 - f; return WORDS[way][x < 0.15 ? 0 : x < 0.42 ? 1 : x <= 0.58 ? 2 : x <= 0.85 ? 3 : 4]; };
const F = (name, tip, like) => ({ name, tip, like });
const LOW = F('Pulley', 'the lowest position', 'low'), HIGH = F('Pulley', 'the highest position', 'high');
const pulley = (like, fn, where) => F('Pulley', b => `about ${fn(b)} from the floor, ${where}`, like);
const CHEST = pulley('chest', b => len(at(b, 'chest')), 'at the height of your chest'), HIPH = pulley('hip', b => len(at(b, 'hip')), 'at the height of your hips');
const HOOKS = F('Bar height', b => `hooks about ${len(at(b, 'armpit'))} from the floor, level with your armpits`, 'rack');
const STOPS = F('Safety bars', 'just below the bar at your lowest point');
const seatDown = F('Seat', place('up', 'torso', -1));                 // the handles or the pivot stay where they are
const deck = F('Seat', place('up', 'torso', -1), 'deck');

const FIELDS = {
  'hip-abduction': [F('Seat', place('back', 'leg')), F('Start width')],
  'hip-adduction': [F('Seat', place('back', 'leg')), F('Start width')],
  'leg-press': [F('Seat', place('back', 'leg')), F('Backrest')],
  'leg-extension': [F('Backrest', place('back', 'leg')), F('Shin pad', place('out', 'leg')), F('Start')],
  'hack-squat': [F('Safety stops'), F('Feet')],
  'lying-leg-curl': [F('Ankle pad', place('out', 'leg')), F('Start')],
  'seated-leg-curl': [F('Backrest', place('back', 'leg')), F('Lower pad', place('out', 'leg')), F('Thigh pad')],
  'standing-calf-raise': [F('Shoulder pads', place('up', 'all'))],
  'seated-calf-raise': [F('Knee pad', place('up', 'leg'))],
  'machine-chest-press': [seatDown, F('Handles')],
  'lat-pulldown': [F('Thigh pad', place('up', 'leg')), F('Seat')],
  'back-extension': [F('Hip pad', place('up', 'leg'))],
  'pec-deck': [deck, F('Arms')],
  'reverse-pec-deck': [deck, F('Arms')],
  'machine-row': [seatDown, F('Chest pad', place('back', 'all'))],
  'diverging-low-row': [seatDown, F('Chest pad', place('back', 'all'))],
  'tbar-row': [F('Chest pad', place('up', 'all'))],
  'machine-shoulder-press': [seatDown],
  'machine-lateral-raise': [seatDown],
  'machine-dip': [seatDown],
  'smith-squat': [F('Bar height', b => `about ${len(at(b, 'armpit'))} from the floor, level with your armpits`), F('Safety stops', STOPS.tip)],
  'glute-kickback-machine': [F('Chest pad', place('up', 'all')), F('Foot plate')],
  'hip-thrust-machine': [F('Back pad'), F('Foot plate', place('out', 'leg'))],
  'ab-crunch-machine': [seatDown],
  'preacher-curl': [seatDown],
  'assisted-pull-up': [], 'knee-raise-station': [], 'seated-cable-row': [],
  treadmill: [F('Speed'), F('Incline')],
  'stationary-bike': [F('Seat height', b => `${place('up', 'leg')(b)}. That is about ${len(0.883 * SHARE.crotch * b.leg, 0, 1)} from the axle that both pedals turn around to the top of the seat`), F('Seat distance', place('back', 'leg')), F('Level')],
  elliptical: [F('Level'), F('Incline')],
  'rowing-machine': [F('Damper', '3 to 5'), F('Foot height')],
  'stair-climber': [F('Level')],
  'jump-rope': [F('Rope length', b => `about ${len(b.all + 90, b.all + 100)} with the handles. Stand on the middle: the handles reach your armpits`)],
  'cable-kickback': f => [f === 'high' ? HIPH : LOW],
  'cable-crossover': f => [f === 'mid' ? CHEST : f === 'upper' ? LOW : HIGH],
  'cable-side-crunch': f => [/^low/.test(f) ? LOW : f === 'mid-stand' ? CHEST
    : f === 'mid-kneel' ? pulley('kneel', b => len(at(b, 'chest') - 0.27 * b.leg), 'at the height of your chest when you kneel')
      : f === 'mid-sit' ? pulley('sit', b => len(43 + 0.25 * b.torso), 'at the height of your chest when you sit on a bench') : HIGH],
  'pull-through': [LOW], 'cable-lateral-raise': [LOW], 'cable-curl': [LOW], 'cable-hip-abduction': [LOW],
  'straight-arm-pulldown': [HIGH], 'triceps-pushdown': [HIGH], 'cable-crunch': [HIGH], 'cable-woodchop': [HIGH],
  'pallof-press': [CHEST],
  'face-pull': [pulley('face', b => len(at(b, 'shoulder'), at(b, 'eye')), 'between your upper chest and your eyes')],
  'cable-overhead-extension': [pulley('mid', b => len(at(b, 'knee'), at(b, 'hip')), 'between your knees and your hips')],
  'hip-thrust': [F('Bench height', b => `about ${len(Math.min(48, Math.max(33, 0.245 * b.torso)), 0, 1)}. The edge sits just under your shoulder blades`)],
  'step-up': [F('Box height', b => `start at about ${len(0.2 * b.leg, 0, 1)}. At most ${len(at(b, 'knee'), 0, 1)}, the height of your knee`)],
  'bulgarian-split-squat': [F('Bench height', b => `about ${len(0.23 * b.leg, at(b, 'knee'), 1)}, at your knee or a little lower`), F('Front foot')],
  'back-squat': [HOOKS, STOPS], 'front-squat': [HOOKS, STOPS], 'good-morning': [HOOKS, STOPS], ohp: [HOOKS],
  'bench-press': [F('Bar height', 'low enough to lift the bar out with your shoulders still on the bench'), F('Safety bars', 'level with your chest, or just below')],
  'incline-db-press': [F('Bench angle', '30–45°')],
  'seated-db-press': [F('Backrest', 'upright, or one notch back')],
};
// These are set up differently for every variation, so each one keeps its own settings
const PER_FOCUS = ['cable-kickback', 'cable-crossover', 'cable-side-crunch'];
export const fieldsOf = (id, focus = '') => { const f = FIELDS[id]; return typeof f === 'function' ? f(focus || '') : f || []; };
const keyOf = (id, focus) => (PER_FOCUS.includes(id) && focus ? `${id}@${focus}` : id);
export const savedOf = (id, focus) => db.mySetup?.[keyOf(id, focus)] || null;
export function saveSetup(id, focus, v, note) {
  const k = keyOf(id, focus), clean = Object.fromEntries(Object.entries(v).map(([n, x]) => [n, String(x).trim()]).filter(([, x]) => x));
  db.mySetup ||= {};
  if (Object.keys(clean).length || note.trim()) db.mySetup[k] = { v: clean, note: note.trim() }; else delete db.mySetup[k];
  save();
}
// The same pulley height, rack or machine in another exercise: { v, ex }, or null
export function fromOther(id, focus, f) {
  if (!f.like) return null;
  const me = keyOf(id, focus);
  for (const [k, s] of Object.entries(db.mySetup || {}).reverse()) {
    const [ex, fo = ''] = k.split('@');
    if (k === me || !EX[ex] || !s.v?.[f.name]) continue;
    if (fieldsOf(ex, fo).some(o => o.name === f.name && o.like === f.like)) return { v: s.v[f.name], name: EX[ex].name + (fo ? ` (${focusLabel(EX[ex], fo)})` : '') };
  }
  return null;
}
export const tipOf = (f, b = bodyOf()) => (typeof f.tip === 'function' ? (b ? f.tip(b) : '') : f.tip || '');
export const needsHeight = (id, focus) => !bodyOf() && fieldsOf(id, focus).some(f => typeof f.tip === 'function');
export const perFocus = id => PER_FOCUS.includes(id);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

// ---------- screens ----------
export default ({ esc, small, ICON, sheet, sheetHead, toast, redraw }) => {
  const word = ex => (ex.eq.some(e => e === 'machine' || e === 'cardio') && ex.id !== 'jump-rope' ? 'Machine setup' : 'Setup');
  const values = (id, focus) => { const s = savedOf(id, focus); return s ? fieldsOf(id, focus).filter(f => s.v[f.name]).map(f => [f.name, s.v[f.name]]) : []; };
  // In the workout: the saved settings, or where to start, or only the button
  function line(ex, focus, done) {
    const s = savedOf(ex.id, focus), list = values(ex.id, focus), btn = inner => `<button class="my-set" data-act="setup-info" data-id="${ex.id}" data-focus="${esc(focus || '')}">${inner}</button>`;
    if (s) return btn(`${small(ICON.sliders, 15)}<span>${list.map(([n, v]) => `<span class="ms">${n} <b>${esc(v)}</b></span>`).join('')}${s.note ? `<em>${esc(s.note)}</em>` : ''}</span>`);
    const b = bodyOf(), f = done || !b ? null : fieldsOf(ex.id, focus).find(x => typeof x.tip === 'function');
    return f ? btn(`${small(ICON.sliders, 15)}<span><span class="ms-t">At ${fmtHeight(b.all)} · ${f.name}: ${f.tip(b).split('. ')[0]}</span></span>`) : '';
  }
  const link = (ex, focus, shown) => (shown || !(ex.setup || fieldsOf(ex.id, focus).length) ? '' : `<button class="setup-link" data-act="setup-info" data-id="${ex.id}" data-focus="${esc(focus || '')}">${small(ICON.sliders, 13)} ${word(ex)}</button>`);
  const tips = ex => (ex.setup ? `<ul class="cues">${ex.setup.map(x => `<li>${x}</li>`).join('')}</ul>` : '');

  // On the exercise page
  function section(ex, focus, showTips) {
    const fields = fieldsOf(ex.id, focus), s = savedOf(ex.id, focus), b = bodyOf();
    const rows = fields.map(f => { const v = s?.v[f.name], t = tipOf(f, b); return v || t ? `<div class="ms-row"><span>${f.name}</span><div>${v ? `<b>${esc(v)}</b>` : cap(t)}</div></div>` : ''; }).join('');
    const btn = (l, cls = '') => `<button class="btn block ${cls}" style="margin-top:12px" data-act="setup-info" data-id="${ex.id}" data-focus="${esc(focus || '')}">${small(s ? ICON.edit : ICON.plus, 15)} ${l}</button>`;
    if (!fields.length && !ex.setup && !s) return `<section class="sec"><h2>${small(ICON.sliders, 17)} Your note</h2><p class="note" style="margin-top:-4px">Something to remember next time. You see it in the workout.</p>${btn('Add a note')}</section>`;
    const from = fields.some(f => !s?.v[f.name] && typeof f.tip === 'function') && b;
    return `<section class="sec"><h2>${small(ICON.sliders, 17)} ${fields.length || ex.setup ? 'Your setup' : 'Your note'}</h2>
      ${from ? `<p class="note" style="margin-top:-4px">Where to start at ${fmtHeight(b.all)}. Adjust until it fits, then save your own settings.</p>` : needsHeight(ex.id, focus) ? '<p class="note" style="margin-top:-4px">Add your height to see where to start.</p>' : ''}
      ${rows ? `<div class="ms-rows">${rows}</div>` : ''}${s?.note ? `<p class="ms-note">${esc(s.note)}</p>` : ''}
      ${showTips && ex.setup ? `<h3 class="sub">Check that it fits</h3>${tips(ex)}` : ''}
      ${btn(s ? 'Change' : fields.length ? 'Save my settings' : 'Add a note')}</section>`;
  }

  function open(ex, focus = '') {
    const fields = fieldsOf(ex.id, focus), s = savedOf(ex.id, focus), vName = perFocus(ex.id) && ex.focus ? ` (${esc(focusLabel(ex, focus))})` : '';
    const tipRows = () => fields.map(f => {
      const t = tipOf(f), o = fromOther(ex.id, focus, f);
      return `${o ? `<button class="btn sm ms-use" data-use="${f.name}" data-v="${esc(o.v)}">Use ${esc(o.v)}</button><span>From your ${esc(o.name)}. Only for the same ${f.like === 'rack' ? 'rack' : f.like === 'deck' ? 'machine' : 'cable station'}.</span>` : ''}${t ? `<span>${typeof f.tip === 'function' ? `At ${fmtHeight(bodyOf().all)}` : 'Start with'}: ${t}.</span>` : ''}`;
    });
    const first = tipRows();
    sheet(`${sheetHead(`${fields.length || ex.setup ? word(ex) : 'Your note'}: ${esc(ex.name)}`)}<div class="sheet-body ms-sheet">
      ${needsHeight(ex.id, focus) ? `<div class="field ms-h"><label for="ms-h">Your height (${inch() ? 'feet and inches' : 'cm'})</label><input id="ms-h" ${inch() ? 'placeholder="5′5″"' : 'type="number" inputmode="decimal" placeholder="e.g. 168"'}><span class="note">The app then says where to start. It is kept in your profile, only on this phone.</span></div>` : ''}
      ${fields.length ? `<p class="note" style="margin-top:0">Fill in the numbers you use${vName ? `. These are for this variation${vName}` : ''}. Next time you see them in the workout.</p>` : ''}
      ${fields.map((f, i) => `<div class="ms-f"><label for="ms-${i}">${f.name}</label><input id="ms-${i}" data-n="${f.name}" maxlength="14" autocomplete="off" placeholder="–" value="${esc(s?.v[f.name] || '')}"><div class="ms-tip" data-t="${i}">${first[i]}</div></div>`).join('')}
      <div class="field" style="margin-top:12px"><label for="ms-note">Note</label><input id="ms-note" maxlength="80" autocomplete="off" placeholder="${fields.length ? 'e.g. the machine by the window' : 'e.g. keep the elbows closer'}" value="${esc(s?.note || '')}"></div>
      <button class="btn primary block" data-save>${small(ICON.check)} Save</button>
      ${s ? '<button class="btn ghost block" style="margin-top:6px" data-clear>Delete these settings</button>' : ''}
      ${ex.setup ? `<h4 class="cues-h">Check that it fits</h4>${tips(ex)}` : ''}
      ${fields.some(f => typeof f.tip === 'function') ? `<details class="ms-why"><summary>How the app suggests this</summary><p>It estimates the height of your knees, hips, chest and armpits from your total height, with averages from a large body survey. Seats and pads have different numbers on every brand, so there the app only says low, middle or high. That part is a rule of thumb. How it feels always comes first.</p><p>Are your legs long or short for your height? Fill in your inside leg in Profile and the suggestions change with it.</p><p>${SETUP_SOURCES.map(([t, u]) => `<a class="fi-src" href="${u}" target="_blank" rel="noopener">${t}</a>`).join('<br>')}</p></details>` : ''}</div>`, (el, close) => {
      el.addEventListener('change', e => {
        if (e.target.id !== 'ms-h' || !e.target.value) return;
        const h = parseHeight(e.target.value);
        if (!h) return toast('That height does not look right');
        db.profile.height = h; save();
        el.querySelector('.ms-h').remove();
        tipRows().forEach((t, i) => { el.querySelector(`[data-t="${i}"]`).innerHTML = t; });
        redraw();
      });
      el.addEventListener('click', e => {
        const use = e.target.closest('[data-use]');
        if (use) el.querySelector(`[data-n="${use.dataset.use}"]`).value = use.dataset.v;
        const del = e.target.closest('[data-clear]');
        if (!del && !e.target.closest('[data-save]')) return;
        const v = del ? {} : Object.fromEntries([...el.querySelectorAll('[data-n]')].map(x => [x.dataset.n, x.value]));
        saveSetup(ex.id, focus, v, del ? '' : el.querySelector('#ms-note').value);
        close(); redraw();
        toast(del ? 'Settings deleted' : savedOf(ex.id, focus) ? 'Saved. You see it in your workouts' : 'Nothing filled in');
      });
    });
  }
  return { line, link, section, open };
};
