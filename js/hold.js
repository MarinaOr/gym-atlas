// A timer for holds in a workout (dead hang, plank, wall sit…): 5 s to get ready, then the seconds of the set count
// down, with a beep halfway for exercises done on each side. At the end the set is ticked off with the time, and the
// rest countdown starts. "Done" saves the time held so far. It sits above the menu on every screen, like the rest bar.
import { stopRest } from './rest.js';

const READY = 5;
let W = null;        // { label, sub, sec, each, onDone, t0, timer, wake, said }
let H = null;        // { beep, icons }

// Targets in seconds ("20–45 s", "30 s each side"); not minutes of cardio or metres of a carry
export const isHold = reps => /\d\s*(s|sec)\b/.test(String(reps || '').split('×').pop());
export const holdNow = () => W;
export function initHold(hooks) { H = hooks; }

const el = () => document.getElementById('hold-bar');
const total = () => W.sec * (W.each ? 2 : 1);
const elapsed = () => (Date.now() - W.t0) / 1000;

export function startHold(o) {
  stopHold(); stopRest();
  W = { ...o, t0: Date.now(), said: {} };
  const w = W;
  navigator.wakeLock?.request('screen').then(x => { if (W === w) w.wake = x; else x.release(); }).catch(() => {});
  document.body.classList.add('holding');
  W.timer = setInterval(tick, 200);
  draw();
}
export function stopHold() {
  if (!W) return;
  clearInterval(W.timer); W.wake?.release?.(); W = null;
  document.body.classList.remove('holding');
  el()?.remove();
}
// Stop now and keep the seconds held (per side for exercises done on each side)
export function holdDone() {
  if (!W) return;
  const held = Math.max(0, elapsed() - READY);
  if (held < 1) { stopHold(); return; }
  finish(Math.round(W.each ? held / 2 : held));
}
function finish(sec) {
  const done = W.onDone;
  stopHold();
  done(sec);
}
function once(key, fn) { if (!W.said[key]) { W.said[key] = true; fn(); } }
function tick() {
  if (!W) return;
  const e = elapsed();
  if (e < READY) {
    const left = Math.ceil(READY - e);
    if (left <= 3) once(`r${left}`, () => H.beep(520, 90));
  } else {
    once('go', () => { H.beep(880, 200); navigator.vibrate?.(80); });
    const held = e - READY;
    if (W.each && held >= W.sec) once('side', () => { H.beep(660, 220); navigator.vibrate?.(120); });
    const left = Math.ceil(total() - held);
    if (left <= 3 && left > 0) once(`g${left}`, () => H.beep(620, 70));
    if (held >= total()) { H.beep(990, 260); navigator.vibrate?.([60, 60, 60]); finish(W.sec); return; }
  }
  draw();
}
// Built once per phase; paint() only changes the numbers, so the buttons stay put under a finger
function draw() {
  let b = el();
  if (!b) { b = document.createElement('div'); b.id = 'hold-bar'; b.className = 'follow-bar hold-bar'; b.setAttribute('role', 'timer'); document.body.append(b); }
  const ph = phase();
  if (b.dataset.ph !== ph) {
    b.dataset.ph = ph;
    b.innerHTML = `<div class="fb-main"><div class="fb-clock ${ph === 'ready' ? 'ready' : 'go'}"><span></span></div>
        <div class="fb-t"><small>${{ ready: 'Get ready', hold: 'Hold', first: 'First side', second: 'Second side' }[ph]}</small><b>${W.label}</b><span>${W.sub} · ${W.sec} s${W.each ? ' each side' : ''}</span></div></div>
      <div class="fb-btns">${ph === 'ready' ? '' : `<button class="btn primary" data-act="hold-done">${H.icons.check} Done, save <em></em></button>`}<button class="btn" data-act="hold-cancel">Cancel</button></div>`;
  }
  paint(b);
}
function phase() {
  const held = elapsed() - READY;
  return held < 0 ? 'ready' : !W.each ? 'hold' : held < W.sec ? 'first' : 'second';
}
function paint(b) {
  const e = elapsed(), ready = e < READY, held = Math.max(0, e - READY);
  const left = ready ? READY - e : total() - held, p = ready ? e / READY : held / total();
  b.querySelector('.fb-clock').style.setProperty('--p', Math.min(1, p));
  b.querySelector('.fb-clock span').textContent = ready ? Math.ceil(left) : clock(Math.ceil(left));
  const save = b.querySelector('[data-act="hold-done"] em');
  if (save) save.textContent = `${Math.floor(W.each ? held / 2 : held)} s`;
}
const clock = s => `${Math.floor(s / 60)}:${String(Math.max(0, s) % 60).padStart(2, '0')}`;
