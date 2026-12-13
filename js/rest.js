// The rest countdown between sets. It starts when a set is ticked off and shows in a bar above the menu on every
// screen: red while it is too soon, yellow when a lighter set is fine, green when the muscles have recovered.
// After the last set of an exercise the same countdown has another look: blue, "Change exercise", with a picture of the next one
// and a Start exercise button. A hold (dead hang, plank) starts its own timer from here (hold.js).
// The start time is stored, so it goes on after a reload or with the screen off.
import { db, save, today } from './store.js';
import { restFor, restText, REST_TYPES } from './timing.js';

const KEY = 'gymatlas.rest';
const clock = s => `${Math.floor(s / 60)}:${String(Math.max(0, s) % 60).padStart(2, '0')}`;
const PHASE = ['red', 'yellow', 'green', 'over'];
const TEXT = { red: 'Rest', yellow: 'Almost there', green: 'Ready', over: 'Go' };
const HINT = { red: 'Breathe, it is still too soon', yellow: 'Fine for a lighter set', green: 'Recovered: start when you like', over: 'Time for the next set' };
const ROUND = { red: 'Breathe, the next round comes soon', yellow: 'Almost rested', green: 'Rested: start the next round', over: 'Time for the next round' };
const CHANGE = { red: 'Go there and set it up', yellow: 'Set it up, almost rested', green: 'Rested: start when you like', over: 'Time to start' };
let R = null;        // { date, i, ex, t: [red until, yellow until, end] in s, t0, extra }
let H = null;        // what the app provides: next(R) -> { i, label, sub, change (another exercise), pic } | null, done(R), beep, icons
let timer = 0, wake = null, phase = '';

export const restOn = () => db.profile.rest !== false;
const el = () => document.getElementById('rest-bar');
const store = () => { try { R ? localStorage.setItem(KEY, JSON.stringify(R)) : localStorage.removeItem(KEY); } catch { /* no storage */ } };
const elapsed = () => (Date.now() - R.t0) / 1000;
const marks = () => R.t.map(x => Math.max(10, x + R.extra));
const phaseAt = s => PHASE[marks().filter(m => s >= m).length];

export function initRest(hooks) {
  H = hooks;
  try { R = JSON.parse(localStorage.getItem(KEY)); } catch { R = null; }
  if (R && (R.date !== today() || elapsed() > R.t[2] + R.extra + 120 || elapsed() < 0)) { R = null; store(); }
  document.addEventListener('visibilitychange', () => { if (R && !document.hidden) { tick(); hold(); } });
  if (R) run();
}
// A set of exercise i (its place in the workout, or in the day of challenge ch) was just done
// t: other times than the exercise's own, [red until, yellow until, end] in s (the change and rest of a circuit)
export function startRest(date, i, it, ch, t) {
  const r = t ? { t } : restFor(it);
  if (!restOn() || date !== today() || !r) return;
  R = { date, i, ex: it.ex, t: r.t, t0: Date.now(), extra: 0, ...(ch ? { ch } : {}) };
  if (!H.next(R)) { stopRest(); return; }
  store(); run();
}
export function stopRest() {
  R = null; store(); clearInterval(timer); timer = 0; phase = '';
  wake?.release?.(); wake = null;
  el()?.remove(); document.body.classList.remove('resting');
}
export function restAdd(s) { if (R) { R.extra = Math.max(-R.t[2] + 20, R.extra + s); phase = ''; store(); draw(); } }
export const restNow = () => R;
// Call after anything in the workout changed: the next set may be another one, or there is none left
export function restSync() { if (R) { if (H.next(R)) draw(); else stopRest(); } }

function hold() { if (!wake) navigator.wakeLock?.request('screen').then(w => { if (!R) w.release(); else { wake = w; w.addEventListener('release', () => { wake = null; }); } }).catch(() => {}); }
function run() {
  clearInterval(timer);
  phase = phaseAt(elapsed());
  hold(); draw();
  timer = setInterval(tick, 250);
}
function tick() {
  if (!R) return;
  const s = elapsed(), p = phaseAt(s);
  if (s > marks()[2] + 120) { stopRest(); return; }
  if (p !== phase) {
    const before = phase; phase = p;
    if (before && db.profile.restSound !== false) {
      if (p === 'yellow') H.beep(520, 140);
      else if (p === 'green') { H.beep(760, 160); setTimeout(() => H.beep(980, 220), 200); }
      else if (p === 'over') { H.beep(980, 160); setTimeout(() => H.beep(980, 160), 230); setTimeout(() => H.beep(1240, 300), 460); }
    }
    if (before) navigator.vibrate?.(p === 'yellow' ? 60 : p === 'green' ? [90, 60, 90] : [140, 70, 140, 70, 140]);
    draw(); return;
  }
  paint();
}
function draw() {
  const n = H.next(R);
  if (!n) { stopRest(); return; }
  let b = el();
  if (!b) { b = document.createElement('div'); b.id = 'rest-bar'; b.className = 'rest-bar'; b.setAttribute('role', 'timer'); document.body.append(b); document.body.classList.add('resting'); }
  const [a, m, z] = marks(), p = phaseAt(elapsed()), pc = x => `${x / z * 100}%`;
  b.dataset.p = p;
  b.classList.toggle('change', !!n.change);
  b.innerHTML = `<div class="rb-top">
      <button class="rb-clock" data-act="rest-info" aria-label="How long to rest"><b></b></button>
      <div class="rb-t"><b>${n.round ? (p === 'over' ? TEXT[p] : 'Rest after the round') : n.change ? 'Change exercise' : TEXT[p]}</b><span>${(n.round ? ROUND : n.change ? CHANGE : HINT)[p]}</span></div>
      <button class="btn sm" data-act="rest-add" data-v="-30" aria-label="30 seconds less">−30</button>
      <button class="btn sm" data-act="rest-add" data-v="30" aria-label="30 seconds more">+30</button>
      <button class="icon-btn" data-act="rest-stop" aria-label="Stop the countdown">${H.icons.x}</button></div>
    <div class="rb-line" aria-hidden="true"><i class="r" style="width:${pc(a)}"></i><i class="y" style="width:${pc(m - a)}"></i><i class="g" style="width:${pc(z - m)}"></i><em></em></div>
    <div class="rb-next">${n.change && n.pic ? `<span class="fig-box rb-pic">${n.pic}</span>` : ''}<a href="${n.href || `#/day/${R.date}`}"><small>Next</small><b>${n.label}</b><span>${n.sub}</span></a>
      ${n.swap ? `<button class="icon-btn" data-act="rest-swap" aria-label="Swap for a similar exercise" title="Swap">${H.icons.swap}</button>` : ''}
      ${goBtn(n, p)}</div>`;
  paint();
}
// A new exercise or a hold starts with a button of its own; otherwise the button ticks off the set that was just done
function goBtn(n, p) {
  const cls = `btn sm ${p === 'green' || p === 'over' ? 'go' : ''}`;
  if (n.change || (n.hold && !R.ch)) return `<button class="${cls}" data-act="rest-go">${H.icons.play} ${n.change ? 'Start exercise' : 'Start set'}</button>`;
  return `<button class="${cls}" data-act="rest-set">${H.icons.check} Set done</button>`;
}
function paint() {
  const b = el();
  if (!b) { draw(); return; }
  const s = elapsed(), z = marks()[2], left = Math.ceil(z - s);
  b.querySelector('.rb-clock b').textContent = left > 0 ? clock(left) : `+${clock(Math.floor(s - z))}`;
  b.querySelector('.rb-line em').style.left = `${Math.min(100, s / z * 100)}%`;
}

// What the colours mean, the times per kind of exercise, and the switches
export function restInfo(sheet, head) {
  const row = r => `<div class="rest-row"><b>${r.label}</b><div class="rb-line"><i class="r" style="width:${r.t[0] / 2.4}%">${clock(r.t[0])}</i><i class="y" style="width:${(r.t[1] - r.t[0]) / 2.4}%">${clock(r.t[1])}</i><i class="g" style="width:${(r.t[2] - r.t[1]) / 2.4}%">${clock(r.t[2])}</i></div></div>`;
  sheet(`${head('Rest between sets')}<div class="sheet-body">
    <ul class="cues rest-key"><li class="r"><b>Red:</b> too soon. You would do fewer reps.</li><li class="y"><b>Yellow:</b> fine for a lighter set, or when you are short of time.</li><li class="g"><b>Green:</b> recovered. The best moment for a hard set.</li><li class="c"><b>Blue:</b> change exercise. You did all the sets, so use the rest to go to the next one and set it up.</li></ul>
    ${Object.values(REST_TYPES).map(row).join('')}
    <p class="note">For strength, people with training experience do best with more than 2 minutes; for beginners 1–2 minutes are enough (<a href="https://pubmed.ncbi.nlm.nih.gov/28933024/" target="_blank" rel="noopener">Grgic et al. 2018</a>). For muscle growth, more than 60 seconds is slightly better, with little difference above 90 (<a href="https://doi.org/10.3389/fspor.2024.1429789" target="_blank" rel="noopener">Singer et al. 2024</a>). The limits per exercise are this app's reading of those studies.</p>
    <label class="sw-row"><span>Start the countdown when I tick a set</span><input type="checkbox" data-rest="rest" ${restOn() ? 'checked' : ''}></label>
    <label class="sw-row"><span>Sound when the colour changes</span><input type="checkbox" data-rest="restSound" ${db.profile.restSound !== false ? 'checked' : ''}></label>
    <p class="note">The screen stays on during the countdown. If you turn it off, the time goes on, but the phone can't make a sound.</p></div>`,
  box => box.addEventListener('change', e => { const k = e.target.dataset.rest; if (!k) return; db.profile[k] = e.target.checked; save(); if (k === 'rest' && !e.target.checked) stopRest(); }));
}
export { restText, restFor };
