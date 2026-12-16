import { EXERCISES, EX, MUSCLES, GROUPS, EQUIP, focusList, focusLabel, withFocus } from './data.js';
import { hlFor } from './figure.js';
import { howHTML } from './steps.js';
import { HANDLES, closeProps, holdFor, handlesFor } from './grips.js';
import { bodyMap } from './bodymap.js';
import { play3D, supported, musclePicture } from './viewer3d.js';
import { generate, alternatives, resize, defaultsFor, GROUP_PRESETS, levelOf, cardioItem, isCardio } from './plangen.js';
import { parseScaleCSV, parseNum, readReport } from './scale.js';
import { routine, totalMin, MOVE, blocks, steps as routineSteps, arrangeMoves } from './mobility.js';
import { CIRCUITS, CIRCUIT, SWITCH, roundRest, circuitItems, ownCircuit, tidy, members, roundOf } from './circuits.js';
import { KINDS, FLOW, flowMoves, flowMin, flowDone, setFlowDone, loadOwn, ownFlows, twoSided, agendaOf, setAgenda, isSession, isAfter, sessionId, LENGTHS } from './flows.js';
import moveViews, { TAG } from './moveviews.js';
import weekViews, { flowEmoji, flowShort } from './weekviews.js';
import { flowsOn, challengesOn, ownSession, refreshLinks, syncWorkout, unlink, started, snapshot } from './agenda.js';
import { CHALLENGE, activeChallenges, planOf, taskItem } from './challenges.js';
import { mixWeek } from './weekmix.js';
import { prefFor, varied } from './likes.js';
import { evaluate, evaluateWeek, cardioMinutes } from './plancheck.js';
import { LEVELS as EFFORT, levelsOf, levelOf as cardioLevel } from './cardio.js';
import { addPhoto, removePhoto, showPhotos, photoURL, photoBackup, restorePhotos } from './photos.js';
import './setup.js';
import setupViews, { parseHeight, showLen, readLen, okLeg, fmtHeight } from './mysetup.js';
import { patternName } from './moves.js';
import { RENDERS, FORM_PICS } from './renders.js';
import './form.js';
import { stats, PERIODS } from './stats.js';
import { workoutTime, fmtRange, circuitTime } from './timing.js';
import { initRest, startRest, stopRest, restAdd, restSync, restNow, restInfo, restFor, restText } from './rest.js';
import { initHold, startHold, stopHold, holdDone, isHold } from './hold.js';
import { BARS, barsFor, usesBar, barFor, barKg, minOf, platesFor, loadText, barPic } from './bars.js';
import { GOALS, GOAL_IDS, goalsOf, mixText, coreFit, coreFitText, DAY_NAMES, SESSION_MINUTES, targetsFor, criteria, cardioMax, MAX_FOCUS, AREAS as BODY_AREAS, AREA_LEVELS, AREA_PRESETS, areasFor, areaSummary, areaTargetText } from './goals.js';
import { buildWeek, pickCardioDays, shapeFor, orderFor, renameWorkout } from './weekplan.js';
import { goalShape, targetsOn, otherReps, forGoal, aimFor, spare, spareText, repsText, effortText } from './aim.js';
import { focusOf, setFocus, weekSets, areaSets, suggestFocus } from './focus.js';
import { ACTIVITIES, INTENSITY, AREAS, kindOf, activityName, activitiesOn, countedActs, activityKcal, activityEffect, dayEffect, flowKcal, planKcal, doneKcal, exerciseKcal, dayKcal, weekKcal, fmtKcal, bodyKg, countedItems, missedWorkout } from './energy.js';
import {
  db, save, replaceAll, stepOf, iso, parseISO, today, addDays, fmtDate, disp, toKg, fmtW, unit,
  allTemplates, getTemplate, uid, parseReps, isTimed, PER_LABEL,
  lastPerf, history, e1rm, fmtSet, getSession, ensureSession, newItem, applyTemplate,
  effectiveBW, latestBody, leanMass, addBody, roundTo, LEVELS, profileLevel, likeOf, beforeSave,
} from './store.js';
import { suggest, startWeight, repsWith, bandRec, bodyweightTip, plan as loadPlan, layoff, kindOfLift, PACE, everyText, LOAD_SOURCES } from './load.js';

const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const view = $('#view'), topbar = $('#top');
// ---------- cardio & workout time ----------
// Cardio is logged as minutes (in the reps column) and an optional distance (in the weight column,
// shown in km, or miles when the profile uses lb).
const distUnit = () => (unit() === 'lb' ? 'mi' : 'km');
const fmtCardio = x => [x.r != null && x.r !== '' ? `${x.r} min` : '', x.w ? `${disp(x.w)} ${distUnit()}` : ''].filter(Boolean).join(' · ') || '—';
const setFmt = ex => (ex?.rec.cardio ? fmtCardio : x => fmtSet(x));
// "1–3 min": the shortest and the longest rest the exercises need
const restSpan = items => { const r = items.map(restFor).filter(Boolean).flatMap(x => [x.t[1] / 60, x.t[2] / 60]); return r.length ? `${Math.floor(Math.min(...r))}–${Math.ceil(Math.max(...r))} min` : 'a few minutes'; };
const PLAN_SIZES = [4, 6, 8, 10, 12, 15, 20];
function timeHTML(items, cls = '') {
  if (!items.length) return '';
  const t = workoutTime(items);
  return `<div class="time-est ${cls}"><b>${small(ICON.clock, 15)} About ${fmtRange(t.lo, t.hi)}</b><span>Exercises ${fmtRange(...t.exercises)}${t.warm ? ` · warm-up ${t.warm} min` : ''}${t.stretch ? ` · stretching ${t.stretch} min` : ''} · resting ${restSpan(items)} between sets</span></div>`;
}

// 3D render file name for an exercise or focus option ("hip-thrust@hams" -> "hip-thrust--hams"), or null if there is none
const r3d = ex => { const k = (ex.use || ex.id).replace('@', '--'); return RENDERS.has(k) ? k : null; };
const imgSrc = (k, w) => `img/ex/${k}-${w}.webp`;
// Picture of an exercise
const thumb = (ex, which) => {
  const k = r3d(ex), w = which === 's' || which === 'e' ? which : (ex.fig?.thumb ?? 1) === 0 ? 's' : 'e';
  return k ? `<img class="r3d" src="${imgSrc(k, w)}" alt="" loading="lazy" decoding="async">` : '';
};
// Start and end pictures that cross-fade: for phones without WebGL. A held stretch stays long in its end position.
function animate3d(host, k, name, hold) {
  host.innerHTML = `<div class="r3d-anim"><img src="${imgSrc(k, 's')}" alt="${esc(name)}: start position"><img class="e" src="${imgSrc(k, 'e')}" alt="${esc(name)}: end position"></div>`;
  const end = host.querySelector('img.e');
  let playing = true, at = 0, n = 0;
  const set = v => { at = v; n = 0; end.classList.toggle('on', !!v); };
  const timer = setInterval(() => { if (!host.isConnected) clearInterval(timer); else if (playing && (!hold || ++n % (at ? 7 : 1) === 0)) set(at ? 0 : 1); }, hold ? 1500 : 1700);
  return {
    get playing() { return playing; },
    play() { playing = true; },
    pause() { playing = false; },
    show(v) { playing = false; set(v); },
    stop() { clearInterval(timer); },
  };
}
let CAN_3D = null;
// Stretches and poses you hold: the figure goes in once and stays, it doesn't go up and down
const isHeld = d => d.kind === 'stretch' || (!!d.hold && d.kind !== 'pilates');
// The moving 3D figure (viewer3d.js). Without WebGL the start and end pictures alternate instead.
// opts: controls (turn and zoom by touch), onFrame, onMove.
function heroAnim(host, d, opts = {}) {
  const k = r3d(d);
  CAN_3D = CAN_3D ?? supported();
  const hold = isHeld(d);
  if (!CAN_3D) return animate3d(host, k, d.name, hold);
  // a warm-up move can borrow an exercise's figure
  const [id, fid] = (d.use || '').split('@'), src = d.use ? withFocus(EX[id], fid) : d;
  host.innerHTML = `<img class="v3d-wait" src="${imgSrc(k, 's')}" alt="">`;
  let cur = play3D(host, src, Object.keys(hlFor(src, MUSCLES)), {
    ...opts, hold, onError() { CAN_3D = false; if (host.isConnected) { host.innerHTML = ''; cur = animate3d(host, k, d.name, hold); opts.onError?.(); } },
  });
  return new Proxy({}, { get: (_, n) => { const v = cur[n]; return typeof v === 'function' ? v.bind(cur) : v === undefined && n !== 'position' ? () => {} : v; } });
}
const is3D = d => !!r3d(d) && CAN_3D !== false;
// Controls under the 3D figure
const VIEWS = [[0, 'Front'], [90, 'Side'], [180, 'Back']];
const camRow = () => `<div class="cam-row"><div class="cam-2"><div class="seg" id="cam-view">${VIEWS.map(([v, l]) => `<button data-act="cam-view" data-v="${v}">${l}</button>`).join('')}</div>
      <div class="seg"><button data-act="cam-zoom" data-v="1.35" aria-label="Zoom out">−</button><button data-act="cam-zoom" data-v="0.74" aria-label="Zoom in">+</button></div></div>
    <p class="note">Drag to turn, pinch or double-tap to zoom. Move the slider to follow the movement at your own pace.</p></div>`;
function heroOpts() {
  const sl = $('#anim-pos');
  return {
    controls: true,
    onFrame(p) { if (sl && document.activeElement !== sl) sl.value = Math.round(p * 1000); else if (sl && anim?.playing) sl.value = Math.round(p * 1000); },
    onMove() { document.querySelectorAll('[data-act="cam-view"]').forEach(x => x.classList.remove('on')); },
    onError() { $('.hero')?.classList.remove('is3d'); },
  };
}
const setPlayIcon = on => { const p = $('.hero .play'); if (p) { p.innerHTML = on ? ICON.pause : ICON.play; p.setAttribute('aria-label', on ? 'Pause' : 'Play'); } };
const exHref = (id, fid) => `#/ex/${id}${fid ? '/' + fid : ''}`;
const musclesOf = ms => ms.map(m => MUSCLES[m].name).join(' · ');
const LEVEL_NAME = LEVELS, userLevel = profileLevel;
const HARD_NAME = { Beginner: 'Easy', Intermediate: 'Medium', Advanced: 'Hard' };      // how hard an exercise is to learn
const tooHard = exId => levelOf(exId) > userLevel();
const levelBadge = exId => (tooHard(exId) ? `<span class="lvl-badge" title="Harder than your level">${HARD_NAME[EX[exId].level]}</span>` : '');

const I = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`;
// One icon family: 24 px grid, 2 px rounded strokes (same style as the bottom bar).
const ICON = {
  camera: I('<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>'),
  back: I('<path d="m15 18-6-6 6-6"/>'),
  next: I('<path d="m9 18 6-6-6-6"/>'),
  play: I('<path d="M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.7l-12-7.5A1 1 0 0 0 7 4.5z" fill="currentColor"/>'),
  pause: I('<rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor"/>'),
  grow: I('<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/>'),
  check: I('<path d="M5 12.5 10 17 19 7"/>', 'stroke-width="3"'),
  plus: I('<path d="M12 5v14M5 12h14"/>'),
  minus: I('<path d="M5 12h14"/>'),
  trash: I('<path d="M4 7h16M10 11v6M14 11v6M9 7V4.5h6V7M6 7l1 12.5a1.5 1.5 0 0 0 1.5 1.5h7a1.5 1.5 0 0 0 1.5-1.5L18 7"/>'),
  up: I('<path d="m6 15 6-6 6 6"/>'),
  down: I('<path d="m6 9 6 6 6-6"/>'),
  updown: I('<path d="m8 9 4-4 4 4M8 15l4 4 4-4"/>'),
  top: I('<path d="M6 4h12M7 14l5-5 5 5M12 9v11"/>'),
  bottom: I('<path d="M6 20h12M7 10l5 5 5-5M12 15V4"/>'),
  close: I('<path d="M6 6l12 12M18 6 6 18"/>'),
  cal: I('<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
  swap: I('<path d="M4 8h13l-4-4M20 16H7l4 4"/>'),
  grip: I('<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/>', 'stroke-width="3.2"'),
  flame: I('<path d="M12 21a6 6 0 0 0 6-6c0-4-3-6.5-4-10-2.5 1.5-4 4-4 6.5-1-.5-1.6-1.6-1.8-2.6C6.8 10.3 6 12.3 6 15a6 6 0 0 0 6 6z"/><path d="M12 21a2.5 2.5 0 0 1-2.5-2.5c0-1.7 1.3-2.6 2.5-4 1.2 1.4 2.5 2.3 2.5 4A2.5 2.5 0 0 1 12 21z"/>'),
  leaf: I('<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14zM5 19l7-7"/>'),
  pose: I('<circle cx="12" cy="4.5" r="2.1"/><path d="M12 9v5.2M4.5 13.5 9 9h6l4.5 4.5M4 19.2c3.6.6 6-1.2 8-5 2 3.8 4.4 5.6 8 5"/>'),
  spark: I('<path d="M11 3.5 12.6 8.4 17.5 10l-4.9 1.6L11 16.5l-1.6-4.9L4.5 10l4.9-1.6zM18.5 15l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>'),
  clock: I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  home: I('<path d="M3.5 10.5 12 3.5l8.5 7"/><path d="M5.5 9v10.5a1 1 0 0 0 1 1H10v-6h4v6h3.5a1 1 0 0 0 1-1V9"/>'),
  dumbbell: I('<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>'),
  clipboard: I('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>'),
  trend: I('<path d="M3 20h18"/><path d="m4 15 5-5 4 3 7-7"/><path d="M15 6h5v5"/>'),
  user: I('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
  edit: I('<path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m14.5 7.5 3 3"/>'),
  sliders: I('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'),
  info: I('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
  alert: I('<path d="M10.3 4.3 2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 4.3a2 2 0 0 0-3.4 0z"/><path d="M12 9.5v4M12 17h.01"/>'),
  okc: I('<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16 10"/>'),
  bulb: I('<path d="M9 18h6M10 21h4M8.5 14.5A6 6 0 1 1 15.5 14.5c-.8.7-1.5 1.6-1.5 2.5v1h-4v-1c0-.9-.7-1.8-1.5-2.5z"/>'),
  sun: I('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>'),
  moon: I('<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>'),
  monitor: I('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'),
  target: I('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>'),
  more: I('<circle cx="5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="19" cy="12" r="1.3" fill="currentColor"/>'),
  pulse: I('<path d="M3 12h4l2.5-6 5 12 2.5-6h4"/>'),
  copy: I('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>'),
  save: I('<path d="M6 3.5h12a1 1 0 0 1 1 1V21l-7-4.5L5 21V4.5a1 1 0 0 1 1-1z"/>'),
  list: I('<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>', 'stroke-width="2.2"'),
  shield: I('<path d="M12 3 5 6v5.5c0 4.3 3 7.9 7 9.5 4-1.6 7-5.2 7-9.5V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>'),
  repeat: I('<path d="M17 2.5 20.5 6 17 9.5"/><path d="M3.5 11V9.5A3.5 3.5 0 0 1 7 6h13.5M7 21.5 3.5 18 7 14.5"/><path d="M20.5 13v1.5A3.5 3.5 0 0 1 17 18H3.5"/>'),
  x: I('<path d="M18 6 6 18M6 6l12 12"/>'),
  heart: I('<path d="M12 20.5C5 16 3 12.2 3 9a4.8 4.8 0 0 1 9-2.4A4.8 4.8 0 0 1 21 9c0 3.2-2 7-9 11.5z"/>'),
  ban: I('<circle cx="12" cy="12" r="9"/><path d="m5.8 5.8 12.4 12.4"/>'),
};
const small = (icon, s = 16) => icon.replace('<svg', `<svg width="${s}" height="${s}"`);

let anim = null;
let pendingInstall = null;
// Where each screen was left: { y, idx, off } (idx: the exercise at the top of a workout, off: how far down it was).
// Kept in sessionStorage too, because a phone often closes the app in the background while you are away.
const scrollMem = (() => { try { return JSON.parse(sessionStorage.getItem('gymatlas.scroll')) || {}; } catch { return {}; } })();
let lastHash = location.hash;
function rememberScroll(hash) {
  const topH = $('#top')?.offsetHeight || 0, el = [...view.querySelectorAll('.item[data-idx]')].find(x => x.getBoundingClientRect().bottom > topH + 8);
  scrollMem[hash] = { y: window.scrollY, ...(el ? { idx: el.dataset.idx, off: el.getBoundingClientRect().top } : {}) };
  try { sessionStorage.setItem('gymatlas.scroll', JSON.stringify(scrollMem)); } catch { /* private mode */ }
}
addEventListener('pagehide', () => rememberScroll(location.hash));
document.addEventListener('visibilitychange', () => { if (document.hidden) rememberScroll(location.hash); });

// ---------- shell ----------
// Main tabs show the profile button on the right; inner pages show a back button on the left.
function setTop(title, { back, actions = '', profile = !back } = {}) {
  const b = back ? `<button class="icon-btn" data-act="back" data-to="${back === true ? '' : back}" aria-label="Back">${ICON.back}</button>` : '';
  const me = profile ? `<a class="icon-btn me-btn" href="#/me" aria-label="Profile and settings">${ICON.user}</a>` : '';
  topbar.innerHTML = `${b}<h1>${esc(title)}</h1>${actions}${me}`;
}
// Theme: the profile choice (system, light or dark); "system" follows the phone and updates live.
const darkQuery = matchMedia('(prefers-color-scheme: light)');
function applyTheme() {
  const t = db.profile.theme || 'system';
  const dark = t === 'dark' || (t !== 'light' && !darkQuery.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  $('meta[name=theme-color]')?.setAttribute('content', dark ? '#0f0e10' : '#f6f4f3');
}
darkQuery.addEventListener?.('change', applyTheme);
applyTheme();
function toast(msg, link) {
  document.querySelector('.toast')?.remove();
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `<span>${msg}</span>${!link ? '' : typeof link[1] === 'function' ? `<button>${link[0]}</button>` : `<a href="${link[1]}">${link[0]}</a>`}`;
  document.body.append(t);
  t.addEventListener('click', e => { t.remove(); if (e.target.closest('button')) link[1](); });
  setTimeout(() => t.remove(), link ? 6000 : 3500);
}
function sheet(html, mount) {
  const ov = document.createElement('div');
  ov.className = 'sheet-ov';
  ov.innerHTML = `<div class="sheet">${html}</div>`;
  document.body.append(ov);
  const close = () => ov.remove();
  ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('[data-s="close"]')) close(); });
  mount?.(ov.querySelector('.sheet'), close);
  return close;
}
const sheetHead = t => `<div class="sheet-head"><h3>${t}</h3><button class="icon-btn" data-s="close" aria-label="Close">${ICON.close}</button></div>`;
const keepScroll = fn => { const y = window.scrollY; fn(); window.scrollTo(0, y); };

if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';   // route() sets the scroll, not the browser
function route() {
  rememberScroll(lastHash);
  lastHash = location.hash;
  anim?.stop(); anim = null;
  stopFollow(); X.stopWatch();
  document.body.classList.remove('has-cta', 'following');
  refreshLinks();                      // a missed challenge day moves on, and the workouts it is in with it
  const [r, a, b] = (location.hash.slice(2) || 'today').split('/');
  const tab = r === 'day' || r === 'routine' ? ((a || today()) === today() ? 'today' : 'cal')
    : { today: 'today', ex: 'ex', cal: 'cal', plans: 'plans', plan: 'plans', gen: 'plans', week: 'plans', moves: 'ex', move: 'ex', flow: 'plans', make: 'plans', challenges: 'plans', challenge: 'plans', arrange: 'cal', stats: 'stats', me: '' }[r] ?? 'today';
  document.querySelectorAll('.nav a').forEach(n => n.classList.toggle('on', n.dataset.tab === tab));
  if (r === 'ex' && a) exerciseView(decodeURIComponent(a), b || '');
  else if (r === 'cal') calendarView();
  else if (r === 'day') dayView(a || today());
  else if (r === 'routine') routineView(a || today(), b === 'stretch' ? 'stretch' : 'warmup');
  else if (r === 'moves') X.movesView(a);
  else if (r === 'move') X.moveView(a);
  else if (r === 'flow') routineView(today(), 'flow:' + a);
  else if (r === 'challenges') X.challengesView();
  else if (r === 'challenge') X.challengeView(a);
  else if (r === 'make') X.makeView();
  else if (r === 'plans') plansView(a, b);
  else if (r === 'plan') planView(a);
  else if (r === 'gen') genView();
  else if (r === 'week') weekPlanView(a);
  else if (r === 'arrange') W.arrangeView(a);
  else if (r === 'stats') statsView();
  else if (r === 'me') profileView();
  else if (r === 'ex') libraryView();
  else todayView();
  // an exercise always opens at the top, on the video; other screens go back to where they were left
  restoreScroll(r === 'ex' && a ? null : scrollMem[location.hash]);
}
// Pictures that are still loading make a screen shorter at first, so the place you left can't be reached yet:
// the screen goes there again while it grows, for up to 2.5 s, and stops as soon as you touch or scroll it yourself.
// A workout goes back to the exercise that was at the top, even when the sets above it have changed in the meantime.
let unhold = null;
function restoreScroll(m) {
  unhold?.();
  const el = m?.idx != null ? view.querySelector(`.item[data-idx="${m.idx}"]`) : null;
  const want = () => Math.max(0, Math.round(el?.isConnected ? el.getBoundingClientRect().top + window.scrollY - m.off : typeof m === 'number' ? m : m?.y || 0));
  const to = y => window.scrollTo({ top: y, left: 0, behavior: 'instant' });
  let y = want();
  to(y);
  if (!y) { requestAnimationFrame(() => { if (window.scrollY) to(0); }); return; }       // the top stays the top
  const go = () => { y = want(); if (Math.abs(window.scrollY - y) >= 2) to(y); if (Math.abs(window.scrollY - y) < 2 && document.readyState === 'complete' && ![...view.querySelectorAll('img')].some(i => !i.complete)) stop(); };
  const ro = new ResizeObserver(go), stop = () => { ro.disconnect(); clearTimeout(timer); for (const e of ['touchstart', 'wheel', 'keydown', 'pointerdown']) window.removeEventListener(e, stop); if (unhold === stop) unhold = null; };
  const timer = setTimeout(stop, 2500);
  ro.observe(document.body);
  for (const e of ['touchstart', 'wheel', 'keydown', 'pointerdown']) window.addEventListener(e, stop, { passive: true });
  view.querySelectorAll('img').forEach(i => { if (!i.complete) i.addEventListener('load', go, { once: true }); });
  unhold = stop;
}

// ---------- today (home) ----------
// The first screen answers "what do I do today?": today's workout with one big button, the week at a
// glance, and the few actions people use most. Everything else is one tap away in the tabs.
const setsOf = s => s.items.reduce((n, it) => n + it.sets.length, 0);
const setsDone = s => s.items.reduce((n, it) => n + it.sets.filter(x => x.done).length, 0);
function todayView() {
  setTop('Today');
  const t = today(), s = getSession(t), p = db.profile, T = targetsFor(p, focusOf(weekStart(t)));
  const start = weekStart(t), days = weekDays(start);
  const acts = activitiesOn(t);
  const wd = (parseISO(t).getDay() + 6) % 7;
  // today's workout card, or the yoga, Pilates or practice session on a day without one
  let main;
  const own = s?.items.length ? null : flowsOn(t).find(x => x.planned && !x.done);
  if (s?.items.length) {
    const n = setsOf(s), d = setsDone(s), tm = workoutTime(s.items, true, afterMin(t));
    const label = s.done ? 'View workout' : d ? 'Continue workout' : 'Start workout';
    main = `<section class="hero-card ${s.done ? 'is-done' : ''}">
      <div class="hc-top"><span class="eyebrow">${s.done ? 'Done today' : "Today's workout"}</span>${s.done ? `<span class="badge ok">${small(ICON.check, 13)} Complete</span>` : ''}</div>
      <h2>${esc(s.name)}</h2>
      <div class="stat-row">
        <span>${small(ICON.dumbbell, 15)} ${s.items.length} exercise${s.items.length === 1 ? '' : 's'}</span>
        <span>${small(ICON.clock, 15)} ${fmtRange(tm.lo, tm.hi)}</span>
        <span>${small(ICON.flame, 15)} ${d && !s.done ? `≈ ${Math.round(doneKcal(s))} of ${fmtKcal(planKcal(s.items))}` : `≈ ${fmtKcal(s.done ? doneKcal(s) : planKcal(s.items))}`}</span></div>
      <div class="progress lg" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${d}" aria-label="Sets done"><span style="width:${n ? (d / n) * 100 : 0}%"></span></div>
      <div class="small muted">${d} of ${n} sets done</div>
      <a class="btn ${s.done ? '' : 'primary'} block lg" href="#/day/${t}">${s.done ? '' : small(ICON.play, 16)} ${label}</a></section>`;
  } else if (own) {
    const f = own.f;
    main = `<section class="hero-card"><div class="hc-top"><span class="eyebrow">Today's session</span></div><h2>${flowEmoji(f)} ${esc(f.name)}</h2>
      <div class="stat-row"><span>${small(ICON.clock, 15)} ${flowMin(f)} min</span><span>${small(ICON.leaf, 15)} ${f.moves.length} moves</span><span>${small(ICON.flame, 15)} ≈ ${fmtKcal(flowKcal(f))}</span></div>
      <a class="btn primary block lg" href="#/flow/${f.id}">${small(ICON.play, 16)} Start the session</a><a class="btn block ghost" href="#/day/${t}">Change or move it</a></section>`;
  } else if (acts.some(a => a.plan)) {
    const a = acts.find(x => x.plan);
    main = `<section class="hero-card"><div class="hc-top"><span class="eyebrow">Today's cardio</span></div><h2>${kindOf(a).emoji} ${esc(activityName(a))}</h2>
      <div class="stat-row"><span>${small(ICON.clock, 15)} ${a.min} min</span><span>${small(ICON.flame, 15)} ≈ ${fmtKcal(activityKcal(a))}</span></div>
      <button class="btn primary block lg" data-act="act-done" data-date="${t}" data-id="${esc(a.id)}">${small(ICON.check, 16)} I did it</button><a class="btn block ghost" href="#/day/${t}">Change or move it</a></section>`;
  } else {
    const rest = !T.days.includes(wd), fin = flowsOn(t).filter(x => x.done && ownSession(x.f)).map(x => x.f), did = [...fin.map(f => `${flowShort(f)} (${flowMin(f)} min)`), ...acts.map(activityName)];
    main = `<section class="hero-card empty-card">
      <span class="eyebrow">${did.length ? 'Done today' : rest ? 'Rest day' : 'Nothing planned yet'}</span>
      <h2>${did.length ? 'Active day' : rest ? 'Recover today' : 'Ready when you are'}</h2>
      <p class="muted small">${did.length ? `${esc(did.join(', '))} ${fin.length ? 'done. Well done!' : 'logged.'}` : rest ? 'Muscles grow while they recover. A walk or <a class="in-link" href="#/plans/yoga/ready">some stretching</a> is a good idea.' : "Today is one of your training days. Plan the week or pick a workout for today."}</p>
      <div class="btn-row two-btns">${rest ? `<a class="btn" href="#/day/${t}">${small(ICON.plus)} Workout anyway</a>` : `<button class="btn primary" data-act="load-plan" data-date="${t}">${small(ICON.clipboard)} Pick a workout</button>`}
        <a class="btn ${rest ? 'primary' : ''}" href="#/week/${start}">${small(ICON.spark)} Plan my week</a></div></section>`;
  }
  // next workout after today
  const next = [...Object.entries(db.sessions).filter(([d, x]) => d > t && x.items?.length && !x.done), ...Object.entries(db.activities || {}).flatMap(([d, L]) => (d > t ? L.filter(a => a.plan).map(a => [d, { name: activityName(a) }]) : []))].sort(([a], [b]) => (a < b ? -1 : 1))[0];
  const nextHTML = next ? `<a class="row-link" href="#/day/${next[0]}"><span class="ic">${ICON.cal}</span><span class="t"><small>${next[1].items ? 'Next workout' : 'Next cardio day'}</small><b>${esc(next[1].name)}</b></span><span class="muted small">${DAY_LONG(next[0])}</span>${small(ICON.next, 18)}</a>` : '';
  // the week at a glance
  const r = evaluateWeek(days, { T, maxLevel: userLevel(), dayLabel: DAY_SHORT, today: t });
  const kc = weekKcal(start);
  const nDone = days.filter(d => d.done || (d.date < t && d.items.length) || (d.date <= t && d.act.any && !d.act.open)).length;
  const nPlan = days.filter(d => getSession(d.date)?.items.length || d.act.any).length;
  const dot = d => {
    const x = getSession(d.date), has = x?.items.length, isT = d.date === t;
    const st = d.done ? 'done' : d.missed ? 'missed' : has ? 'planned' : d.act.any ? (d.date <= t && !d.act.open ? 'done' : 'planned') : 'rest';
    const lbl = `${DAY_SHORT(d.date)}: ${st === 'missed' ? 'not done' : st}`;
    return `<a class="wk-dot ${st} ${isT ? 'today' : ''}" href="#/day/${d.date}" aria-label="${esc(lbl)}"><small>${DAY_SHORT(d.date).slice(0, 2)}</small><span>${st === 'done' ? small(ICON.check, 14) : parseISO(d.date).getDate()}</span></a>`;
  };
  const weekHTML = `<section class="sec">
      <div class="sec-h"><h2>This week</h2><span class="lnk2"><a class="link-btn" href="#/arrange/${start}">Move days</a><button class="link-btn" data-act="week-check">Week check ${small(ICON.next, 14)}</button></span></div>
      <div class="wk-dots">${days.map(dot).join('')}</div>
      <div class="mini-stats">
        <div><b>${nDone}<small>/${Math.max(nPlan, T.days.length)}</small></b><span>active days</span></div>
        <div><b>${Math.round(kc.done / 10) * 10}</b><span>kcal burned</span></div>
        <button class="score-mini ${SCORE_CLS(r.score)}" data-act="week-check"><b>${r.score}</b><span>${esc(r.label)}</span></button>
      </div></section>`;
  const goal = p.goal ? `${T.label}${areaSummary(T) ? ` · ${areaSummary(T)}` : ''}` : 'Set your goal';
  const tile = (href, icon, title, sub, act = '') => `<${act ? 'button' : 'a'} class="qa" ${act ? `data-act="${act}" data-date="${t}"` : `href="${href}"`}><span class="ic">${icon}</span><b>${title}</b><span>${sub}</span></${act ? 'button' : 'a'}>`;
  view.innerHTML = `
    <div class="greet"><span class="muted">${fmtDate(t, { weekday: 'long', day: 'numeric', month: 'long' })}</span>
      <a class="goal-chip" href="#/me">${small(ICON.target, 14)} ${esc(goal)}</a></div>
    ${main}
    ${nextHTML}
    ${W.todayHTML(own?.id)}
    ${weekHTML}
    <div class="qa-grid">
      ${tile(`#/week/${start}`, ICON.spark, 'Plan my week', 'Workouts for your goal')}
      ${tile('', ICON.pulse, 'Log an activity', 'Class, ride, hike…', 'act-add')}
      ${tile('#/gen', ICON.clipboard, 'Create a workout', 'Pick muscles and size')}
      ${tile('#/ex', ICON.dumbbell, 'Exercises', 'Strength and positions')}
      ${tile('#/plans/yoga', ICON.pose, 'Yoga & Pilates', 'Sessions with a timer')}
      ${tile('#/challenges', ICON.target, 'Challenges', 'Plank, push-ups, pull-up, splits…')}
    </div>`;
}

// ---------- library ----------
// Muscle and equipment filters work together: muscle chips choose the sections, equipment chips
// (several can be on) narrow every section to exercises that use that equipment.
const LS = { group: 'all', sub: 'all', equip: [], q: '', like: 0 };
// Two choices next to each other with an icon
const bigSeg = (act, list, on) => `<div class="big-seg">${list.map(([v, ic, l]) => `<button class="${v === on ? 'on' : ''}" aria-pressed="${v === on}" data-act="${act}" data-v="${v}">${small(ic, 20)} ${l}</button>`).join('')}</div>`;
const chip = (act, v, label, on) => `<button class="chip ${on ? 'on' : ''}" data-act="${act}" data-v="${v}">${esc(label)}</button>`;
// The same with a picture (img/pick, made by tools/choices.html): muscle groups g-, muscles m-, equipment e-
const pickPic = file => `<span class="ppic"><img src="img/pick/${file}.webp" alt="" width="72" height="72" decoding="async"></span>`;
const tile = (act, v, label, on, file) => `<button class="pchoice ${on ? 'on' : ''}" aria-pressed="${on}" data-act="${act}" data-v="${v}">${pickPic(file)}<span class="plabel">${esc(label)}</span></button>`;
const equipTiles = (act, all, allOn, isOn) => tile(act, 'all', all, allOn, 'e-all') + Object.entries(EQUIP).map(([k, v]) => tile(act, k, v, isOn(k), 'e-' + k)).join('');
// Redraws rows that scroll sideways without jumping back to the start
function keepSide(root, draw) {
  const was = Object.fromEntries([...root.querySelectorAll('[data-row]')].map(x => [x.dataset.row, x.scrollLeft]));
  draw();
  for (const x of root.querySelectorAll('[data-row]')) x.scrollLeft = was[x.dataset.row] || 0;
}

function libraryView() {
  setTop('Exercises');
  view.innerHTML = `${X.sectionBar('')}
    <div class="toolbar"><input class="search" id="q" type="search" placeholder="Search exercises or muscles" value="${esc(LS.q)}" autocomplete="off"></div>
    <div id="chips"></div><div id="list"></div>`;
  renderChips(); renderList();
  $('#q').addEventListener('input', e => { LS.q = e.target.value; renderList(); });
}
function renderChips() {
  const g = GROUPS.find(x => x.id === LS.group);
  const nLike = v => EXERCISES.filter(e => likeOf(e.id) === v).length;
  let h = `<div class="chips like-chips">${[[0, 'All exercises'], [1, `${small(ICON.heart, 14)} Favourites ${nLike(1) || ''}`], [-1, `${small(ICON.ban, 14)} Not for me ${nLike(-1) || ''}`]].map(([v, l]) => `<button class="chip ${LS.like === v ? 'on' : ''}" aria-pressed="${LS.like === v}" data-act="lib-like" data-v="${v}">${l}</button>`).join('')}</div>
    <div class="filter-label">Muscle</div>
    <div class="chips prow" data-row="group">${tile('lib-group', 'all', 'All', LS.group === 'all', 'g-all')}${GROUPS.map(x => tile('lib-group', x.id, x.name, LS.group === x.id, 'g-' + x.id)).join('')}</div>`;
  if (g) h += `<div class="filter-label">Part of ${g.name.toLowerCase()}</div><div class="chips prow sub" data-row="sub-${g.id}">${tile('lib-sub', 'all', 'All of it', LS.sub === 'all', 'g-' + g.id)}${g.muscles.map(m => tile('lib-sub', m, MUSCLES[m].name, LS.sub === m, 'm-' + m)).join('')}</div>`;
  h += `<div class="filter-label">Equipment${LS.equip.length > 1 ? ' <span>· any of these</span>' : ''}</div>
    <div class="chips prow" data-row="equip">${equipTiles('lib-equip', 'All', !LS.equip.length, k => LS.equip.includes(k))}</div>`;
  keepSide($('#chips'), () => { $('#chips').innerHTML = h; });
}
function matchQ(ex, q) {
  q = q.trim().toLowerCase();
  if (!q) return true;
  const ms = [...ex.pri, ...ex.sec, ...(ex.focus?.options || []).flatMap(o => o.pri)];
  const hay = [ex.name, ...ms.map(m => `${MUSCLES[m].name} ${MUSCLES[m].latin} ${GROUPS.find(g => g.id === MUSCLES[m].group).name}`),
    ...ex.eq.map(e => EQUIP[e]), ...focusList(ex).map(o => o.label)].join(' ').toLowerCase();
  return q.split(/\s+/).every(w => hay.includes(w));
}
// The focus option that targets the given muscles most specifically ('' = standard), or null.
function bestFocus(ex, ms) {
  let best = null, bs = 0;
  for (const o of [{ id: '', pri: ex.pri }, ...(ex.focus?.options || [])]) {
    const hit = o.pri.filter(m => ms.includes(m)).length;
    if (hit && hit / o.pri.length > bs) { bs = hit / o.pri.length; best = o.id; }
  }
  return best;
}
const focusWord = ex => ex.focus?.word || 'Focus';
const focusTag = (ex, fid) => focusLabel(ex, fid) + (focusWord(ex) === 'Focus' ? ' focus' : '');
function card(ex, fid = '') {
  const d = withFocus(ex, fid);
  const tag = fid ? `<div class="card-tag">${esc(focusTag(ex, fid))}</div>`
    : ex.focus ? `<div class="card-tag dim">${focusList(ex).length} ${{ Setup: 'setups', Variation: 'variations', Grip: 'grips', Focus: 'focus options' }[focusWord(ex)]}</div>` : '';
  return `<a class="card" href="${exHref(ex.id, fid)}"><div class="fig-box">${thumb(d)}</div><div class="card-body">
    <div class="card-title">${W.mark(ex.id)}${ex.name}</div>${tag}<div class="card-sub">${musclesOf(d.pri)}</div>
    <div class="card-eq">${ex.eq.map(e => EQUIP[e]).join(' · ')} · <span class="${tooHard(ex.id) ? 'hard' : ''}">${HARD_NAME[ex.level]}</span></div></div></a>`;
}
function renderList() {
  const pool = EXERCISES.filter(e => matchQ(e, LS.q) && (!LS.like || likeOf(e.id) === LS.like) && (!LS.equip.length || e.eq.some(q => LS.equip.includes(q))));
  const forMuscles = ms => pool.map(e => [e, bestFocus(e, ms)]).filter(([, f]) => f !== null);
  const g = GROUPS.find(x => x.id === LS.group);
  let secs;
  if (!g) secs = GROUPS.map(x => ({ t: x.name, items: forMuscles(x.muscles) }));
  else {
    const ms = LS.sub === 'all' ? g.muscles : [LS.sub];
    const main = forMuscles(ms);
    const also = pool.filter(e => !main.some(([x]) => x === e) && e.sec.some(m => ms.includes(m))).map(e => [e, '']);
    secs = [{ t: 'Main focus', items: main }, { t: 'Also works it', items: also }];
  }
  secs = secs.filter(s => s.items.length);
  const what = [g ? (LS.sub === 'all' ? g.name : MUSCLES[LS.sub].name) : '', LS.equip.map(q => EQUIP[q]).join(' or '), LS.q ? `“${esc(LS.q)}”` : ''].filter(Boolean).join(' + ');
  const also = X.findMoves(LS.q);
  $('#list').innerHTML = (secs.length || !also ? '' : also) + (secs.length
    ? secs.map(s => `<div class="group-title"><h2>${s.t}</h2><span>${s.items.length}</span></div><div class="grid">${s.items.map(([e, f]) => card(e, f)).join('')}</div>`).join('') + also
    : also ? '' : LS.like && !EXERCISES.some(e => likeOf(e.id) === LS.like) ? `<div class="empty">${LS.like > 0 ? 'No favourites yet. Open an exercise and tap Favourite: it is suggested first in your plans.' : 'Nothing here. Open an exercise you don\'t like and tap Not for me: it is never suggested again.'}<br><button class="btn sm" style="margin-top:10px" data-act="lib-clear">Show all exercises</button></div>`
    : `<div class="empty">No exercises for ${what || 'this filter'}.<br><button class="btn sm" style="margin-top:10px" data-act="lib-clear">Clear filters</button></div>`);
}

// ---------- exercise detail ----------
function legendRows(ms, cls) {
  return ms.map(m => {
    const g = GROUPS.find(x => x.id === MUSCLES[m].group);
    return `<div class="row"><span class="dot ${cls}"></span><div><b>${MUSCLES[m].name}</b> <span class="lat">· ${g.name} · ${MUSCLES[m].latin}</span></div></div>`;
  }).join('');
}
const cap1 = s => (s ? s[0].toUpperCase() + s.slice(1) : '');
function basisNote() {
  const p = db.profile, eb = effectiveBW();
  const lvl = `for your experience level (${LEVEL_NAME[userLevel()].toLowerCase()})`;
  if (eb.basis === 'lean') {
    return `It starts from your lean mass of ${disp(eb.lbm)} ${unit()}${eb.b.fat != null ? ` (body fat ${eb.b.fat}%)` : ''} from your scale on ${fmtDate(eb.b.date)}, ${lvl}.`;
  }
  return p.set ? `It starts from ${disp(eb.kg)} ${unit()} bodyweight${p.born ? ', your age' : ''}, ${lvl}.` : `It starts from a default bodyweight of 70 kg, ${lvl}.`;
}
const orList = ids => ids.map(id => EX[id].name).join(', ').replace(/, ([^,]*)$/, ' and $1');
// What has to happen before the weight goes up, and how often that usually is
function paceHTML(ex, kg, reps) {
  const P = loadPlan(ex, kg, reps), K = PACE[P.pace], every = P.quick && P.goal === P.full ? '' : `, ${P.times} sessions in a row`;
  return `<div class="pace"><b>${K.name}</b><p>${K.text}</p>
    <div class="rec-row small"><span class="muted">Next step</span><span>${fmtW(P.next)} (+${Math.round(P.rel * 100)}%)</span></div>
    <div class="rec-row small"><span class="muted">When</span><span>${P.timed ? `${P.goal} on every set` : `${P.goal} reps on every set`}${every}</span></div>
    ${P.rel > 0.34 ? `<p>That is a big step for such a light weight. If your gym has small add-on plates, use them. If not, do only your first set with the new weight and the rest with the old one, until all sets go well.</p>`
      : `<div class="rec-row small"><span class="muted">How often, roughly</span><span>${everyText(P.weeks)}</span></div>`}</div>`;
}
const perLabel = ex => (usesBar(ex) && !barFor(ex).fixed ? `total, including the ${fmtW(barFor(ex).kg)} bar` : PER_LABEL[ex.rec.per]);
// What to load for a weight that includes the bar; opens the sheet with the bars
function barBox(ex, kg, cls = '') {
  if (!usesBar(ex) || !kg) return '';
  const b = barFor(ex), p = b.fixed ? null : platesFor(kg, b.kg);
  return `<button class="bar-box ${cls}" data-act="bar-info" data-id="${ex.id}" data-kg="${kg}">${barPic(b.id, p?.list || [], !!p?.list.length)}<span><b>${fmtW(kg)}</b> = ${loadText(ex, kg, true)}</span><em>${small(ICON.edit, 13)} ${esc(b.name)}</em></button>`;
}
function assistRecHTML(ex, last) {
  const sg = suggest(ex, { reps: last?.reps }), lastRow = last ? `<div class="rec-row small"><span class="muted">Last time · ${fmtDate(last.date)}</span><span>${last.sets.map(setFmt(ex)).join(', ')}</span></div>` : '';
  const head = sg.last == null
    ? `<div class="muted small">Starting help</div><div class="rec-big">${fmtW(sg.kg)} <small>on the stack</small></div><div class="small">Your ${fmtW(sg.bw)} minus the ≈ ${fmtW(Math.round(sg.pull))} you can pull for ${ex.reps.split('×').pop().trim()} reps${sg.ids?.length ? ', from your lat pulldowns' : ', estimated like the lat pulldown'}.</div>`
    : `<div class="muted small">Next time (from your log)</div><div class="rec-big">${fmtW(sg.kg)} <small>of help</small></div>${sg.why ? `<div class="small muted">${cap1(sg.why)}.</div>` : ''}`;
  return `<div class="rec-row"><div>${head}</div></div>${lastRow}
    <div class="pace"><b>Less help over time</b><p>More weight on the stack makes it easier. You lift about ${fmtW(Math.max(0, sg.bw - sg.kg))} of your body weight now. Once you reach the top of the range on every set in two sessions in a row, take one step less help (${fmtW(stepOf(ex, sg.kg))}); 3 or more reps over the top takes off more. Missed reps twice bring a step back, far off two, and so does a break. When the target reps change (8 → 6 → 4), the help changes with them for the same effort.</p></div>`;
}
function recHTML(ex, last, fid = '') {
  const r = ex.rec;
  const target = ex.reps.split('×').pop().trim();
  const lastRow = last ? `<div class="rec-row small"><span class="muted">Last time · ${fmtDate(last.date)}</span><span>${last.sets.map(setFmt(ex)).join(', ')}</span></div>` : '';
  if (r.cardio) return `<div class="rec-big">${target}</div><p class="muted small">${r.note}</p>${lastRow}`;
  const tip = bodyweightTip(ex, { focus: fid, reps: last?.reps }), tipRow = tip ? `<p class="small ${tip.up ? 'up-sug' : ''}">${tip.text}</p>` : '';
  if (r.assist) return assistRecHTML(ex, last);
  if (r.bw) return `<div class="rec-big">Bodyweight</div><p class="muted small">Target: ${ex.reps}. ${r.note}</p>${tipRow}${lastRow}`;
  if (r.band) return `<div class="rec-big">${bandRec(ex)}</div><p class="muted small">Target: ${ex.reps}. Pick a band that makes the last 3–4 reps hard.</p>${tipRow}${lastRow}`;
  const T = targetsOn(today()), it = { ex: ex.id, focus: fid, reps: last?.reps || goalShape(ex.id, fid, today()).reps, sets: last?.sets || [{}, {}, {}] };
  const base = startWeight(ex, { focus: fid, reps: it.reps }), now = last ? forGoal(suggest(ex, { focus: fid, reps: last.reps }), it, T) : null, aim = now?.last != null ? aimFor(it, { last, sg: now }) : null;
  let h = now?.last != null ? '' : `<div class="rec-row"><div><div class="muted small">Starting weight</div><div class="rec-big">${fmtW(base.kg)} <small>${perLabel(ex)}</small></div><div class="small">${it.sets.length} × <b>${esc(it.reps)}</b> reps${T ? ' for your goals' : ''}. ${spareText(it, T)}.</div></div></div>`;
  if (now?.last != null) {
    const best = Math.max(0, ...last.sets.map(s => e1rm(s.w, s.r) || 0));
    h += `<div class="rec-row"><div><div class="muted small">Next time (from your log)</div><div class="rec-big">${fmtW(now.kg)} <small>${perLabel(ex)}</small></div>${aim?.reps ? `<div class="small">Aim for <b>${repsText(aim.reps)}</b>${isTimed(it.reps) ? ' s' : ` reps. ${spareText(it, T)}`}</div>${aim.fewer ? `<div class="small muted">${FEWER[aim.fewer](now)}</div>` : ''}` : ''}${now.why ? `<div class="small muted">${cap1(now.why)}.</div>` : ''}</div></div>${lastRow}`;
    if (best) h += `<div class="rec-row small"><span class="muted">Estimated 1-rep max</span><span>${fmtW(best)}</span></div>`;
  }
  h += barBox(ex, now?.kg || base.kg);
  h += paceHTML(ex, now?.kg || base.kg, last?.reps);
  h += `${now?.last != null ? '' : `<p class="note">${basisNote()}${base.ids.length ? ` Then it is adjusted to what you lifted in ${orList(base.ids)}.` : ''} <a href="#/me" style="color:var(--accent)">Edit profile</a>. Stop with about 2 reps left; if you could do many more, go up in the next set.</p>`}
    <button class="link-btn" data-act="load-info">How weights and reps are chosen ${small(ICON.info, 14)}</button>`;
  return h;
}
function chartSVG(pts, fmt = disp) {
  const W = 320, H = 120, pad = 18;
  const ys = pts.map(p => p.y), lo = Math.min(...ys), hi = Math.max(...ys), span = hi - lo || 1;
  const X = i => pad + (W - pad * 2) * (pts.length === 1 ? 0.5 : i / (pts.length - 1));
  const Y = v => H - pad - (H - pad * 2) * ((v - lo) / span);
  const line = pts.map((p, i) => `${X(i).toFixed(1)},${Y(p.y).toFixed(1)}`).join(' ');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
    <polygon class="ar" points="${X(0)},${H - pad} ${line} ${X(pts.length - 1)},${H - pad}"/>
    <polyline class="ln" points="${line}"/>${pts.map((p, i) => `<circle class="pt" cx="${X(i)}" cy="${Y(p.y)}" r="3.5"/>`).join('')}
    <text x="2" y="${Y(hi) + 3}">${fmt(hi)}</text><text x="2" y="${Y(lo) + 3}">${fmt(lo)}</text></svg>`;
}
function historyHTML(ex) {
  const h = history(ex.id);
  if (!h.length) return `<p class="muted small">Nothing logged yet. Add this exercise to a workout and log your weights. Your progress shows up here.</p>`;
  const cardio = ex.rec.cardio;
  const pts = cardio ? h.map(x => ({ y: x.sets.reduce((n, z) => n + (z.r || 0), 0) })).filter(p => p.y > 0).slice(-12)
    : h.filter(x => x.top > 0).slice(-12).map(x => ({ y: x.top }));
  return (pts.length > 1 ? `<div class="small muted">${cardio ? 'Minutes per session' : `Top weight per session (${unit()})`}</div>${chartSVG(pts, cardio ? v => `${Math.round(v)}` : undefined)}` : '') +
    `<div class="hist-list">${h.slice(-8).reverse().map(x => `<a class="hist-item" href="#/day/${x.date}"><span class="muted">${fmtDate(x.date)}${ex.focus ? `<br><span class="ftag">${esc(focusLabel(ex, x.focus))}</span>` : ''}</span><span>${x.sets.map(setFmt(ex)).join(', ')}</span></a>`).join('')}</div>`;
}
// How hard each area works in the chosen option
const WORK_WORD = ['', 'a little', 'medium', 'a lot'];
const workHTML = (areas, work) => `<h3 class="cues-h">What works, and how much</h3>
    <div class="gwork">${Object.entries(areas).map(([k, name]) => `<div><span>${name}</span><i class="w${work[k]}" aria-hidden="true"><b></b><b></b><b></b></i><em>${WORK_WORD[work[k]]}</em></div>`).join('')}</div>`;
// The same bars, small, on the card of each option, to compare them before choosing
const miniWork = (areas, work) => `<span class="mwork" aria-label="${Object.entries(areas).map(([k, n]) => `${n} ${WORK_WORD[work[k]]}`).join(', ')}">${Object.entries(areas).map(([k, n]) => `<span><em>${n}</em><i class="w${work[k]}"><b></b><b></b><b></b></i></span>`).join('')}</span>`;
// All options of an exercise as pictures with what works, then the chosen one in detail
function focusSection(ex, fid) {
  const F = ex.focus, list = focusList(ex), cur = list.find(o => o.id === fid) || list[0], word = focusWord(ex).toLowerCase();
  const cards = (xs, cols) => `<div class="focus-cmp" style="grid-template-columns:repeat(${cols},minmax(0,1fr))">${xs.map(o => `
      <button class="fc ${o.id === cur.id ? 'on' : ''}" aria-pressed="${o.id === cur.id}" data-act="focus" data-id="${ex.id}" data-v="${o.id}">
        <div class="fig-box">${word === 'grip' ? gripPic(holdFor(ex.id, o.id)) : thumb(withFocus(ex, o.id), F.show || 'e')}</div><b>${esc(o.short || o.label)}</b>${miniWork(F.areas, o.work)}</button>`).join('')}</div>`;
  return `<section class="sec"><h2>Choose your ${word}</h2>
    <p class="note" style="margin-top:-4px">The bars show what works more or less compared with the other ${word === 'focus' ? 'options' : word + 's'} of this exercise. Tap one to see the movement and what it does to your body.</p>
    ${F.groups ? F.groups.map(([h, name]) => `<h3 class="fc-h">${name}</h3>${cards(list.filter(o => o.h === h), 3)}`).join('') : cards(list, list.length === 3 && word === 'focus' ? 3 : 2)}
    <h3 class="cues-h">${esc(cur.label)}: what it does</h3><p class="fx">${cur.fx}</p>${workHTML(F.areas, cur.work)}
    <h3 class="cues-h">How to set up: ${esc(cur.label)}</h3>
    <ul class="cues">${cur.cues.map(c => `<li>${c}</li>`).join('')}</ul><p class="note">${F.note}</p></section>`;
}
// How to hold the handle: both hands, one hand up close, and what to pay attention to
const gripPic = (h, near) => (h ? `<img class="r3d" src="img/ex/${near ? h.nearPic : h.pic}.webp" alt="" loading="lazy" decoding="async">` : '');
function holdHTML(ex, fid) {
  const h = holdFor(ex.id, fid);
  if (!h) return '';
  const row = (l, t) => `<div><dt>${l}</dt><dd>${t}</dd></div>`;
  return `<section class="sec hold"><h2>How to hold it</h2>
    <button class="hd-name" data-act="handles" data-id="${ex.id}" data-v="${fid}"><img src="img/pick/h-${h.handle}.webp" alt="" width="64" height="64" loading="lazy"><span><b>${h.info.name}</b><em>${h.info.aka}</em></span>${small(ICON.next, 18)}</button>
    <div class="hd-pics"><div class="fig-box">${gripPic(h)}</div><div class="fig-box">${gripPic(h, true)}</div></div>
    <dl class="hd-list">${row('Palms', h.palms)}${row('Hands', h.width)}${row('Thumbs', h.thumb)}${row('Wrists', h.wrist)}</dl>
    <p class="hd-tip ok"><b>${small(ICON.check, 15)}</b><span>${h.tip}</span></p>
    <p class="hd-tip no"><b>${small(ICON.x, 15)}</b><span>${h.miss}</span></p>
    <div class="btn-row">${is3D(withFocus(ex, fid)) ? `<button class="btn sm" data-act="hold-3d">See the hands in 3D</button>` : ''}${(n => (n > 1 ? `<button class="btn sm" data-act="handles" data-id="${ex.id}" data-v="${fid}">The ${n} handles for this exercise</button>` : ''))(handlesFor(ex.id).length)}</div></section>`;
}
// The handles that fit this exercise: what they look like, how to hold them, and the grips to choose. The one in use comes first.
function handlesSheet(ex, fid) {
  const now = holdFor(ex.id, fid).handle, list = handlesFor(ex.id).sort((a, b) => (b[0] === now) - (a[0] === now)), grips = ex.focus?.word === 'Grip';
  const one = ([id, opts], i, all, h = HANDLES[id]) => `<section class="hd-one"><div class="hd-top"><img src="img/pick/h-${id}.webp" alt="" width="96" height="96" loading="lazy"><div><h4>${h.name}</h4><em>Also called: ${h.aka}</em><p>${h.why}</p></div></div>
      <ul class="cues">${h.hold.map(x => `<li>${x}</li>`).join('')}</ul>
      ${grips ? `<div class="hd-opts">${opts.map(f => `<button class="btn sm ${f === fid ? 'on' : ''}" data-act="focus" data-id="${ex.id}" data-v="${f}" data-s="close">${f === fid ? small(ICON.check, 14) + ' ' : ''}${esc(focusList(ex).find(o => (o.id || '') === f).short)}</button>`).join('')}</div>` : ''}</section>`;
  sheet(`${sheetHead(`${list.length > 1 ? 'Handles' : 'Handle'} for ${ex.name}`)}<div class="sheet-body handles">
    <p class="note" style="margin-top:0">${grips && list.length > 1 ? 'Tap a grip to use it. ' : ''}Handles hang on a hook next to the cable machine. Clip one on with the carabiner, pull once to check that it is closed, and start light with a handle you don't know. For every handle: grip it firmly but don't crush it, close your thumb, and keep your wrist straight.</p>
    ${list.map(one).join('')}</div>`);
}
// Correct and wrong position next to each other
// The right and the wrong way side by side, one pair for each common mistake. A tap makes the pair bigger.
function dodontHTML(ex, fid = '') {
  // with several pulley heights, only the mistakes of the chosen one
  const G = ex.focus?.groups, kind = id => focusList(ex).find(o => o.id === (id || ''))?.h;
  // a variation shows its own mistake first, then the one they all share (not on the floor: that position is different)
  const own = p => (G ? kind(p.setup) === kind(fid) : p.setup ? p.setup === fid : fid !== 'floor');
  return (ex.form || []).filter(p => FORM_PICS.has(p.file) && own(p)).sort((a, b) => (G ? 0 : !!b.setup - !!a.setup)).map(p => {
    const fig = (way, txt, icon) => `<figure class="${way}"><img src="img/ex/${p.file}-${way}.webp" alt="${way === 'ok' ? 'Right' : 'Wrong'}: ${esc(txt)}" loading="lazy" width="${p.wide ? 900 : 720}" height="${p.wide ? 522 : 900}"><figcaption><b>${small(icon, 15)}</b><span>${esc(txt)}</span></figcaption></figure>`;
    return `<button class="dodont${p.wide ? ' wide' : ''}" data-act="form-big" aria-label="Make the pictures bigger or smaller">${fig('ok', p.ok, ICON.check)}${fig('no', p.no, ICON.x)}</button>`;
  }).join('');
}
// The muscles on the 3D figure, from the front and from behind; the flat map where 3D isn't available
const musclePic = (main, help) => `<div class="muspic" data-main="${main.join()}" data-help="${help.join()}"></div>`;
function drawMuscles() {
  for (const el of document.querySelectorAll('.muspic:empty')) {
    const [main, help] = [el.dataset.main, el.dataset.help].map(x => x.split(',').filter(Boolean)), flat = () => { el.classList.add('flat'); el.innerHTML = bodyMap(main, help); };
    if (!supported()) { flat(); continue; }
    const c = document.createElement('canvas'), b = el.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1) * 1.25;
    c.width = Math.round(b.width * q); c.height = Math.round(b.height * q);
    c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Muscles worked, from the front and from behind');
    el.innerHTML = '<span>Front</span><span>Back</span>'; el.prepend(c);
    musclePicture(c, main, help).catch(flat);
  }
}
// The parts of the exercise page with a small index above them: a tap scrolls to that part
// Keeps the index just under the top bar, with the part on screen marked
function indexFollow() {
  const nav = $('.ex-index'), top = $('.top');
  if (!nav) return;
  const topH = () => (top ? top.offsetHeight : 60);
  document.documentElement.style.setProperty('--top-h', `${topH()}px`);
  document.documentElement.style.setProperty('--idx-h', `${nav.offsetHeight}px`);
  const chips = [...nav.querySelectorAll('.chip')], secs = chips.map(c => document.getElementById(c.dataset.to));
  // The part you are reading is the last one whose title is above the upper third of the screen under the index; at the
  // very bottom of the page, the last one whose title is on screen (the short last parts never get that high).
  // A tap on a chip marks that chip while the page glides there; any scrolling after that marks by position again,
  // wherever the finger starts (also on the index itself).
  let picked = -1, gliding = 0;
  const settle = ms => { clearTimeout(gliding); gliding = setTimeout(() => { gliding = 0; }, ms); };
  const mark = () => {
    if (!nav.isConnected) { removeEventListener('scroll', onScroll); return; }
    const under = nav.getBoundingClientRect().bottom, y = under + (innerHeight - under) / 3;
    const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    let i = -1;
    secs.forEach((s, k) => { if (!s?.isConnected) return; const t = s.getBoundingClientRect().top; if (t <= y || (bottom && t < innerHeight - 40)) i = k; });
    if (picked >= 0) i = picked;
    chips.forEach((c, k) => c.classList.toggle('on', k === i));
    if (i >= 0 && nav.getBoundingClientRect().top <= topH() + 1) { const c = chips[i]; if (c.offsetLeft < nav.scrollLeft || c.offsetLeft + c.offsetWidth > nav.scrollLeft + nav.clientWidth) nav.scrollLeft = c.offsetLeft - 14; }
  };
  const onScroll = () => { if (gliding) settle(150); else picked = -1; mark(); };
  nav.addEventListener('click', e => { const c = e.target.closest('.chip'); if (c) { picked = chips.indexOf(c); settle(400); mark(); } });
  addEventListener('scroll', onScroll, { passive: true });
  mark();
}
function exSectionsHTML(parts) {
  const tagged = parts.map(([, h], i) => h.replace('<section class="sec', `<section id="exs-${i}" class="sec`));
  return `<nav class="ex-index chips" aria-label="On this page">${parts.map(([l], i) => `<button class="chip" data-act="jump" data-to="exs-${i}">${esc(l)}</button>`).join('')}</nav>${tagged.join('')}`;
}
// ---------- the workout or plan an exercise was opened from ----------
// The exercise page then shows the option chosen there, and choosing another one changes it there too.
let FROM = (() => { try { return JSON.parse(sessionStorage.getItem('gymatlas.from')); } catch { return null; } })();   // { kind, key, i, ex, page }
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#/ex/"]'), row = a?.closest('.item, .pi');
  if (!row) return;
  const list = row.closest('[data-sort]')?.dataset.sort || '', [kind, date] = list.split('|');
  FROM = { kind, key: kind === 'day' ? curDate : kind === 'plan' ? curPlanId : date || '', i: Number(row.dataset.idx ?? row.dataset.i), ex: a.hash.split('/')[2], page: location.hash };
  try { sessionStorage.setItem('gymatlas.from', JSON.stringify(FROM)); } catch { /* private mode */ }
}, true);
// { it, name, save(focus) } for the exercise on screen, or null when it wasn't opened from a list that can be changed
function linked(id) {
  const F = FROM;
  if (!F || F.ex !== id || NAV.stack[NAV.depth - 1] !== F.page) return null;
  const src = { day: () => [getSession(F.key)?.items, F.key === today() ? "today's workout" : `the workout on ${fmtDate(F.key)}`], plan: () => [getTemplate(F.key)?.items, 'your plan'],
    wk: () => [wkDay(F.key)?.items, 'your week'], gen: () => [GEN.items, 'the new plan'] }[F.kind]?.();
  const it = src?.[0]?.[F.i];
  if (!it || it.ex !== id) return null;
  return { it, name: src[1], page: F.page, save(focus) { it.focus = focus; if (F.kind === 'wk') WK.edited = true; save(); } };
}
const heroHTML = d => `<div class="hero ${is3D(d) ? 'is3d' : ''}"><div class="fig-box" id="anim"></div>
      <div class="hero-ctl">
        <button class="play" data-act="anim-toggle" aria-label="Pause">${ICON.pause}</button>
        <input class="pos" id="anim-pos" type="range" min="0" max="999" value="0" aria-label="Moment of the movement">
        <button class="slow" id="anim-slow" data-act="anim-slow" aria-pressed="false">½×</button>
        <div class="seg" id="anim-seg"><button data-act="anim-show" data-k="0">Start</button><button data-act="anim-show" data-k="1">End</button></div>
      </div>${r3d(d) ? `<button class="play grow" data-act="hero-grow" aria-label="Make the picture bigger">${ICON.grow}</button>` : ''}</div>
    ${r3d(d) ? camRow() : ''}`;
function exerciseView(id, fid = '') {
  const ex = EX[id];
  if (!ex) { location.hash = '#/ex'; return; }
  if (fid && !ex.focus?.options.some(o => o.id === fid)) fid = '';
  const d = withFocus(ex, fid);
  setTop(ex.name, { back: true });
  const L = linked(id);
  const last = lastPerf(id, '9999-12-31', ex.focus ? fid : undefined);
  const dodont = dodontHTML(ex, fid);
  const setup = MS.section(ex, fid, focusWord(ex) !== 'Variation');
  // The page after the name, in this order; the index at the top jumps to each part
  const parts = [
    ex.focus && [focusWord(ex), focusSection(ex, fid)],
    ['Right and wrong', `<section class="sec"><h2>Right and wrong</h2>${dodont}<h3 class="sub">What to avoid</h3><ul class="avoid">${d.avoid.map(s => `<li>${s}</li>`).join('')}</ul></section>`],
    ['How to do it', `<section class="sec"><h2>How to do it</h2>${howHTML(ex)}<ol class="steps">${d.steps.map(s => `<li>${s}</li>`).join('')}</ol></section>`],
    ['How to hold it', holdHTML(ex, fid)],
    ['Muscles', `<section class="sec"><h2>Muscles worked</h2>${musclePic(d.pri, d.sec)}
      <div class="legend list"><div class="small muted">Main target</div>${legendRows(d.pri, 'is-pri')}
      ${d.sec.length ? `<div class="small muted" style="margin-top:6px">Also works</div>${legendRows(d.sec, 'is-sec')}` : ''}</div></section>`],
    ['Weight', `<section class="sec"><h2>Recommended weight</h2><div id="rec-box">${recHTML(ex, last, fid)}</div></section>`],
    [setup.includes('Your setup') ? 'Setup' : 'Note', setup],
    ['History', `<section class="sec"><h2>Your history</h2>${historyHTML(ex)}</section>`],
  ].filter(x => x && x[1]);
  view.innerHTML = `
    ${heroHTML(d)}
    <div class="ex-head"><h1>${ex.name}</h1>
      <div>${fid ? `<span class="tag lvl">${esc(focusTag(ex, fid))}</span>` : ''}${ex.eq.map(e => `<span class="tag">${EQUIP[e]}</span>`).join('')}<span class="tag">${HARD_NAME[ex.level]} to learn</span><span class="tag">${ex.reps}</span></div></div>
    ${L ? `<div class="from-bar">${small(ICON.clipboard, 18)}<span><b>In ${esc(L.name)}</b>${Array.isArray(L.it.sets) ? L.it.sets.length : L.it.sets} × ${esc(L.it.reps)}${ex.focus ? `. The ${focusWord(ex).toLowerCase()} you choose here is saved there.` : ''}</span></div>` : ''}
    ${W.likeHTML(id)}
    ${(f => (f ? `<div class="fit-note ${f.good ? 'ok' : ''}">${small(f.good ? ICON.okc : ICON.info, 18)}<span>${f.text}</span></div>` : ''))(coreFitText(goalsOf(db.profile), ex.id))}
    ${exSectionsHTML(parts)}
    <div class="cta ${L ? 'from' : ''}">${L ? `<button class="btn primary" data-act="back" data-to="${L.page}">${ICON.back} Back to ${esc(L.name)}</button>`
      : `<button class="btn primary" data-act="add-ex" data-id="${id}" data-focus="${fid}">${ICON.plus} Add to a workout</button>`}</div>`;
  document.body.classList.add('has-cta');
  anim = heroAnim($('#anim'), d, heroOpts());
  drawMuscles();
  indexFollow();
}

// ---------- calendar ----------
let calMonth = null;
function calendarView() {
  setTop('Workouts', { actions: `<a class="btn sm" href="#/day/${today()}">Today</a>` });
  const m = calMonth || today().slice(0, 7);
  const [y, mo] = m.split('-').map(Number);
  const first = new Date(y, mo - 1, 1);
  const lead = (first.getDay() + 6) % 7;
  const days = new Date(y, mo, 0).getDate();
  const cells = Math.ceil((lead + days) / 7) * 7;
  const t = today();
  let grid = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<div class="dow">${d}</div>`).join('');
  for (let i = 0; i < cells; i++) {
    const d = iso(new Date(y, mo - 1, 1 - lead + i));
    const s = getSession(d);
    const has = s && s.items.length;
    const acts = [...countedActs(d).map(a => kindOf(a).emoji), ...flowsOn(d).filter(x => ownSession(x.f) && (x.done || d >= t)).map(x => flowEmoji(x.f)), ...challengesOn(d).map(x => x.c.emoji)];
    const cls = ['d', d.slice(0, 7) !== m && 'out', d === t && 'today', has && 'has', has && (s.done ? 'done' : 'plan')].filter(Boolean).join(' ');
    grid += `<a class="${cls}" href="#/day/${d}"><span class="n">${Number(d.slice(8))}</span>${has ? `<span class="w">${esc(s.name)}</span>` : ''}${acts.length ? `<span class="ac">${acts.slice(0, 3).join('')}</span>` : ''}</a>`;
  }
  // workouts and activities together, one row per day for each
  const all = [...Object.entries(db.sessions).filter(([, s]) => s.items.length),
    ...Object.keys(db.agenda).flatMap(d => flowsOn(d).filter(x => x.planned && ownSession(x.f) && (x.done || d >= t)).map(x => [d, { flow: x }])),
    ...Object.entries(db.activities || {}).flatMap(([d, list]) => list.map(a => [d, { act: a }]))].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  const up = all.filter(([d]) => d >= t).slice(0, 6);
  const past = all.filter(([d]) => d < t).slice(-6).reverse();
  const row = ([d, s]) => {
    const pd = parseISO(d);
    if (s.act) return `<a class="up" href="#/day/${d}"><div class="date"><b>${pd.getDate()}</b><span>${pd.toLocaleDateString(undefined, { month: 'short' })}</span></div>
      <div class="t"><div>${kindOf(s.act).emoji} ${esc(activityName(s.act))}</div><div class="small muted">${s.act.min} min · ≈ ${fmtKcal(activityKcal(s.act))}</div></div>
      <span class="badge ${d <= t && !s.act.plan ? 'ok' : ''}">${d <= t && !s.act.plan ? 'Done' : d < t ? 'Not done' : d === t ? 'Today' : 'Planned'}</span></a>`;
    if (s.flow) return `<a class="up" href="#/day/${d}"><div class="date"><b>${pd.getDate()}</b><span>${pd.toLocaleDateString(undefined, { month: 'short' })}</span></div>
      <div class="t"><div>${flowEmoji(s.flow.f)} ${esc(s.flow.f.name)}</div><div class="small muted">${flowMin(s.flow.f)} min · ≈ ${fmtKcal(flowKcal(s.flow.f))}</div></div>
      <span class="badge ${s.flow.done ? 'ok' : ''}">${s.flow.done ? 'Done' : d === t ? 'Today' : 'Planned'}</span></a>`;
    const nsets = s.items.reduce((n, it) => n + it.sets.filter(x => x.done).length, 0);
    return `<a class="up" href="#/day/${d}"><div class="date"><b>${pd.getDate()}</b><span>${pd.toLocaleDateString(undefined, { month: 'short' })}</span></div>
      <div class="t"><div>${esc(s.name)}</div><div class="small muted">${s.items.length} exercises${nsets ? ` · ${nsets} sets done` : ''}</div></div>
      <span class="badge ${s.done ? 'ok' : ''}">${s.done ? 'Done' : d === t ? 'Today' : d > t ? 'Planned' : 'Not finished'}</span></a>`;
  };
  view.innerHTML = `
    <div class="cal-head"><button class="icon-btn" data-act="cal-move" data-v="-1" aria-label="Previous month">${ICON.back}</button>
      <h2>${first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h2>
      <button class="icon-btn" data-act="cal-move" data-v="1" aria-label="Next month">${ICON.next}</button></div>
    <div class="cal">${grid}</div>
    <div class="btn-row" style="display:grid;grid-template-columns:1fr 1fr;margin-top:10px"><button class="btn check-btn" style="margin:0" data-act="week-check">${small(ICON.spark)} Check this week</button>
      <a class="btn" href="#/week/${weekStart(m === today().slice(0, 7) ? today() : m + '-01')}">Plan my week</a></div>
    <a class="btn block" style="margin-top:8px" href="#/arrange/${weekStart(m === today().slice(0, 7) ? today() : m + '-01')}">${small(ICON.swap)} Move workouts and sessions to other days</a>
    <button class="btn block" style="margin-top:8px" data-act="act-add" data-date="${t}">${small(ICON.plus)} Log a class, ride, hike or other activity</button>
    <p class="note" style="margin-top:8px">Tap a day to plan or log a workout. <span style="color:var(--accent)">○</span> planned · <span style="color:var(--ok)">●</span> done</p>
    <div class="group-title"><h2>Coming up</h2></div>
    <div class="up-list">${up.length ? up.map(row).join('') : `<div class="empty small">Nothing planned. Tap a day above to load a plan.</div>`}</div>
    ${past.length ? `<div class="group-title"><h2>Recent</h2></div><div class="up-list">${past.map(row).join('')}</div>` : ''}`;
}
// Why Aim today asks for fewer reps than last time
const FEWER = {
  up: sg => `Fewer reps because the weight goes up from ${fmtW(sg.last)}.`,
  back: () => 'Fewer reps to start again after a break.',
  moved: () => 'Fewer reps because the rep target changed.',
  down: () => 'Lighter weight: build up from the bottom of the range.',
};

// A workout the plan named keeps a name that fits what is in it: the pull-up challenge on a legs day makes it
// "Back + glutes & quads". Only today and later, and never a name you typed yourself.
beforeSave.push(D => { const t = today(); for (const [d, s] of Object.entries(D.sessions || {})) if (d >= t && !s.done && !s.ownName) { const n = renameWorkout(s); if (n) s.name = n; } });

// ---------- day ----------
// Default values for every set of an item: the suggested weight (last time's, with progression,
// or the starting estimate) and last time's reps (or the bottom of the target range).
function itemDefaults(date, it) {
  const ex = EX[it.ex];
  const fo = ex.focus ? it.focus || '' : undefined;
  const last = lastPerf(it.ex, date, fo);
  const sg = forGoal(suggest(ex, { before: date, focus: it.focus, reps: it.reps }), it, targetsOn(date));
  const [lo] = parseReps(it.reps);
  // the challenge sets the reps; on an assisted machine the help still follows your log (never 0 kg by default)
  if (it.ch && ex.rec.assist) return { ex, last, sg, bw: false, tip: null, w: sg.fill ?? sg.kg ?? last?.sets[0]?.w ?? null, r: lo };
  if (it.ch) return { ex, last, sg: {}, bw: !!(ex.rec.bw || ex.rec.band), tip: null, w: 0, r: lo };
  if (ex.rec.cardio) return { ex, last, sg: {}, bw: false, cardio: true, w: last?.sets[0]?.w ?? null, r: last?.sets[0]?.r ?? lo ?? null };
  const bw = ex.rec.bw || ex.rec.band;
  // Pre-fill with the weight used last time (an increase has its own button). After a break, or with other target
  // reps than last time, the adjusted weight goes in right away.
  const tip = bw ? bodyweightTip(ex, { before: date, focus: it.focus, reps: it.reps }) : null;
  const w = sg.fill ?? (bw ? (tip?.back ? 0 : last?.sets[0]?.w ?? 0) : null);
  return { ex, last, sg, bw, w, tip, r: tip?.back ? tip.r : sg.back || sg.moved ? lo : last?.sets[0]?.r ?? lo ?? null };
}
const same = arr => arr.every(v => v === arr[0]);
// Assisted machines: the weight is help, so less is harder
function assistLine(sg) {
  const use = `<button class="btn sm use-sug" data-act="use-sug" data-kg="${sg.kg}">Use ${fmtW(sg.kg)}</button>`;
  if (sg.last == null) return `Starting help: <b>${fmtW(sg.kg)}</b> on the stack (${sg.share}% of your weight). That is your ${fmtW(sg.bw)} minus the ≈ ${fmtW(Math.round(sg.pull))} you can pull${sg.ids?.length ? `, from your ${orList(sg.ids)}` : sg.basis ? `, from ${sg.basis}` : ''}. Too easy? Take less help; too hard, more.`;
  if (sg.back) return `<span class="back-sug">${sg.kg === sg.last ? 'Same help' : `More help today: <b>${fmtW(sg.kg)}</b>`}. ${cap1(sg.why)}.</span>`;
  if (sg.up) return `<span class="up-sug">↓ Ready for less help: <b>${fmtW(sg.kg)}</b>: ${sg.why}</span>${use}`;
  if (sg.down) return `<span class="down-sug">↑ Take more help: <b>${fmtW(sg.kg)}</b>: ${sg.why}</span>${use}`;
  return '';
}
// How hard the cardio is: one level for the exercise, with what it means on this machine
function levelHTML(it) {
  const L = levelsOf(it.ex), k = cardioLevel(it), x = L[k], vig = x.met >= 6;
  return `<div class="lvl"><div class="seg lvl-seg" role="group" aria-label="How hard">${EFFORT.map((l, i) => `<button data-act="cardio-lvl" data-v="${i}" class="${i === k ? 'on' : ''}" aria-pressed="${i === k}">${l.name}</button>`).join('')}</div>
    <p class="lvl-how"><b>${esc(x.how)}</b>. Talk test: ${EFFORT[k].talk}. ≈ ${x.met} MET${it.lvl == null ? '' : vig ? ' · each minute counts double toward your weekly cardio' : ''}.</p>
    <details class="lvl-all"><summary>What the levels mean on the ${esc(EX[it.ex].name.toLowerCase())}</summary><ul>${L.map((y, i) => `<li><b>${EFFORT[i].name}</b> · ${esc(y.how)} <span class="muted">(≈ ${y.met} MET)</span></li>`).join('')}</ul>
      <p class="note">kcal and your weekly cardio minutes follow the level. ${it.ex === 'treadmill' ? 'Log the distance too and the speed is checked: a fast pace raises it. ' : ''}Not sure? Use the talk test.</p></details></div>`;
}
// A cardio exercise without a level starts at last time's
function fillLevels(date, s) {
  let n = 0;
  if (s.done || date < today()) return 0;
  for (const it of s.items) if (isCardio(it.ex) && it.lvl == null && !it.sets.some(x => x.done)) { const l = lastPerf(it.ex, date)?.lvl; if (l != null) { it.lvl = l; n++; } }
  return n;
}
function itemHTML(date, it, idx) {
  if (!EX[it.ex]) return '';
  const { ex, last, sg, bw, w: defW, r: defR, cardio, tip } = itemDefaults(date, it);
  const d = withFocus(ex, it.focus);
  const timed = !cardio && (isTimed(it.reps) || isTimed(ex.reps));
  const fmtS = setFmt(ex);
  const wLbl = cardio ? 'Distance' : ex.rec.assist ? 'Help' : 'Weight', rLbl = cardio ? 'Minutes' : timed ? 'Seconds' : 'Reps';
  const curW = it.sets.map(s => s.w ?? defW), curR = it.sets.map(s => s.r ?? defR);
  // One row for all sets; the individual sets show only when expanded with +, or by themselves
  // when they no longer share the same values or only some of them are done.
  const n = it.sets.length, nDone = it.sets.filter(s => s.done).length;
  // Today's suggestion lives in the set boxes: a box turns red when what is in it differs from the suggestion,
  // with the suggested number in its corner (a tap fills it in).
  const T = targetsOn(date), aim = n && nDone === n ? null : aimFor(it, { last, sg, tip, bw });
  const aimW = aim?.kg != null && !bw ? disp(aim.kg) : null, aimR = aim?.reps || null;
  const box = (input, v, cur, f, i) => (v == null ? input : `<span class="in ${Number(cur) !== Number(v) ? 'off' : ''}" data-aim="${v}">${input}<button class="aim-tag" data-act="aim-fill" data-f="${f}" data-i="${i}" data-v="${v}" aria-label="Suggested ${v}, use it" title="Suggested today">${v}</button></span>`);
  const open = OPEN_SETS.has(`${date}|${idx}`) || !same(curW) || !same(curR) || (nDone > 0 && nDone < n) || (aimR && !same(aimR));
  const allRow = `<div class="set-row all ${nDone === n ? 'done' : ''}">
      <button class="exp" data-act="toggle-sets" aria-expanded="${open}" aria-label="${open ? 'Hide' : 'Show'} individual sets">${open ? '−' : '+'}</button>
      <span class="lbl">${n} ${it.circ ? 'round' : 'set'}${n > 1 ? 's' : ''}${last ? `<small>last ${fmtS(last.sets[0])}</small>` : ''}</span>
      ${box(`<input data-f="aw" type="number" inputmode="decimal" step="any" min="0" value="${same(curW) ? disp(curW[0]) : ''}" placeholder="${same(curW) ? (cardio ? distUnit() : '') : 'mixed'}" aria-label="${wLbl} for all sets">`, nDone ? null : aimW, same(curW) ? disp(curW[0]) : '', 'w', 'all')}
      ${box(`<input data-f="ar" type="number" inputmode="numeric" min="0" value="${same(curR) && curR[0] != null ? curR[0] : ''}" placeholder="${same(curR) ? (cardio ? 'min' : '') : 'mixed'}" aria-label="${rLbl} for all sets">`, nDone || !aimR || !same(aimR) ? null : aimR[0], same(curR) ? curR[0] : '', 'r', 'all')}
      <button class="chk" data-act="all-done" aria-label="Mark all sets done">${ICON.check}</button></div>`;
  const rows = !open ? '' : it.sets.map((s, i) => {
    const ls = last?.sets[i];
    return `<div class="set-row ${s.done ? 'done' : ''}" data-i="${i}">
      <span class="n">${i + 1}</span><span class="last">${ls ? fmtS(ls) : '—'}</span>
      ${box(`<input data-f="w" class="${s.w == null ? 'dflt' : ''}" type="number" inputmode="decimal" step="any" min="0" value="${disp(curW[i])}" aria-label="${wLbl} set ${i + 1}">`, s.done ? null : aimW, disp(curW[i]), 'w', i)}
      ${box(`<input data-f="r" class="${s.r == null ? 'dflt' : ''}" type="number" inputmode="numeric" min="0" value="${curR[i] ?? ''}" aria-label="${rLbl} set ${i + 1}">`, s.done || !aimR ? null : aimR[i], curR[i] ?? '', 'r', i)}
      <button class="chk" data-act="set-done" aria-label="Mark set ${i + 1} done">${ICON.check}</button></div>`;
  }).join('');
  const sugLine = n && nDone === n ? '' : it.ch ? `<span class="ch-badge">${CHALLENGE[it.ch]?.emoji || ''} ${esc(CHALLENGE[it.ch]?.name || 'Challenge')}</span> Tick it once, it counts in both.${sg.assist ? `<br>${assistLine(sg)}` : ''}` : cardio ? (last ? `Last time ${fmtCardio(last.sets[0])}${last.lvl != null ? `, ${EFFORT[last.lvl].name.toLowerCase()}` : ''}. Go a little longer, a little further or a level up.` : `Aim for ${esc(it.reps)}. ${ex.rec.note}`)
    : bw ? (tip ? `<span class="${tip.up ? 'up-sug' : tip.back ? 'back-sug' : ''}">${tip.text}</span>` : ex.rec.band ? `Suggested: ${bandRec(ex)}` : 'Bodyweight. Log any added weight.')
    : sg.assist ? assistLine(sg)
    : sg.back || sg.moved ? `<span class="back-sug">${sg.kg === sg.last ? 'Same weight' : sg.kg < sg.last ? `Lighter today: <b>${fmtW(sg.kg)}</b>` : `Heavier today: <b>${fmtW(sg.kg)}</b>`}. ${cap1(sg.why)}.</span>`
    : sg.up ? `<span class="up-sug">↑ Ready to increase to <b>${fmtW(sg.kg)}</b>: ${sg.why}</span><button class="btn sm use-sug" data-act="use-sug" data-kg="${sg.kg}">Use ${fmtW(sg.kg)}</button>`
    : sg.down ? `<span class="down-sug">↓ Try <b>${fmtW(sg.kg)}</b>: ${sg.why}</span><button class="btn sm use-sug" data-act="use-sug" data-kg="${sg.kg}">Use ${fmtW(sg.kg)}</button>`
    : sg.last != null ? ''
    : sg.kg != null ? `Starting estimate: <b>${fmtW(sg.kg)}</b>${sg.ids?.length ? `, based on your ${orList(sg.ids)}` : ''}. If the first set is much too easy or hard, change it.` : '';
  const at = it.sets.findIndex(s => !s.done), rest = restFor(it), mySet = MS.line(ex, it.focus, n && nDone === n);
  const lastFocus = ex.focus && last && last.focus !== (it.focus || '') ? ` (${esc(focusLabel(ex, last.focus))})` : '';
  const focusSel = ex.focus ? `<select class="focus-sel" data-focus aria-label="${focusWord(ex)}">${focusList(ex).map(o => `<option value="${o.id}" ${o.id === (it.focus || '') ? 'selected' : ''}>${focusWord(ex)}: ${esc(o.label)}</option>`).join('')}</select>` : '';
  const C = it.circ, CL = C ? members(getSession(date).items, C.id) : [], cFirst = C && CL[0] === idx, cLast = C && CL[CL.length - 1] === idx;
  const items = getSession(date).items, cRound = C ? roundOf(items, C.id) : 0, cAll = C ? Math.max(...CL.map(k => items[k].sets.length)) : 0;
  const cNow = C ? CL.find(k => items[k].sets.filter(x => x.done).length === cRound && items[k].sets.length > cRound) : null;
  // the whole circuit at a glance: one row per exercise, one dot per round
  const cHead = !cFirst ? '' : (() => {
    const done = cNow == null;
    return `<div class="circ-head"><span class="circ-ic">${small(ICON.repeat, 18)}</span><div class="circ-t"><b>${esc(C.name)}</b><span>${done ? `All ${cAll} rounds done` : `Round ${cRound + 1} of ${cAll}`} · ${CL.length} exercises · rest ${C.rest || 60} s after each round</span></div>
      <div class="circ-btns"><button class="btn sm" data-act="circ-round" data-v="-1" aria-label="One round less">−</button><button class="btn sm" data-act="circ-round" data-v="1" aria-label="One round more">+</button><button class="icon-btn" data-act="circ-menu" aria-label="More about this circuit">${ICON.more}</button></div></div>
      ${circMatrix(date, getSession(date), C.id, false)}
      <p class="note cf-tip">Tap a box when that exercise is done in that round; tap it again to take it back.</p>
      ${done ? '' : `<button class="btn block cf-go" data-act="cf-open" data-id="${C.id}">${small(ICON.grow, 16)} Only the circuit, full screen</button>`}`;
  })();
  return `<div class="item ${n && nDone === n ? 'complete' : ''} ${C ? 'in-circ' : ''} ${cFirst ? 'circ-first' : ''} ${cLast ? 'circ-last' : ''} ${C && idx === cNow ? 'circ-now' : ''}" data-idx="${idx}">${cHead}${C ? `<div class="circ-tag"><span>${CL.indexOf(idx) + 1} of ${CL.length}</span>${idx === cNow ? '<b>Now</b>' : ''}</div>` : ''}
    <div class="item-head"><span class="drag" aria-label="Drag to reorder" title="Drag to reorder">${ICON.grip}</span><a class="fig-box" href="${exHref(ex.id, it.focus)}">${thumb(d)}</a>
      <div class="info"><a href="${exHref(ex.id, it.focus)}">${ex.name}</a>${W.mark(ex.id)}${focusSel}
        <div class="meta">${C ? `Each round <b>${esc(it.reps)}</b>` : `Target <b>${it.sets.length} × ${esc(it.reps)}</b>${rest ? ` · <button class="rest-in" data-act="rest-info">rest ${restText(rest)}</button>` : ''}`} · <span class="ikc">${itemKcalHTML(it)}</span>${last ? `<br>Last time ${fmtDate(last.date, { day: 'numeric', month: 'short' })}${lastFocus}: <b>${last.sets.map(fmtS).join(', ')}</b>` : ' · First time'}</div>
        ${sugLine ? `<div class="sug">${sugLine}</div>` : ''}
        <div class="links">${MS.link(ex, it.focus, !!mySet)}${n && nDone === n && !likeOf(ex.id) ? W.likeLink(ex.id) : ''}</div></div>
      <div class="item-tools"><button class="icon-btn sm" data-act="move-item" aria-label="Move ${esc(ex.name)}" title="Move">${small(ICON.updown, 19)}</button>${it.ch || nDone === n || getSession(date)?.done ? '' : `<button class="icon-btn sm" data-act="day-swap" aria-label="Swap ${esc(ex.name)} for a similar exercise" title="Swap">${small(ICON.swap, 19)}</button>`}</div></div>
    ${mySet}${barBox(ex, curW[Math.max(0, at)], 'sm')}
    ${cardio ? levelHTML(it) : ''}
    <div class="sets"><div class="set-row hdr"><span></span><span>${open ? 'Set · last' : ''}</span><span style="text-align:center">${cardio ? distUnit() : ex.rec.assist ? `Help ${unit()}` : `${bw ? '+' : ''}${unit()}`}</span><span style="text-align:center">${cardio ? 'Min' : timed ? 'Sec' : 'Reps'}</span><span></span></div>${allRow}${rows}</div>
    ${!cardio && n && nDone === n ? `<div class="feel"><span>How many more ${timed ? 'could you do' : 'reps could you do'}?</span><div class="seg">${[['hard', timed ? 'None' : '0–1'], ['ok', timed ? 'A little' : '2–3'], ['easy', timed ? 'A lot' : '4 or more']].map(([v, l]) => `<button data-act="feel" data-v="${v}" class="${it.feel === v ? 'on' : ''}" aria-pressed="${it.feel === v}">${l}</button>`).join('')}</div></div>` : ''}
    ${at >= 0 && !cardio && date === today() ? (isHold(it.reps || ex.reps)
      ? `<button class="btn block next-set hold-go" data-act="hold-set">${small(ICON.play, 15)} Start set ${at + 1} of ${n} · ${curR[at] ?? parseReps(it.reps)[0]} s${/each|per side/i.test(it.reps || ex.reps) ? ' each side' : ''}</button>`
      : `<button class="btn block next-set" data-act="next-set">${small(ICON.check, 15)} ${C ? `Round ${at + 1} of ${n} done, next exercise` : `Set ${at + 1} of ${n} done${rest && at + 1 < n && db.profile.rest !== false ? ', start the rest' : ''}`}</button>`) : ''}
    <div class="item-foot">
      ${C ? '' : `<button class="btn sm" data-act="add-set">${small(ICON.plus, 15)} Set</button>
      <button class="btn sm" data-act="rm-set">${small(ICON.minus, 15)} Set</button>`}
      ${last ? `<button class="btn sm" data-act="fill-last">Use last</button>` : ''}
      <span style="flex:1"></span>
      <button class="btn sm ghost danger" data-act="rm-item" aria-label="Remove exercise">${small(ICON.trash, 15)}</button>
    </div></div>`;
}
// The first workout after two weeks or more without strength training
function backHTML(date, s) {
  if (date < today() || s.done || s.items.every(it => isCardio(it.ex))) return '';
  if (s.items.some(it => it.sets.some(x => x.done))) return '';
  const L = layoff(date);
  if (!L) return '';
  const long = L.loss >= 0.03, less = long && s.items.some(it => !isCardio(it.ex) && it.sets.length > 2);
  return `<div class="tip-card back-card"><span class="ic">${ICON.info}</span><div><b>Welcome back after ${L.text}</b>
    <p>${long ? 'The weights are lighter today, to be safe and to avoid bad soreness. Do fewer sets for the first week or two and stop with 3 reps left. What you lost comes back faster than it took to build.'
      : 'You keep your strength for about 3 weeks, so the weights stay the same. Nothing goes up today; stop with 2–3 reps left.'}</p>
    <div class="back-btns">${less ? '<button class="btn sm" data-act="fewer-sets">Max. 2 sets per exercise</button>' : ''}<button class="link-btn" data-act="load-info">Why?</button></div></div></div>`;
}
// What your goals ask of this workout, and the reps when the plan has other ones
function goalHTML(date, s) {
  const T = targetsOn(date);
  if (!T || date < today() || s.done || s.items.every(it => isCardio(it.ex))) return '';
  const L = s.ownReps ? [] : otherReps(s.items, date);
  return `<details class="goal-card" ${L.length ? 'open' : ''}><summary>${small(ICON.target || ICON.spark, 17)}<b>For your goal${T.goals.length > 1 ? 's' : ''}: ${esc(T.label)}</b></summary><p>${effortText(T)}</p>
    ${L.length ? `<p><b>${L.length} exercise${L.length > 1 ? 's have' : ' has'} other reps than your goals:</b> ${L.slice(0, 4).map(({ it, reps }) => `${esc(EX[it.ex].name)} ${esc(it.reps)} → ${esc(reps)}`).join(', ')}${L.length > 4 ? ' and more' : ''}. The weights change with them.</p><div class="back-btns"><button class="btn sm" data-act="goal-reps">Use the reps for my goals</button><button class="btn sm ghost" data-act="own-reps">Keep these</button></div>` : ''}
    <button class="link-btn" data-act="load-info">How weights and reps are chosen ${small(ICON.info, 14)}</button></details>`;
}
// Minutes of the practice or long stretches after the workout, in place of its own stretching
const afterMin = date => W.afterRows(date).reduce((n, x) => n + flowMin(x.f), 0);
let curDate = null;
// The circuit as a grid: one row per exercise, one column per round. A tap on a box ticks that exercise in that round
// (a tap on a ticked one takes it back). In the workout a tap on an exercise goes to its card; while following, it
// opens its weight and reps.
function circMatrix(date, s, id, following) {
  const L = members(s.items, id), items = s.items, R = Math.max(...L.map(k => items[k].sets.length)), round = roundOf(items, id);
  const now = L.find(k => items[k].sets.filter(x => x.done).length === round && items[k].sets.length > round), done = now == null;
  const what = (it, d) => { const x = it.sets.find(y => !y.done) || it.sets[it.sets.length - 1], w = x.w ?? d.w, r = x.r ?? d.r, hold = isHold(it.reps || EX[it.ex].reps);
    return `${r != null ? `${r}${hold ? ' s' : ' reps'}` : esc(it.reps)}${d.cardio ? '' : d.bw ? (w ? ` · +${fmtW(w)}` : '') : w != null ? ` · ${fmtW(w)}` : ' · set the weight'}`; };
  // each box shows its reps and weight: what is planned for that round, or what was done once ticked
  const cell = (it, k, j, d) => {
    const x = it.sets[j];
    if (!x) return '<span class="cf-cell none"></span>';
    const hold = isHold(it.reps || EX[it.ex].reps), r = x.r ?? d.r, w = x.w ?? d.w, cur = !x.done && k === now && j === round;
    const rTxt = r == null ? '' : `${r}${d.cardio ? ' min' : hold ? ' s' : ''}`;
    const wTxt = d.cardio ? (w ? `${disp(w)} ${distUnit()}` : '') : d.bw ? (w ? `+${disp(w)} ${unit()}` : '') : w != null ? `${disp(w)} ${unit()}` : '';
    const lbl = `${esc(EX[it.ex].name)}, round ${j + 1}: ${rTxt}${hold || d.cardio ? '' : ' reps'}${wTxt ? `, ${wTxt}` : ''}`;
    return `<button class="cf-cell ${x.done ? 'on' : cur ? 'cur' : ''}" data-act="cf-tick" data-i="${k}" data-j="${j}" aria-pressed="${!!x.done}" aria-label="${lbl}${x.done ? ', done' : ''}">${x.done ? `<i class="cf-ic">${small(ICON.check, 13)}</i>` : cur && hold ? `<i class="cf-ic">${small(ICON.play, 11)}</i>` : ''}<b>${rTxt}</b>${wTxt ? `<small>${wTxt}</small>` : ''}</button>`;
  };
  return `<div class="cf-grid ${following ? '' : 'inline'}" style="--rounds:${R}" role="grid">
      <span class="cf-corner"></span>${Array.from({ length: R }, (_, j) => `<span class="cf-r ${j === round && !done ? 'cur' : ''}">${following ? '' : 'R'}${j + 1}</span>`).join('')}
      ${L.map(k => { const it = items[k], d = itemDefaults(date, it); return `<button class="cf-ex ${k === now ? 'now' : ''}" data-act="${following ? 'cf-ex' : 'circ-go'}" data-i="${k}"><span class="fig-box">${thumb(withFocus(EX[it.ex], it.focus))}</span><span class="cf-n"><b>${esc(EX[it.ex].name)}</b><small>${what(it, d)}</small></span></button>${Array.from({ length: R }, (_, j) => cell(it, k, j, d)).join('')}`; }).join('')}
    </div>`;
}
// ---------- following a circuit ----------
// Only the circuit, as the grid, without the rest of the workout; the countdown after each box runs as usual:
// a short change, the rest after a round.
let follow = null;          // { date, id }
function followHTML(date, s, id) {
  const L = members(s.items, id), C = s.items[L[0]].circ, items = s.items, R = Math.max(...L.map(k => items[k].sets.length)), round = roundOf(items, id);
  const done = !L.some(k => items[k].sets.filter(x => x.done).length === round && items[k].sets.length > round);
  return `<div class="cf">
    <div class="cf-head"><span class="circ-ic">${small(ICON.repeat, 20)}</span><div class="cf-t"><b>${esc(C.name)}</b><span>${done ? `All ${R} rounds done 🎉` : `Round ${round + 1} of ${R}`} · rest ${C.rest || 60} s after each round</span></div>
      <button class="btn sm" data-act="cf-close">Full workout</button></div>
    ${circMatrix(date, s, id, true)}
    <p class="note">Tap a box when that exercise is done in that round, tap it again to take it back. Tap an exercise to change its weight or reps. After each box the countdown starts: a short change, and the rest after a round.</p>
    <button class="btn block" data-act="cf-close">${ICON.back} Back to the full workout</button></div>`;
}
const OPEN_SETS = new Set(); // exercises whose individual sets are expanded ("date|index")
function dayView(date) {
  curDate = date;
  const t = today();
  const rel = date === t ? 'Today' : date === addDays(t, 1) ? 'Tomorrow' : date === addDays(t, -1) ? 'Yesterday' : '';
  const s = getSession(date);
  const has = s && s.items.length;
  setTop(rel ? `${rel}'s workout` : 'Workout', { back: date === t ? '#/today' : '#/cal', actions: has ? `<button class="icon-btn" data-act="day-more" aria-label="More actions">${ICON.more}</button>` : '' });
  const nav = `<div class="day-head"><a class="icon-btn" href="#/day/${addDays(date, -1)}" aria-label="Previous day">${ICON.back}</a>
    <div class="t"><b>${fmtDate(date, { weekday: 'long', day: 'numeric', month: 'long' })}</b>${rel ? `<span class="small muted">${rel}</span>` : ''}</div>
    <a class="icon-btn" href="#/day/${addDays(date, 1)}" aria-label="Next day">${ICON.next}</a></div>`;
  if (!has) {
    view.innerHTML = `${nav}<div class="empty">${ICON.cal}<p>${activitiesOn(date).some(a => a.plan) ? 'A day for cardio: no weights.' : activitiesOn(date).length ? 'No workout from a plan on this day.' : 'No workout on this day yet.'}</p></div>${W.extrasHTML(date)}${activitiesHTML(date)}${date < t ? '' : switchBtn(date)}
      <button class="opt" data-act="load-plan"><span class="ic">${ICON.clipboard}</span><div><b>Load a plan</b><span>For example Glutes & Quads Day, Push Day, or one of yours</span></div></button>
      <button class="opt" data-act="gen-for-day"><span class="ic">${ICON.spark}</span><div><b>Create a workout for me</b><span>Pick muscle groups, 4 to 20 exercises and optional cardio</span></div></button>
      <button class="opt" data-act="pick-ex"><span class="ic">${ICON.dumbbell}</span><div><b>Build a custom workout</b><span>Pick exercises from the library</span></div></button>`;
    return;
  }
  if (tidy(s.items) | fillLevels(date, s)) save();
  if (follow && (follow.date !== date || !members(s.items, follow.id).length)) follow = null;
  if (follow) { view.innerHTML = followHTML(date, s, follow.id); return; }
  const allDone = s.items.every(it => it.sets.every(x => x.done));
  view.innerHTML = `${nav}
    ${s.done ? `<div class="done-banner"><span>${small(ICON.okc, 18)} Workout complete</span><button class="btn sm ghost" data-act="toggle-done">Undo</button></div>${photosHTML(s)}` : ''}
    <input class="name-in" id="day-name" value="${esc(s.name)}" aria-label="Workout name">
    <div id="day-sum">${daySummary(date)}</div>
    ${backHTML(date, s)}${goalHTML(date, s)}
    ${db.profile.tipDay ? '' : `<div class="tip-card"><span class="ic">${ICON.bulb}</span><p>Weights and reps are filled in with the suggestion or last time's numbers. Change them if needed and tap ${small(ICON.check, 13)} when a set is done. Tap + to edit set by set.</p><button class="icon-btn" data-act="tip-ok" aria-label="Got it, hide this tip">${ICON.x}</button></div>`}
    ${W.testsHTML(date)}${routineHTML(date, s, 'warmup')}
    <div id="items" data-sort="day">${s.items.map((it, i) => itemHTML(date, it, i)).join('')}</div>
    <div class="btn-row two-btns add-row"><button class="btn add-ex" data-act="pick-ex">${small(ICON.plus)} Add exercises</button><button class="btn add-ex" data-act="circ-add">${small(ICON.repeat || ICON.plus)} Add a circuit</button></div>
    ${W.afterHTML(date) || routineHTML(date, s, 'stretch')}
    <button class="btn block check-btn" data-act="day-check">${small(ICON.shield)} Check this workout</button>
    ${!s.done ? `<button class="btn ${allDone ? 'primary' : ''} block lg" style="margin-top:10px" data-act="toggle-done">${small(ICON.check)} Finish workout</button>` : ''}
    ${s.done ? '' : photosHTML(s)}
    ${!s.done && !setsDone(s) ? `<button class="btn block" style="margin-top:8px" data-act="move-day" data-date="${date}">${small(ICON.cal)} Move to another day</button>${date < t ? '' : switchBtn(date)}` : ''}
    ${W.extrasHTML(date)}${activitiesHTML(date)}`;
  showPhotos(view);
}
// Pictures of the workout once it is under way or done: the machine's screen, a watch summary...
function photosHTML(s) {
  const L = s.photos || [];
  if (!L.length && !s.done && !setsDone(s)) return '';
  return `<section class="sec day-photos" id="day-photos"><h2>Photos</h2>
    ${L.length ? `<div class="ph-grid">${L.map(p => `<button class="ph" data-act="photo-view" data-id="${esc(p.id)}" aria-label="Open the photo"><img data-photo="${esc(p.id)}" alt="Workout photo"></button>`).join('')}</div>`
      : `<p class="note">Keep a picture of what you did: the machine's screen at the end (time, distance, kcal), your watch's summary, or you after the workout. It stays on this phone.</p>`}
    <label class="btn block ph-add">${small(ICON.camera, 17)} ${L.length ? 'Add another photo' : 'Add a photo'}<input type="file" id="photo-add" accept="image/*" multiple hidden></label></section>`;
}
const switchBtn = date => `<button class="btn block" style="margin:8px 0" data-act="switch-day" data-date="${date}">${small(ICON.swap)} Switch with another day</button>`;
// Time, energy and sets for the day at a glance; "Details" explains both estimates.
function daySummary(date) {
  const s = getSession(date);
  if (!s?.items.length) return '';
  const t = workoutTime(s.items, true, afterMin(date)), n = setsOf(s), d = setsDone(s);
  const done = doneKcal(s), all = planKcal(s.items);
  return `<div class="day-sum">
      <div class="ds"><span>${small(ICON.clock, 15)} Time</span><b>${fmtRange(t.lo, t.hi).split(' – ').map(x => `<span class="nw">${x}</span>`).join(' <span class="nw">–</span> ')}</b></div>
      <div class="ds"><span>${small(ICON.flame, 15)} Energy</span><b>${done ? `<span class="nw">≈ ${Math.round(done)}</span> <small class="nw">/ ${Math.round(all)} kcal</small>` : `<span class="nw">≈ ${Math.round(all / 10) * 10}</span> <small class="nw">kcal</small>`}</b></div>
      <div class="ds"><span>${small(ICON.check, 15)} Sets</span><b>${d}<small> / ${n}</small></b></div>
      <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${d}" aria-label="Sets done"><span style="width:${n ? (d / n) * 100 : 0}%"></span></div>
      <button class="link-btn ds-more" data-act="kcal-info">How these are estimated ${small(ICON.info, 14)}</button></div>`;
}
// kcal of one exercise in a workout: the sets ticked off, out of the whole exercise
function itemKcalHTML(it) {
  const all = exerciseKcal(it), done = exerciseKcal(it, undefined, true);
  return `${small(ICON.flame, 12)} ${done && done < all - 0.5 ? `≈ ${Math.round(done)} of ${Math.round(all)} kcal` : `≈ ${Math.round(all)} kcal`}`;
}

// ---------- activities outside the plans ----------
function refreshKcal() {
  restSync();
  const el = $('#day-sum'), s = curDate && getSession(curDate);
  if (!el || !s) return;
  el.innerHTML = daySummary(curDate);
  view.querySelectorAll('.item[data-idx]').forEach(x => { const it = s.items[Number(x.dataset.idx)], k = x.querySelector('.ikc'); if (it && k) k.innerHTML = itemKcalHTML(it); });
}
function effectText(a) {
  const e = activityEffect(a);
  const bits = [e.cardio && `${e.cardio} min toward your cardio target`, e.strong ? `a strength day (${(AREAS[a.areas] || AREAS.full).name.toLowerCase()})` : e.strengthMin && 'a little strength work'].filter(Boolean);
  return bits.length ? `Counts as ${bits.join(' and ')}` : 'Light activity: counts for kcal only';
}
function activitiesHTML(date) {
  const list = activitiesOn(date), k = dayKcal(date);
  return `<section class="sec acts"><h2>Other activities</h2>
    ${list.map(a => `<button class="act-row" data-act="act-edit" data-id="${esc(a.id)}"><span class="act-e">${kindOf(a).emoji}</span>
      <span class="t"><b>${esc(activityName(a))}</b><span>${a.min} min · ${INTENSITY[a.level] || INTENSITY[1]} · ${effectText(a)}</span></span><span class="act-k">${a.plan ? (date < today() ? 'Not done' : 'Planned') : `≈ ${fmtKcal(activityKcal(a))}`}</span></button>${a.plan && date <= today() ? `<button class="btn primary block" style="margin-bottom:10px" data-act="act-done" data-date="${date}" data-id="${esc(a.id)}">${small(ICON.check, 16)} I did it</button>` : ''}`).join('')
      || '<p class="note" style="margin-top:-4px">A class, a bike ride, a hike… anything that is not planned above. It counts in the week check.</p>'}
    ${list.length && k.workout ? `<p class="small" style="margin:8px 0">Whole day: <b>≈ ${fmtKcal(k.done + k.planned)}</b></p>` : ''}
    <button class="btn block" data-act="act-add" data-date="${date}">${small(ICON.plus)} Add activity</button></section>`;
}
// Add or change an activity. `old` is the saved entry when editing.
function activitySheet(date, old) {
  const preset = (type, from = {}) => {
    const k = ACTIVITIES[type] || ACTIVITIES.other, min = from.min || k.min;
    return { type, name: from.name || '', min, level: from.level ?? 1, strength: from.strength ?? Math.round(min * k.strength / 5) * 5, areas: from.areas || k.areas || 'full' };
  };
  let A = old ? { ...old } : preset('bootcamp'), d = date, touched = !!old;
  // the last few different activities, to log them again in one tap
  const recent = [];
  for (const [, list] of Object.entries(db.activities || {}).sort(([a], [b]) => (a < b ? 1 : -1))) {
    for (const a of [...list].reverse()) if (recent.length < 4 && !recent.some(x => x.type === a.type && x.name === a.name)) recent.push(a);
  }
  sheet(`${sheetHead(old ? 'Edit activity' : 'Add activity')}<div class="sheet-body" data-s="body"></div>
    <div class="sheet-foot" style="display:flex;gap:8px">${old ? '<button class="btn danger" data-s="del">Delete</button>' : ''}<button class="btn primary" style="flex:1" data-s="save">Save</button></div>`, (el, close) => {
    const body = el.querySelector('[data-s="body"]');
    const preview = () => { const p = el.querySelector('[data-s="preview"]'); if (p) p.innerHTML = A.min > 0 ? `<b>≈ ${fmtKcal(activityKcal(A))}</b><span>${effectText(A)}</span>` : '<span>Enter how many minutes it took.</span>'; };
    const draw = () => {
      const k = kindOf(A);
      body.innerHTML = `
        ${!old && recent.length ? `<div class="small muted" style="margin-bottom:6px">Again</div><div class="chips wrap" style="margin-bottom:12px">${recent.map((a, i) => `<button class="chip" data-recent="${i}">${kindOf(a).emoji} ${esc(activityName(a))} · ${a.min} min</button>`).join('')}</div>` : ''}
        <div class="chips wrap">${Object.entries(ACTIVITIES).map(([id, x]) => `<button class="chip ${A.type === id ? 'on' : ''}" data-type="${id}">${x.emoji} ${esc(x.name)}</button>`).join('')}</div>
        <div class="field" style="margin-top:12px"><label for="ac-name">Name (optional)</label><input id="ac-name" data-a="name" maxlength="60" value="${esc(A.name)}" placeholder="${esc(k.name)}${k.hint ? `, ${esc(k.hint)}` : ''}"></div>
        <div class="two"><div class="field"><label for="ac-min">Total minutes</label><input id="ac-min" data-a="min" type="number" inputmode="numeric" min="1" max="1000" value="${A.min || ''}"></div>
          <div class="field"><label for="ac-date">Day</label><input id="ac-date" data-a="date" type="date" value="${d}"></div></div>
        <div class="field"><label>How hard was it?</label><div class="seg">${INTENSITY.map((x, i) => `<button data-level="${i}" class="${A.level === i ? 'on' : ''}">${x}</button>`).join('')}</div></div>
        <div class="two"><div class="field"><label for="ac-str">Minutes of strength work</label><input id="ac-str" data-a="strength" type="number" inputmode="numeric" min="0" value="${A.strength || 0}"></div>
          <div class="field"><label for="ac-area">What it trained</label><select id="ac-area" data-a="areas">${Object.entries(AREAS).map(([id, x]) => `<option value="${id}" ${A.areas === id ? 'selected' : ''}>${x.name}</option>`).join('')}</select></div></div>
        <p class="note">Strength work is the part with weights or bodyweight exercises, like the floor half of a bootcamp class. The rest counts as cardio.</p>
        <div class="act-prev" data-s="preview"></div>`;
      preview();
    };
    const onField = e => {
      const f = e.target.dataset.a;
      if (!f) return;
      if (f === 'date') { if (e.target.value) d = e.target.value; return; }
      if (f === 'name' || f === 'areas') A[f] = e.target.value;
      else A[f] = Math.max(0, Math.round(Number(e.target.value) || 0));
      if (f === 'strength') touched = true;
      // until it is set by hand, the strength part follows the total
      if (f === 'min' && !touched) { A.strength = Math.round(A.min * kindOf(A).strength / 5) * 5; el.querySelector('[data-a="strength"]').value = A.strength; }
      preview();
    };
    body.addEventListener('input', onField);
    body.addEventListener('change', onField);
    el.addEventListener('click', e => {
      const ty = e.target.closest('[data-type]'), lv = e.target.closest('[data-level]'), rc = e.target.closest('[data-recent]');
      if (ty) { A = { ...preset(ty.dataset.type, { name: A.name, level: A.level }), id: A.id }; touched = false; return draw(); }
      if (lv) { A.level = Number(lv.dataset.level); return draw(); }
      if (rc) { const { id, plan, ...x } = recent[Number(rc.dataset.recent)]; A = { ...x }; touched = true; return draw(); }
      const del = e.target.closest('[data-s="del"]'), ok = e.target.closest('[data-s="save"]');
      if (!del && !ok) return;
      if (ok && !(A.min > 0 && A.min <= 1000)) return toast('Enter how many minutes it took');
      if (del && !confirm(`Delete ${activityName(A)}?`)) return;
      db.activities = db.activities || {};
      if (old) db.activities[date] = activitiesOn(date).filter(x => x.id !== old.id);
      if (ok) {
        const x = { ...A, id: old?.id || uid(), name: A.name.trim(), strength: Math.min(A.strength || 0, A.min) };
        db.activities[d] = [...activitiesOn(d), x];
      }
      for (const day of [date, d]) if (!activitiesOn(day).length) delete db.activities[day];
      save(); close(); WK.key = '';
      for (const day of new Set([date, d])) syncCh(day);          // cardio counts for a challenge that asks for it
      keepScroll(route);
      toast(del ? 'Activity deleted' : `${esc(activityName(A))} saved · ≈ ${fmtKcal(activityKcal(A))}`, ok && !location.hash.startsWith('#/day/' + d) ? ['Open the day', '#/day/' + d] : null);
    });
    draw();
  });
}
function kcalInfo() {
  const s = curDate && location.hash.startsWith('#/day/') ? getSession(curDate) : null;
  const t = s?.items.length ? workoutTime(s.items) : null;
  sheet(`${sheetHead('How time and kcal are estimated')}<div class="sheet-body">
    ${t ? `<h3 class="cues-h">${small(ICON.clock, 16)} Time: about ${fmtRange(t.lo, t.hi)}</h3><p class="small">Exercises ${fmtRange(...t.exercises)}${t.warm ? ` · warm-up ${t.warm} min` : ''}${t.stretch ? ` · stretching ${t.stretch} min` : ''}, with ${restSpan(s.items)} of rest between sets (more for big lifts, less for small ones) and about a minute to set up each exercise.</p>` : ''}
    <h3 class="cues-h">${small(ICON.flame, 16)} kcal</h3>
    <p class="small">kcal = MET × your weight × hours. A MET says how many times more energy something takes than sitting still; the values come from the <a href="https://pacompendium.com/" target="_blank" rel="noopener" style="color:var(--accent)">2024 Compendium of Physical Activities</a>.</p>
    <ul class="cues"><li><b>Per exercise, from the reps.</b> Each set counts its reps (the ones you log, or the middle of the target) at about 3.5 s each, or the seconds of a hold. That time is counted at 8 MET for squats, hinges, lunges and hip thrusts, 6 MET for presses, rows and pull-ups, and 5 MET for single-joint and core moves. The rests and set-up count at 2.5 MET. A typical workout comes out at about 3.5 MET overall, the Compendium's value for weight training.</li>
    <li>So more reps or more sets means more kcal, and harder movements burn more per rep. The weight on the bar is not used.</li>
    <li>Cardio uses the level you pick on each machine: Light, Moderate, Hard or Very hard, each with its own MET (walking on the flat is about 3.5, up a steep incline about 8, running 10 or more). On the treadmill a logged distance gives your speed, which can raise it.</li>
    <li>Weight used: <b>${fmtW(bodyKg())}</b>${latestBody() ? ', from your latest scale measurement' : ', from your profile'}. Warm-up and stretching are left out. The numbers include what your body burns at rest.</li></ul>
    <p class="note">The split per exercise is this app's own estimate. It is the same for everyone of your weight; fitness, body composition and how long you really rest all change it, so use it to compare exercises, sessions and weeks rather than as an exact number.</p></div>`);
}
// The week's kcal: total, one bar per day, and what the number means for the goal
function weekKcalHTML(start, T) {
  const w = weekKcal(start), max = Math.max(1, ...w.days.map(d => d.done + d.planned));
  if (!w.done && !w.planned) return '';
  return `<div class="kcal-week"><div class="kcal-h"><span>${small(ICON.flame, 15)} <b>≈ ${fmtKcal(w.done)}</b> burned${w.planned ? `<span class="muted"> · about ${fmtKcal(w.planned)} still planned</span>` : ''}</span><button class="link" data-act="kcal-info">How?</button></div>
    <div class="week-bars dow">${w.days.map(d => `<div class="wb"><span class="${d.done ? '' : 'ghost'}" style="height:${((d.done + d.planned) / max) * 100}%"></span><b>${d.done + d.planned ? Math.round((d.done + d.planned) / 10) * 10 : ''}</b><i>${DAY_SHORT(d.date)}</i></div>`).join('')}</div>
    ${T.goals.some(g => ['lose', 'define', 'waist'].includes(g)) ? `<p class="note">For scale: the ACSM links about 1,200–2,000 kcal of exercise a week with not gaining weight, and about 2,000 or more with losing it. Food still matters most. <a class="fi-src" href="https://www.unm.edu/~lkravitz/Article%20folder/RegainUNM.html" target="_blank" rel="noopener">Source: Kravitz, review of ACSM 2009</a></p>` : ''}</div>`;
}
function refreshItem(idx) {
  if (follow) { keepScroll(() => dayView(curDate)); return; }
  const s = getSession(curDate);
  const c = s?.items[idx]?.circ;
  if (c) { for (const k of members(s.items, c.id)) { const el = view.querySelector(`.item[data-idx="${k}"]`); if (el) el.outerHTML = itemHTML(curDate, s.items[k], k); } return; }      // the whole circuit: its tracker and "now" change too
  const el = view.querySelector(`.item[data-idx="${idx}"]`);
  if (el) el.outerHTML = itemHTML(curDate, s.items[idx], idx);
}
function syncAllRow(itemEl) {
  const all = itemEl.querySelector('.set-row.all');
  if (!all) return;
  for (const [f, af] of [['w', 'aw'], ['r', 'ar']]) {
    const vals = [...itemEl.querySelectorAll(`.set-row[data-i] [data-f="${f}"]`)].map(x => x.value);
    const inp = all.querySelector(`[data-f="${af}"]`);
    inp.value = same(vals) ? vals[0] : '';
    inp.placeholder = same(vals) ? '' : 'mixed';
    const w = inp.closest('.in');
    if (w) w.classList.toggle('off', Number(inp.value) !== Number(w.dataset.aim));
  }
}
function markSetDone(date, it, i, row) {
  const set = it.sets[i];
  if (set.done) return;
  const wIn = row.querySelector('[data-f="w"], [data-f="aw"]'), rIn = row.querySelector('[data-f="r"], [data-f="ar"]');
  if (set.w == null) set.w = toKg(wIn.value);
  if (set.r == null && rIn.value !== '') set.r = Math.round(Number(rIn.value));
  set.done = true;
}
// The sets of today's workout also count in the challenges that are part of it, and cardio for the ones that ask for it
function syncCh(date = curDate) {
  const s = getSession(date), ticked = s?.items.some(it => it.sets.some(x => x.done));
  const cardio = (s?.items || []).filter(it => isCardio(it.ex)).reduce((n, it) => n + it.sets.filter(x => x.done || (s.done && !ticked)).reduce((m, x) => m + (Number(x.r) || parseInt(it.reps) || 0), 0), 0) + activitiesOn(date).filter(a => !a.plan).reduce((n, a) => n + activityEffect(a).cardio, 0);
  for (const { c, i } of syncWorkout(date, cardio)) {
    if (db.challenges[c.id].done) setTimeout(() => party('🏅', 'Challenge complete!', esc(c.name)), 400);
    else toast(`${c.emoji} Day ${i + 1} of ${esc(c.name)} done too`, ['Open', `#/challenge/${c.id}`]);
  }
}
function checkComplete() {
  const s = getSession(curDate);
  if (s.items.every(it => it.sets.every(x => x.done)) && !s.done) {
    s.done = true; save();
    syncCh(); dayView(curDate);
    celebrate(s);
  }
}

// ---------- rest between sets ----------
// The next set to do after the one that started the countdown: the same exercise first, then the ones after it
function nextSet(R) {
  if (R.ch) return X.nextOf(R);
  const s = getSession(R.date);
  if (!s?.items.length || s.done) return null;
  const from = s.items[R.i]?.ex === R.ex ? R.i : Math.max(0, s.items.findIndex(it => it.ex === R.ex));
  const c = s.items[from]?.circ;
  if (c) {                                             // a circuit: the next exercise of the round, or the first of the next round
    const L = members(s.items, c.id), round = roundOf(s.items, c.id), here = L.indexOf(from);
    const order = [...L.slice(here + 1), ...L.slice(0, here + 1)];
    const i = order.find(k => s.items[k].sets.filter(x => x.done).length === round && s.items[k].sets.length > round);
    if (i != null) {
      const it = s.items[i], j = it.sets.findIndex(x => !x.done), d = itemDefaults(R.date, it), set = { w: it.sets[j].w ?? d.w, r: it.sets[j].r ?? d.r }, hold = isHold(it.reps || EX[it.ex].reps);
      return { i, j, change: true, round: L.indexOf(i) <= here, hold, swap: false, pic: thumb(withFocus(EX[it.ex], it.focus)), label: EX[it.ex].name, sub: `${esc(c.name)} · round ${j + 1} of ${it.sets.length}${set.r == null ? '' : hold ? ` · ${set.r} s` : ` · ${set.r} reps`}` };
    }
  }
  for (let k = 0; k < s.items.length; k++) {
    const i = (from + k) % s.items.length, it = s.items[i], j = it.sets.findIndex(x => !x.done);
    if (j < 0 || !EX[it.ex]) continue;
    const d = itemDefaults(R.date, it), set = { w: it.sets[j].w ?? d.w, r: it.sets[j].r ?? d.r };
    return { i, j, change: i !== from, hold: isHold(it.reps || EX[it.ex].reps), swap: i !== from && !it.ch, pic: thumb(withFocus(EX[it.ex], it.focus)), label: EX[it.ex].name, sub: `Set ${j + 1} of ${it.sets.length}${set.r == null ? '' : isHold(it.reps || EX[it.ex].reps) ? ` · ${set.r} s${Number(set.w) > 0 ? ` +${fmtW(set.w)}` : ''}` : ' · ' + setFmt(EX[it.ex])(set)}` };
  }
  return null;
}
// Tick one set, with the numbers on screen or, on another screen, the suggested ones; then rest
// A hold (dead hang, plank…): the timer counts the seconds of the set, then ticks it off with the time held
function holdSet(date, i) {
  const s = getSession(date), it = s?.items[i], ex = it && EX[it.ex];
  if (!ex) return;
  const j = it.sets.findIndex(x => !x.done);
  if (j < 0) return;
  const d = itemDefaults(date, it), reps = it.reps || ex.reps;
  const sec = Number(it.sets[j].r ?? d.r) || parseReps(reps)[0] || 30;
  startHold({ label: esc(ex.name), sub: `Set ${j + 1} of ${it.sets.length}`, sec, each: /each|per side/i.test(reps), onDone: held => {
    const k = it.sets[j].done ? it.sets.findIndex(x => !x.done) : j;      // ticked by hand meanwhile: the next one
    if (k < 0) return;
    it.sets[k].r = held; it.sets[k].w ??= d.w;
    tickSet(date, i, k);
    toast(`${ex.name}: ${held} s`);
  } });
}
// From the rest countdown: the next exercise starts. A hold starts its timer; otherwise the countdown closes and the
// exercise comes into view, ready to be done.
function restGo() {
  const R = restNow(), n = R && nextSet(R);
  if (!n) return;
  if (R.ch) { stopRest(); if (n.href) location.hash = n.href; return; }
  if (n.hold) { holdSet(R.date, n.i); return; }
  stopRest();
  const show = () => view.querySelector(`.item[data-idx="${n.i}"]`)?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  if (location.hash === `#/day/${R.date}` || (curDate === R.date && location.hash.startsWith('#/day/'))) show();
  else { location.hash = `#/day/${R.date}`; setTimeout(show, 150); }
}
// The countdown after a set: in a circuit only a short change between its exercises, and its own rest after a round
function restAfter(date, i) {
  const s = getSession(date), it = s.items[i], c = it.circ;
  if (!c) { startRest(date, i, it); return; }
  const L = members(s.items, c.id), mine = it.sets.filter(x => x.done).length;
  const more = L.some(k => s.items[k].sets.filter(x => x.done).length < mine && s.items[k].sets.length >= mine);
  startRest(date, i, it, null, more ? SWITCH : roundRest(c.rest || 60));
}
function tickSet(date, i, j) {
  const s = getSession(date), it = s.items[i], here = location.hash.startsWith('#/day/') && curDate === date, box = here && view.querySelector(`.item[data-idx="${i}"]`);
  const row = box && (box.querySelector(`.set-row[data-i="${j}"]`) || box.querySelector('.set-row.all'));
  if (row) markSetDone(date, it, j, row);
  else { const d = itemDefaults(date, it), x = it.sets[j]; x.w ??= d.w; x.r ??= d.r; x.done = true; }
  save();
  syncCh(date);
  if (here) refreshItem(i);
  restAfter(date, i);
  if (s.items.every(x => x.sets.every(y => y.done))) { if (here) checkComplete(); else { s.done = true; save(); curDate = date; location.hash = `#/day/${date}`; celebrate(s); } }
}

// ---------- which bar ----------
function barSheet(ex, kg) {
  sheet(`${sheetHead('Your bar')}<div class="sheet-body" id="bars"></div>`, el => {
    const box = el.querySelector('#bars');
    const draw = () => {
      const b = barFor(ex), list = barsFor(ex), p = b.fixed ? null : platesFor(kg, b.kg), rg = b.range;
      box.innerHTML = `<div class="bar-big">${barPic(b.id, p?.list || [])}<p><b>${ex.name}, ${fmtW(kg)}:</b> ${loadText(ex, kg)}</p></div>
        ${list.map(id => { const x = BARS[id]; return `<button class="opt bar-opt ${id === b.id ? 'on' : ''}" data-bar="${id}" aria-pressed="${id === b.id}">${barPic(id)}<div><b>${x.name}${x.fixed ? '' : ` · ${fmtW(barKg(id))}`}</b><span>${x.look}</span></div></button>`; }).join('')}
        ${b.fixed ? '' : `<div class="field" style="margin-top:12px"><label for="bar-w">Weight of this bar in your gym (${unit()})</label><input id="bar-w" type="number" inputmode="decimal" step="any" min="0" value="${disp(b.kg)}">
          <span class="note">${rg[0] === rg[1] ? `Almost always ${fmtW(b.kg)}.` : `Usually ${disp(rg[0])}–${disp(rg[1])} ${unit()}.`} It is used for every exercise with this bar.</span></div>`}
        <h3 class="cues-h">How to find out what a bar weighs</h3>
        <ul class="cues"><li>Look at the round end of the bar or the middle of the shaft: the weight is often stamped there.</li>
          <li>Stand on a scale with the bar, then without it. The difference is the bar.</li>
          ${b.id === 'smith' ? '<li>In a Smith machine, look for a sticker on the frame ("starting weight"), or hang the empty bar on a luggage scale.</li>' : '<li>Long bars with thick ends are 20 kg, or 15 kg when they are shorter and thinner. Thin home bars with screw ends are only about 5–10 kg.</li>'}
          <li>Clips add 0.1–2.5 kg each. Light ones don't matter.</li></ul>
        <p class="note">Weights in the app always include the bar, so your log stays comparable when you change bars.</p>`;
    };
    const again = () => { save(); draw(); keepScroll(() => { if (location.hash.startsWith('#/day/')) dayView(curDate); else { const r = $('#rec-box'); if (r) { const [, , id, f = ''] = location.hash.split('/'); r.innerHTML = recHTML(EX[id], lastPerf(id, '9999-12-31', EX[id].focus ? f : undefined), f); } } }); };
    el.addEventListener('click', e => { const o = e.target.closest('[data-bar]'); if (o) { (db.bars ??= {})[ex.id] = o.dataset.bar; again(); } });
    el.addEventListener('change', e => {
      if (e.target.id !== 'bar-w') return;
      const v = toKg(e.target.value), id = barFor(ex).id;
      if (v == null || v < 0 || v > 60) delete (db.barKg ??= {})[id]; else (db.barKg ??= {})[id] = v;
      again();
    });
    draw();
  });
}

// ---------- celebration ----------
function celebrate(s) {
  const sets = s.items.filter(it => !isCardio(it.ex)).reduce((n, it) => n + it.sets.filter(x => x.done).length, 0);
  const lifts = s.items.filter(it => !isCardio(it.ex));
  const vol = lifts.reduce((n, it) => n + it.sets.filter(x => x.done).reduce((m, x) => m + (x.w || 0) * (x.r || 0), 0), 0);
  const cmin = s.items.filter(it => isCardio(it.ex)).reduce((n, it) => n + it.sets.filter(x => x.done).reduce((m, x) => m + (x.r || 0), 0), 0);
  const ups = lifts.filter(it => { const last = lastPerf(it.ex, curDate, EX[it.ex]?.focus ? it.focus || '' : undefined); const top = Math.max(0, ...it.sets.map(x => x.w || 0)); return last && top > Math.max(0, ...last.sets.map(x => x.w || 0)); }).length;
  party('🏆', 'Workout complete!', `${sets} sets${vol ? ` · ${disp(vol)} ${unit()} lifted` : ''}${cmin ? ` · ${cmin} min cardio` : ''} · ≈ ${fmtKcal(doneKcal(s))}${ups ? ` · 💪 heavier than last time on ${ups} exercise${ups > 1 ? 's' : ''}` : ''}`,
    { label: `${small(ICON.camera, 17)} Add a photo`, fn: () => $('#photo-add')?.click() });
}
function party(emoji, title, sub, more = null) {
  document.querySelector('.celebrate')?.remove();
  const EMO = ['🎉', '💪', '🔥', '🏆', '⭐', '🥳', '👏', '✨'];
  const wrap = document.createElement('div');
  wrap.className = 'celebrate';
  wrap.innerHTML = Array.from({ length: 34 }, () => `<span style="left:${Math.random() * 100}%;animation-delay:${(Math.random() * 0.9).toFixed(2)}s;animation-duration:${(2.2 + Math.random() * 1.6).toFixed(2)}s;font-size:${22 + Math.random() * 22 | 0}px">${EMO[Math.random() * EMO.length | 0]}</span>`).join('') +
    `<div class="cele-card"><div class="cele-big">${emoji}</div><b>${title}</b>
      <span>${sub}</span>
      <button class="btn primary">Nice!</button>${more ? `<button class="btn cele-more">${more.label}</button>` : ''}</div>`;
  document.body.append(wrap);
  navigator.vibrate?.([40, 60, 40]);
  const close = () => wrap.remove();
  wrap.querySelector('.btn').addEventListener('click', close);
  wrap.querySelector('.cele-more')?.addEventListener('click', () => { close(); more.fn(); });
  setTimeout(close, 6000);
}

// ---------- warm-up & stretching ----------
const routineMoves = (s, kind) => { const l = routine(s.items, kind), more = (s.extra?.[kind] || []).map(id => MOVE[id]).filter(m => m && !l.includes(m)); return more.length ? arrangeMoves([...l, ...more], kind) : l; };
const linksOf = (s, kind) => s?.link?.[kind] || {};
// "One side, then the other": the moves of a combination
const comboNote = b => `<div class="rt-combo-h">${small(ICON.repeat, 14)} <span><b>Combination${b.combo.own ? '' : `: ${esc(b.combo.name)}`}</b> · first side: ${b.moves.map(m => esc(m.name)).join(' → ')}, then the same on the other side</span></div>`;
const ROUTINE_OPEN = {}; // "kind|date" -> open/closed chosen by the user
function routineHTML(date, s, kind) {
  const moves = routineMoves(s, kind);
  if (!moves.length) return '';
  const done = s.routine?.[kind] || {};
  const ids = moves.map(m => m.id);
  const nDone = ids.filter(id => done[id]).length;
  // folded by default so the workout itself stays near the top; the play button starts it in one tap
  const open = ROUTINE_OPEN[kind + '|' + date] ?? false;
  const complete = nDone === ids.length;
  const mins = totalMin(moves);
  const row = (id, fig, title, sub, info, own) => `<div class="rt ${done[id] ? 'done' : ''}">
      <button class="fig-box rt-fig" ${info ? `data-act="move-info" data-id="${info}"` : 'tabindex="-1"'}>${fig}</button>
      <button class="rt-t" ${info ? `data-act="move-info" data-id="${info}"` : 'tabindex="-1"'}><b>${title}</b><span>${sub}</span></button>
      ${own ? `<button class="icon-btn" data-act="move-rm" data-kind="${kind}" data-id="${id}" aria-label="Remove ${esc(title)}">${ICON.x}</button>` : ''}<button class="chk" data-act="routine-check" data-kind="${kind}" data-id="${id}" aria-label="Mark ${esc(title)} done">${ICON.check}</button></div>`;
  return `<section class="routine ${kind} ${complete ? 'complete' : ''}">
    <div class="routine-head">
      <button class="rt-toggle" data-act="routine-toggle" data-kind="${kind}" aria-expanded="${open}">
        <span class="rt-ic">${complete ? ICON.check : kind === 'warmup' ? ICON.flame : ICON.leaf}</span>
        <span class="rt-h"><b>${kind === 'warmup' ? 'Warm-up' : 'Stretching'}</b>
          <span>${kind === 'warmup' ? 'Before you start' : 'After your workout'} · ${mins} min · ${complete ? 'done' : `${nDone} of ${ids.length}`}</span></span>
        <span class="rt-chev">${open ? ICON.up : ICON.down}</span></button>
      ${complete ? '' : `<a class="rt-play" href="#/routine/${date}/${kind}" aria-label="Follow the ${kind === 'warmup' ? 'warm-up' : 'stretching'} with a timer">${ICON.play}</a>`}</div>
    ${open ? `<div class="routine-list">
      ${blocks(moves, linksOf(s, kind)).map(b => { const rows = b.moves.map(m => row(m.id, thumb(m), m.name, m.dose, m.id, s.extra?.[kind]?.includes(m.id))).join(''); return b.combo ? `<div class="rt-combo">${comboNote(b)}${rows}</div>` : rows; }).join('')}
      <p class="note" style="margin:4px 2px 0">Picked for the muscles in today's workout, in an order that ${kind === 'warmup' ? 'raises the pulse, then moves you on the floor, then standing' : 'goes from standing down to lying, so you never have to get up'}. Tap a move to see how to do it.</p>
    </div>` : ''}</section>`;
}
// ---------- follow-along warm-up / stretching page ----------
// All moves on one page with their animation, steps and a timer. "Follow along" walks through them:
// 5 s to get ready, then the move's time (with a "switch sides" cue halfway for one-sided moves).
const fmtClock = sec => `${Math.floor(sec / 60)}:${String(Math.max(0, Math.round(sec)) % 60).padStart(2, '0')}`;
let FOLLOW = null;   // { date, kind, ids, i, phase: 'ready' | 'go' | 'done', left, total, paused, timer, wake }
const routineAnims = [];
// What the page shows: a routine of a workout ('warmup', 'stretch') or a guided one ('flow:<id>')
const rtHere = () => { const [r, a, b] = location.hash.slice(2).split('/'); return r === 'flow' ? [today(), 'flow:' + a] : r === 'move' ? [today(), 'flow:one-' + a] : [a, b === 'stretch' ? 'stretch' : 'warmup']; };
function routineData(date, kind) {
  if (kind.startsWith('flow:')) { const f = FLOW[kind.slice(5)]; return f ? { flow: f, moves: flowMoves(f), done: flowDone(f.id, date) } : null; }
  const s = getSession(date);
  if (!s) return null;
  const moves = routineMoves(s, kind);
  return { s, moves, done: s.routine?.[kind] || {}, links: linksOf(s, kind) };
}
function routineView(date, kind) {
  const R = routineData(date, kind);
  const flow = R?.flow, title = flow ? flow.name : kind === 'warmup' ? 'Warm-up' : 'Stretching', low = !flow && kind === 'warmup';
  if (!R && kind.startsWith('flow:')) { location.hash = '#/plans'; return; }
  setTop(title, { back: flow ? true : `#/day/${date}` });
  if (!R || !R.moves.length) { view.innerHTML = `<div class="empty"><p>No workout on this day, so there is no ${title.toLowerCase()} to show.</p><a class="btn" href="#/day/${date}">Back to the day</a></div>`; return; }
  const { moves, done } = R;
  const nDone = moves.filter(m => done[m.id]).length;
  const mins = flow ? flowMin(flow) : totalMin(moves);
  view.innerHTML = `
    ${flow && isSession(flow) && !flow.own ? `<div class="ses-bar"><div class="seg">${(flow.pose ? [10, ...LENGTHS] : LENGTHS).map(m => `<button data-act="ses-go" data-v="${sessionId(flow.group, m, flow.level)}" class="${m === flow.min ? 'on' : ''}">${m}${m === flow.min ? ' min' : ''}</button>`).join('')}</div><div class="seg">${['Easy', 'Medium', 'Hard'].map((l, i) => `<button data-act="ses-go" data-v="${sessionId(flow.group, flow.min, i + 1)}" class="${flow.level === i + 1 ? 'on' : ''}">${l}</button>`).join('')}</div></div>` : ''}
    <div class="rt-page-head ${flow ? 'stretch' : kind}">
      <div><b>${esc(title)} · about ${mins} min</b><span>${moves.length} move${moves.length === 1 ? '' : 's'} · ${fmtDate(date, { weekday: 'long', day: 'numeric', month: 'short' })}</span></div>
      <div class="rt-progress"><span style="width:${(nDone / moves.length) * 100}%"></span></div>
      <button class="btn primary block" data-act="follow-start">${ICON.play} ${nDone && nDone < moves.length ? 'Continue' : 'Start'} follow-along</button>
      ${flow && !flow.one ? `<button class="btn block" style="margin-top:8px" data-act="flow-plan" data-id="${flow.id}">${small(ICON.cal)} Plan it on a day</button>` : ''}
      ${flow?.own && !flow.gone ? `<div class="btn-row two-btns" style="margin-top:8px"><button class="btn" data-act="own-edit" data-id="${flow.id}">${small(ICON.edit)} Change</button><button class="btn" data-act="own-rm" data-id="${flow.id}">${small(ICON.trash)} Delete</button></div>` : ''}
      <p class="note" style="margin:8px 0 0">${flow ? KINDS[flow.kind]?.note || '' : low ? 'Move smoothly and gradually increase the range.' : 'Stretch to mild tension, not pain, and breathe slowly.'} Each move has a timer; the screen stays on while you follow along.</p>
    </div>
    ${blocks(moves, R.links).map(b => {
      const cards = b.moves.map(m => { const i = moves.indexOf(m); return `<article class="rt-card ${done[m.id] ? 'done' : ''}" id="rt-${m.id}" data-id="${m.id}">
      <div class="fig-box rt-anim" data-anim="${m.id}"></div>
      <div class="rt-body">
        <div class="rt-title"><span class="rt-n">${i + 1}</span><b>${m.name}</b><span class="tag">${m.dose}</span></div>
        ${howHTML(m)}<ol class="steps">${m.steps.map(x => `<li>${x}</li>`).join('')}</ol>
        ${m.easier ? `<p class="easier"><b>Easier:</b> ${m.easier}</p>` : ''}${m.care ? `<p class="easier"><b>Take care:</b> ${m.care}</p>` : ''}
        <p class="small muted" style="margin:4px 0 8px">Targets: ${musclesOf(m.pri)}</p>
        <div class="rt-actions"><button class="btn sm" data-act="follow-one" data-i="${i}">${small(ICON.play, 14)} ${fmtClock(m.sec)}</button>
          <button class="chk ${done[m.id] ? 'on' : ''}" data-act="rt-done" data-id="${m.id}" aria-label="Mark ${esc(m.name)} done">${ICON.check}</button></div>
      </div></article>`; }).join('');
      const lb = (key, on, text) => `<button class="link-btn rt-link" data-act="rt-link" data-key="${key}" data-on="${on}">${small(ICON.repeat, 14)} ${text}</button>`;
      const linkBtn = flow ? '' : `${b.combo ? lb(b.keys.join(','), 0, 'Do these one after the other instead') : ''}${b.key ? lb(b.key, 1, b.combo ? 'Add the next move to this combination' : 'Combine with the next: one side, then the other') : ''}`;
      return b.combo ? `<div class="rt-combo">${comboNote(b)}${cards}${linkBtn}</div>` : cards + linkBtn;
    }).join('')}
    <a class="btn block" style="margin-top:6px" href="${flow ? (flow.own ? '#/plans/yoga/mine' : '#/plans/yoga/ready') : `#/day/${date}`}">${flow ? 'More sessions' : kind === 'warmup' ? 'Go to the workout' : 'Back to the workout'}</a>
    <div class="follow-bar" id="follow-bar" hidden></div>`;
  routineAnims.splice(0).forEach(a => a.stop());
  view.querySelectorAll('[data-anim]').forEach(el => routineAnims.push(heroAnim(el, MOVE[el.dataset.anim])));
  if (FOLLOW && FOLLOW.date === date && FOLLOW.kind === kind) drawFollow();
}
function setRoutineDone(date, kind, id, on) {
  let ended = false;
  if (kind.startsWith('flow:')) ended = setFlowDone(kind.slice(5), id, on, date);
  else {
    const s = getSession(date);
    s.routine = s.routine || {};
    const d = s.routine[kind] = s.routine[kind] || {};
    d[id] = on; save();
  }
  const card = document.getElementById('rt-' + id);
  if (card) { card.classList.toggle('done', on); card.querySelector('[data-act="rt-done"]')?.classList.toggle('on', on); }
  const R = routineData(date, kind), bar = view.querySelector('.rt-progress span');
  if (bar && R) bar.style.width = `${(R.moves.filter(m => R.done[m.id]).length / R.moves.length) * 100}%`;
  if (ended && !R.flow.one) {
    const c = X.flowFinished(R.flow.id);
    if (c) toast(`Counted in ${esc(c.name)}`, ['Open', `#/challenge/${c.id}`]);
    else toast(`${esc(R.flow.name)} done 🎉`);
  }
}
let audioCtx = null;
function beep(freq = 880, ms = 160) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.frequency.value = freq; g.gain.value = 0.08;
    o.connect(g).connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + ms / 1000);
  } catch { /* no sound available */ }
}
function startFollow(date, kind, from) {
  const R = routineData(date, kind);
  if (!R) return;
  // the timer's steps: a move, or each move of a combination on the first side, then on the second
  const all = routineSteps(R.moves, R.links), one = from != null && R.moves[from];
  const st = one ? all.filter(x => x.id === one.id && !x.combo).concat(all.some(x => x.id === one.id && x.combo) ? [{ id: one.id, sec: one.sec }] : []) : all;
  const ids = st.map(x => x.id);
  stopFollow();
  const i = one ? 0 : Math.max(0, st.findIndex(x => !R.done[x.id]));
  FOLLOW = { date, kind, ids, st, i, phase: 'ready', left: 5, total: 5, paused: false, single: from != null };
  navigator.wakeLock?.request('screen').then(w => { if (FOLLOW) FOLLOW.wake = w; }).catch(() => {});
  document.body.classList.add('following');
  FOLLOW.timer = setInterval(tickFollow, 250);
  FOLLOW.last = performance.now();
  drawFollow(true);
}
function stopFollow() {
  if (!FOLLOW) return;
  clearInterval(FOLLOW.timer);
  FOLLOW.wake?.release?.();
  FOLLOW = null;
  document.body.classList.remove('following');
  document.querySelectorAll('.rt-card.current').forEach(c => c.classList.remove('current'));
  const bar = document.getElementById('follow-bar');
  if (bar) bar.hidden = true;
}
// seconds to get ready: shorter between two moves of a combination on the same side
const readyFor = F => (F.st[F.i]?.combo && F.st[F.i - 1]?.combo === F.st[F.i].combo && F.st[F.i - 1].side === F.st[F.i].side ? 3 : 5);
const sideText = x => (x?.combo ? (x.side === 1 ? 'First side' : 'Other side') : '');
function tickFollow() {
  const F = FOLLOW;
  if (!F) return;
  const now = performance.now(), dt = (now - F.last) / 1000;
  F.last = now;
  if (F.paused || F.phase === 'done') return;
  const before = F.left;
  F.left -= dt;
  const m = MOVE[F.ids[F.i]], step = F.st[F.i];
  if (F.phase === 'go' && !step.combo && twoSided(m) && before > F.total / 2 && F.left <= F.total / 2) { F.cue = 'Switch sides'; beep(660, 220); navigator.vibrate?.(120); }
  if (F.phase === 'ready' && Math.ceil(before) !== Math.ceil(F.left) && F.left > 0 && F.left < 3.5) beep(520, 90);
  if (F.left <= 0) {
    if (F.phase === 'ready') { F.phase = 'go'; F.left = F.total = step.sec; F.cue = ''; beep(880, 200); navigator.vibrate?.(80); }
    else {
      if (!step.combo || step.last) setRoutineDone(F.date, F.kind, m.id, true);
      beep(990, 260); navigator.vibrate?.([60, 60, 60]);
      if (F.single || F.i >= F.ids.length - 1) { F.phase = 'done'; }
      else { F.i++; F.phase = 'ready'; F.left = F.total = readyFor(F); F.cue = ''; }
      drawFollow(true); return;
    }
    drawFollow(); return;
  }
  drawFollow();
}
function drawFollow(scroll) {
  const F = FOLLOW, bar = document.getElementById('follow-bar');
  if (!F || !bar) return;
  const m = MOVE[F.ids[F.i]];
  document.querySelectorAll('.rt-card.current').forEach(c => c.classList.remove('current'));
  const card = document.getElementById('rt-' + m.id);
  if (F.phase !== 'done') card?.classList.add('current');
  if (scroll && card && F.phase !== 'done') card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  bar.hidden = false;
  if (F.phase === 'done') {
    const flow = F.kind.startsWith('flow:'), all = F.single ? '' : flow ? 'Routine done! 🧘‍♀️ Well done.' : (F.kind === 'warmup' ? 'Warm-up done! 🔥 Time for the workout.' : 'Stretching done! 🧘 Great session.');
    bar.innerHTML = `<div class="fb-main"><div class="fb-t"><b>${all || `${m.name} done ✓`}</b></div></div>
      <div class="fb-btns">${all && !flow ? `<a class="btn primary" href="#/day/${F.date}">${F.kind === 'warmup' ? 'Go to workout' : 'Back to workout'}</a>` : ''}<button class="btn" data-act="follow-stop">Close</button></div>`;
    return;
  }
  const pct = Math.max(0, Math.min(1, 1 - F.left / F.total));
  const step = F.st[F.i], nx = !F.single && F.st[F.i + 1], next = nx ? `${MOVE[nx.id].name}${nx.combo && step.combo === nx.combo && nx.side !== step.side ? ' (other side)' : ''}` : '';
  bar.innerHTML = `<div class="fb-main">
      <div class="fb-clock ${F.phase}" style="--p:${pct}"><span>${F.phase === 'ready' ? Math.ceil(F.left) : fmtClock(Math.ceil(F.left))}</span></div>
      <div class="fb-t"><small>${F.phase === 'ready' ? (step.combo ? `Get ready · ${sideText(step).toLowerCase()}` : 'Get ready') : F.cue && F.left > F.total / 2 - 4 ? F.cue : F.cue ? 'Second side' : step.combo ? `${sideText(step)} · ${F.i + 1} of ${F.ids.length}` : `${F.i + 1} of ${F.ids.length}`}</small><b>${m.name}</b><span>${m.dose}${next ? ` · next: ${next}` : ''}</span></div></div>
    <div class="fb-btns"><button class="btn" data-act="follow-pause">${F.paused ? `${small(ICON.play, 14)} Resume` : `${small(ICON.pause, 14)} Pause`}</button>
      <button class="btn" data-act="follow-skip">Skip ›</button><button class="btn ghost" data-act="follow-stop">Stop</button></div>`;
}

function moveSheet(id) {
  const m = MOVE[id];
  if (!m) return;
  sheet(`${sheetHead(esc(m.name))}<div class="sheet-body">
      <div class="fig-box" data-s="anim"></div>
      <p style="margin:12px 0 6px"><span class="tag lvl">${TAG[m.kind]}</span><span class="tag">${m.dose}</span></p>
      ${howHTML(m)}<ol class="steps">${m.steps.map(x => `<li>${x}</li>`).join('')}</ol>
      <p class="small muted">Targets: ${musclesOf(m.pri)}${m.sec_m.length ? ` · also ${musclesOf(m.sec_m)}` : ''}</p>
      <p class="note">${m.kind === 'stretch' ? 'Stretch to mild tension, not pain, and breathe slowly.' : 'Move smoothly and gradually increase the range.'}</p></div>`,
  el => heroAnim(el.querySelector('[data-s="anim"]'), m, { controls: true }));
}
function routinePreview(items) {
  const w = routine(items, 'warmup'), s = routine(items, 'stretch');
  if (!w.length) return '';
  return `<div class="sec small" style="margin-top:10px"><b>Warm-up</b> <span class="muted">(about ${totalMin(w)} min)</span>: ${w.map(m => m.name).join(', ')}<br>
    <b>Stretching</b> <span class="muted">(about ${totalMin(s)} min)</span>: ${s.map(m => m.name).join(', ')}
    <div class="note" style="margin-top:4px">Added automatically on the workout day, with bodyweight moves like your first lifts at the end of the warm-up.</div></div>`;
}

// ---------- plan & week checks ----------
const SCORE_CLS = s => (s >= 85 ? 'great' : s >= 70 ? 'ok' : s >= 50 ? 'meh' : 'bad');
const srcHTML = src => (!src ? '' : src.url ? `<a class="fi-src" href="${src.url}" target="_blank" rel="noopener" title="${esc(src.finding)}">Source: ${esc(src.cite)}</a>` : `<span class="fi-src">${esc(src.cite)}</span>`);
function findingsHTML(findings) {
  return findings.map((f, i) => `<div class="finding ${f.type}">
      <span class="fi-ic">${small(f.type === 'good' ? ICON.check : f.type === 'warn' ? ICON.alert : f.type === 'tip' ? ICON.bulb : ICON.info, 14)}</span>
      <div class="fi-t"><b>${esc(f.title)}</b>${f.text ? `<span>${esc(f.text)}</span>` : ''}${srcHTML(f.src)}
        ${f.action ? `<button class="btn sm ${f.type === 'warn' ? 'primary' : ''}" data-s="apply" data-i="${i}">${esc(f.action.label)}</button>` : ''}</div></div>`).join('');
}
function scoreHTML(r, sub) {
  return `<div class="score-row"><div class="score ${SCORE_CLS(r.score)}"><b>${r.score}</b><span>/100</span></div>
    <div><b class="score-label">${r.label}</b><div class="small muted">${sub}</div></div></div>`;
}
// ctx: { title, get() -> plan items, set(items) -> new ctx or undefined }
function checkSheet(ctx) {
  sheet(`${sheetHead('Check this ' + ctx.what)}<div class="sheet-body" data-s="body"></div>`, (el, close) => {
    const body = el.querySelector('[data-s="body"]');
    let r;
    const draw = () => {
      r = evaluate(ctx.get(), userLevel());
      if (ctx.readOnly) r.findings = r.findings.map(f => ({ ...f, action: null }));
      const fixable = r.findings.filter(f => f.action).length;
      body.innerHTML = `${scoreHTML(r, `${ctx.title} · ${r.sets || 0} sets · about ${r.minutes}`)}
        <p class="note">Checks the order of the exercises, balance between muscles, overlap, lower-back load, length and your level. ${ctx.readOnly ? `This workout is ${ctx.readOnly}, so nothing here changes it: use the tips for your next one.` : `Suggestions only change the ${ctx.what} if you tap them.`}</p>
        ${findingsHTML(r.findings)}
        ${fixable > 1 ? '<button class="btn block" data-s="all">Apply all suggestions</button>' : ''}`;
    };
    body.addEventListener('click', e => {
      const one = e.target.closest('[data-s="apply"]'), all = e.target.closest('[data-s="all"]');
      if (!one && !all) return;
      let items = ctx.get();
      if (one) items = r.findings[Number(one.dataset.i)].action.apply(items);
      // "apply all": one pass, re-checking after each change so suggestions don't conflict
      else for (let k = 0; k < 8; k++) { const f = evaluate(items, userLevel()).findings.find(x => x.action); if (!f) break; items = f.action.apply(items); }
      ctx = ctx.set(items) || ctx;
      toast(ctx.saved || 'Plan updated');
      ctx.saved = null;
      draw();
    });
    draw();
  });
}
function planCheckCtx() {
  const t = getTemplate(curPlanId);
  if (!t) return null;
  if (t.builtin) {
    return {
      what: 'plan', title: t.name, get: () => tplItems(t).map(x => ({ ...x })),
      set(items) {
        const copy = { id: 'u-' + uid(), name: `${t.name} (mine)`, desc: t.desc, items };
        db.templates.unshift(copy); save();
        location.hash = `#/plan/${copy.id}`;
        curPlanId = copy.id;
        return { ...planCheckCtx(), saved: `Saved as your own plan “${esc(copy.name)}”` };
      },
    };
  }
  return { what: 'plan', title: t.name, get: () => t.items.map(x => ({ ...x })), set(items) { t.items = items; save(); keepScroll(() => planView(t.id)); } };
}
const genCheckCtx = () => ({ what: 'plan', title: GEN.name || genName(), get: () => GEN.items.map(x => ({ ...x })), set(items) { GEN.items = items; keepScroll(() => { $('#gen-out').innerHTML = genOut(); }); } });
// A workout day: logged sets are kept for exercises that stay in the workout.
function dayCheckCtx() {
  const s = getSession(curDate);
  return {
    what: 'workout', title: s.name,
    readOnly: s.done ? 'finished' : curDate < today() ? 'in the past' : '',
    get: () => s.items.map((it, i) => ({ ex: it.ex, focus: it.focus || '', sets: it.sets.length, reps: it.reps, _src: i })),
    set(items) {
      const orig = s.items, had = [...(s.chs || [])];
      s.items = items.map(x => (x._src != null && orig[x._src]?.ex === x.ex ? orig[x._src] : newItem(x.ex, x.sets, x.reps, x.focus)));
      // a challenge exercise was replaced: that challenge day goes on its own
      for (const id of had) if (s.items.filter(it => it.ch === id).length < orig.filter(it => it.ch === id).length) unlink(curDate, id);
      save(); keepScroll(() => dayView(curDate));
    },
  };
}

// ---------- week check ----------
const weekStart = d => { const p = parseISO(d); p.setDate(p.getDate() - ((p.getDay() + 6) % 7)); return iso(p); };
const DAY_SHORT = d => parseISO(d).toLocaleDateString(undefined, { weekday: 'short' });
function weekDays(start) {
  return [0, 1, 2, 3, 4, 5, 6].map(n => {
    const date = addDays(start, n), s = getSession(date);
    return { date, label: s?.name || '', act: dayEffect(date), done: !!s?.done, missed: missedWorkout(date), items: countedItems(date) };
  });
}
// Suggestions only ever change days from today on that aren't finished.
const lockedDay = d => d < today() || !!db.sessions[d]?.done;
function runWeekAction(a) {
  if (a.type === 'plan') return;
  if ((a.type === 'move' && (lockedDay(a.from) || a.to < today())) || (a.type === 'add' && lockedDay(a.date))) return toast('Past and finished workouts are not changed');
  if (a.type === 'move') {
    if (db.sessions[a.to]?.items?.length) return toast('That day already has a workout');
    db.sessions[a.to] = db.sessions[a.from];
    delete db.sessions[a.from];
    toast(`Moved to ${fmtDate(a.to)}`);
  } else if (a.type === 'add') {
    const s = ensureSession(a.date, 'Workout');
    const g = goalShape(a.ex, a.focus, a.date);
    s.items.push(newItem(a.ex, a.sets || g.sets, a.reps || g.reps, a.focus || ''));
    s.done = false;
    toast(`Added ${EX[a.ex].name} to ${fmtDate(a.date)}`);
  }
  save();
}
function weekSheet(start) {
  sheet(`${sheetHead('Check the week')}<div class="sheet-body" data-s="body"></div>`, (el, close) => {
    const body = el.querySelector('[data-s="body"]');
    let r;
    const draw = () => {
      const days = weekDays(start);
      const T = targetsFor(db.profile, focusOf(start));
      r = evaluateWeek(days, { T, maxLevel: userLevel(), dayLabel: DAY_SHORT, today: today() });
      const end = addDays(start, 6);
      body.innerHTML = `<div class="week-nav"><button class="icon-btn" data-s="prev" aria-label="Previous week">${ICON.back}</button>
          <b>${fmtDate(start, { day: 'numeric', month: 'short' })} – ${fmtDate(end, { day: 'numeric', month: 'short' })}</b>
          <button class="icon-btn" data-s="next" aria-label="Next week">${ICON.next}</button></div>
        <div class="week-strip">${days.map(d => `<div class="${d.items.length || d.act.any ? 'on' : ''} ${d.date < today() || d.done ? 'past' : ''}"><span>${DAY_SHORT(d.date)}</span><b>${[d.items.length && esc(d.label), ...d.act.names.map(esc)].filter(Boolean).join(' + ') || (d.missed ? 'Not done' : 'Rest')}</b></div>`).join('')}</div>
        ${scoreHTML(r, `Goal${T.goals.length > 1 ? 's' : ''}: ${T.label}${db.profile.goal ? '' : ' (not set)'} · ${r.sessions} active day${r.sessions === 1 ? '' : 's'}`)}
        ${weekKcalHTML(start, T)}
        ${db.profile.goal ? '' : `<p class="note"><a href="#/me" data-s="close" style="color:var(--accent)">Set your goal and training days in the profile</a> to judge the week against them. Until then it uses general-fitness targets.</p>`}
        ${criteriaHTML(T)}
        ${findingsHTML(r.findings)}
        <p class="note">Suggestions only change days from today on that aren't finished. Past workouts stay as they are, and count only for the sets you did.</p>
        <a class="btn block" href="#/week/${start}" data-s="close">${small(ICON.spark)} Plan this week for my goal</a>`;
    };
    body.addEventListener('click', e => {
      if (e.target.closest('[data-s="prev"]')) { start = addDays(start, -7); return draw(); }
      if (e.target.closest('[data-s="next"]')) { start = addDays(start, 7); return draw(); }
      const one = e.target.closest('[data-s="apply"]');
      if (!one) return;
      const act = r.findings[Number(one.dataset.i)].action.action;
      if (act.type === 'plan') { close(); location.hash = `#/week/${start}`; return; }
      runWeekAction(act);
      draw();
      if (location.hash.startsWith('#/cal')) keepScroll(calendarView);
    });
    draw();
  });
}

function criteriaHTML(T) {
  return `<details class="criteria"><summary>How this is judged</summary>
    <p class="small">Goal${T.goals.length > 1 ? 's' : ''}: <b>${T.label}</b>, ${['beginner', 'intermediate', 'advanced'][T.level]}${areaSummary(T) ? `, ${areaSummary(T)}` : ''}. <a href="#/me" data-s="close">Change</a></p>
    <ul>${criteria(T).map(c => `<li>${esc(c.t)}<br>${srcHTML(c.src)}${c.src.finding ? `<span class="small muted"> ${esc(c.src.finding)}</span>` : ''}</li>`).join('')}</ul>
    <p class="small muted">Sets are counted like the volume studies count them: fully for the main muscles of an exercise, half for the helpers. Activities you log also count: vigorous minutes (6 MET or more) count double toward cardio, as the WHO does; 20 minutes of strength work makes a strength day; and the strength part adds a small number of sets to the areas it trained. That last part is this app's own cautious estimate, because class sets are usually lighter than plan sets. The score starts at 100; each warning takes off 14 and each suggestion 6. Tips (★) don't change it.</p></details>`;
}

// ---------- week planner ----------
// The suggested week can be reviewed and changed before it goes into the calendar: swap, remove, add or
// reorder exercises, change sets and reps, drop a day, and check each workout. Changes stay until the
// inputs change (week, days, equipment, profile) or the user shuffles.
// Next to the workouts it has the challenge days and the yoga, Pilates and practice of each day (WK.mix).
const WK = { seed: 1, equip: null, cdays: [], weeks: 1, plan: null, key: '', days: null, edited: false, mix: {}, on: {}, todo: {}, skipCh: new Set(), focus: [], start: '', redo: null, plain: {} };
const DAY_LONG = d => fmtDate(d, { weekday: 'long', day: 'numeric', month: 'short' });
const wkStart = () => location.hash.split('/')[2];
const wkRedraw = () => keepScroll(() => weekPlanView(wkStart()));
const wkTargets = (focus = WK.focus) => { const T = targetsFor(db.profile, focus); return WK.days ? { ...T, days: [...WK.days] } : T; };
// Workouts that are in the calendar but not started can be planned again (by default when the focus changes). Until
// "Replace in the calendar" nothing is deleted: wkOpen only looks at the week as if they weren't there.
const wkPlanned = start => [0, 1, 2, 3, 4, 5, 6].map(n => addDays(start, n)).filter(d => d >= today() && !started(d) && (getSession(d)?.items?.length || activitiesOn(d).some(a => a.plan)));
const wkName = d => (getSession(d)?.items?.length ? getSession(d).name : activityName(activitiesOn(d).find(a => a.plan)));
const wkClear = d => { delete db.sessions[d]; setAgenda(d, notAfter(agendaOf(d))); const L = activitiesOn(d).filter(a => !a.plan); if (L.length) db.activities[d] = L; else if (db.activities) delete db.activities[d]; };
const wkRedo = start => wkPlanned(start).length > 0 && (WK.redo ?? WK.focus.join() !== focusOf(start).join());
const notAfter = ids => ids.filter(id => !isAfter(FLOW[id]));
function wkOpen(fn, start = WK.start) {
  if (!start || !wkRedo(start)) return fn();
  const was = wkPlanned(start).map(d => [d, db.sessions[d], db.agenda[d], db.activities?.[d]]);
  for (const [d] of was) wkClear(d);
  try { return fn(); } finally { for (const [d, s, a, o] of was) { if (s) db.sessions[d] = s; if (a) db.agenda[d] = a; if (o) db.activities[d] = o; } }
}
// Cardio: after the weights, or one or two of the training days only for cardio, on the machines or as an activity.
// db.profile.cardioDay = { n, days: [weekday, ...] (your choice; empty: the app picks), how: 'gym' or a type of activity }
const CARDIO_ACTS = ['walk', 'run', 'bike', 'hike', 'swim', 'spin', 'dance', 'sport'];
const cardioPref = () => { const c = db.profile.cardioDay || {}; return { days: c.days || [], how: CARDIO_ACTS.includes(c.how) ? c.how : 'gym', n: Math.min(c.n || 0, cardioMax(wkTargets().days.length)) }; };
const cardioAct = how => (how === 'gym' ? null : { type: how, level: 1, per: activityEffect({ type: how, min: 60, level: 1 }).cardio / 60 });
function setCardio(change) {
  if (WK.edited && !confirm('This makes a new suggestion. Your changes to this week are lost.')) return;
  db.profile.cardioDay = { ...cardioPref(), ...change }; save();
  if (wkPlanned(WK.start).length) WK.redo = true;
  wkRedraw();
}
function cardioHTML(T, days) {
  const C = cardioPref(), max = cardioMax(T.days.length), after = T.sessionCardio > 0, on = WK.cdays;
  const only = days.filter(d => !d.items.some(it => !isCardio(it.ex)) && !d.act.strong && cardioMinutes(d.items) + d.act.cardio > 0), lift = days.filter(d => !only.includes(d) && cardioMinutes(d.items) > 0);
  const total = days.reduce((s, d) => s + cardioMinutes(d.items) + d.act.cardio, 0) + T.otherCardio, mins = lift.map(d => cardioMinutes(d.items));
  const real = d => { const x = WK.plan.find(y => y.date === d.date && y.items); return cardioMinutes(d.items) + [...countedActs(d.date), ...(x?.act ? [x.act] : [])].reduce((s, a) => s + (activityEffect(a).cardio ? a.min : 0), 0); };
  const list = [...only.map(d => { const m = real(d), c = cardioMinutes(d.items) + d.act.cardio; return `${m} on ${DAY_SHORT(d.date)}${c > m ? ` (counts as ${c}, because it is more intense)` : ''}`; }), mins.length && `${mins.reduce((a, b) => a + b, 0)} after the weights${mins.length > 1 && mins.every(m => m === mins[0]) ? ` (${mins.length} × ${mins[0]})` : ''}`, T.otherCardio && `${T.otherCardio} from your profile`].filter(Boolean);
  return `<div class="small muted" style="margin:14px 0 6px">Cardio</div>
    ${max ? `<div class="seg">${[[0, after ? 'After weights' : 'No cardio day'], [1, 'One cardio day'], [2, 'Two']].filter(([n]) => n <= max).map(([n, l]) => `<button data-act="wk-cardio" data-v="${n}" class="${C.n === n ? 'on' : ''}" aria-pressed="${C.n === n}">${l}</button>`).join('')}</div>` : ''}
    ${C.n ? `<p class="note">${C.n > 1 ? 'Two of your days are' : 'One of your days is'} only for cardio, without weights. Which ${C.n > 1 ? 'ones' : 'one'}?</p>
      <div class="chips wrap">${T.days.map(i => `<button class="chip ${on.includes(i) ? 'on' : ''}" aria-pressed="${on.includes(i)}" data-act="wk-cday" data-v="${i}" ${addDays(WK.start, i) < today() ? 'disabled' : ''}>${DAY_NAMES[i]} ${parseISO(addDays(WK.start, i)).getDate()}</button>`).join('')}</div>
      <p class="note">What do you want to do?</p>
      <div class="chips wrap">${[['gym', '🏋️ Machines at the gym'], ...CARDIO_ACTS.map(k => [k, `${ACTIVITIES[k].emoji} ${k === 'sport' ? 'Sport' : ACTIVITIES[k].name}`])].map(([k, l]) => `<button class="chip ${C.how === k ? 'on' : ''}" aria-pressed="${C.how === k}" data-act="wk-chow" data-v="${k}">${l}</button>`).join('')}</div>`
      : `<p class="note">${max ? (after ? 'Every day has weights, and the cardio comes after them.' : 'Every day has weights. Your goal doesn\'t need cardio, but a cardio day is good for your heart.') : `With ${T.days.length === 1 ? 'one day' : 'two days'} a week, ${T.days.length === 1 ? 'it needs' : 'both need'} weights${after ? ', so the cardio comes after them' : ''}. From three days on, one can be only for cardio.`}</p>`}
    ${total ? `<p class="note"><b>${total} min of cardio this week</b>: ${list.join(', ')}. ${T.cardioMust ? (total >= T.cardio[0] ? `That is enough for your goal (${T.cardio[0]} or more).` : `Your goal asks for ${T.cardio[0]} or more.`) : ''}</p>` : ''}`;
}
const wkChallenges = () => activeChallenges(db.challenges).filter(c => !WK.skipCh.has(c.id));
function weekPlans(start) {
  const T = wkTargets(), dates = [0, 1, 2, 3, 4, 5, 6].map(n => addDays(start, n));
  const equip = !WK.equip || WK.equip.length === ALL_EQ.length ? null : WK.equip;
  const inputs = JSON.stringify([start, WK.seed, equip, db.profile, T.days, today(), dates.map(d => [countedItems(d), agendaOf(d), activitiesOn(d)]), db.likes, db.challenges, [...WK.skipCh]]), key = inputs + T.focus;
  if (WK.key !== key) {
    const items = d => { const x = countedItems(d); return x.length ? x : null; }, C = cardioPref();
    WK.cdays = pickCardioDays({ days: T.days, n: C.n, own: C.days, start, today: today(), addDays, existing: items, extra: d => dayEffect(d, { flows: [], ch: [] }) });
    const base = { equip, seed: WK.seed, maxLevel: userLevel(), addDays, cardioDays: WK.cdays, cardioAct: cardioAct(C.how), pref: prefFor(start, db.profile.vary !== false) };
    const run = T => mixWeek({ T, start, today: today(), addDays, build: o => buildWeek({ ...base, T, start, today: today(), existing: items, ...o }), challenges: wkChallenges().map(c => ({ c, st: db.challenges[c.id] })), existing: items, extra: d => dayEffect(d, { flows: [], ch: [] }), agenda: agendaOf });
    const r = run(T);
    // the same week without a focus, to compare with
    if (WK.plain.key !== inputs) { const plan = T.focus.length ? run(wkTargets([])).plan : r.plan; WK.plain = { key: inputs, sets: weekSets(dates.map(d => plan.find(x => x.date === d && x.items)?.items || countedItems(d)), wkTargets([])) }; }
    WK.plan = r.plan; WK.mix = r.mix; WK.on = r.on;
    // the days of each challenge that fall in this week, in order
    WK.todo = {};
    for (const d of dates) for (const x of WK.mix[d].ch) (WK.todo[x.id] ||= []).push(x.i);
    // the same week with nothing planned yet: used for the weeks after this one
    WK.template = () => mixWeek({ T, start, today: start, addDays, build: o => buildWeek({ ...base, T, start, today: start, existing: () => null, ...o }), existing: () => null, extra: () => null, agenda: () => [] });
    WK.key = key;
    WK.edited = false;
  }
  return { T, plan: WK.plan, template: WK.template };
}
const wkDay = date => WK.plan?.find(d => d.date === date && d.items);
const wkDates = () => Object.keys(WK.mix).sort();
// After a change in the suggestion: the days of a challenge stay in order, and its exercises follow
const wkFixCh = () => wkOpen(fixCh);
function fixCh() {
  const L = {};
  for (const d of wkDates()) for (const x of WK.mix[d].ch) (L[x.id] ||= []).push([d, x]);
  for (const [id, list] of Object.entries(L)) {
    const P = planOf(CHALLENGE[id], db.challenges[id]), todo = [...WK.todo[id]].sort((p, q) => p - q);
    list.forEach(([d, x], n) => {
      const w = wkDay(d), old = x.i;
      x.i = todo[n]; x.k = P[x.i].k;
      if (!w && getSession(d)?.items?.some(it => it.ch === id)) { x.in = x.k === 'do'; return; }               // already in the workout of that day
      if (!x.in) return;
      const own = w ? w.items.filter(it => it.ch === id) : [], want = x.k === 'do' ? P[x.i].tasks.filter(t => t.ex).map(t => taskItem(t, id)) : [];
      if (!own.length || !want.length) { x.in = false; if (w) w.items = w.items.filter(it => it.ch !== id); return; }
      if (old === x.i) return;
      const at = w.items.indexOf(own[0]), rest = w.items.filter(it => it.ch !== id);
      rest.splice(at, 0, ...want.filter(y => !rest.some(it => it.ex === y.ex)));
      w.items = rest;
    });
  }
}
// What can't change in the suggestion: the past, and days that already have a workout
const wkFree = d => d >= today() && wkOpen(() => !getSession(d)?.items?.length);
const wkDayText = d => wkOpen(() => [wkDay(d)?.name || (getSession(d)?.items?.length && getSession(d).name), ...WK.mix[d].flows.map(id => FLOW[id]).filter(f => !isAfter(f)).map(flowShort), ...agendaOf(d).map(id => FLOW[id]).filter(ownSession).map(flowShort), ...WK.mix[d].ch.filter(x => !x.in).map(x => CHALLENGE[x.id].name)].filter(Boolean).join(' + '));
const wkMoved = text => { wkFixCh(); WK.edited = true; wkRedraw(); toast(text); };
// A suggested workout goes to another day of the week, with what belongs to it; two workouts change places
function wkMoveWorkout(from, to) {
  const p = wkDay(from), q = WK.plan.find(d => d.date === to && d.items), M = WK.mix;
  WK.plan = Object.assign(WK.plan.filter(d => d === p || d === q || d.date !== to), { like: WK.plan.like });      // a skipped day makes room
  p.date = to; if (q) q.date = from;
  WK.plan.sort((x, y) => (x.date < y.date ? -1 : 1));
  const after = d => M[d].flows.filter(id => isAfter(FLOW[id])), fa = after(from), fb = q ? after(to) : [], ia = M[from].ch.filter(x => x.in), ib = M[to].ch.filter(x => x.in);
  M[from].flows = [...M[from].flows.filter(x => !fa.includes(x)), ...fb]; M[to].flows = [...M[to].flows.filter(x => !fb.includes(x)), ...fa];
  const put = (list, a, b) => { for (const x of list) { const there = M[b].ch.find(y => y.id === x.id); if (there && !there.in) there.in = true, x.in = false; else if (!there) { M[a].ch = M[a].ch.filter(y => y !== x); M[b].ch.push(x); } } };
  const both = ia.filter(x => ib.some(y => y.id === x.id)).map(x => x.id);
  put(ia.filter(x => !both.includes(x.id)), from, to); put(ib.filter(x => !both.includes(x.id)), to, from);
  wkMoved(q ? `${esc(p.name)} and ${esc(q.name)} changed places` : `${esc(p.name)} moved to ${DAY_SHORT(to)}`);
}
// The focus of the week: a suggestion, the areas to choose from, and what the choice changes
const areaList = ids => ids.map(id => BODY_AREAS.find(a => a.id === id).name.toLowerCase()).join(' and ');
function focusHTML(start, days, planned) {
  const F = WK.focus, T0 = wkTargets([]), redo = wkRedo(start), old = planned.length ? weekSets(weekDays(start).map(d => d.items), T0) : null;
  const before = redo ? old : WK.plain.sets, after = weekSets(days.map(d => d.items), T0), s = suggestFocus(T0, old && !F.length && !redo ? after : before, start);
  const settled = F.length && planned.length && !redo && F.join() === focusOf(start).join();       // the calendar already follows this focus
  const on = s.ids.length && s.ids.join() === F.join(), keep = F.filter(id => T0.keep.includes(id)), lit = F.filter(id => ['thighs', 'calves', 'arms', 'core'].includes(id)), big = F.filter(id => !lit.includes(id));
  const row = (l, a, b) => `<div><span>${l}</span><b>${a === b ? b : `${a} <i>→</i> ${b}`}</b></div>`;
  return `<div class="small muted" style="margin:14px 0 6px">Focus of the week</div>
    <div class="chips prow" data-row="wk-focus">${tile('wk-focus', 'none', 'No focus', !F.length, 'g-all')}${BODY_AREAS.map(a => tile('wk-focus', a.id, a.name, F.includes(a.id), 'g-' + a.id)).join('')}</div>
    ${settled ? `<p class="note">${small(ICON.check, 13)} The workouts in the calendar already follow this focus.</p>` : F.length && !on ? (s.ids.length ? `<p class="note">${small(ICON.spark, 13)} The suggestion is ${areaList(s.ids)}. <button class="link" data-act="wk-sug" data-v="${s.ids.join()}">Use it</button></p>` : `<p class="note">${small(ICON.spark, 13)} ${esc(s.why)}</p>`) : on ? `<p class="note">${small(ICON.spark, 13)} This is also the suggestion. ${esc(s.why)}</p>` : `<div class="wk-sug"><span class="ic">${ICON.spark}</span><div><b>${s.ids.length ? `Suggestion: ${areaList(s.ids)}` : 'Suggestion: no focus'}</b><span>${esc(s.why)}</span>${s.ids.length ? `<button class="btn sm" data-act="wk-sug" data-v="${s.ids.join()}">Focus on ${areaList(s.ids)}</button>` : ''}</div></div>`}
    ${F.length ? `<div class="wk-diff"><div class="h">Sets a week${settled ? '' : `, ${redo ? 'now in the calendar' : 'without a focus'} → with it`}</div>${F.map(id => row(BODY_AREAS.find(a => a.id === id).name, areaSets(before, id), areaSets(after, id)) + row(`Exercises mainly for ${areaList([id])}`, before.main[id] || 0, after.main[id] || 0)).join('')}${row('Glutes and legs, all exercises', before.lower, after.lower)}${row('Upper body, all exercises', before.upper, after.upper)}</div>
      <p class="note">${[big.length && `${cap1(areaList(big))} ${big.length > 1 || /s$/.test(areaList(big)) ? 'come first in the workouts, with more exercises made for them' : 'comes first in the workouts, with more exercises made for it'}.`, lit.length && `${cap1(areaList(lit))} ${lit.length > 1 || /s$/.test(areaList(lit)) ? 'get' : 'gets'} more exercises, after the big lifts.`].filter(Boolean).join(' ')} ${after.lower + after.upper <= before.lower + before.upper || after.upper < before.upper ? 'The other muscles get less, but enough to keep them.' : 'The other muscles get enough to keep them.'}${!settled && F.every(id => areaSets(before, id) >= 18 && (after.main[id] || 0) < (before.main[id] || 0) + 4) ? ' This area already had a lot of sets, so what changes most is the rest of the week.' : ''}${keep.length ? ` Your profile says Keep for ${areaList(keep)}: this week that is different.` : ''}${T0.days.length < 2 ? ' With one training day a focus can do little: two days or more work better.' : ''}</p>` : ''}
    ${planned.length ? `<label class="switch"><input type="checkbox" data-wk="redo" ${redo ? 'checked' : ''}><span>Plan again what is in the calendar but not started: ${planned.map(d => `${DAY_SHORT(d)} ${esc(wkName(d))}`).join(', ')}</span></label>` : ''}`;
}
function weekPlanView(startArg) {
  const t = today(), thisWeek = weekStart(t);
  const start = startArg && startArg >= thisWeek ? weekStart(startArg) : thisWeek;
  if (WK.start !== start) { const own = focusOf(start); if (own.length || WK.focus.join() === focusOf(WK.start).join()) WK.focus = own; WK.start = start; WK.redo = null; }
  const planned = wkPlanned(start), redo = wkRedo(start);
  const x = $('#wk-focus .prow')?.scrollLeft || 0, days = wkOpen(() => drawWeek(start, t, thisWeek, redo));
  $('#wk-focus').innerHTML = focusHTML(start, days, planned);
  $('#wk-focus .prow').scrollLeft = x;
}
function drawWeek(start, t, thisWeek, redo) {
  setTop('Plan my week', { back: '#/plans' });
  if (!WK.equip) WK.equip = [...GEN.equip];
  const p = db.profile;
  const { T, plan } = weekPlans(start);
  const byDate = Object.fromEntries(plan.map(d => [d.date, d]));
  const fresh = plan.filter(d => d.items), M = WK.mix, news = Object.values(M).reduce((n, x) => n + x.flows.length + x.ch.length, 0);
  // the week as it will look: what is already there plus the new workouts
  const days = weekDays(start).map(d => ({ ...d, act: dayEffect(d.date, { ...M[d.date], act: byDate[d.date]?.items && byDate[d.date].act }), ...(byDate[d.date]?.items && !d.items.length ? { label: byDate[d.date].name, items: byDate[d.date].items.map(x => ({ ...x })) } : {}) }));
  const r = evaluateWeek(days, { T, maxLevel: userLevel(), dayLabel: DAY_SHORT, today: t });
  // sessions and challenge days of the suggestion, each with move and remove
  const tools = (d, k, id) => `<button class="icon-btn" data-act="wk-x-move" data-d="${d}" data-k="${k}" data-id="${id}" aria-label="Move to another day">${small(ICON.cal, 18)}</button><button class="icon-btn danger" data-act="wk-x-rm" data-d="${d}" data-k="${k}" data-id="${id}" aria-label="Remove">${small(ICON.x, 18)}</button>`;
  const extras = d => {
    const rows = M[d].ch.map(x => { const c = CHALLENGE[x.id], D = planOf(c, db.challenges[x.id])[x.i]; return `<div class="wk-x"><a class="ch-go" href="#/challenge/${c.id}"><span class="ch-emo">${c.emoji}</span><span class="t"><b>${esc(c.name)}</b><span>Day ${x.i + 1}${x.k === 'test' ? ': test, before anything else' : x.in ? ': in this workout, tick it once' : `: ${esc(X.dayText(c, D))}`}</span></span></a>${tools(d, 'c', c.id)}</div>`; });
    rows.push(...M[d].flows.map(id => FLOW[id]).map(f => `<div class="wk-x"><a class="ch-go" href="#/flow/${f.id}"><span class="ch-emo">${flowEmoji(f)}</span><span class="t"><b>${esc(f.name)}</b><span>${flowMin(f)} min${isAfter(f) && (wkDay(d) || cur(d)) ? ' · after the workout' : f.level ? ` · ${['', 'Easy', 'Medium', 'Hard'][f.level]}` : ''}</span></span></a>${tools(d, 'f', f.id)}</div>`));
    rows.push(...agendaOf(d).map(id => FLOW[id]).map(f => `<div class="wk-x old"><span class="ch-emo">${flowEmoji(f)}</span><span class="t"><b>${esc(f.name)}</b><span>Already planned</span></span></div>`));
    return rows.length ? `<div class="wk-xs">${rows.join('')}</div>` : '';
  };
  const cur = d => getSession(d)?.items.length;
  const dayCard = d => dayBody(d).replace('<!--x-->', () => extras(d.date));
  const dayBody = d => {
    const x = byDate[d.date], cur = getSession(d.date);
    const acts = activitiesOn(d.date).map(a => `<div class="small muted">${kindOf(a).emoji} ${esc(activityName(a))} · ${a.min} min · ≈ ${fmtKcal(activityKcal(a))}</div>`).join('');
    if (x?.items && x.act) return `<div class="wk-day new" data-wkd="${d.date}"><div class="wk-h"><b>${DAY_LONG(d.date)}</b><span class="badge">Cardio</span></div>${acts}
        <div class="wk-x wk-cact"><span class="ch-emo">${kindOf(x.act).emoji}</span><span class="t"><b>${esc(activityName(x.act))}</b><span>≈ ${fmtKcal(activityKcal(x.act))}</span></span><label class="wk-min"><input data-pf="amin" type="number" inputmode="numeric" min="5" max="600" value="${x.act.min}" aria-label="Minutes"> min</label></div><!--x-->
        <div class="wk-act"><button class="btn sm" data-act="wk-move">${small(ICON.cal)} Move</button><button class="btn sm" data-act="wk-switch">${small(ICON.swap)} Switch</button>
          <button class="btn sm" data-act="wk-flow" data-d="${d.date}">${small(ICON.plus)} Session</button><button class="btn sm ghost danger" data-act="wk-skip">Skip this day</button></div></div>`;
    if (x?.items) {
      const tm = workoutTime(x.items, true, M[d.date].flows.map(id => FLOW[id]).filter(isAfter).reduce((n, f) => n + flowMin(f), 0));
      return `<div class="wk-day new" data-wkd="${d.date}"><div class="wk-h"><b>${DAY_LONG(d.date)}</b><span class="badge ${x.cardioDay ? '' : 'ok'}">${esc(x.name)}</span></div>
        <div class="small muted">${small(ICON.clock, 13)} ${fmtRange(tm.lo, tm.hi)}${x.cardioDay ? ' · only cardio' : ''} · ${x.items.length} exercise${x.items.length === 1 ? '' : 's'} · ≈ ${fmtKcal(planKcal(x.items))}</div>${acts}
        <div data-sort="wk|${d.date}">${x.items.map((it, i) => planItemRow(it, i, 'wk')).join('') || '<div class="empty small">No exercises. Add some or skip this day.</div>'}</div><!--x-->
        <div class="wk-act"><button class="btn sm" data-act="wk-add">${small(ICON.plus)} Add exercise</button>
          ${x.items.length ? `<button class="btn sm" data-act="wk-check">${small(ICON.spark)} Check</button>` : ''}
          <button class="btn sm" data-act="wk-move">${small(ICON.cal)} Move</button>
          <button class="btn sm" data-act="wk-switch">${small(ICON.swap)} Switch</button>
          <button class="btn sm" data-act="wk-flow" data-d="${d.date}">${small(ICON.plus)} Session</button>
          <button class="btn sm ghost danger" data-act="wk-skip">Skip this day</button></div></div>`;
    }
    if (x?.skipped) return `<div class="wk-day rest" data-wkd="${d.date}"><b>${DAY_LONG(d.date)}</b><span class="small muted">Skipped · <button class="link" data-act="wk-restore">Restore ${esc(x.name)}</button></span><!--x--></div>`;
    if (cur && cur.items.length) return `<div class="wk-day kept"><div class="wk-h"><b>${DAY_LONG(d.date)}</b><span class="badge">${cur.done ? 'Done' : d.missed ? 'Not done' : d.date < t ? 'Past' : 'Already planned'}</span></div><div class="small muted">${esc(cur.name)} · ${d.missed ? 'not counted' : 'kept as it is'}</div>${acts}<!--x--></div>`;
    if (acts) return `<div class="wk-day kept"><div class="wk-h"><b>${DAY_LONG(d.date)}</b><span class="badge">Activity</span></div>${acts}<!--x--></div>`;
    if (x?.keep) return `<div class="wk-day kept"><div class="wk-h"><b>${DAY_LONG(d.date)}</b><span class="badge">Past</span></div><div class="small muted">${esc(x.name)} day · already over</div></div>`;
    const own = [...M[d.date].flows, ...agendaOf(d.date)].map(id => FLOW[id]).some(ownSession), any = own || M[d.date].ch.length || agendaOf(d.date).length;
    if (any) return `<div class="wk-day new" data-wkd="${d.date}"><div class="wk-h"><b>${DAY_LONG(d.date)}</b><span class="badge">${own ? 'No weights' : 'Rest from the gym'}</span></div><!--x--></div>`;
    return `<div class="wk-day rest"><b>${DAY_LONG(d.date)}</b><span class="small muted">Rest${d.date >= t ? ` · <button class="link" data-act="wk-flow" data-d="${d.date}">add a session</button>` : ''}</span></div>`;
  };
  const act = activeChallenges(db.challenges), nLike = Object.values(db.likes).filter(v => v > 0).length, nNo = Object.values(db.likes).filter(v => v < 0).length;
  const lowSets = r.findings.some(f => f.type !== 'good' && /Below your goal's volume|Not trained/.test(f.title)), lowCardio = r.findings.some(f => (f.type === 'warn' || f.type === 'info') && /min of cardio/.test(f.title)), lowTime = lowSets || lowCardio;
  const dayChip = i => {
    const date = addDays(start, i), past = date < t, on = T.days.includes(i);
    return `<button class="chip ${on ? 'on' : ''}" data-act="wk-day" data-v="${i}" ${past ? 'disabled' : ''}>${DAY_NAMES[i]} ${parseISO(date).getDate()}</button>`;
  };
  const custom = WK.days && WK.days.join() !== targetsFor(p).days.join();
  view.innerHTML = `
    <section class="sec" style="margin-top:0"><h2>For your goal${T.goals.length > 1 ? 's' : ''}</h2>
      ${p.goal ? '' : `<p class="note" style="color:var(--warn)">No goal set yet, so this uses general fitness. <a href="#/me" style="color:var(--accent)">Set your goal</a>.</p>`}
      <div class="wk-goal"><b>${T.label}</b><span>${T.minutes} min per workout · ${['Beginner', 'Intermediate', 'Advanced'][T.level]}${areaSummary(T) ? ` · ${areaSummary(T)}` : ''}</span></div>
      <p class="note">${T.goals.length > 1 ? "Built to reach the targets of all your goals at once:" : `${T.desc} Targets:`} ${T.focus.length ? `${T.groups[BODY_AREAS.find(a => a.id === T.focus[0]).groups[0]].lo}+ sets for the focus of this week, about ${Math.min(6, T.sets[0])} or more for the other big muscles` : `${T.sets[0]}–${T.sets[1]} sets a week per muscle group${T.grow.length ? `, ${T.groups[BODY_AREAS.find(a => a.id === T.grow[0]).groups[0]].lo}+ for the areas you want to grow (they also go first in each workout)` : ''}`}${T.keep.length ? `, 4–8 for the areas you keep as they are` : ''}${T.core && T.groups.core.lo ? `, ${T.groups.core.lo}+ sets of core work for your waist` : ''}${T.cardioMust ? `, ${T.cardio[0]}+ min of cardio` : ''}. <a href="#/me" style="color:var(--accent)">Change in profile</a></p>
      <div class="seg" style="margin-top:6px"><a class="${start === thisWeek ? 'on' : ''}" href="#/week/${thisWeek}">This week</a><a class="${start !== thisWeek ? 'on' : ''}" href="#/week/${addDays(thisWeek, 7)}">Next week</a></div>
      <div class="small muted" style="margin:12px 0 6px">Days to train</div>
      <div class="chips wrap">${[0, 1, 2, 3, 4, 5, 6].map(dayChip).join('')}</div>
      <p class="note">${T.days.length} day${T.days.length === 1 ? '' : 's'}${custom ? ` for this plan (your profile has ${targetsFor(p).days.map(i => DAY_NAMES[i]).join(', ')}). <button class="link" data-act="wk-days-reset">Use the profile days</button>` : ', from your profile. Tap to change them for this plan only.'}</p>
      ${cardioHTML(T, days)}
      <div id="wk-focus"></div>
      <div class="small muted" style="margin:12px 0 6px">Equipment</div>
      <div class="pgrid">${equipTiles('wk-eq', 'Everything', WK.equip.length === ALL_EQ.length, k => WK.equip.length !== ALL_EQ.length && WK.equip.includes(k))}</div>
      <label class="switch"><input type="checkbox" data-wk="vary" ${p.vary !== false ? 'checked' : ''}><span>Now and then something new: the main lifts stay about 2 months, smaller exercises change after 3–5 weeks</span></label>
      <p class="note">${nLike || nNo ? `Your ${[nLike && `${nLike} favourite${nLike > 1 ? 's' : ''} come${nLike > 1 ? '' : 's'} first`, nNo && `${nNo} you don't like ${nNo > 1 ? 'are' : 'is'} left out`].filter(Boolean).join(', ')}. <a href="#/ex" style="color:var(--accent)">Change</a>` : 'Mark exercises as Favourite or Not for me on their page, and the plan follows.'}</p>
    </section>
    <section class="sec"><h2>Next to the workouts</h2>${W.studioHTML(p)}
      ${act.length ? `<div class="field"><label>Challenges to fit in</label><div class="chips wrap">${act.map(c => `<button class="chip ${WK.skipCh.has(c.id) ? '' : 'on'}" aria-pressed="${!WK.skipCh.has(c.id)}" data-act="wk-ch" data-v="${c.id}">${c.emoji} ${esc(c.name)}</button>`).join('')}</div>
        <span class="note">Their exercises go inside the workouts and take the place of similar ones.${act.length - WK.skipCh.size > 2 ? ' Two at the same time work best: one for strength, one for flexibility.' : ''}</span></div>` : `<p class="note">Doing a <a href="#/challenges" style="color:var(--accent)">challenge</a>? Its exercises can go inside your workouts.</p>`}
    </section>
    <div class="group-title"><h2>${fmtDate(start, { day: 'numeric', month: 'short' })} – ${fmtDate(addDays(start, 6), { day: 'numeric', month: 'short' })}</h2><span>${fresh.length} new${WK.edited ? ' · edited' : ''}</span></div>
    ${fresh.length ? `<p class="note" style="margin-top:-4px">Review the suggestion: swap or remove exercises, change sets and reps, hold an exercise for 2 seconds to move it, move a workout to another day, switch two days, or skip one. The week check below updates as you go.</p>` : ''}
    ${days.map(dayCard).join('')}
    ${scoreHTML(r, 'Week check with these workouts')}
    ${lowTime ? `<p class="note">${plan.some(d => d.keep) ? "Part of this week is already over or planned, so the new workouts can't reach every target. Next week's plan starts fresh." : `${T.days.length} × ${T.minutes} min doesn't fit all the ${[lowSets && 'sets', lowCardio && 'cardio'].filter(Boolean).join(' and ')} your goal asks for (warm-up, stretching and 2–3 min rests included), so this plan is the closest that fits. ${lowSets ? 'More time per workout or one more day closes the gap.' : `${!cardioPref().n && cardioMax(T.days.length) ? 'Make one of your days a cardio day, or add a day. ' : ''}Brisk walks count too: log them as an activity.`}`}</p>` : ''}
    ${findingsHTML(r.findings.filter(f => f.type !== 'good').map(f => ({ ...f, action: null })))}
    ${criteriaHTML(T)}
    ${fresh.length || news ? `<div class="field" style="margin-top:14px"><label>Add to the calendar for</label><div class="seg">${[1, 2, 4].map(n => `<button data-act="wk-weeks" data-v="${n}" class="${WK.weeks === n ? 'on' : ''}">${n === 1 ? 'This week' : n + ' weeks'}</button>`).join('')}</div>
      <span class="note">Repeating the same workouts lets you add weight week by week.${WK.weeks > 2 && p.vary !== false ? ' From week 3, one or two smaller exercises in each workout change for another one that trains the same muscle.' : ''}${redo ? ' Workouts in these weeks that are not started are replaced.' : ' Days that already have a workout are never changed.'}</span></div>
    <div class="btn-row" style="display:grid;grid-template-columns:1fr 2fr"><button class="btn" data-act="wk-shuffle">${WK.edited ? 'Start over' : 'Shuffle'}</button><button class="btn primary" data-act="wk-apply" data-start="${start}">${small(ICON.cal)} ${redo ? 'Replace in the calendar' : 'Add to calendar'}</button></div>`
      : `<div class="empty small">Every training day of this week is already planned or over. Try next week, pick other days, or turn on “Plan again” above.</div>`}`;
  return days;
}
function applyWeekPlan(start) {
  const undo = snapshot(), was = { ...db.weekFocus }, redo = wkRedo(start), { T, plan, template } = wkOpen(() => weekPlans(start)), M = WK.mix, dates = wkDates();
  let n = 0, f = 0, c = 0;
  if (redo) for (let w = 0; w < WK.weeks; w++) for (const d of wkPlanned(addDays(start, 7 * w))) wkClear(d);
  for (let w = 0; w < WK.weeks; w++) setFocus(addDays(start, 7 * w), WK.focus);
  const changed = new Set();
  const put = (date, d, chs, week) => {
    if (date < today() || getSession(date)?.items.length || (!d.items.length && !d.act)) return false;
    if (d.act) {
      if (activitiesOn(date).some(a => a.plan)) return false;
      db.activities = db.activities || {};
      db.activities[date] = [...activitiesOn(date), { ...d.act, name: '', strength: 0, areas: 'full', id: uid(), plan: true }];
      c++; return true;
    }
    const x = ensureSession(date, d.name);
    x.name = d.name; x.done = false; delete x.chs;
    // later in the month a few smaller exercises change
    const items = week < 2 || db.profile.vary === false ? d.items : varied(d.items, { seed: week > 1 ? 2 : 1, maxLevel: userLevel(), equip: WK.equip?.length === ALL_EQ.length ? null : WK.equip, shape: it => shapeFor(it, T), goodFor: id => coreFit(T.goals, id) ?? 0 });
    for (const it of items) if (it.was) changed.add(it.ex);
    x.items = items.map(it => ({ ...newItem(it.ex, it.sets, it.reps, it.focus || ''), ...(it.ch ? { ch: it.ch } : {}) }));
    if (chs.length) x.chs = chs;
    n++;
    return true;
  };
  const flows = (date, ids) => { if (date < today() || !ids.length) return; const had = agendaOf(date); setAgenda(date, [...had, ...ids]); f += agendaOf(date).length - had.length; };
  for (const id of Object.keys(WK.on)) {
    const st = db.challenges[id], mine = dates.filter(d => M[d].ch.some(x => x.id === id));
    st.on = [...new Set([...WK.on[id].filter(d => d < today() || !dates.includes(d)), ...mine])].sort();
  }
  for (const d of plan) if (d.items) put(d.date, d, M[d.date].ch.filter(x => x.in).map(x => x.id), 0);
  for (const d of dates) flows(d, M[d].flows);
  // later weeks repeat the reviewed days; days that were already over this week come from the full template
  const reviewed = Object.fromEntries(plan.filter(d => d.items || d.skipped).map(d => [d.date, d]));
  const full = WK.weeks > 1 ? template() : null;
  for (let w = 1; w < WK.weeks; w++) {
    const later = d => addDays(d, 7 * w);
    for (const id of Object.keys(WK.on)) { const st = db.challenges[id], past = dates.filter(d => d < today()).length, on = dates.filter(d => M[d].ch.some(x => x.id === id)); if (on.length && past < 3) st.on = [...new Set([...st.on.filter(d => d < later(start) || d > later(dates[6])), ...on.map(later)])].sort(); }
    for (const d of dates) {
      const own = reviewed[d], was = d < today();
      if (own?.skipped) continue;
      const use = own?.items ? own : full.plan.find(x => x.date === d && x.items && (was || !plan.some(y => y.date === d && !y.keep)));
      if (use?.items && (own?.items || was || plan.some(y => y.date === d && y.keep))) put(later(d), use, own?.items ? M[d].ch.filter(x => x.in).map(x => x.id) : [], w);
      if (!was) flows(later(d), M[d].flows); else flows(later(d), full.mix[d].flows);
    }
  }
  refreshLinks();
  save();
  WK.key = ''; WK.redo = null;
  toast(`${redo ? 'Replaced: ' : 'Added '}${[n && `${n} workout${n === 1 ? '' : 's'}`, c && `${c} cardio day${c === 1 ? '' : 's'}`, f && `${f} session${f === 1 ? '' : 's'}`, !n && !f && !c && 'the challenge days'].filter(Boolean).join(' and ')} ${redo ? 'in' : 'to'} the calendar`, redo ? ['Undo', () => { undo(); db.weekFocus = was; save(); WK.key = ''; keepScroll(route); toast('Undone'); }] : ['Move days', `#/arrange/${start}`]);
  calMonth = start.slice(0, 7);
  location.hash = '#/cal';
}
// A day of the suggested week, for "Check this workout" and the item buttons
const wkCtx = date => {
  const d = wkDay(date);
  return { what: 'workout', title: d.name, get: () => d.items.map(x => ({ ...x })), set(items) {
    // a challenge exercise that was replaced: that challenge day goes on its own
    for (const x of WK.mix[date].ch) if (x.in && d.items.filter(it => it.ch === x.id).some(it => !items.some(y => y.ch === x.id && y.ex === it.ex))) { x.in = false; items = items.filter(y => y.ch !== x.id); }
    d.items = items; WK.edited = true; wkRedraw();
  } };
};

// ---------- plans ----------
let curPlanId = null;
const PSIZE = {}; // chosen size for ready-made plans
const tplItems = t => (t.builtin && PSIZE[t.id] && PSIZE[t.id] !== t.items.length ? resize(t.items, PSIZE[t.id], t.id.length * 7919, userLevel()) : t.items);

// A plan's level is its hardest exercise; highlighted when it is above the user's level.
function planLevel(t) {
  const lv = Math.max(0, ...t.items.filter(i => EX[i.ex]).map(i => levelOf(i.ex)));
  return lv > userLevel() ? `<span class="hard">${LEVEL_NAME[Math.min(2, lv)]}</span>` : LEVEL_NAME[lv];
}
function planCard(t) {
  const ex = t.items.slice(0, 4).map(i => EX[i.ex] && withFocus(EX[i.ex], i.focus)).filter(Boolean);
  return `<a class="plan" href="#/plan/${t.id}"><div class="thumbs">${ex.map(e => `<div class="fig-box">${thumb(e)}</div>`).join('')}</div>
    <div class="t"><b>${esc(t.name)}</b><span>${t.items.length} exercises · ${(tt => fmtRange(tt.lo, tt.hi))(workoutTime(t.items))} · ≈ ${fmtKcal(planKcal(t.items))} · ${planLevel(t)}${t.desc ? ' · ' + esc(t.desc) : ''}</span></div>${ICON.next.replace('<svg', '<svg width="18" height="18" style="color:var(--dim);flex:none"')}</a>`;
}
// Two kinds of plans, and for each either your own or the ready-made ones. The choice is remembered.
// #/plans/yoga/ready opens one directly.
function plansView(kind, how) {
  // at first: your own when there are any, else the ready-made ones
  const P = { kind: 'gym', gym: db.templates.length ? 'mine' : 'ready', yoga: ownFlows().length ? 'mine' : 'ready', ...db.profile.plans };
  if (kind === 'gym' || kind === 'yoga') {
    db.profile.plans = { ...P, kind, ...(how === 'mine' || how === 'ready' ? { [kind]: how } : {}) }; save();
    navReplace('#/plans'); return;
  }
  setTop('Plans');
  const mine = db.templates, gym = P.kind !== 'yoga', own = P[P.kind] !== 'ready';
  const make = (act, ic, name, sub) => `<button class="feature sm" data-act="${act}"><span class="ic">${ic}</span><div><b>${name}</b><span>${sub}</span></div></button>`;
  const list = gym ? (own ? mine : allTemplates().filter(t => t.builtin)).map(planCard).join('') || '<div class="sec small muted">Nothing here yet. Use the two buttons above: what you create, build or customize appears here.</div>' : own ? X.mineHTML() : X.readyHTML();
  view.innerHTML = `<div class="plan-actions">
      <a class="feature sm" href="#/week"><span class="ic">${ICON.cal}</span><div><b>Plan my week</b><span>Strength, yoga and Pilates on the right days</span></div></a>
      <a class="feature sm" href="#/challenges"><span class="ic">${ICON.target}</span><div><b>Challenges</b><span>Plank, pull-up, waist, splits and more</span></div></a></div>
    ${bigSeg('plans-kind', [['gym', ICON.dumbbell, 'Strength'], ['yoga', ICON.pose, 'Yoga & Pilates']], gym ? 'gym' : 'yoga')}
    <div class="plan-actions">${gym ? make('gen-open', ICON.spark, 'Create a workout for me', 'Choose muscles, size and equipment') + make('new-plan', ICON.plus, 'Build it myself', 'Pick the exercises one by one')
      : make('mk-open', ICON.spark, 'Create a workout for me', 'Choose body parts, time and level') + make('mk-build', ICON.plus, 'Build it myself', 'Pick the moves one by one')}</div>
    <div class="seg wide plans-how">${[['ready', ICON.list, 'Ready-made'], ['mine', ICON.user, 'Made for me']].map(([v, ic, l]) => `<button data-act="plans-how" data-v="${v}" class="${(v === 'mine') === own ? 'on' : ''}" aria-pressed="${(v === 'mine') === own}">${small(ic, 16)} ${l}</button>`).join('')}</div>
    <div class="plans-list">${list}</div>`;
}
function planItemRow(it, i, ctx) {
  const ex = EX[it.ex];
  if (!ex) return '';
  const d = withFocus(ex, it.focus);
  const fl = it.focus ? focusLabel(ex, it.focus) : '';
  const edit = !it.ch && (ctx === 'plan' || ctx === 'wk');
  const focusSel = edit && ex.focus ? `<select class="focus-sel" data-pf="focus" aria-label="${focusWord(ex)}">${focusList(ex).map(o => `<option value="${o.id}" ${o.id === (it.focus || '') ? 'selected' : ''}>${focusWord(ex)}: ${esc(o.label)}</option>`).join('')}</select>` : '';
  return `<div class="pi" data-i="${i}"><span class="drag" aria-label="Drag to reorder" title="Drag to reorder">${ICON.grip}</span><a class="fig-box" href="${exHref(ex.id, it.focus)}">${thumb(d)}</a>
    <div class="t"><b>${ex.name}</b>${W.mark(ex.id)}${it.ch ? `<span class="ch-badge">${CHALLENGE[it.ch].emoji} ${esc(CHALLENGE[it.ch].name)}</span>` : levelBadge(ex.id)}${fl && !edit ? `<span class="ftag">${esc(focusTag(ex, it.focus))}</span>` : ''}
      ${edit ? `${focusSel}<div class="ctl"><label>Sets</label><input data-pf="sets" type="number" inputmode="numeric" min="1" max="12" value="${it.sets}">
        <label>Reps</label><input class="reps" data-pf="reps" value="${esc(it.reps)}"><span class="pkc">${small(ICON.flame, 12)} ≈ ${Math.round(exerciseKcal(it))} kcal</span></div>`
        : `<span class="small muted">${it.sets} × ${esc(it.reps)} · ≈ ${Math.round(exerciseKcal(it))} kcal · ${musclesOf(d.pri)}</span>`}
    </div>
    <div class="pi-act">
      ${it.ch ? '' : `<button class="icon-btn" data-act="swap" data-ctx="${ctx}" data-i="${i}" aria-label="Swap for another exercise" title="Swap">${ICON.swap}</button>`}
      ${ctx !== 'tpl' ? `<button class="icon-btn danger" data-act="${ctx}-rm" aria-label="Remove">${ICON.trash}</button>` : ''}
    </div></div>`;
}
function planView(id) {
  const t = getTemplate(id);
  if (!t) { location.hash = '#/plans'; return; }
  curPlanId = id;
  if (t.builtin) {
    const items = tplItems(t);
    const sizes = [...new Set([...PLAN_SIZES, t.items.length])].sort((a, b) => a - b);
    setTop(t.name, { back: '#/plans' });
    view.innerHTML = `<p class="muted" style="margin-top:0">${esc(t.desc)}</p>
      <div class="toolbar"><span class="small muted">Exercises</span><div class="seg seg-wrap">${sizes.map(n => `<button data-act="tpl-size" data-v="${n}" class="${items.length === n ? 'on' : ''}">${n}</button>`).join('')}</div></div>
      ${timeHTML(items)}
      <div data-sort="tpl">${items.map((it, i) => planItemRow(it, i, 'tpl')).join('')}</div>
      ${routinePreview(items)}
      <p class="note">Drag ${small(ICON.grip, 13)} to change the order, or tap ${small(ICON.swap, 13)} to swap an exercise for one that works the same muscles. Either one saves the plan as your own.</p>
      <div class="btn-row" style="margin-top:12px"><button class="btn primary" data-act="sched-plan" data-id="${t.id}">${small(ICON.cal)} Schedule on a day</button>
      <button class="btn" data-act="dup-plan" data-id="${t.id}">Copy & customize</button></div>`;
    view.querySelector('[data-sort="tpl"]').insertAdjacentHTML('afterend', `<button class="btn block" style="margin-top:2px" data-act="tpl-add">${small(ICON.plus)} Add exercise</button><button class="btn block check-btn" data-act="plan-check">${small(ICON.spark)} Check this plan</button>`);
    return;
  }
  setTop('Edit plan', { back: '#/plans' });
  view.innerHTML = `
    <div class="field"><label for="plan-name">Plan name</label><input id="plan-name" data-plan="${t.id}" value="${esc(t.name)}"></div>
    ${timeHTML(t.items)}
    <div id="plan-items" data-sort="plan">${t.items.map((it, i) => planItemRow(it, i, 'plan')).join('') || `<div class="empty small">No exercises yet.</div>`}</div>
    ${t.items.length ? `<button class="btn block check-btn" data-act="plan-check">${small(ICON.spark)} Check this plan</button>` : ''}
    ${routinePreview(t.items)}
    <button class="btn block" data-act="plan-add" data-id="${t.id}">${small(ICON.plus)} Add exercises</button>
    <div class="btn-row" style="margin-top:10px"><button class="btn primary" data-act="sched-plan" data-id="${t.id}" ${t.items.length ? '' : 'disabled'}>${small(ICON.cal)} Schedule on a day</button>
    <button class="btn danger" data-act="del-plan" data-id="${t.id}">Delete plan</button></div>`;
}

// ---------- plan generator ----------
const ALL_EQ = Object.keys(EQUIP);
const GEN = { groups: [], n: 6, equip: [...ALL_EQ], seed: 1, items: null, name: '', forDate: null, cardio: '' };
// optional cardio block: where it goes and for how long
const CARDIO_OPTS = [['', 'None'], ['start-10', '10 min to start'], ['end-20', '20 min at the end'], ['end-30', '30 min at the end']];
const sameSet = (a, b) => a.length === b.length && a.every(x => b.includes(x));
const genName = () => `${GEN.groups.map(g => GROUPS.find(x => x.id === g).name).join(' & ')} (${GEN.n})`;
// Goal-based sets and reps only once the user has set a goal or area goals in the profile.
const genGoals = () => (db.profile.goal || db.profile.areas ? targetsFor(db.profile) : null);
function regen() {
  const equip = GEN.equip.length === ALL_EQ.length ? null : GEN.equip;
  const T = genGoals();
  // areas to grow get about twice as many exercises as the other groups
  const groups = T ? GEN.groups.flatMap(g => (T.groups[g]?.level === 'grow' && GEN.groups.length > 1 ? [g, g] : [g])) : GEN.groups;
  GEN.items = GEN.groups.length ? generate({ groups, n: GEN.n, equip, seed: GEN.seed, maxLevel: userLevel(), prefer: id => coreFit(goalsOf(db.profile), id) ?? 0 }) : null;
  // sets and reps for the goal and area goals, areas to grow first
  if (T && GEN.items) GEN.items = orderFor(GEN.items.map(it => shapeFor(it, T)), T);
  if (GEN.items && GEN.cardio) {
    const [where, min] = GEN.cardio.split('-');
    const c = cardioItem(Number(min), equip, GEN.seed);
    if (c) where === 'start' ? GEN.items.unshift(c) : GEN.items.push(c);
  }
}
function genOut() {
  if (!GEN.groups.length) return `<div class="empty small">Pick at least one muscle group above.</div>`;
  if (!GEN.items) regen();
  if (!GEN.items.length) return `<div class="empty small">No exercises match that equipment.</div>`;
  const nLift = GEN.items.filter(i => !isCardio(i.ex)).length;
  return `<div class="group-title"><h2>Your workout</h2><span>${nLift} exercises${nLift < GEN.items.length ? ' + cardio' : ''}</span></div>
    ${timeHTML(GEN.items)}
    ${(T => T ? `<p class="note">Sets and reps for your goal${T.goals.length > 1 ? 's' : ''} (${T.label.toLowerCase()}${areaSummary(T) ? `; ${areaSummary(T)}` : ''}). <a href="#/me" style="color:var(--accent)">Change</a></p>` : '')(genGoals())}
    ${GEN.cardio && nLift === GEN.items.length ? `<p class="note">No cardio machine in the equipment you picked. Add “Cardio” in step 3.</p>` : ''}
    ${nLift < GEN.n ? `<p class="note">Only ${nLift} different exercises match these groups and equipment.</p>` : ''}
    <div data-sort="gen">${GEN.items.map((it, i) => planItemRow(it, i, 'gen')).join('')}</div>
    <div class="btn-row" style="display:grid;grid-template-columns:1fr 1fr"><button class="btn" data-act="gen-add">${small(ICON.plus)} Add exercise</button>
    <button class="btn" data-act="gen-shuffle">Shuffle</button></div>
    <button class="btn block check-btn" data-act="gen-check">${small(ICON.spark)} Check this plan</button>
    <div class="field" style="margin-top:12px"><label for="gen-name">Name</label><input id="gen-name" value="${esc(GEN.name || genName())}"></div>
    <div class="btn-row"><button class="btn primary" data-act="gen-save">Save</button>
    <button class="btn" data-act="gen-sched">${small(ICON.cal)} ${GEN.forDate ? `Use on ${fmtDate(GEN.forDate)}` : 'Schedule on a day'}</button></div>`;
}
function genView() {
  setTop('Create a workout', { back: '#/plans' });
  view.innerHTML = `
    <section class="sec" style="margin-top:0"><h2>1 · Muscle groups</h2>
      <div class="chips wrap">${GROUP_PRESETS.map(([l, gs], i) => chip('gen-preset', i, l, sameSet(gs, GEN.groups))).join('')}</div>
      <div class="small muted" style="margin:10px 0 6px">or choose groups one by one</div>
      <div class="pgrid">${GROUPS.map(g => tile('gen-group', g.id, g.name, GEN.groups.includes(g.id), 'g-' + g.id)).join('')}</div></section>
    <section class="sec"><h2>2 · Number of exercises</h2>
      <div class="seg seg-wrap">${PLAN_SIZES.map(n => `<button data-act="gen-n" data-v="${n}" class="${GEN.n === n ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="small muted" style="margin:12px 0 6px">Cardio</div>
      <div class="chips wrap">${CARDIO_OPTS.map(([v, l]) => chip('gen-cardio', v, l, GEN.cardio === v)).join('')}</div></section>
    <section class="sec"><h2>3 · Equipment you have</h2>
      <div class="pgrid">${equipTiles('gen-eq', 'Everything', GEN.equip.length === ALL_EQ.length, k => GEN.equip.length !== ALL_EQ.length && GEN.equip.includes(k))}</div></section>
    <div id="gen-out">${genOut()}</div>`;
}
const genChanged = () => { GEN.items = null; GEN.name = ''; keepScroll(genView); };

// ---------- stats dashboard ----------
const bars = (rows, max, cls = '') => rows.map(r => `<div class="bar-row ${cls}"><span class="bar-l">${r.label}</span>
  <span class="bar-t"><span style="width:${max ? Math.max(2, (r.v / max) * 100) : 0}%"></span></span><span class="bar-v">${r.text ?? r.v}</span></div>`).join('');
const kShort = k => (k >= 1000 ? `${(k / 1000).toFixed(k >= 10000 ? 0 : 1)}k` : String(Math.round(k / 10) * 10));
const hmin = m => { m = Math.round(m); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${String(m % 60).padStart(2, '0')}` : ''}`; };
const BUCKET_WORD = { day: 'day', week: 'week', month: 'month', year: 'year' };
// Stacked bars per day/week/month: workouts (red) and other activities (blue)
function stackBars(S, wKey, aKey, fmt) {
  const B = S.buckets, max = Math.max(1, ...B.map(b => b[wKey] + b[aKey])), thin = B.length > 12;
  return `<div class="sbars" style="grid-template-columns:repeat(${B.length},minmax(0,1fr))">${B.map((b, i) => {
    const v = b[wKey] + b[aKey];
    const tip = `${b.start === b.end ? fmtDate(b.start) : `${fmtDate(b.start, { day: 'numeric', month: 'short' })} – ${fmtDate(b.end, { day: 'numeric', month: 'short' })}`}: ${fmt(b[wKey])} workouts, ${fmt(b[aKey])} other`;
    return `<div class="sb ${b.now ? 'now' : ''} ${b.future ? 'future' : ''}" title="${esc(tip)}"><div class="tr">
        <b>${v ? fmt(v) : ''}</b><span class="col" style="height:${v ? Math.max(3, (v / max) * 82) : 0}%">${b[aKey] ? `<i class="o" style="flex:${b[aKey]}"></i>` : ''}${b[wKey] ? `<i class="w" style="flex:${b[wKey]}"></i>` : ''}</span></div>
      <small>${thin && i % 2 && !b.now ? '' : b.label}</small></div>`;
  }).join('')}</div>`;
}
const legend = (S, both = S.activities > 0) => both ? `<div class="legend"><span><i class="w"></i>Workouts</span><span><i class="o"></i>Other activities</span></div>` : '';
function statsView() {
  setTop('Progress');
  const period = PERIODS.some(x => x.id === db.profile.statsPeriod) ? db.profile.statsPeriod : '4w';
  const S = stats(period);
  const fd = (d, y) => fmtDate(d, { day: 'numeric', month: 'short', ...(y ? { year: 'numeric' } : {}) });
  const rangeTxt = period === 'week' ? `${fd(S.from)} – ${fd(addDays(S.from, 6), true)}` : `${fd(S.from, S.from.slice(0, 4) !== S.to.slice(0, 4))} – today`;
  const head = `<div class="pseg" role="radiogroup" aria-label="Period">${PERIODS.map(x => `<button role="radio" aria-checked="${x.id === period}" class="${x.id === period ? 'on' : ''}" data-act="stats-period" data-v="${x.id}" aria-label="${x.label}" title="${x.label}">${x.short}</button>`).join('')}</div>
    <div class="small muted range-txt"><b>${PERIODS.find(x => x.id === period).label}</b> · ${rangeTxt}</div>`;
  if (!S.sessions && !S.activeDays) {
    view.innerHTML = head + `<div class="empty">${ICON.spark}<p>Nothing logged in this period yet.<br>Tick off your sets during a workout, or log another activity on a day, and your statistics appear here.</p><a class="btn primary" href="#/day/${today()}">Go to today's workout</a></div>`;
    return;
  }
  const W = BUCKET_WORD[S.unit], A = S.avg;
  const tile = (k, v, sub = '') => `<div class="tile"><span>${k}</span><b>${v}</b>${sub ? `<em>${sub}</em>` : ''}</div>`;
  const tiles = [
    tile('Sessions', S.sessions, A ? `≈ ${A.sessions.toFixed(1)} a week` : S.activities ? `${S.workouts} gym · ${S.activities} other` : 'workouts'),
    tile('Active days', S.activeDays, `of ${S.days} day${S.days === 1 ? '' : 's'}`),
    tile('Week streak', `${S.streak} ${small(ICON.flame, 17)}`, S.streak === 1 ? 'week' : 'weeks in a row'),
    tile('kcal burned', `≈ ${kShort(S.kcal.total)}`, A ? `≈ ${kShort(A.kcal)} a week` : S.sessions ? `≈ ${kShort(S.kcal.total / S.sessions)} a session` : ''),
    tile('Time active', hmin(S.minutes.total), A ? `≈ ${hmin(A.min)} a week` : S.sessions ? `≈ ${hmin(S.minutes.total / S.sessions)} a session` : ''),
    tile('Sets', S.sets, S.volume ? `${kShort(unit() === 'lb' ? S.volume * 2.20462 : S.volume)} ${unit()} lifted` : 'strength'),
  ];
  const avgNote = A ? ` Averages count from ${A.weeks * 7 < S.days ? 'your first session' : 'the start of the period'}${A.weeks < 4 ? `, ${A.weeks.toFixed(1)} weeks so far` : ''}.` : '';
  const sessionsHTML = `<section class="sec"><h2>Sessions per ${W}</h2>${legend(S)}
      ${stackBars(S, 'workouts', 'activities', n => String(n))}
      <div class="small muted chart-note">Workouts${S.activities ? ` (${S.workouts}) and other activities (${S.activities})` : ''}${S.unit === 'week' ? ', by week starting' : ''}.${A ? ` Average ≈ ${A.sessions.toFixed(1)} sessions a week.` : ''}</div></section>`;
  const energyHTML = `<section class="sec"><h2>kcal burned per ${W}</h2>${legend(S, S.kcal.activities > 0)}
      ${stackBars(S, 'kcalW', 'kcalA', kShort)}
      <div class="small muted chart-note">≈ ${fmtKcal(S.kcal.workouts)} in workouts${S.kcal.activities ? ` and ${fmtKcal(S.kcal.activities)} in other activities` : ''}.${A ? ` Average ≈ ${fmtKcal(A.kcal)} a week.` : ''}${avgNote} <button class="link" data-act="kcal-info">How is this estimated?</button></div></section>`;
  const actRows = S.otherActivities.slice(0, 8).map(x => ({ label: x.f ? `${flowEmoji(x.f)} ${esc(flowShort(x.f))}` : `${kindOf(x.a).emoji} ${esc(activityName(x.a))}`, v: x.min, text: `${x.n}× · ${hmin(x.min)} · ≈ ${kShort(x.kcal)} kcal` }));
  const actHTML = actRows.length ? `<section class="sec"><h2>Other activities</h2>${bars(actRows, Math.max(...actRows.map(x => x.v)), 'wide')}</section>` : '';
  const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], maxD = Math.max(1, ...S.weekday);
  const daysHTML = period === 'week' ? '' : `<section class="sec"><h2>Active days by weekday</h2>
      <div class="week-bars dow">${S.weekday.map((n, i) => `<div class="wb"><span style="height:${(n / maxD) * 100}%"></span><b>${n || ''}</b><i>${DOW[i]}</i></div>`).join('')}</div></section>`;
  const b = latestBody(), first = db.body?.length ? db.body.find(x => x.date >= S.from) : null;
  const bodyHTML = b ? `<section class="sec"><h2>Body</h2><div class="tiles">${[['Weight', fmtW(b.weight)], ['Body fat', b.fat != null ? b.fat + '%' : '—'], ['Lean mass', leanMass(b) ? fmtW(leanMass(b)) : '—'], ['In period', first && first !== b ? `${b.weight - first.weight > 0 ? '+' : ''}${disp(b.weight - first.weight)} ${unit()}` : '—']].map(([k, v]) => `<div class="tile"><span>${k}</span><b>${v}</b></div>`).join('')}</div>
      <a class="btn sm" style="margin-top:10px" href="#/me">Body composition details</a></section>` : '';
  let strength = '';
  if (S.workouts) {
    const groupsTrained = S.groups.filter(g => g.sets > 0), maxG = Math.max(1, ...groupsTrained.map(g => g.sets));
    const topMuscles = S.muscles.slice(0, 4).map(x => x.m), nextMuscles = S.muscles.slice(4, 10).map(x => x.m);
    const notTrained = S.groups.filter(g => !g.sets).map(g => g.name);
    strength = `
    ${S.cardio.sessions ? `<section class="sec"><h2>Cardio in workouts</h2><div class="tiles tiles3">${[['Sessions', S.cardio.sessions], ['Minutes', S.cardio.minutes], [distUnit(), S.cardio.dist ? disp(S.cardio.dist) : '—']].map(([k, v]) => `<div class="tile"><span>${k}</span><b>${v}</b></div>`).join('')}</div></section>` : ''}
    ${groupsTrained.length ? `<section class="sec"><h2>Muscle areas</h2>
      ${musclePic(topMuscles, nextMuscles)}
      <div class="legend mus"><span><i class="m1"></i>Most trained</span><span><i class="m2"></i>Also trained</span></div>
      ${bars(groupsTrained.map(g => ({ label: g.name, v: g.sets, text: `${g.sets} set${g.sets === 1 ? '' : 's'}` })), maxG)}
      ${notTrained.length ? `<p class="note">Not trained in this period: ${notTrained.join(', ')}.</p>` : ''}</section>` : ''}
    <section class="sec"><h2>Progression</h2>
      ${S.progress.length ? S.progress.slice(0, 8).map(p => `<a class="prog" href="#/ex/${p.id}">
          <div class="prog-t"><b>${EX[p.id].name}</b><span>${EX[p.id].rec.assist ? `help ${fmtW(p.first)} → ${fmtW(p.last)}` : `${fmtW(p.first)} → ${fmtW(p.last)} · best estimated 1-rep max ${fmtW(p.best)}`}</span></div>
          <div class="prog-spark">${chartSVG(p.points.map(x => ({ y: x.top })), () => '')}</div>
          <span class="prog-ch ${p.change > 0 ? 'up' : p.change < 0 ? 'down' : ''}">${p.change > 0 ? '+' : ''}${Math.round(p.change * 100)}%</span></a>`).join('')
        : `<p class="small muted" style="margin:0">Log the same exercise on two or more days${period === 'week' ? ' (or pick a longer period)' : ''} to see your progress.</p>`}</section>
    ${S.prs.length ? `<section class="sec"><h2>Personal records 🏆</h2>${S.prs.slice(0, 6).map(r => `<div class="hist-item"><span><b>${EX[r.id].name}</b><br><span class="muted small">${fmtDate(r.date)}</span></span><span>${EX[r.id].rec.assist ? 'help ' : ''}${fmtW(r.kg)} <span class="muted small">(was ${fmtW(r.prev)})</span></span></div>`).join('')}</section>` : ''}
    ${S.exercises.length ? `<section class="sec"><h2>Most-used exercises</h2>
      ${bars(S.exercises.slice(0, 8).map(x => ({ label: EX[x.id].name, v: x.sets, text: `${x.sessions}× · ${x.sets} sets` })), Math.max(1, ...S.exercises.map(x => x.sets)), 'wide')}</section>` : ''}`;
  }
  view.innerHTML = head + `
    <div class="tiles tiles3 stat-tiles">${tiles.join('')}</div>
    ${sessionsHTML}
    ${energyHTML}
    ${actHTML}
    ${strength}
    ${daysHTML}
    ${bodyHTML}`;
  drawMuscles();
}

// ---------- profile ----------
const BODY_LABEL = { weight: 'weight', fat: 'body fat %', muscle: 'muscle %', muscleKg: 'muscle mass', skeletal: 'skeletal muscle %', lean: 'lean mass', water: 'water %', bone: 'bone mass', visceral: 'visceral fat', bmi: 'BMI' };
function bodySection() {
  const b = latestBody();
  const importBtns = `<div class="btn-row"><label class="btn ${b ? '' : 'primary'}">Import from screenshot<input type="file" id="scale-shot" accept="image/*" hidden></label>
    <label class="btn">Import CSV file<input type="file" id="scale-import" accept=".csv,text/csv,text/plain" hidden></label>
    <button class="btn" data-act="body-add">${small(ICON.plus)} Add manually</button></div>`;
  if (!b) {
    return `<section class="sec"><h2>Body composition (smart scale)</h2>
      <p class="note" style="margin-top:-4px">Import the report image your scale's app shares (for example Renpho's results screen), a CSV export (Zepp Life / Mi Fit, Renpho, Withings, Fitdays…), or type the values in. With your body-fat and muscle data, recommended weights are based on your lean mass instead of only your bodyweight.</p>
      ${importBtns}</section>`;
  }
  const lean = leanMass(b), eb = effectiveBW(), p = db.profile;
  const muscle = b.muscleKg ? fmtW(b.muscleKg) : b.muscle != null ? `${b.muscle}%` : b.skeletal != null ? `${b.skeletal}%` : '—';
  const tiles = [['Weight', fmtW(b.weight)], ['Body fat', b.fat != null ? `${b.fat}%` : '—'], [b.skeletal != null && !b.muscleKg && b.muscle == null ? 'Skeletal muscle' : 'Muscle', muscle], ['Lean mass', lean ? fmtW(lean) : '—']];
  const extra = [b.water != null && `Water ${b.water}%`, b.visceral != null && `Visceral fat ${b.visceral}`, b.bone != null && `Bone ${fmtW(b.bone)}`, b.bmi != null && `BMI ${b.bmi}`].filter(Boolean).join(' · ');
  const hist = db.body.slice(-20);
  const wPts = hist.map(x => ({ y: x.weight }));
  const fPts = hist.filter(x => x.fat != null).map(x => ({ y: x.fat }));
  const effect = eb.basis === 'lean'
    ? `Recommended weights use <b>${disp(eb.kg)} ${unit()}</b>: your ${disp(eb.lbm)} ${unit()} of lean mass at an average body-fat level, instead of your ${disp(eb.bw)} ${unit()} scale weight.`
    : p.useBody === false ? 'Recommended weights use only your bodyweight.' : 'Your scale data has no body-fat or lean-mass value, so recommendations use your latest weight.';
  return `<section class="sec"><h2>Body composition (smart scale)</h2>
    <div class="small muted" style="margin:-4px 0 8px">Latest: ${fmtDate(b.date)} · ${db.body.length} measurement${db.body.length > 1 ? 's' : ''}</div>
    <div class="tiles">${tiles.map(([k, v]) => `<div class="tile"><span>${k}</span><b>${v}</b></div>`).join('')}</div>
    ${extra ? `<div class="small muted" style="margin-top:8px">${extra}</div>` : ''}
    ${wPts.length > 1 ? `<div class="small muted" style="margin-top:12px">Weight (${unit()})</div>${chartSVG(wPts)}` : ''}
    ${fPts.length > 1 ? `<div class="small muted">Body fat (%)</div>${chartSVG(fPts, v => v.toFixed(1))}` : ''}
    <label class="switch"><input type="checkbox" data-p="useBody" ${p.useBody !== false ? 'checked' : ''}><span>Use body composition for recommended weights</span></label>
    <p class="note">${effect}</p>
    ${importBtns}
    <button class="btn sm ghost danger" style="margin-top:8px" data-act="body-clear">Delete scale data</button></section>`;
}
// What you want for each area: grow, define or keep. Plan my week, the plan generator and the week check use it.
function areaGoalsHTML(p, T) {
  const cur = areasFor(p);
  const same = preset => BODY_AREAS.every(a => (cur[a.id] || 'goal') === (preset[a.id] || 'goal'));
  const sexNote = p.sex === 'f' ? 'glutes & legs' : p.sex === 'm' ? 'upper body' : '';
  return `<div class="field"><label>Your body, area by area</label>
    <span class="note" style="margin:0 0 8px">${Object.values(AREA_LEVELS).map(l => `<b>${l.label}</b>: ${l.short[0].toLowerCase()}${l.short.slice(1)}.`).join('<br>')}</span>
    <div class="chips wrap">${AREA_PRESETS.map(([l, pr], i) => chip('p-area-preset', i, l, same(pr))).join('')}</div>
    <div class="areas">${BODY_AREAS.map(a => {
      const lv = cur[a.id] || 'goal';
      return `<div class="area-row ${lv}">${pickPic('g-' + a.id)}<div class="area-t"><b>${a.name}</b><span>${cap1(areaTargetText(T, a.id))}</span></div>
        <div class="seg">${Object.entries(AREA_LEVELS).map(([k, v]) => `<button data-act="p-area" data-a="${a.id}" data-v="${k}" class="${lv === k ? 'on' : ''}">${v.label}</button>`).join('')}</div></div>`;
    }).join('')}</div>
    ${!p.areas && sexNote ? `<span class="note">Starting point: ${sexNote}, the most common choice for your sex. Change any area to make it your own.</span>` : ''}
    <span class="note">Men and women get the same weekly targets, because they gain muscle at the same rate on the same program; which areas you grow is your choice. Training an area doesn't burn the fat on top of it: definition comes from losing fat overall.</span></div>`;
}
function profileView() {
  const p = db.profile;
  setTop('Profile & settings', { back: true });
  const T = targetsFor(p), mine = goalsOf(p);
  view.innerHTML = `
    <section class="sec" style="margin-top:0"><h2>Your goals</h2>
      <p class="note" style="margin-top:-4px">Pick one or more. The week check and "Plan my week" are built around them.</p>
      <div class="goal-grid">${GOAL_IDS.map(id => `<button class="opt pick ${mine.includes(id) ? 'on' : ''}" aria-pressed="${mine.includes(id)}" data-act="p-goal" data-v="${id}"><span class="pick-ic">${mine.includes(id) ? small(ICON.check, 14) : ''}</span><div><b>${GOALS[id].label}</b><span>${GOALS[id].short}</span></div></button>`).join('')}</div>
      ${mine.length > 1 ? `<div class="fit-note ok">${small(ICON.target, 18)}<span>${mixText(mine)}</span></div>` : ''}
      ${mine.map(id => `<p class="note">${mine.length > 1 ? `<b>${GOALS[id].label}:</b> ` : ''}${GOALS[id].desc}</p>`).join('')}
      <div class="field"><label>Training days</label><div class="chips wrap">${DAY_NAMES.map((d, i) => chip('p-day', i, d, T.days.includes(i))).join('')}</div>
        <span class="note">${T.days.length} day${T.days.length === 1 ? '' : 's'} a week. Days with a rest day between them recover best.</span></div>
      <div class="field"><label>Time per workout</label><div class="seg seg-wrap">${SESSION_MINUTES.map(m => `<button data-act="p-min" data-v="${m}" class="${T.minutes === m ? 'on' : ''}">${m} min</button>`).join('')}</div>
        <span class="note">Including warm-up, rests and stretching.</span></div>
      ${W.studioHTML(p)}
      ${areaGoalsHTML(p, T)}
      <div class="field"><label for="oc">Other cardio (min/week)</label><input id="oc" data-p="otherCardio" type="number" inputmode="numeric" min="0" value="${p.otherCardio || 0}">
        <span class="note">Regular activity you don't log in the app, such as walking to work. Leave out what you add under “Other activities” on a day, or it counts twice.</span></div>
      <a class="btn primary block" href="#/week" style="margin-top:6px">${small(ICON.spark)} Plan my week</a>
    </section>
    <section class="sec"><h2>About you</h2>
      <p class="note" style="margin-top:-4px">Used to estimate starting weights. After your first workout, suggestions come from your own log. <button class="link-btn" data-act="load-info">How weights and reps are chosen</button></p>
      <div class="two">
        <div class="field"><label for="bw">Bodyweight (${p.unit})${latestBody() ? ' · from scale' : ''}</label><input id="bw" data-p="bw" type="number" inputmode="decimal" value="${disp(p.bw)}"></div>
        <div class="field"><label for="sex">Sex</label><select id="sex" data-p="sex">
          <option value="f" ${p.sex === 'f' ? 'selected' : ''}>Female</option><option value="m" ${p.sex === 'm' ? 'selected' : ''}>Male</option>
          <option value="x" ${p.sex === 'x' ? 'selected' : ''}>Prefer not to say</option></select></div>
      </div>
      <div class="two">
        <div class="field"><label for="height">Height (${p.unit === 'lb' ? 'ft, in' : 'cm'})</label><input id="height" data-p="height" ${p.unit === 'lb' ? 'placeholder="5′5″"' : 'type="number" inputmode="decimal" placeholder="e.g. 168"'} value="${p.height ? (p.unit === 'lb' ? fmtHeight(p.height) : showLen(p.height)) : ''}"></div>
        <div class="field"><label for="inleg">Inside leg (${p.unit === 'lb' ? 'in' : 'cm'}), optional</label><input id="inleg" data-p="inleg" type="number" inputmode="decimal" step="any" value="${showLen(p.inleg)}"></div>
      </div>
      <p class="note" style="margin-top:-6px">Used to suggest how to set up machines, cables and benches. Inside leg: without shoes, from the floor to your crotch.</p>
      <div class="field"><label for="born">Year of birth (optional)</label><input id="born" data-p="born" type="number" inputmode="numeric" min="1920" max="2016" placeholder="e.g. 1990" value="${esc(p.born || '')}">
        <span class="note">Makes starting weights a little lighter after 35, and more careful after a break from 65.</span></div>
      <div class="field"><label for="level">Your experience level</label><select id="level" data-p="level">
        <option value="beginner" ${p.level === 'beginner' ? 'selected' : ''}>Beginner (under 1 year of regular training)</option>
        <option value="intermediate" ${p.level === 'intermediate' ? 'selected' : ''}>Intermediate (1–3 years)</option>
        <option value="advanced" ${p.level === 'advanced' ? 'selected' : ''}>Advanced (3+ years)</option></select>
        <span class="note">Sets your starting weights. Exercises that are harder to learn than this are marked, and generated plans and swaps leave them out.</span></div>
      <div class="field"><label>Units</label><div class="seg"><button data-act="unit" data-v="kg" class="${p.unit === 'kg' ? 'on' : ''}">kg</button><button data-act="unit" data-v="lb" class="${p.unit === 'lb' ? 'on' : ''}">lb</button></div></div>
    </section>
    ${bodySection()}
    <section class="sec"><h2>During the workout</h2>
      <button class="opt" style="margin:0" data-act="rest-info"><span class="ic">${ICON.clock}</span><div><b>Rest countdown: ${p.rest === false ? 'off' : 'on'}</b><span>Times, colours and sound</span></div></button></section>
    <section class="sec"><h2>Appearance</h2>
      <div class="seg theme-seg" role="radiogroup" aria-label="Theme">${[['system', ICON.monitor, 'System'], ['light', ICON.sun, 'Light'], ['dark', ICON.moon, 'Dark']].map(([v, ic, l]) => `<button role="radio" aria-checked="${(p.theme || 'system') === v}" class="${(p.theme || 'system') === v ? 'on' : ''}" data-act="theme" data-v="${v}">${small(ic, 16)} ${l}</button>`).join('')}</div>
      <p class="note">System follows your phone's light or dark mode. Exercise pictures keep their dark background in both.</p></section>
    <section class="sec"><h2>Your data</h2>
      <p class="note" style="margin-top:-4px">Everything is stored only on this phone. Export a backup now and then so you don't lose your log if you clear the browser or switch phones.</p>
      <div class="btn-row"><button class="btn" data-act="export">Export backup</button>
        <label class="btn">Import backup<input type="file" id="import" accept="application/json,.json" hidden></label></div>
      <p class="small muted" style="margin-bottom:0">${Object.keys(db.sessions).length} workout days · ${db.templates.length} custom plans · ${(db.body || []).length} scale measurements</p>
    </section>
    ${pendingInstall ? `<section class="sec"><h2>Install</h2><p class="note" style="margin-top:-4px">Add Gym Atlas to your home screen so it opens like a normal app and works offline.</p><button class="btn primary" data-act="install">Install app</button></section>` : ''}
    <section class="sec"><h2>Good to know</h2><p class="small muted" style="margin:0">Recommended weights are starting estimates, not prescriptions. Warm up, use a weight you can control with good form, and stop if something hurts.</p></section>
    <button class="btn danger block" style="margin-top:14px" data-act="reset">Delete all my data</button>
    <p class="copyright">Gym Atlas © 2026 Marina Orenga. All rights reserved.</p>`;
}
function scaleImportSheet(res) {
  if (res.error) {
    sheet(`${sheetHead('Could not read the file')}<div class="sheet-body"><p>${esc(res.error)}</p>
      ${res.headers ? `<p class="small muted">First line of the file: ${esc(res.headers.slice(0, 300))}</p>` : ''}
      <p class="small muted">Export the measurements from your scale's app as a CSV file with at least a date and a weight column, or add measurements manually.</p></div>`);
    return;
  }
  const e = res.entries, last = e[e.length - 1];
  sheet(`${sheetHead('Import scale data')}<div class="sheet-body">
      <p><b>${e.length} measurement${e.length > 1 ? 's' : ''}</b> from ${fmtDate(e[0].date)} to ${fmtDate(last.date)}.</p>
      <p class="small muted">Found: ${res.fields.map(f => BODY_LABEL[f] || f).join(', ')}.</p>
      <div class="tiles">${[['Weight', fmtW(last.weight)], ['Body fat', last.fat != null ? last.fat + '%' : '—'], ['Muscle', last.muscleKg ? fmtW(last.muscleKg) : last.muscle != null ? last.muscle + '%' : '—'], ['Lean mass', leanMass(last) ? fmtW(leanMass(last)) : '—']].map(([k, v]) => `<div class="tile"><span>${k}</span><b>${v}</b></div>`).join('')}</div>
      <p class="note">Latest values (${fmtDate(last.date)}). Measurements on dates you already have are updated.</p></div>
    <div class="sheet-foot"><button class="btn primary block" data-s="ok">Import</button></div>`, (el, close) => {
    el.querySelector('[data-s="ok"]').addEventListener('click', () => { addBody(e); close(); toast('Scale data imported'); profileView(); });
  });
}
// pre: values read from a screenshot (kg); the form shows them for checking before saving.
function bodyAddSheet(pre = null) {
  // masses keep two decimals in kg (64.15), converted for lb
  const val = (k, mass) => (pre?.[k] == null ? '' : !mass ? pre[k] : unit() === 'kg' ? pre[k] : disp(pre[k]));
  const found = pre ? Object.keys(pre).filter(k => k !== 'date').length : 0;
  sheet(`${sheetHead(pre ? 'Check the values' : 'Add a measurement')}<div class="sheet-body">
      ${pre ? `<p class="note" style="margin-top:0">${found ? `Read ${found} values from the screenshot. Check them against the image and correct anything that was misread.` : 'No values could be read from that image. Type them in below.'}</p>` : ''}
      <div class="field"><label>Date${pre && !pre.date ? ' <span style="color:var(--accent)">· not found in the image, set the day you weighed in</span>' : ''}</label>
        <input type="date" data-b="date" value="${pre?.date || today()}" ${pre && !pre.date ? 'style="border-color:var(--accent)"' : ''}></div>
      <div class="two"><div class="field"><label>Weight (${unit()})</label><input data-b="weight" type="number" inputmode="decimal" value="${pre ? val('weight', 1) : disp(db.profile.bw)}"></div>
      <div class="field"><label>Body fat (%)</label><input data-b="fat" type="number" inputmode="decimal" placeholder="optional" value="${val('fat')}"></div></div>
      <div class="two"><div class="field"><label>Fat-free mass (${unit()})</label><input data-b="lean" type="number" inputmode="decimal" placeholder="optional" value="${val('lean', 1)}"></div>
      <div class="field"><label>Muscle mass (${unit()})</label><input data-b="muscleKg" type="number" inputmode="decimal" placeholder="optional" value="${val('muscleKg', 1)}"></div></div>
      <div class="two"><div class="field"><label>Water (%)</label><input data-b="water" type="number" inputmode="decimal" placeholder="optional" value="${val('water')}"></div>
      <div class="field"><label>Visceral fat</label><input data-b="visceral" type="number" inputmode="decimal" placeholder="optional" value="${val('visceral')}"></div></div>
      <p class="note">Body fat % or fat-free mass is what personalizes the recommended weights.</p></div>
    <div class="sheet-foot"><button class="btn primary block" data-s="ok">Save</button></div>`, (el, close) => {
    el.querySelector('[data-s="ok"]').addEventListener('click', () => {
      const v = k => parseNum(el.querySelector(`[data-b="${k}"]`).value);
      const date = el.querySelector('[data-b="date"]').value, weight = toKg(v('weight'));
      if (!date || !weight) { toast('Enter a date and a weight'); return; }
      // extra values from a screenshot that the form doesn't show (skeletal muscle, bone, BMI...)
      const e = { ...(pre ? Object.fromEntries(['muscle', 'skeletal', 'bone', 'bmi'].filter(k => pre[k] != null).map(k => [k, pre[k]])) : {}), date, weight };
      if (v('fat') != null) e.fat = v('fat');
      if (v('lean') != null) e.lean = toKg(v('lean'));
      if (v('muscleKg') != null) e.muscleKg = toKg(v('muscleKg'));
      if (v('water') != null) e.water = v('water');
      if (v('visceral') != null) e.visceral = v('visceral');
      addBody([e]); close(); toast('Measurement saved'); profileView();
    });
  });
}

async function readScreenshot(file) {
  let pct = null;
  const close = sheet(`${sheetHead('Reading your screenshot')}<div class="sheet-body">
      <p>Reading the values from the image on this phone. The first time, the text reader is downloaded (a few MB), so it can take a little longer.</p>
      <div class="progress"><span data-s="bar"></span></div><p class="small muted" data-s="pct">Starting…</p></div>`, el => {
    pct = p => { el.querySelector('[data-s="bar"]').style.width = `${Math.round(p * 100)}%`; el.querySelector('[data-s="pct"]').textContent = `${Math.round(p * 100)}%`; };
  });
  try {
    const found = await readReport(file, p => pct?.(p));
    close();
    bodyAddSheet(found);
  } catch (err) {
    close();
    toast(esc(err.message || 'Could not read that image'));
  }
}

// ---------- sheets ----------
function pickExercises(title, onDone, existing = []) {
  const sel = [];
  const st = { q: '', g: 'all' };
  sheet(`${sheetHead(title)}
    <div class="sheet-body"><input class="search" data-s="q" type="search" placeholder="Search" autocomplete="off">
      <div class="chips prow" data-s="chips" style="margin:8px -14px 4px"></div><div data-s="list"></div></div>
    <div class="sheet-foot"><button class="btn primary block" data-s="done" disabled>Add exercises</button></div>`, (el, close) => {
    const list = el.querySelector('[data-s="list"]'), done = el.querySelector('[data-s="done"]');
    const chipsEl = el.querySelector('[data-s="chips"]');
    const draw = () => {
      const side = chipsEl.scrollLeft;
      chipsEl.innerHTML = [['all', 'All'], ...GROUPS.map(g => [g.id, g.name])].map(([v, l]) => `<button class="pchoice ${st.g === v ? 'on' : ''}" aria-pressed="${st.g === v}" data-g="${v}">${pickPic('g-' + v)}<span class="plabel">${l}</span></button>`).join('');
      chipsEl.scrollLeft = side;
      const items = EXERCISES.filter(e => matchQ(e, st.q) && (st.g === 'all' || e.pri.some(m => MUSCLES[m].group === st.g)));
      list.innerHTML = items.map(e => `<div class="pick ${sel.includes(e.id) ? 'on' : ''} ${existing.includes(e.id) ? 'in' : ''}" data-id="${e.id}"><div class="fig-box">${thumb(e)}</div>
        <div class="t"><b>${e.name}${levelBadge(e.id)}</b><span>${existing.includes(e.id) ? '<em>Already in the plan</em> · ' : ''}${musclesOf(e.pri)} · ${e.eq.map(q => EQUIP[q]).join(', ')}</span></div><span class="box"></span></div>`).join('') || '<div class="empty small">No match</div>';
      done.disabled = !sel.length;
      done.textContent = sel.length ? `Add ${sel.length} exercise${sel.length > 1 ? 's' : ''}` : 'Add exercises';
    };
    const qIn = el.querySelector('[data-s="q"]');
    qIn.addEventListener('input', e => { st.q = e.target.value; draw(); });
    setTimeout(() => qIn.focus(), 60);
    el.addEventListener('click', e => {
      const c = e.target.closest('[data-g]');
      if (c) { st.g = c.dataset.g; draw(); return; }
      const p = e.target.closest('.pick');
      if (p && p.classList.contains('in')) return;
      if (p) {
        const i = sel.indexOf(p.dataset.id);
        i < 0 ? sel.push(p.dataset.id) : sel.splice(i, 1);
        draw();
      }
      if (e.target.closest('[data-s="done"]') && sel.length) { close(); onDone(sel); }
    });
    draw();
  });
}
// Swap an exercise of a workout in the calendar, also halfway: the sets you did stay in the log and the rest go to the new one
function swapItem(date, i) {
  const s = getSession(date), it = s?.items[i];
  if (!it || it.ch) return;
  const left = it.sets.filter(x => !x.done).length, did = it.sets.length - left;
  const later = Object.keys(db.sessions).filter(d => d > date && d >= today() && !db.sessions[d].done && db.sessions[d].items.some(x => x.ex === it.ex && !x.ch && !x.sets.some(y => y.done))).sort();
  // the minutes of cardio stay, and so do the reps when you chose to keep your own
  const make = (o, x, d, n) => {
    const keep = o.ex === x.ex || isCardio(o.ex) || (db.sessions[d].ownReps && !isTimed(x.reps) && !isTimed(EX[o.ex].reps));
    return newItem(o.ex, n, keep ? x.reps : goalShape(o.ex, o.focus, d).reps, o.focus);
  };
  swapSheet(it, s.items.map(x => x.ex), (o, all) => {
    const days = [date, ...(all ? later : [])], was = days.map(d => [d, JSON.stringify(db.sessions[d].items)]);
    const shut = () => { for (const k of [...OPEN_SETS]) if (k.startsWith(date + '|')) OPEN_SETS.delete(k); };
    const show = () => { save(); restSync(); if (location.hash.startsWith('#/day/') && days.includes(curDate)) keepScroll(() => dayView(curDate)); };
    const repl = make(o, it, date, left);
    if (did) { it.sets = it.sets.filter(x => x.done); s.items.splice(i + 1, 0, repl); } else s.items[i] = repl;
    let n = 0;
    for (const d of days.slice(1)) {
      const L = db.sessions[d].items, k = L.findIndex(x => x.ex === it.ex && !x.ch && !x.sets.some(y => y.done));
      if (o.ex !== it.ex && L.some(x => x.ex === o.ex)) continue;
      L[k] = make(o, L[k], d, L[k].sets.length); n++;
    }
    shut(); show();
    toast(`Swapped for ${EX[o.ex].name}${n ? `, also in ${n} later workout${n > 1 ? 's' : ''}` : ''}`, ['Undo', () => { for (const [d, x] of was) if (db.sessions[d]) db.sessions[d].items = JSON.parse(x); shut(); show(); }]);
  }, {
    note: did ? `You did ${did} of ${it.sets.length} sets. ${did > 1 ? 'They stay' : 'It stays'} in your log, and the ${left > 1 ? `other ${left} sets go` : 'last set goes'} to the new exercise.` : '',
    later: later.length,
    aim: o => { if (isCardio(o.ex)) return ''; const x = make(o, it, date, left), d = itemDefaults(date, x), a = aimFor(x, d); return a ? `${a.kg ? `${fmtW(a.kg)} × ` : ''}${a.reps ? repsText(a.reps) + (isTimed(x.reps) ? ' s' : '') : esc(a.range)}${a.kg || isTimed(x.reps) || (!a.reps && /[a-z]/.test(a.range)) ? '' : ' reps'}` : ''; },
  });
}
// The equipment that decides whether you can do an exercise right now (a bench or a box comes along anyway)
const eqKinds = e => { const k = e.eq.filter(q => q !== 'bench' && q !== 'box'); return k.length ? k : e.eq; };
// Swaps: the same movement first, then other exercises for the same muscles, with a filter by equipment
function altList(it, exclude, row) {
  const alts = alternatives(it, exclude, userLevel()), same = alts.filter(o => o.same), other = alts.filter(o => !o.same);
  const kinds = [...new Set(alts.flatMap(o => eqKinds(EX[o.ex])))].sort((a, b) => Object.keys(EQUIP).indexOf(a) - Object.keys(EQUIP).indexOf(b));
  const list = (title, l) => (l.length ? `<div class="sw-list"><div class="small muted sw-h">${title}</div>${l.map(o => row(o)).join('')}</div>` : '');
  return `${kinds.length > 1 ? `<div class="chips sw-eq" role="group" aria-label="Equipment"><button class="chip on" data-eqf="">Any equipment</button>${kinds.map(k => `<button class="chip" data-eqf="${k}">${esc(EQUIP[k])}</button>`).join('')}</div>` : ''}
    ${list(`Same movement${patternName(it.ex) ? `: ${patternName(it.ex).toLowerCase()}` : ''}`, same)}${list(same.length ? 'Other exercises for the same muscles' : 'Works the same muscles', other)}
    <p class="small muted sw-none" hidden>Nothing with this equipment. Pick another filter.</p>`;
}
function swapSheet(it, exclude, onPick, { note = '', later = 0, aim = null } = {}) {
  const row = (o, cls = '') => {
    const e = EX[o.ex], d = withFocus(e, o.focus);
    return `<div class="pick ${cls}" ${cls ? '' : `data-ex="${o.ex}" data-fo="${o.focus}" data-eq="${eqKinds(e).join(' ')}"`}><div class="fig-box">${thumb(d)}</div>
      <div class="t"><b>${e.name}${o.focus ? ` · <span class="ftag">${esc(focusLabel(e, o.focus))}</span>` : ''}${W.mark(o.ex)}${levelBadge(o.ex)}</b><span>${musclesOf(d.pri)} · ${e.eq.map(q => EQUIP[q]).join(', ')}</span>${aim && !cls && aim(o) ? `<span class="sw-aim">Aim: <b>${aim(o)}</b></span>` : ''}</div></div>`;
  };
  sheet(`${sheetHead('Swap exercise')}<div class="sheet-body">
      <div class="small muted">Replacing</div>${row(it, 'cur')}${note ? `<p class="note">${note}</p>` : ''}
      ${later ? `<label class="sw-row"><span>Also in ${later > 1 ? `the ${later} later workouts that have it` : 'the later workout that has it'}</span><input type="checkbox" data-later></label>` : ''}
      ${likeOf(it.ex) < 0 ? '' : `<button class="btn block sm" data-no>${small(ICON.ban, 15)} Never suggest this one again</button>`}
      ${altList(it, exclude, row)}</div>`, (el, close) => {
    el.addEventListener('click', e => {
      const f = e.target.closest('[data-eqf]');
      if (f) {
        el.querySelectorAll('[data-eqf]').forEach(c => c.classList.toggle('on', c === f));
        el.querySelectorAll('.sw-list [data-ex]').forEach(r => { r.hidden = f.dataset.eqf !== '' && !r.dataset.eq.split(' ').includes(f.dataset.eqf); });
        el.querySelectorAll('.sw-list').forEach(l => { l.hidden = ![...l.querySelectorAll('[data-ex]')].some(r => !r.hidden); });
        el.querySelector('.sw-none').hidden = !!el.querySelector('.sw-list:not([hidden])');
        return;
      }
      const p = e.target.closest('[data-ex]'), no = e.target.closest('[data-no]');
      if (no) { W.like(it.ex, -1); no.remove(); }
      if (p) { const all = !!el.querySelector('[data-later]')?.checked; close(); onPick({ ex: p.dataset.ex, focus: p.dataset.fo || '' }, all); }
    });
  });
}
function pickDate(title, onDone) {
  const t = today();
  const quick = [0, 1, 2, 3, 4, 5, 6].map(n => addDays(t, n));
  sheet(`${sheetHead(title)}<div class="sheet-body">
      <div class="chips" style="margin:0 -14px 12px">${quick.map((d, i) => `<button class="chip" data-d="${d}">${i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : fmtDate(d, { weekday: 'short', day: 'numeric' })}</button>`).join('')}</div>
      <div class="field"><label>Or pick a date</label><input type="date" data-s="date" value="${t}"></div></div>
    <div class="sheet-foot"><button class="btn primary block" data-s="ok">Choose date</button></div>`, (el, close) => {
    el.addEventListener('click', e => {
      const c = e.target.closest('[data-d]');
      if (c) { close(); onDone(c.dataset.d); }
      if (e.target.closest('[data-s="ok"]')) { const v = el.querySelector('[data-s="date"]').value; if (v) { close(); onDone(v); } }
    });
  });
}
function choosePlan(date) {
  const s = getSession(date);
  const has = s && s.items.length;
  const list = allTemplates();
  sheet(`${sheetHead('Load a plan')}<div class="sheet-body">
      ${has ? `<div class="seg" style="margin-bottom:12px"><button class="on" data-mode="replace">Replace this day</button><button data-mode="append">Add to this day</button></div>` : ''}
      ${list.map(t => `<button class="opt" data-id="${t.id}"><div><b>${esc(t.name)}</b><span>${t.items.length} exercises · ${t.items.slice(0, 4).map(i => EX[i.ex]?.name).filter(Boolean).join(', ')}${t.items.length > 4 ? '…' : ''}</span></div></button>`).join('')}
      <a class="btn block ghost" href="#/plans" data-s="close">Manage plans</a></div>`, (el, close) => {
    let mode = 'replace';
    el.addEventListener('click', e => {
      const m = e.target.closest('[data-mode]');
      if (m) { mode = m.dataset.mode; el.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('on', b === m)); return; }
      const o = e.target.closest('.opt');
      if (o) { applyTemplate(date, getTemplate(o.dataset.id), mode === 'replace'); close(); if (location.hash === '#/day/' + date) { dayView(date); window.scrollTo(0, 0); } else location.hash = '#/day/' + date; }
    });
  });
}
function schedule(t, d) {
  const s = getSession(d);
  const replace = !(s && s.items.length) || confirm(`${fmtDate(d)} already has a workout. Replace it? (Cancel adds these exercises to it instead.)`);
  applyTemplate(d, t, replace);
  location.hash = `#/day/${d}`;
}

// ---------- actions ----------
const curItem = b => Number(b.closest('.item')?.dataset.idx);
const ACT = {
  // the arrow at the top: one step back when that is where it leads, otherwise straight to the parent screen
  back(b) {
    if (follow && location.hash.startsWith('#/day/')) { ACT['cf-close'](); return; }
    const to = b.dataset.to;
    if (NAV.depth > 0 && (!to || NAV.stack[NAV.depth - 1] === to)) window.history.back();
    else navReplace(to || '#/today');
  },
  'lib-group'(b) { LS.group = b.dataset.v; LS.sub = 'all'; renderChips(); renderList(); },
  'lib-sub'(b) { LS.sub = b.dataset.v; renderChips(); renderList(); },
  'lib-equip'(b) {
    const k = b.dataset.v, i = LS.equip.indexOf(k);
    if (k === 'all') LS.equip = [];
    else i < 0 ? LS.equip.push(k) : LS.equip.splice(i, 1);
    renderChips(); renderList();
  },
  'lib-like'(b) { LS.like = Number(b.dataset.v); renderChips(); renderList(); },
  'lib-clear'() { LS.like = 0; LS.group = 'all'; LS.sub = 'all'; LS.equip = []; LS.q = ''; libraryView(); },
  'anim-toggle'(b) {
    if (!anim) return;
    if (anim.playing) { anim.pause(); setPlayIcon(false); }
    else { anim.play(); setPlayIcon(true); $('#anim-seg').querySelectorAll('button').forEach(x => x.classList.remove('on')); }
  },
  'anim-slow'(b) { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); anim?.speed(on ? 0.5 : 1); },
  'hero-grow'() { $('.hero').classList.toggle('big'); $('.hero').scrollIntoView({ block: 'nearest' }); },
  'cam-view'(b) { anim?.look(Number(b.dataset.v)); document.querySelectorAll('[data-act="cam-view"]').forEach(x => x.classList.toggle('on', x === b)); },
  'cam-zoom'(b) { anim?.zoom(Number(b.dataset.v)); },
  handles(b) { handlesSheet(EX[b.dataset.id], b.dataset.v); },
  // the hands up close on the 3D figure, from the "How to hold it" section
  'hold-3d'() {
    const [, , id, fid] = location.hash.split('/'), h = holdFor(id, fid);
    if (!h || !anim) return;
    anim.focus('grip', closeProps(h.key), h.view[4]);
    anim.look(h.view[1], h.view[2]);
    document.querySelectorAll('[data-act="cam-view"]').forEach(x => x.classList.remove('on'));
    $('.hero').scrollIntoView({ block: 'start', behavior: 'smooth' });
  },
  'form-big'(b) { b.classList.toggle('big'); },
  jump(b) { document.getElementById(b.dataset.to)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  'anim-show'(b) {
    anim?.show(Number(b.dataset.k));
    setPlayIcon(false);
    $('#anim-seg').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  },
  focus(b) {
    const { id, v } = b.dataset;
    NAV.stack[NAV.depth] = exHref(id, v);
    window.history.replaceState({ d: NAV.depth }, '', exHref(id, v));
    navSave();
    lastHash = location.hash;
    anim?.stop();
    const L = linked(id);
    if (L) { L.save(v); toast(`Saved in ${esc(L.name)}`); }
    keepScroll(() => exerciseView(id, v));
  },
  'add-ex'(b) {
    const id = b.dataset.id, f = b.dataset.focus || '';
    pickDate(`Add ${EX[id].name} to…`, d => {
      const s = ensureSession(d, 'Workout');
      const g = goalShape(id, f, d);
      s.items.push(newItem(id, g.sets, g.reps, f));
      s.done = false;
      save();
      toast(`Added to ${fmtDate(d)}`, ['Open', `#/day/${d}`]);
    });
  },
  'cal-move'(b) {
    const m = calMonth || today().slice(0, 7);
    const [y, mo] = m.split('-').map(Number);
    calMonth = iso(new Date(y, mo - 1 + Number(b.dataset.v), 1)).slice(0, 7);
    calendarView();
  },
  'load-plan'(b) { choosePlan(b?.dataset.date || curDate); },
  'gen-for-day'() { GEN.forDate = curDate; location.hash = '#/gen'; },
  'pick-ex'() {
    const already = (getSession(curDate)?.items || []).map(i => i.ex);
    pickExercises('Add exercises', ids => {
      const s = ensureSession(curDate, 'Custom workout');
      for (const id of ids) { const g = goalShape(id, '', curDate); s.items.push(newItem(id, g.sets, g.reps)); }
      s.done = false;
      save(); dayView(curDate);
    }, already);
  },
  // A circuit at the end of this workout (and of other workouts, ticked in the list)
  'circ-add'() {
    const later = Array.from({ length: 21 }, (_, n) => addDays(today(), n)).filter(d => d !== curDate && getSession(d)?.items.length && !getSession(d).done && !setsDone(getSession(d)));
    const names = c => c.items.map(([id, r]) => `${EX[id].name} ${r}`).join(' · ');
    sheet(`${sheetHead('Add a circuit')}<div class="sheet-body">
      <p class="note" style="margin-top:0">A circuit is a round of exercises, one set each with only a short break to change, then a rest and the next round. It goes at the end of the workout.</p>
      ${CIRCUITS.map(c => `<button class="opt" data-circ="${c.id}"><span class="ic">${ICON.repeat}</span><div><b>${esc(c.name)} · ${c.rounds} rounds · about ${Math.round(circuitTime(circuitItems(c, newItem))[0])} min</b><span style="display:block">${esc(c.sub)}</span><span class="small muted" style="display:block;margin-top:2px">${esc(names(c))}</span></div></button>`).join('')}
      <button class="opt" data-circ="own"><span class="ic">${ICON.plus}</span><div><b>Make my own</b><span>Pick the exercises, 3 rounds to start</span></div></button>
      ${later.length ? `<h4 style="margin:14px 0 6px">Also add it to</h4>${later.map(d => `<label class="sw-row"><span>${fmtDate(d)} · ${esc(getSession(d).name)}</span><input type="checkbox" data-also="${d}"></label>`).join('')}` : ''}</div>`, (el, close) => {
      el.addEventListener('click', e => {
        const o = e.target.closest('[data-circ]');
        if (!o) return;
        const days = [curDate, ...[...el.querySelectorAll('[data-also]:checked')].map(x => x.dataset.also)];
        const put = make => { for (const d of days) { const s = ensureSession(d, 'Custom workout'); s.items.push(...make()); s.done = false; } save(); dayView(curDate); toast(days.length > 1 ? `Added to ${days.length} workouts` : 'Circuit added at the end'); };
        close();
        if (o.dataset.circ === 'own') pickExercises('Exercises for the circuit', ids => { if (ids.length) put(() => ownCircuit(ids, newItem)); });
        else put(() => circuitItems(CIRCUIT[o.dataset.circ], newItem));
      });
    });
  },
  'cf-open'(b) { follow = { date: curDate, id: b.dataset.id }; dayView(curDate); window.scrollTo(0, 0); },
  'cf-close'() { const id = follow?.id; follow = null; dayView(curDate); const k = members(getSession(curDate).items, id)[0]; view.querySelector(`.item[data-idx="${k}"]`)?.scrollIntoView({ block: 'start' }); },
  'cf-tick'(b) {
    const s = getSession(curDate), i = Number(b.dataset.i), j = Number(b.dataset.j), it = s.items[i], x = it?.sets[j];
    if (!x) return;
    if (x.done) { x.done = false; if (s.done) s.done = false; save(); syncCh(); if (restNow()?.i === i) stopRest(); keepScroll(() => dayView(curDate)); return; }
    if (isHold(it.reps || EX[it.ex].reps) && j === it.sets.findIndex(y => !y.done)) { holdSet(curDate, i); return; }      // a hold: its timer first
    tickSet(curDate, i, j);
  },
  // weight and reps for the rounds still to do
  'cf-ex'(b) {
    const s = getSession(curDate), i = Number(b.dataset.i), it = s.items[i], ex = EX[it.ex], d = itemDefaults(curDate, it), x = it.sets.find(y => !y.done) || it.sets[0], hold = isHold(it.reps || ex.reps);
    const w = x.w ?? d.w, r = x.r ?? d.r;
    sheet(`${sheetHead(esc(ex.name))}<div class="sheet-body">
      <p class="note" style="margin-top:0">For the rounds still to do. Each round: ${esc(it.reps)}.</p>
      ${d.cardio ? '' : `<div class="field"><label for="cf-w">${d.bw ? `Extra weight (${unit()})` : `Weight (${unit()})`}</label><input id="cf-w" type="number" inputmode="decimal" step="any" min="0" value="${w == null ? '' : disp(w)}"></div>`}
      <div class="field"><label for="cf-r">${hold ? 'Seconds' : 'Reps'}</label><input id="cf-r" type="number" inputmode="numeric" min="0" value="${r ?? ''}"></div>
      <button class="btn primary block" data-s="ok">Save</button>
      <a class="btn block" style="margin-top:8px" href="${exHref(ex.id, it.focus)}">${small(ICON.info, 16)} How to do it</a></div>`, (el, close) => {
      el.querySelector('[data-s="ok"]').addEventListener('click', () => {
        const wv = el.querySelector('#cf-w')?.value, rv = el.querySelector('#cf-r').value;
        for (const y of it.sets) if (!y.done) { if (wv != null && wv !== '') y.w = toKg(wv); if (rv !== '') y.r = Math.round(Number(rv)); }
        save(); close(); keepScroll(() => dayView(curDate));
      });
    });
  },
  'circ-go'(b) { view.querySelector(`.item[data-idx="${b.dataset.i}"]`)?.scrollIntoView({ block: 'start', behavior: 'smooth' }); },
  'move-item'(b) { moveSheet2(curItem(b), false); },
  'circ-round'(b) {
    const s = getSession(curDate), c = s.items[curItem(b)].circ, L = members(s.items, c.id), v = Number(b.dataset.v);
    for (const k of L) {
      const sets = s.items[k].sets;
      if (v > 0) { const p = sets[sets.length - 1]; sets.push({ w: p?.w ?? null, r: p?.r ?? null, done: false }); }
      else if (sets.length > 1 && !sets[sets.length - 1].done) sets.pop();
    }
    s.done = false; save(); keepScroll(() => dayView(curDate));
  },
  'circ-menu'(b) {
    const s = getSession(curDate), c = s.items[curItem(b)].circ, L = () => members(s.items, c.id);
    sheet(`${sheetHead(esc(c.name))}<div class="sheet-body menu">
      <label class="sw-row"><span>Rest after each round</span><select data-crest>${[30, 45, 60, 75, 90, 120].map(v => `<option value="${v}" ${v === (c.rest || 60) ? 'selected' : ''}>${v} s</option>`).join('')}</select></label>
      <button class="opt" data-c="add"><span class="ic">${ICON.plus}</span><div><b>Add an exercise</b><span>At the end of each round</span></div></button>
      <button class="opt" data-c="move"><span class="ic">${ICON.updown}</span><div><b>Move the circuit</b><span>Up, down, to the start or the end of the workout</span></div></button>
      <button class="opt" data-c="split"><span class="ic">${ICON.swap}</span><div><b>Do them one by one</b><span>All sets of each exercise, with the usual rests</span></div></button>
      <button class="opt" data-c="rm"><span class="ic">${ICON.trash}</span><div><b>Remove the circuit</b><span>Takes its exercises out of this workout</span></div></button></div>`, (el, close) => {
      el.querySelector('[data-crest]').addEventListener('change', e => { for (const k of L()) s.items[k].circ.rest = Number(e.target.value); c.rest = Number(e.target.value); save(); keepScroll(() => dayView(curDate)); });
      el.addEventListener('click', e => {
        const o = e.target.closest('[data-c]');
        if (!o) return;
        close();
        if (o.dataset.c === 'move') { moveSheet2(L()[0], true); return; }
        if (o.dataset.c === 'add') pickExercises(`Add to ${esc(c.name)}`, ids => {
          const at = L().pop() + 1, n = s.items[at - 1].sets.length;
          s.items.splice(at, 0, ...ids.map(id => ({ ...newItem(id, n), circ: { ...c } })));
          save(); keepScroll(() => dayView(curDate));
        });
        else if (o.dataset.c === 'split') { for (const k of L()) delete s.items[k].circ; save(); keepScroll(() => dayView(curDate)); }
        else if (confirm(`Remove ${c.name} from this day?`)) {
          s.items = s.items.filter(it => it.circ?.id !== c.id);
          if (!s.items.length) delete db.sessions[curDate];
          save(); keepScroll(() => dayView(curDate));
        }
      });
    });
  },
  'set-done'(b) {
    const idx = curItem(b), row = b.closest('.set-row'), i = Number(row.dataset.i);
    const it = getSession(curDate).items[idx], set = it.sets[i];
    if (set.done) set.done = false;
    else markSetDone(curDate, it, i, row);
    row.classList.toggle('done', set.done);
    row.querySelectorAll('input').forEach(x => x.classList.remove('dflt'));
    save();
    syncCh(); refreshItem(idx);
    if (set.done) { restAfter(curDate, idx); checkComplete(); }
    else if (restNow()?.i === idx) stopRest();
  },
  'next-set'(b) { const i = curItem(b), it = getSession(curDate).items[i]; tickSet(curDate, i, it.sets.findIndex(s => !s.done)); },
  'rest-set'() { const R = restNow(), n = R && nextSet(R); if (n) R.ch ? X.setCount(R.ch, n.i, n.j + 1) : tickSet(R.date, n.i, n.j); },
  'rest-add'(b) { restAdd(Number(b.dataset.v)); },
  'rest-go'() { restGo(); },
  'hold-set'(b) { holdSet(curDate, curItem(b)); },
  'hold-done'() { holdDone(); },
  'hold-cancel'() { stopHold(); },
  'rest-stop'() { stopRest(); },
  'rest-info'() { restInfo(sheet, sheetHead); },
  'bar-info'(b) { barSheet(EX[b.dataset.id], Number(b.dataset.kg)); },
  'all-done'(b) {
    const el = b.closest('.item'), idx = curItem(b), it = getSession(curDate).items[idx];
    const allDone = it.sets.every(s => s.done);
    const all = el.querySelector('.set-row.all');
    it.sets.forEach((s, i) => {
      if (allDone) { s.done = false; return; }
      // expanded: take each set's own row; collapsed: the shared row holds the values for every set
      markSetDone(curDate, it, i, el.querySelector(`.set-row[data-i="${i}"]`) || all);
    });
    save(); syncCh(); refreshItem(idx);
    if (!allDone) { restAfter(curDate, idx); checkComplete(); }
    else if (restNow()?.i === idx) stopRest();
  },
  'routine-toggle'(b) {
    ROUTINE_OPEN[b.dataset.kind + '|' + curDate] = b.getAttribute('aria-expanded') !== 'true';
    keepScroll(() => dayView(curDate));
  },
  'routine-check'(b) {
    const s = getSession(curDate);
    s.routine = s.routine || {};
    const done = s.routine[b.dataset.kind] = s.routine[b.dataset.kind] || {};
    done[b.dataset.id] = !done[b.dataset.id];
    save(); keepScroll(() => dayView(curDate));
  },
  'move-info'(b) { moveSheet(b.dataset.id); },
  'move-rm'(b) { const s = getSession(curDate), k = b.dataset.kind; s.extra[k] = s.extra[k].filter(x => x !== b.dataset.id); save(); keepScroll(() => dayView(curDate)); },
  'move-go'(b) { const id = b.dataset.id; startFollow(today(), 'flow:one-' + id, 0); },
  'move-add'(b) {
    const m = MOVE[b.dataset.id], kind = m.kind === 'mobility' || m.kind === 'warmup' ? 'warmup' : 'stretch', name = kind === 'warmup' ? 'warm-up' : 'stretching';
    pickDate(`Add ${esc(m.name)} to the ${name} of…`, d => {
      const s = getSession(d);
      if (!s?.items.length) { toast('No workout on that day yet. Plan one first', ['Open', `#/day/${d}`]); return; }
      if (routineMoves(s, kind).includes(m)) { toast(`Already in the ${name} of that day`, ['Open', `#/day/${d}`]); return; }
      s.extra = s.extra || {}; (s.extra[kind] = s.extra[kind] || []).push(m.id);
      ROUTINE_OPEN[kind + '|' + d] = true; save();
      toast(`Added to the ${name} of ${fmtDate(d)}`, ['Open', `#/day/${d}`]);
    });
  },
  'ses-go'(b) { navReplace(`#/flow/${b.dataset.v}`); },
  'follow-start'() { startFollow(...rtHere()); },
  'follow-one'(b) { startFollow(...rtHere(), Number(b.dataset.i)); },
  'follow-pause'() { if (FOLLOW) { FOLLOW.paused = !FOLLOW.paused; drawFollow(); } },
  'follow-skip'() {
    const F = FOLLOW; if (!F) return;
    if (F.single || F.i >= F.ids.length - 1) { stopFollow(); return; }
    F.i++; F.phase = 'ready'; F.left = F.total = readyFor(F); F.cue = ''; drawFollow(true);
  },
  'follow-stop'() { stopFollow(); },
  'rt-link'(b) {
    const [date, kind] = rtHere(), s = getSession(date);
    if (!s) return;
    s.link = s.link || {}; s.link[kind] = s.link[kind] || {};
    for (const k of b.dataset.key.split(',')) s.link[kind][k] = b.dataset.on === '1';
    save(); stopFollow(); keepScroll(() => routineView(date, kind));
  },
  'rt-done'(b) {
    const [date, kind] = rtHere();
    setRoutineDone(date, kind, b.dataset.id, !routineData(date, kind).done[b.dataset.id]);
  },
  'plan-check'() { const c = planCheckCtx(); if (c) checkSheet(c); },
  'gen-check'() { checkSheet(genCheckCtx()); },
  'day-check'() { checkSheet(dayCheckCtx()); },
  'tip-ok'(b) { db.profile.tipDay = true; save(); b.closest('.tip-card')?.remove(); },
  'day-more'() {
    sheet(`${sheetHead('Workout')}<div class="sheet-body menu">
      ${[['load-plan', ICON.clipboard, 'Load a plan', 'Replace this workout or add to it'], ['save-plan', ICON.save, 'Save as plan', 'Reuse it on other days'],
        ...(setsDone(getSession(curDate)) || getSession(curDate).done ? [] : [['move-day', ICON.cal, 'Move to another day', 'Or this one and the next ones a day later']]), ['copy-day', ICON.copy, 'Copy to another day', 'Weights start from last time'], ['day-check', ICON.shield, 'Check this workout', 'Order, balance, time and more'],
        ['clear-day', ICON.trash, 'Clear day', 'Remove every exercise']].map(([act, ic, t, sub]) => `<button class="opt ${act === 'clear-day' ? 'danger' : ''}" data-menu="${act}"><span class="ic">${ic}</span><div><b>${t}</b><span>${sub}</span></div></button>`).join('')}</div>`,
      (el, close) => el.addEventListener('click', e => { const m = e.target.closest('[data-menu]'); if (m) { close(); ACT[m.dataset.menu]?.(m); } }));
  },
  'week-check'() {
    const m = calMonth || today().slice(0, 7);
    weekSheet(weekStart(m === today().slice(0, 7) ? today() : m + '-01'));
  },
  'photo-view'(b) {
    const id = b.dataset.id, date = curDate;
    sheet(`${sheetHead('Workout photo')}<div class="sheet-body"><img class="ph-big" alt="Workout photo" data-s="img"></div>
      <div class="sheet-foot" style="display:flex;gap:8px"><button class="btn danger" data-s="del">${small(ICON.trash, 16)} Delete</button><button class="btn primary" style="flex:1" data-s="close">Done</button></div>`, (el, close) => {
      photoURL(id).then(u => { if (u) el.querySelector('[data-s="img"]').src = u; });
      el.querySelector('[data-s="del"]').addEventListener('click', async () => {
        if (!confirm('Delete this photo?')) return;
        const s = getSession(date);
        s.photos = (s.photos || []).filter(p => p.id !== id);
        if (!s.photos.length) delete s.photos;
        save(); await removePhoto(id); close();
        if (curDate === date && location.hash.startsWith('#/day/')) keepScroll(() => dayView(date));
        toast('Photo deleted');
      });
    });
  },
  'cardio-lvl'(b) {
    const idx = curItem(b), it = getSession(curDate).items[idx];
    it.lvl = Number(b.dataset.v);
    save(); refreshItem(idx); refreshKcal();
  },
  'feel'(b) {
    const idx = curItem(b), it = getSession(curDate).items[idx];
    it.feel = it.feel === b.dataset.v ? '' : b.dataset.v;
    save(); refreshItem(idx);
    if (it.feel) toast('Saved. The next suggestion uses it');
  },
  'fewer-sets'() {
    for (const it of getSession(curDate).items) if (!isCardio(it.ex)) while (it.sets.length > 2 && !it.sets.at(-1).done) it.sets.pop();
    save(); keepScroll(() => dayView(curDate));
    toast('Max. 2 sets per exercise today');
  },
  'load-info'() {
    sheet(`${sheetHead('How weights and reps are chosen')}<div class="sheet-body load-info">
      <h3>From your goals</h3><ul>
        <li><b>Grow:</b> 6–10 reps in the big lifts, 10–15 in the small ones. Stop with 1–2 reps left, because muscle grows more close to the limit.</li>
        <li><b>Define and lose weight:</b> 8–12 and 12–15 reps, with about 2 left. Keep the weights up while you lose fat. You can still get stronger.</li>
        <li><b>Keep:</b> the same weight and reps are enough, so the app doesn't ask for more.</li></ul>
      <h3>Aim today</h3><p>One more rep than last time in your weakest sets. When you reach the top, the weight goes up and the reps start low again. After a hard day you repeat the same.</p>
      <h3>The first time</h3><p>An estimate from your body weight or lean mass, sex, age (if you add it), experience and the target reps. If you have logged similar exercises, it moves towards what you really lift. It is only a start: the first sessions correct it in bigger steps.</p>
      <h3>When it goes up</h3><ul>
        <li><b>Big lifts</b> (squat, leg press, hip thrust, deadlift) go up soonest and in the biggest steps.</li>
        <li><b>Presses, rows and most machines</b> go up in small steps once you reach the reps.</li>
        <li><b>Small muscles</b> (lateral raise, curls, cable kickback) stay longer. From 5 to 6 kg is already 20% more, so you add reps first.</li>
        <li>The more experience you have, the longer it takes. That is normal.</li></ul>
      <h3>When it stays or goes down</h3><p>A new weight often means fewer reps at first, so one weaker day changes nothing. If you miss the reps again, you go a little lighter and build up. A weight that was too much needs a few more reps before you try it again.</p>
      <h3>After a break</h3><div class="loss">${[['Up to 3 weeks', 'same weight'], ['1 month', 'about 5% lighter'], ['2 months', 'about 10% lighter'], ['3 months', 'about 15% lighter'], ['6 months', 'about 25% lighter'], ['1 year', 'about 35% lighter']].map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('')}</div>
      <p>From age 65 the reduction is bigger. Only time off for the same muscles counts: if you did leg press, your legs did not have a break from squats. Strength itself drops less than this; the rest is a safety margin chosen for this app, because muscles that rested for months get very sore.</p>
      <h3>Studies behind it</h3><ul class="src">${LOAD_SOURCES.map(([t, d, u]) => `<li><b>${t}.</b> ${d} <a href="${u}" target="_blank" rel="noopener">Open</a></li>`).join('')}</ul>
      <p class="note">The studies give the direction and the range. The exact numbers per exercise are this app's own, tested on simulated training logs. This is not medical advice: after an injury, illness or pregnancy, ask your doctor or physiotherapist first.</p></div>`);
  },
  // A tap on the suggested number in the corner of a red box
  'aim-fill'(b) {
    const idx = curItem(b), it = getSession(curDate).items[idx], v = Number(b.dataset.v), f = b.dataset.f;
    it.sets.forEach((x, i) => {
      if (x.done || (b.dataset.i !== 'all' && i !== Number(b.dataset.i))) return;
      if (f === 'w') x.w = toKg(v); else { x.r = v; x.auto = true; }
    });
    save(); refreshItem(idx);
  },
  'day-swap'(b) { swapItem(curDate, curItem(b)); },
  'rest-swap'() { const R = restNow(), n = R && !R.ch && nextSet(R); if (n) swapItem(R.date, n.i); },
  'goal-reps'() {
    const L = otherReps(getSession(curDate).items, curDate);
    for (const { it, reps } of L) { it.reps = reps; for (const x of it.sets) { x.w = null; x.r = null; delete x.auto; } }
    save(); keepScroll(() => dayView(curDate));
    toast(`Reps for your goals in ${L.length} exercise${L.length > 1 ? 's' : ''}`);
  },
  'own-reps'() { getSession(curDate).ownReps = true; save(); keepScroll(() => dayView(curDate)); },
  'use-sug'(b) {
    const idx = curItem(b), it = getSession(curDate).items[idx], kg = Number(b.dataset.kg);
    const ex = EX[it.ex], { w, r } = itemDefaults(curDate, it), [lo] = parseReps(it.reps), reps = lo ? (isTimed(it.reps) ? lo : repsWith(ex, w || kg, r || lo, kg, lo)) : null;
    it.sets.forEach(x => { if (!x.done) { x.w = kg; if (reps) { x.r = reps; x.auto = true; } } });
    save(); refreshItem(idx);
    toast(`All sets set to ${fmtW(kg)}${reps ? ` × ${reps}` : ''}`);
  },
  'gen-open'() { location.hash = '#/gen'; },
  'plans-kind'(b) { db.profile.plans = { ...db.profile.plans, kind: b.dataset.v }; save(); keepScroll(plansView); },
  'plans-how'(b) { const k = db.profile.plans?.kind || 'gym'; db.profile.plans = { ...db.profile.plans, [k]: b.dataset.v }; save(); keepScroll(plansView); },
  'setup-info'(b) { MS.open(EX[b.dataset.id], b.dataset.focus); },
  'copy-day'() {
    const src = getSession(curDate);
    pickDate(`Copy “${esc(src.name)}” to…`, d => {
      if (d === curDate) return toast('Pick a different day');
      const t = getSession(d);
      const replace = !(t && t.items.length) || confirm(`${fmtDate(d)} already has a workout. Replace it? (Cancel adds these exercises to it instead.)`);
      const target = ensureSession(d, src.name);
      if (replace) { target.items = []; target.name = src.name; target.done = false; target.routine = {}; }
      const ids = {};
      for (const it of src.items) target.items.push({ ...newItem(it.ex, it.sets.length, it.reps, it.focus || ''), ...(it.lvl != null ? { lvl: it.lvl } : {}), ...(it.circ ? { circ: { ...it.circ, id: ids[it.circ.id] ||= uid() } } : {}) });
      target.done = false;
      save();
      toast(`Copied to ${fmtDate(d)}`, ['Open', `#/day/${d}`]);
    });
  },
  'stats-period'(b) { db.profile.statsPeriod = b.dataset.v; save(); statsView(); },
  'toggle-sets'(b) {
    const idx = curItem(b), key = `${curDate}|${idx}`;
    OPEN_SETS.has(key) ? OPEN_SETS.delete(key) : OPEN_SETS.add(key);
    refreshItem(idx);
  },
  'add-set'(b) {
    const idx = curItem(b), it = getSession(curDate).items[idx];
    const prev = it.sets[it.sets.length - 1];
    it.sets.push({ w: prev?.w ?? null, r: prev?.r ?? null, done: false });
    save(); refreshItem(idx);
  },
  'rm-set'(b) {
    const idx = curItem(b), it = getSession(curDate).items[idx];
    if (it.sets.length > 1) { it.sets.pop(); save(); refreshItem(idx); }
  },
  'fill-last'(b) {
    const idx = curItem(b), it = getSession(curDate).items[idx];
    const last = lastPerf(it.ex, curDate, EX[it.ex].focus ? it.focus || '' : undefined);
    if (!last) return;
    while (it.sets.length < last.sets.length) it.sets.push({ w: null, r: null, done: false });
    it.sets.forEach((s, i) => { const l = last.sets[i] || last.sets[last.sets.length - 1]; if (!s.done) { s.w = l.w; s.r = l.r; s.auto = true; } });
    save(); refreshItem(idx);
  },
  'item-up'(b) {
    const idx = curItem(b), s = getSession(curDate);
    if (idx > 0) { [s.items[idx - 1], s.items[idx]] = [s.items[idx], s.items[idx - 1]]; save(); keepScroll(() => dayView(curDate)); }
  },
  'rm-item'(b) {
    const idx = curItem(b), s = getSession(curDate);
    const ch = s.items[idx].ch;
    if (ch && !s.items[idx].sets.some(x => x.done)) {
      if (!confirm(`Take “${CHALLENGE[ch]?.name}” out of this workout? You can still do that day on its own.`)) return;
      unlink(curDate, ch); save(); keepScroll(() => dayView(curDate)); return;
    }
    if (!confirm(`Remove ${EX[s.items[idx].ex].name} from this day?`)) return;
    s.items.splice(idx, 1);
    if (!s.items.length) delete db.sessions[curDate];
    save(); keepScroll(() => dayView(curDate));
  },
  'toggle-done'() { const s = getSession(curDate); s.done = !s.done; save(); syncCh(); dayView(curDate); if (s.done) celebrate(s); },
  'clear-day'() {
    if (!confirm('Remove this workout and everything logged in it?')) return;
    for (const p of getSession(curDate)?.photos || []) removePhoto(p.id);
    delete db.sessions[curDate]; save(); dayView(curDate);
  },
  'save-plan'() {
    const s = getSession(curDate);
    const name = prompt('Name for this plan', s.name || 'My plan');
    if (!name) return;
    const t = { id: 'u-' + uid(), name: name.trim(), desc: '', items: s.items.map(it => ({ ex: it.ex, focus: it.focus || '', sets: it.sets.length, reps: it.reps })) };
    db.templates.unshift(t); save();
    toast('Saved to your plans', ['View', `#/plan/${t.id}`]);
  },
  'new-plan'() {
    const t = { id: 'u-' + uid(), name: 'My workout', desc: '', items: [] };
    db.templates.unshift(t); db.profile.plans = { ...db.profile.plans, gym: 'mine' }; save();
    location.hash = `#/plan/${t.id}`;
    setTimeout(() => pickExercises('Add exercises to your workout', ids => addToPlan(t.id, ids)), 50);
  },
  'dup-plan'(b) {
    const src = getTemplate(b.dataset.id);
    const t = { id: 'u-' + uid(), name: src.name + ' (mine)', desc: src.desc, items: tplItems(src).map(i => ({ ...i })) };
    db.templates.unshift(t); db.profile.plans = { ...db.profile.plans, gym: 'mine' }; save();
    location.hash = `#/plan/${t.id}`;
  },
  'del-plan'(b) {
    if (!confirm('Delete this plan? Workouts already on your calendar are kept.')) return;
    db.templates = db.templates.filter(t => t.id !== b.dataset.id); save();
    location.hash = '#/plans';
  },
  'tpl-size'(b) { PSIZE[curPlanId] = Number(b.dataset.v); keepScroll(() => planView(curPlanId)); },
  'plan-add'(b) { pickExercises('Add exercises to your plan', ids => addToPlan(b.dataset.id, ids), getTemplate(b.dataset.id).items.map(i => i.ex)); },
  'tpl-add'() {
    const t = getTemplate(curPlanId);
    const items = tplItems(t);
    pickExercises(`Add to “${esc(t.name)}”`, ids => {
      const copy = { id: 'u-' + uid(), name: `${t.name} (mine)`, desc: t.desc, items: [...items.map(x => ({ ...x })), ...ids.map(ex => ({ ex, focus: '', ...goalShape(ex, '', today()) }))] };
      db.templates.unshift(copy); save();
      location.hash = `#/plan/${copy.id}`;
      toast(`Added ${ids.length} exercise${ids.length > 1 ? 's' : ''}. Saved as your own plan “${esc(copy.name)}”`);
    }, items.map(i => i.ex));
  },
  'gen-add'() {
    pickExercises('Add to your plan', ids => {
      GEN.items.push(...ids.map(ex => ({ ex, focus: '', ...goalShape(ex, '', today()) })));
      keepScroll(() => { $('#gen-out').innerHTML = genOut(); });
    }, GEN.items.map(i => i.ex));
  },
  'plan-mv'(b) {
    const t = getTemplate(curPlanId), i = Number(b.closest('.pi').dataset.i), j = i + Number(b.dataset.v);
    if (j < 0 || j >= t.items.length) return;
    [t.items[i], t.items[j]] = [t.items[j], t.items[i]]; save(); keepScroll(() => planView(t.id));
  },
  'plan-rm'(b) {
    const t = getTemplate(curPlanId);
    t.items.splice(Number(b.closest('.pi').dataset.i), 1); save(); keepScroll(() => planView(t.id));
  },
  swap(b) {
    const ctx = b.dataset.ctx, i = Number(b.dataset.i);
    if (ctx === 'wk') {
      const d = wkDay(b.closest('[data-wkd]').dataset.wkd), it = d.items[i];
      return swapSheet(it, d.items.map(x => x.ex), o => {
        d.items[i] = { ...it, ex: o.ex, focus: o.focus, reps: o.ex === it.ex ? it.reps : shapeFor(o, wkTargets()).reps };
        WK.edited = true; wkRedraw();
      });
    }
    const tpl = ctx === 'gen' ? null : getTemplate(curPlanId);
    const items = ctx === 'gen' ? GEN.items : ctx === 'tpl' ? tplItems(tpl) : tpl.items;
    const it = items[i];
    swapSheet(it, items.map(x => x.ex), o => {
      const repl = { ...it, ex: o.ex, focus: o.focus, reps: o.ex === it.ex ? it.reps : goalShape(o.ex, o.focus, today()).reps };
      if (ctx === 'gen') { GEN.items[i] = repl; keepScroll(() => { $('#gen-out').innerHTML = genOut(); }); }
      else if (ctx === 'plan') { tpl.items[i] = repl; save(); keepScroll(() => planView(tpl.id)); }
      else {
        const copy = { id: 'u-' + uid(), name: `${tpl.name} (mine)`, desc: tpl.desc, items: items.map(x => ({ ...x })) };
        copy.items[i] = repl;
        db.templates.unshift(copy); save();
        location.hash = `#/plan/${copy.id}`;
        toast(`Saved as your own plan “${esc(copy.name)}”`);
      }
    });
  },
  'gen-preset'(b) { GEN.groups = [...GROUP_PRESETS[Number(b.dataset.v)][1]]; genChanged(); },
  'gen-group'(b) {
    const g = b.dataset.v, i = GEN.groups.indexOf(g);
    i < 0 ? GEN.groups.push(g) : GEN.groups.splice(i, 1);
    genChanged();
  },
  'gen-n'(b) { GEN.n = Number(b.dataset.v); genChanged(); },
  'gen-cardio'(b) { GEN.cardio = b.dataset.v; genChanged(); },
  'gen-eq'(b) {
    const k = b.dataset.v;
    if (k === 'all') GEN.equip = [...ALL_EQ];
    else {
      if (GEN.equip.length === ALL_EQ.length) GEN.equip = [];
      const i = GEN.equip.indexOf(k);
      i < 0 ? GEN.equip.push(k) : GEN.equip.splice(i, 1);
      if (!GEN.equip.length) GEN.equip = [...ALL_EQ];
    }
    genChanged();
  },
  'act-add'(b) { activitySheet(b.dataset.date); },
  'act-done'(b) {
    const d = b.dataset.date, a = activitiesOn(d).find(x => x.id === b.dataset.id);
    if (!a) return;
    delete a.plan; save(); syncCh(d); keepScroll(route);
    toast(`${esc(activityName(a))} done · ≈ ${fmtKcal(activityKcal(a))}`);
  },
  'act-edit'(b) { const a = activitiesOn(curDate).find(x => x.id === b.dataset.id); if (a) activitySheet(curDate, a); },
  'kcal-info'() { kcalInfo(); },
  'wk-eq'(b) {
    const k = b.dataset.v;
    if (k === 'all') WK.equip = [...ALL_EQ];
    else {
      if (WK.equip.length === ALL_EQ.length) WK.equip = [];
      const i = WK.equip.indexOf(k);
      i < 0 ? WK.equip.push(k) : WK.equip.splice(i, 1);
      if (!WK.equip.length) WK.equip = [...ALL_EQ];
    }
    keepScroll(() => weekPlanView(location.hash.split('/')[2]));
  },
  'wk-shuffle'() {
    if (WK.edited && !confirm('Start over with a new suggestion? Your changes to this week are lost.')) return;
    WK.seed++; wkRedraw();
  },
  'wk-day'(b) {
    const d = Number(b.dataset.v), days = [...wkTargets().days];
    const i = days.indexOf(d);
    if (i >= 0) { if (days.length === 1) return toast('Keep at least one training day'); days.splice(i, 1); }
    else { if (days.length >= 6) return toast('Keep at least one rest day'); days.push(d); }
    if (WK.edited && !confirm('Changing the days makes a new suggestion. Your changes to this week are lost.')) return;
    WK.days = days.sort((x, y) => x - y); wkRedraw();
  },
  'wk-focus'(b) {
    const v = b.dataset.v, F = WK.focus, next = v === 'none' ? [] : F.includes(v) ? F.filter(x => x !== v) : [...F, v];
    if (next.length > MAX_FOCUS) return toast('Two at most: with more, nothing is a focus');
    if (WK.edited && !confirm('This makes a new suggestion. Your changes to this week are lost.')) return;
    WK.focus = BODY_AREAS.map(a => a.id).filter(id => next.includes(id)); wkRedraw();
  },
  'wk-sug'(b) { if (WK.edited && !confirm('This makes a new suggestion. Your changes to this week are lost.')) return; WK.focus = b.dataset.v.split(','); wkRedraw(); },
  'wk-days-reset'() {
    if (WK.edited && !confirm('Changing the days makes a new suggestion. Your changes to this week are lost.')) return;
    WK.days = null; wkRedraw();
  },
  'wk-add'(b) {
    const d = wkDay(b.closest('[data-wkd]').dataset.wkd);
    pickExercises(`Add to ${esc(d.name)}`, ids => {
      d.items.push(...ids.map(ex => (isCardio(ex) ? { ex, focus: '', ...defaultsFor(ex) } : shapeFor({ ex, focus: '' }, wkTargets()))));
      WK.edited = true; wkRedraw();
    }, d.items.map(i => i.ex));
  },
  'wk-check'(b) { checkSheet(wkCtx(b.closest('[data-wkd]').dataset.wkd)); },
  'wk-rm'(b) {
    const d = wkDay(b.closest('[data-wkd]').dataset.wkd);
    const [it] = d.items.splice(Number(b.closest('.pi').dataset.i), 1);
    // an exercise of a challenge: that challenge day goes on its own
    if (it.ch) { const x = WK.mix[d.date].ch.find(y => y.id === it.ch); if (x) x.in = false; d.items = d.items.filter(y => y.ch !== it.ch); toast('Taken out of the workout. The challenge day stays on its own'); }
    WK.edited = true; wkRedraw();
  },
  'wk-skip'(b) {
    const d = wkDay(b.closest('[data-wkd]').dataset.wkd);
    const M = WK.mix[d.date], inn = M.ch.filter(x => x.in), after = M.flows.filter(id => isAfter(FLOW[id]));
    d.saved = d.items; d.kept = { inn, after }; d.items = null; d.skipped = true;
    for (const x of inn) x.in = false;
    M.flows = M.flows.filter(id => !after.includes(id));
    WK.edited = true; wkRedraw();
  },
  'wk-restore'(b) {
    const d = WK.plan.find(x => x.date === b.closest('[data-wkd]').dataset.wkd);
    d.items = d.saved; d.skipped = false;
    const M = WK.mix[d.date];
    for (const x of d.kept.inn) { if (M.ch.includes(x)) x.in = true; else d.items = d.items.filter(it => it.ch !== x.id); }
    M.flows.push(...d.kept.after.filter(id => !M.flows.includes(id)));
    wkFixCh(); wkRedraw();
  },
  'wk-move'(b) {
    const from = b.closest('[data-wkd]').dataset.wkd;
    W.daySheet(`Move “${esc(wkDay(from).name)}”`, wkDates().filter(d => d >= today()).map(d => ({ date: d, what: wkDayText(d), off: d === from || !wkFree(d), note: d === from ? 'It is here now' : !wkFree(d) ? 'Already planned' : wkDay(d) ? 'They change places' : '' })), to => wkMoveWorkout(from, to));
  },
  'wk-switch'(b) {
    const from = b.closest('[data-wkd]').dataset.wkd, name = d => wkDayText(d) || 'Rest';
    W.daySheet(`Switch ${fmtDate(from, { weekday: 'long' })} with…`, wkDates().filter(d => d >= today()).map(d => ({ date: d, what: name(d), off: d === from || !wkFree(d), note: d === from ? 'This day' : !wkFree(d) ? 'Already in the calendar' : wkDayText(d) ? 'They change places' : `${name(from)} goes here` })), to => {
      const M = WK.mix, at = d => WK.plan.filter(x => x.date === d), a = at(from), z = at(to);
      for (const x of a) x.date = to;
      for (const x of z) x.date = from;
      WK.plan.sort((x, y) => (x.date < y.date ? -1 : 1));
      [M[from], M[to]] = [M[to], M[from]];
      wkMoved(`${DAY_SHORT(from)} and ${DAY_SHORT(to)} changed places`);
    });
  },
  'wk-cardio'(b) { setCardio({ n: Number(b.dataset.v), days: cardioPref().days.slice(0, Number(b.dataset.v)) }); },
  'wk-cday'(b) { const v = Number(b.dataset.v); if (!WK.cdays.includes(v)) setCardio({ days: [...WK.cdays, v].slice(-cardioPref().n) }); },
  'wk-chow'(b) { setCardio({ how: b.dataset.v }); },
  'wk-flow'(b) { const d = b.dataset.d; W.sessionSheet(`Add to ${DAY_LONG(d)}`, id => { if (!WK.mix[d].flows.includes(id)) WK.mix[d].flows.push(id); WK.edited = true; wkRedraw(); }); },
  'wk-ch'(b) { if (WK.edited && !confirm('This makes a new suggestion. Your changes to this week are lost.')) return; const v = b.dataset.v; WK.skipCh.has(v) ? WK.skipCh.delete(v) : WK.skipCh.add(v); wkRedraw(); },
  'wk-x-move'(b) {
    const { d: from, k, id } = b.dataset, M = WK.mix, name = k === 'f' ? FLOW[id].name : CHALLENGE[id].name, has = d => (k === 'f' ? M[d].flows.includes(id) : M[d].ch.some(x => x.id === id));
    W.daySheet(`Move “${esc(name)}”`, wkDates().filter(d => d >= today()).map(d => ({ date: d, what: wkDayText(d), off: has(d), note: d === from ? 'It is here now' : has(d) ? 'Already on that day' : '' })), to => {
      if (k === 'f') { M[from].flows = M[from].flows.filter(x => x !== id); M[to].flows.push(id); } else {
        const x = M[from].ch.find(y => y.id === id), w = wkDay(from), t = wkDay(to), P = planOf(CHALLENGE[id], db.challenges[id])[x.i];
        M[from].ch = M[from].ch.filter(y => y !== x); M[to].ch.push(x);
        const ex = P.k === 'do' ? P.tasks.filter(y => y.ex).map(y => taskItem(y, id)) : [];
        if (x.in && w) w.items = w.items.filter(it => it.ch !== id);
        // inside the workout of that day when it was inside one before
        x.in = x.in && !!t && !t.cardioDay && ex.length > 0;
        if (x.in) t.items.splice(Math.max(0, t.items.findLastIndex(it => !isCardio(it.ex)) + 1), 0, ...ex.filter(y => !t.items.some(it => it.ex === y.ex)));
      }
      wkMoved(`${esc(name)} moved to ${DAY_SHORT(to)}`);
    });
  },
  'wk-x-rm'(b) {
    const { d, k, id } = b.dataset, M = WK.mix[d], w = wkDay(d);
    if (k === 'f') M.flows = M.flows.filter(x => x !== id);
    else { M.ch = M.ch.filter(x => x.id !== id); if (w) w.items = w.items.filter(it => it.ch !== id); }
    wkMoved('Removed from this week');
  },
  'wk-weeks'(b) { WK.weeks = Number(b.dataset.v); keepScroll(() => weekPlanView(location.hash.split('/')[2])); },
  'wk-apply'(b) { applyWeekPlan(b.dataset.start); },
  'p-goal'(b) {
    const p = db.profile, v = b.dataset.v, was = goalsOf(p), now = GOAL_IDS.filter(id => (id === v ? !was.includes(id) : was.includes(id)));
    p.goals = now; p.goal = now[0] || ''; p.set = true;
    if (GOALS[v].plus && now.includes(v) && p.studio?.how === 'off') delete p.studio.how;          // these goals need some practice
    save(); keepScroll(profileView);
    toast(now.length ? `Goal${now.length > 1 ? 's' : ''}: ${targetsFor(p).label}` : 'No goal: general fitness is used');
  },
  'p-day'(b) {
    const d = Number(b.dataset.v), days = [...targetsFor(db.profile).days];
    const i = days.indexOf(d);
    if (i >= 0) { if (days.length === 1) return toast('Keep at least one training day'); days.splice(i, 1); }
    else { if (days.length >= 6) return toast('Keep at least one rest day'); days.push(d); }
    db.profile.days = days.sort((a, b) => a - b); save(); keepScroll(profileView);
  },
  'p-area'(b) {
    const areas = { ...areasFor(db.profile) };
    if (b.dataset.v === 'goal') delete areas[b.dataset.a]; else areas[b.dataset.a] = b.dataset.v;
    db.profile.areas = areas; db.profile.set = true; save(); keepScroll(profileView);
  },
  'p-area-preset'(b) { db.profile.areas = { ...AREA_PRESETS[Number(b.dataset.v)][1] }; db.profile.set = true; save(); keepScroll(profileView); },
  theme(b) { db.profile.theme = b.dataset.v; save(); applyTheme(); keepScroll(profileView); },
  'p-min'(b) { db.profile.minutes = Number(b.dataset.v); save(); keepScroll(profileView); },
  'gen-shuffle'() { GEN.seed++; GEN.items = null; keepScroll(() => { $('#gen-out').innerHTML = genOut(); }); },
  'gen-rm'(b) { GEN.items.splice(Number(b.closest('.pi').dataset.i), 1); keepScroll(() => { $('#gen-out').innerHTML = genOut(); }); },
  'gen-save'() {
    const t = { id: 'u-' + uid(), name: (GEN.name || genName()).trim(), desc: GEN.groups.map(g => GROUPS.find(x => x.id === g).name).join(', '), items: GEN.items.map(i => ({ ...i })) };
    db.templates.unshift(t); db.profile.plans = { ...db.profile.plans, gym: 'mine' }; save();
    GEN.items = null; GEN.name = '';
    location.hash = `#/plan/${t.id}`;
    toast('Saved in your workouts');
  },
  'gen-sched'() {
    const t = { id: 'gen', name: (GEN.name || genName()).trim(), items: GEN.items.map(i => ({ ...i })) };
    if (GEN.forDate) { const d = GEN.forDate; GEN.forDate = null; schedule(t, d); }
    else pickDate(`Schedule “${t.name}”`, d => schedule(t, d));
  },
  'sched-plan'(b) {
    const src = getTemplate(b.dataset.id);
    const t = { ...src, items: tplItems(src) };
    pickDate(`Schedule “${t.name}”`, d => schedule(t, d));
  },
  unit(b) { db.profile.unit = b.dataset.v; save(); profileView(); },
  'body-add'() { bodyAddSheet(); },
  'body-clear'() {
    if (!confirm('Delete all imported scale measurements? Your workouts are not affected.')) return;
    db.body = []; save(); profileView();
  },
  async export() {
    // the workout photos go in the file too
    const ids = Object.values(db.sessions || {}).flatMap(s => (s.photos || []).map(p => p.id));
    const photos = ids.length ? await photoBackup(ids) : {};
    const blob = new Blob([JSON.stringify({ app: 'gym-atlas', version: 2, exported: new Date().toISOString(), ...db, ...(ids.length ? { photos } : {}) }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `gym-atlas-backup-${today()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  },
  async install() {
    if (!pendingInstall) return;
    pendingInstall.prompt();
    await pendingInstall.userChoice;
    pendingInstall = null;
    profileView();
  },
  reset() {
    if (!confirm('Delete your profile, plans, scale data and every logged workout from this phone? This cannot be undone.')) return;
    replaceAll({}); loadOwn(); toast('All data deleted'); profileView();
  },
};
function addToPlan(id, ids) {
  const t = getTemplate(id);
  for (const ex of ids) t.items.push({ ex, focus: '', ...goalShape(ex, '', today()) });
  save(); planView(id);
}

// ---------- move with buttons ----------
// The workout as blocks: an exercise on its own, or all exercises of a circuit together
const unitsOf = items => { const out = []; for (const [i, it] of items.entries()) { const last = out[out.length - 1]; if (it.circ && last && items[last[0]].circ?.id === it.circ.id) last.push(i); else out.push([i]); } return out; };
// whole: move the circuit of item i as one block. An exercise of a circuit moves inside its circuit;
// any other exercise moves past a circuit in one step.
function moveItem(i, where, whole) {
  const s = getSession(curDate), it = s.items[i], inC = it.circ && !whole;
  const list = inC ? members(s.items, it.circ.id).map(k => [k]) : unitsOf(s.items);
  const at = list.findIndex(u => u.includes(i)), to = where === 'top' ? 0 : where === 'bottom' ? list.length - 1 : at + (where === 'up' ? -1 : 1);
  if (to < 0 || to >= list.length || to === at) return false;
  const units = list.map(u => u.map(k => s.items[k]));
  units.splice(to, 0, units.splice(at, 1)[0]);
  if (inC) { const L = members(s.items, it.circ.id), flat = units.flat(); L.forEach((k, n) => { s.items[k] = flat[n]; }); }
  else s.items.splice(0, s.items.length, ...units.flat());
  for (const k of [...OPEN_SETS]) if (k.startsWith(curDate + '|')) OPEN_SETS.delete(k);
  save();
  return s.items.indexOf(it);
}
function moveSheet2(i, whole) {
  const s = getSession(curDate), it = s.items[i], inC = it.circ && !whole;
  const list = inC ? members(s.items, it.circ.id).map(k => [k]) : unitsOf(s.items), at = list.findIndex(u => u.includes(i)), n = list.length;
  const name = whole ? esc(it.circ.name) : esc(EX[it.ex].name), where = inC ? 'of the circuit' : 'of the workout';
  const opts = [['top', ICON.top, 'To the start', `First ${where}`], ['up', ICON.up, 'Up one', ''], ['down', ICON.down, 'Down one', ''], ['bottom', ICON.bottom, 'To the end', `Last ${where}`]];
  sheet(`${sheetHead(`Move ${name}`)}<div class="sheet-body menu"><p class="note" style="margin-top:0">Now ${at + 1} of ${n} ${where}.</p>
    ${opts.map(([v, ic, l, sub]) => `<button class="opt" data-mv="${v}" ${(v === 'top' || v === 'up') && at === 0 || (v === 'bottom' || v === 'down') && at === n - 1 ? 'disabled' : ''}><span class="ic">${ic}</span><div><b>${l}</b>${sub ? `<span>${sub}</span>` : ''}</div></button>`).join('')}</div>`, (el, close) => {
    el.addEventListener('click', e => {
      const o = e.target.closest('[data-mv]');
      if (!o || o.disabled) return;
      close();
      const k = moveItem(i, o.dataset.mv, whole);
      if (k === false) return;
      dayView(curDate);
      setTimeout(() => { const box = view.querySelector(`.item[data-idx="${whole ? members(getSession(curDate).items, it.circ.id)[0] : k}"]`); box?.scrollIntoView({ block: 'center', behavior: 'smooth' }); box?.classList.add('moved'); }, 60);
    });
  });
}

// ---------- drag to reorder ----------
const moveIn = (arr, from, to) => arr.splice(to, 0, arr.splice(from, 1)[0]);
function reorder(ctx, from, to) {
  if (ctx.startsWith('wk|')) {
    moveIn(wkDay(ctx.slice(3)).items, from, to);
    WK.edited = true; wkRedraw();
  } else if (ctx === 'mk') {
    X.moveOrder(from, to);
  } else if (ctx === 'gen') {
    moveIn(GEN.items, from, to);
    keepScroll(() => { $('#gen-out').innerHTML = genOut(); });
  } else if (ctx === 'plan') {
    const t = getTemplate(curPlanId);
    moveIn(t.items, from, to); save();
    keepScroll(() => planView(t.id));
  } else if (ctx === 'tpl') {
    const t = getTemplate(curPlanId);
    const copy = { id: 'u-' + uid(), name: `${t.name} (mine)`, desc: t.desc, items: tplItems(t).map(x => ({ ...x })) };
    moveIn(copy.items, from, to);
    db.templates.unshift(copy); save();
    location.hash = `#/plan/${copy.id}`;
    toast(`Saved as your own plan “${esc(copy.name)}”`);
  } else if (ctx === 'day') {
    const s = getSession(curDate);
    moveIn(s.items, from, to); save();
    for (const k of [...OPEN_SETS]) if (k.startsWith(curDate + '|')) OPEN_SETS.delete(k);
    keepScroll(() => dayView(curDate));
  }
}
const HOLD_MS = 2000;           // press and hold this long to pick an exercise up
let suppressClick = false, dragActive = false;
// registered up front (not mid-gesture) so mobile browsers honour it: no page scroll while an exercise is being dragged
document.addEventListener('touchmove', e => { if (dragActive) e.preventDefault(); }, { passive: false });
document.addEventListener('click', e => { if (suppressClick) { e.preventDefault(); e.stopPropagation(); suppressClick = false; } }, true);
document.addEventListener('contextmenu', e => { if (e.target.closest('[data-sort] .pi, [data-sort] .item')) e.preventDefault(); });
document.addEventListener('pointerdown', e => {
  if (e.button > 0) return;
  const list = e.target.closest('[data-sort]');
  const el = e.target.closest('.pi, .item');
  if (!list || !el || el.parentElement !== list) return;
  if (e.target.closest('.drag')) { e.preventDefault(); startDrag(list, el, e.clientY); return; }
  if (e.target.closest('input, select, textarea, button')) return;
  const x0 = e.clientX, y0 = e.clientY;
  let y = y0;
  el.classList.add('holding');
  const cancel = () => {
    clearTimeout(timer);
    el.classList.remove('holding');
    document.removeEventListener('pointermove', mv);
    document.removeEventListener('pointerup', cancel);
    document.removeEventListener('pointercancel', cancel);
  };
  const mv = ev => { y = ev.clientY; if (Math.hypot(ev.clientX - x0, ev.clientY - y0) > 10) cancel(); };   // moving = scrolling
  const timer = setTimeout(() => { cancel(); navigator.vibrate?.(30); startDrag(list, el, y); }, HOLD_MS);
  document.addEventListener('pointermove', mv);
  document.addEventListener('pointerup', cancel);
  document.addEventListener('pointercancel', cancel);
});
function startDrag(list, el, clientY) {
  const items = [...list.children].filter(x => x.matches('.pi, .item'));
  const from = items.indexOf(el);
  if (from < 0 || items.length < 2) return;
  const rects = items.map(x => { const r = x.getBoundingClientRect(); return { top: r.top + window.scrollY, h: r.height }; });
  const gap = rects[1].top - (rects[0].top + rects[0].h);
  const step = rects[from].h + gap;
  const centers = rects.map(r => r.top + r.h / 2);
  const startY = clientY + window.scrollY;
  let to = from, lastY = clientY, raf = 0;
  dragActive = true;
  el.classList.add('dragging');
  list.classList.add('sorting');
  const update = () => {
    const dy = lastY + window.scrollY - startY;
    el.style.transform = `translateY(${dy}px)`;
    const mid = centers[from] + dy;
    to = centers.filter((c, i) => i !== from && c < mid).length;
    items.forEach((x, i) => {
      if (i === from) return;
      const shift = from < to && i > from && i <= to ? -step : from > to && i >= to && i < from ? step : 0;
      x.style.transform = shift ? `translateY(${shift}px)` : '';
    });
  };
  // keep scrolling while the finger is held near the top or bottom edge
  const tick = () => {
    const edge = 90, v = lastY < edge ? -(edge - lastY) / 6 : lastY > innerHeight - edge - 70 ? (lastY - (innerHeight - edge - 70)) / 6 : 0;
    if (v) { window.scrollBy(0, v); update(); }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  const move = ev => { lastY = ev.clientY; update(); };
  const end = () => {
    cancelAnimationFrame(raf);
    dragActive = false;
    suppressClick = true; setTimeout(() => { suppressClick = false; }, 400);
    document.removeEventListener('pointermove', move);
    document.removeEventListener('pointerup', end);
    document.removeEventListener('pointercancel', end);
    items.forEach(x => { x.style.transform = ''; });
    el.classList.remove('dragging');
    list.classList.remove('sorting');
    if (to !== from) reorder(list.dataset.sort, from, to);
  };
  document.addEventListener('pointermove', move);
  document.addEventListener('pointerup', end);
  document.addEventListener('pointercancel', end);
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled) return;
  const fn = ACT[b.dataset.act];
  if (fn) { e.preventDefault(); fn(b, e); refreshKcal(); }
});
view.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'photo-add') {
    const files = [...t.files], date = curDate;
    t.value = '';
    if (!files.length) return;
    (async () => {
      let n = 0;
      for (const f of files) {
        try { const p = await addPhoto(f), s = getSession(date); (s.photos = s.photos || []).push(p); save(); n++; } catch (err) { toast(esc(err.message || 'Could not add that photo')); }
      }
      if (n) { if (curDate === date && location.hash.startsWith('#/day/')) keepScroll(() => dayView(date)); toast(n > 1 ? `${n} photos added` : 'Photo added'); }
    })();
    return;
  }
  if (t.dataset.pf === 'amin') { const a = wkDay(t.closest('[data-wkd]').dataset.wkd).act; a.min = Math.max(5, Math.min(600, Math.round(Number(t.value) || a.min))); WK.edited = true; wkRedraw(); return; }
  if (t.dataset.wk === 'redo') { if (WK.edited && !confirm('This makes a new suggestion. Your changes to this week are lost.')) { t.checked = !t.checked; return; } WK.redo = t.checked; wkRedraw(); return; }
  if (t.dataset.wk === 'vary') { if (WK.edited && !confirm('This makes a new suggestion. Your changes to this week are lost.')) { t.checked = !t.checked; return; } db.profile.vary = t.checked; save(); wkRedraw(); return; }
  if (t.dataset.f === 'aw' || t.dataset.f === 'ar') {
    const idx = curItem(t), it = getSession(curDate).items[idx];
    if (t.value === '') return;
    for (const s of it.sets) {
      if (s.done) continue;
      if (t.dataset.f === 'aw') s.w = toKg(t.value); else { s.r = Math.round(Number(t.value)); delete s.auto; }
    }
    save(); refreshItem(idx);
  } else if (t.dataset.f) {
    const idx = curItem(t), i = Number(t.closest('.set-row').dataset.i);
    const set = getSession(curDate).items[idx].sets[i];
    if (t.dataset.f === 'w') set.w = toKg(t.value);
    else { set.r = t.value === '' ? null : Math.round(Number(t.value)); delete set.auto; }
    t.classList.remove('dflt');
    const w = t.closest('.in');
    if (w) w.classList.toggle('off', Number(t.value) !== Number(w.dataset.aim));
    save();
    syncAllRow(t.closest('.item'));
    const it = getSession(curDate).items[idx], at = Math.max(0, it.sets.findIndex(s => !s.done)), bar = t.closest('.item').querySelector('.bar-box');
    if (bar) bar.outerHTML = barBox(EX[it.ex], it.sets[at].w ?? itemDefaults(curDate, it).w, 'sm') || '<span class="bar-box" hidden></span>';
  } else if (t.matches('[data-focus]')) {
    const idx = curItem(t);
    getSession(curDate).items[idx].focus = t.value;
    save(); refreshItem(idx);
  } else if (t.dataset.pf && t.closest('[data-wkd]')) {
    const d = wkDay(t.closest('[data-wkd]').dataset.wkd), it = d.items[Number(t.closest('.pi').dataset.i)];
    if (t.dataset.pf === 'sets') it.sets = Math.max(1, Math.min(12, Number(t.value) || 3));
    else if (t.dataset.pf === 'focus') it.focus = t.value;
    else it.reps = t.value.trim() || it.reps;
    WK.edited = true; wkRedraw();
  } else if (t.dataset.pf) {
    const tpl = getTemplate(curPlanId);
    const it = tpl.items[Number(t.closest('.pi').dataset.i)];
    if (t.dataset.pf === 'sets') it.sets = Math.max(1, Math.min(12, Number(t.value) || 3));
    else if (t.dataset.pf === 'focus') { it.focus = t.value; save(); keepScroll(() => planView(tpl.id)); return; }
    else it.reps = t.value.trim() || it.reps;
    const k = t.closest('.pi')?.querySelector('.pkc');
    if (k) k.innerHTML = `${small(ICON.flame, 12)} ≈ ${Math.round(exerciseKcal(it))} kcal`;
    save();
  } else if (t.dataset.p) {
    const p = db.profile;
    if (t.dataset.p === 'bw') p.bw = toKg(t.value) || p.bw;
    else if (t.dataset.p === 'height') {
      const h = t.value.trim() ? parseHeight(t.value) : '';
      if (h === null) { t.value = t.defaultValue; return toast('That height does not look right'); }
      p.height = h; keepScroll(profileView);
    } else if (t.dataset.p === 'inleg') {
      const l = t.value.trim() ? readLen(t.value) : '';
      if (l !== '' && !(l && okLeg(l, p.height))) { t.value = t.defaultValue; return toast(p.height ? 'That does not fit your height. Measure from the floor to your crotch' : 'Fill in your height first'); }
      p.inleg = l;
    }
    else if (t.dataset.p === 'useBody') p.useBody = t.checked;
    else p[t.dataset.p] = t.value;
    p.set = true; save();
    toast('Profile saved');
    if (['useBody', 'sex', 'emphasis'].includes(t.dataset.p)) keepScroll(profileView);
  } else if (t.id === 'scale-shot' && t.files[0]) {
    readScreenshot(t.files[0]);
    t.value = '';
  } else if (t.id === 'scale-import' && t.files[0]) {
    t.files[0].text().then(txt => scaleImportSheet(parseScaleCSV(txt))).catch(() => toast('Could not read that file'));
    t.value = '';
  } else if (t.id === 'import' && t.files[0]) {
    t.files[0].text().then(async txt => {
      const data = JSON.parse(txt);
      if (!data.sessions || !data.profile) throw new Error('bad');
      if (!confirm('Replace all data on this phone with the backup?')) return;
      await restorePhotos(data.photos);
      replaceAll({ profile: data.profile, templates: data.templates || [], sessions: data.sessions, body: data.body || [], activities: data.activities || {}, bars: data.bars || {}, barKg: data.barKg || {}, mine: data.mine || {}, mineInfo: data.mineInfo || {}, flows: data.flows || {}, challenges: data.challenges || {}, likes: data.likes || {}, mySessions: data.mySessions || [], mySetup: data.mySetup || {}, agenda: data.agenda || {} });
      loadOwn(); toast('Backup restored'); profileView();
    }).catch(() => toast('That file is not a Gym Atlas backup'));
  }
});
view.addEventListener('change', refreshKcal);
view.addEventListener('input', e => {
  if (e.target.id === 'anim-pos') { anim?.seek(Number(e.target.value) / 1000); setPlayIcon(false); return; }
  if (e.target.id === 'day-name') { const x = getSession(curDate); x.name = e.target.value; x.ownName = true; save(); }
  if (e.target.id === 'plan-name') { getTemplate(e.target.dataset.plan).name = e.target.value; save(); }
  if (e.target.id === 'gen-name') GEN.name = e.target.value;
});
// Select all text in a number field on focus so a new value can be typed straight away.
view.addEventListener('focusin', e => { if (e.target.matches('.set-row input')) setTimeout(() => e.target.select(), 0); });

const X = moveViews({
  bigSeg, keepSide, pickDate, plans: () => keepScroll(plansView),
  $, view, esc, small, ICON, thumb, setTop, sheet, sheetHead, toast, exHref, fmtClock, beep, party, keepScroll, navReplace, heroHTML, howHTML, musclePic, legendRows, drawMuscles,
  startHero(m) { anim = heroAnim($('#anim'), m, heroOpts()); },
});
const MS = setupViews({ esc, small, ICON, sheet, sheetHead, toast, redraw: () => keepScroll(route) });
const W = weekViews({
  $, view, esc, small, ICON, thumb, setTop, sheet, sheetHead, toast, keepScroll, navReplace, pickDate, weekStart, dayText: X.dayText, resting: X.resting, curDate: () => curDate,
  redraw() { refreshLinks(); if (location.hash.startsWith('#/me')) keepScroll(profileView); else keepScroll(route); },
  // Plan my week: a choice that makes a new suggestion
  mayChange: () => !location.hash.startsWith('#/week') || !WK.edited || confirm('This makes a new suggestion. Your changes to this week are lost.'),
  scoreOf: start => evaluateWeek(weekDays(start), { T: targetsFor(db.profile, focusOf(start)), maxLevel: userLevel(), dayLabel: DAY_SHORT, today: today() }),
  // the day you were looking at has moved: go along
  afterMove(from, to) { if (location.hash === `#/day/${from}` && !getSession(from)?.items?.length) navReplace(`#/day/${to}`); },
  afterLike(b) { const it = b.closest('.item'); if (it) refreshItem(Number(it.dataset.idx)); else if (location.hash.startsWith('#/ex/')) b.closest('.like-row').outerHTML = W.likeHTML(b.dataset.id); },
});
Object.assign(ACT, X.acts, W.acts);
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); pendingInstall = e; });
// ---------- back button ----------
// Android's back button walks the browser history, and every screen (tabs included) adds an entry. Keep at
// most BACK_MAX steps: the screens are remembered in NAV.stack, each history entry knows its place (state.d),
// and opening a screen past the limit drops the oldest one. One more back press after that leaves the app
// (an installed app closes); the count starts again the next time it opens.
const BACK_MAX = 3;
const NAV = (() => {
  try {
    const saved = JSON.parse(sessionStorage.getItem('gymatlas.nav'));
    if (saved && Number.isInteger(window.history.state?.d) && saved.stack[window.history.state.d] !== undefined) return { stack: saved.stack, depth: window.history.state.d, pending: null };
  } catch { /* start fresh */ }
  return { stack: [location.hash || '#/today'], depth: 0, pending: null };
})();
const navSave = () => { try { sessionStorage.setItem('gymatlas.nav', JSON.stringify({ stack: NAV.stack })); } catch { /* private mode */ } };
window.history.replaceState({ d: NAV.depth }, '', NAV.stack[NAV.depth]);
navSave();
// Challenge sets on an assisted machine were filled with 0 kg of help, which reads as "done without help" and kept the
// suggestion at 0: those 0s are cleared once, so the help comes from the sets logged with real help.
if (!db.profile.fixAssistCh) {
  for (const s of Object.values(db.sessions || {})) for (const it of s.items || []) if (it.ch && EX[it.ex]?.rec.assist) for (const x of it.sets) if (Number(x.w) === 0) x.w = null;
  db.profile.fixAssistCh = true;
}
save();                // names of planned workouts that no longer fit what is in them (see beforeSave)
initRest({ next: nextSet, beep, icons: { x: ICON.x, swap: ICON.swap, check: small(ICON.check, 15), play: small(ICON.play, 15) } });
initHold({ beep, icons: { check: small(ICON.check, 15) } });
// Show another screen in place of this one, without adding a back step.
function navReplace(hash) {
  NAV.stack[NAV.depth] = hash;
  window.history.replaceState({ d: NAV.depth }, '', hash);
  navSave();
  route();
}
window.addEventListener('popstate', () => {
  document.querySelectorAll('.sheet-ov').forEach(x => x.remove());   // an open sheet closes with its screen
  const st = window.history.state;
  if (NAV.pending) {
    // we stepped back one entry to make room: it now shows the new screen
    const h = NAV.pending; NAV.pending = null;
    window.history.replaceState({ d: NAV.depth }, '', h);
  } else if (Number.isInteger(st?.d)) {
    // back (or forward) to an entry we know: show the screen remembered for that step
    NAV.depth = Math.min(st.d, NAV.stack.length - 1);
    const h = NAV.stack[NAV.depth];
    if (h && h !== location.hash) window.history.replaceState({ d: NAV.depth }, '', h);
  } else {
    // a new screen was opened
    const h = location.hash || '#/today';
    if (NAV.depth < BACK_MAX) {
      NAV.depth++;
      NAV.stack = [...NAV.stack.slice(0, NAV.depth), h];
      window.history.replaceState({ d: NAV.depth }, '', h);
    } else {
      NAV.stack = [...NAV.stack.slice(1, NAV.depth + 1), h];
      NAV.pending = h;
      navSave();
      window.history.back();
      return;
    }
  }
  navSave();
  route();
});
route();

if ('serviceWorker' in navigator && (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname) || location.search.includes('sw'))) {
  navigator.serviceWorker.register('sw.js');
}
