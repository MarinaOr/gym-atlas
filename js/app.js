import { EXERCISES, EX, MUSCLES, GROUPS, EQUIP } from './data.js';
import { figSVG, hlFor, animate } from './figure.js';
import { bodyMap } from './bodymap.js';
import {
  db, save, replaceAll, iso, parseISO, today, addDays, fmtDate, disp, toKg, fmtW, unit,
  allTemplates, getTemplate, uid, parseReps, isTimed, recWeight, bandRec, PER_LABEL,
  lastPerf, history, e1rm, fmtSet, suggest, getSession, ensureSession, newItem, applyTemplate,
} from './store.js';

const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const view = $('#view'), topbar = $('#top');
const thumb = (ex, which) => figSVG(ex, hlFor(ex, MUSCLES), which);

const I = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`;
const ICON = {
  back: I('<path d="m15 18-6-6 6-6"/>'),
  next: I('<path d="m9 18 6-6-6-6"/>'),
  play: I('<path d="M7 4v16l13-8z" fill="currentColor"/>'),
  pause: I('<path d="M7 4h3v16H7zM14 4h3v16h-3z" fill="currentColor"/>'),
  check: I('<path d="M5 12.5 10 17 19 7"/>', 'stroke-width="3"'),
  plus: I('<path d="M12 5v14M5 12h14"/>'),
  trash: I('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
  up: I('<path d="m6 15 6-6 6 6"/>'),
  down: I('<path d="m6 9 6 6 6-6"/>'),
  close: I('<path d="M6 6l12 12M18 6 6 18"/>'),
  cal: I('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
};

let anim = null;
let pendingInstall = null;
const scrollMem = {};
let lastHash = location.hash;

// ---------- shell ----------
function setTop(title, { back, actions = '' } = {}) {
  const b = back ? `<button class="icon-btn" data-act="back" data-to="${back === true ? '' : back}" aria-label="Back">${ICON.back}</button>` : '';
  topbar.innerHTML = `${b}<h1>${esc(title)}</h1>${actions}`;
}
function toast(msg, link) {
  document.querySelector('.toast')?.remove();
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `<span>${msg}</span>${link ? `<a href="${link[1]}">${link[0]}</a>` : ''}`;
  document.body.append(t);
  t.addEventListener('click', () => t.remove());
  setTimeout(() => t.remove(), 3500);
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

function route() {
  scrollMem[lastHash] = window.scrollY;
  lastHash = location.hash;
  anim?.stop(); anim = null;
  document.body.classList.remove('has-cta');
  const [r, a] = (location.hash.slice(2) || 'ex').split('/');
  const tab = { ex: 'ex', cal: 'cal', day: 'cal', plans: 'plans', plan: 'plans', me: 'me' }[r] || 'ex';
  document.querySelectorAll('.nav a').forEach(n => n.classList.toggle('on', n.dataset.tab === tab));
  if (r === 'ex' && a) exerciseView(decodeURIComponent(a));
  else if (r === 'cal') calendarView();
  else if (r === 'day') dayView(a || today());
  else if (r === 'plans') plansView();
  else if (r === 'plan') planView(a);
  else if (r === 'me') profileView();
  else libraryView();
  window.scrollTo(0, scrollMem[location.hash] || 0);
}

// ---------- library ----------
const LS = { mode: 'muscle', group: 'all', sub: 'all', equip: 'all', q: '' };
const chip = (act, v, label, on) => `<button class="chip ${on ? 'on' : ''}" data-act="${act}" data-v="${v}">${esc(label)}</button>`;

function libraryView() {
  setTop('Exercises');
  view.innerHTML = `
    <div class="toolbar"><input class="search" id="q" type="search" placeholder="Search exercises or muscles" value="${esc(LS.q)}" autocomplete="off"></div>
    <div class="toolbar">
      <div class="seg"><button data-act="lib-mode" data-v="muscle" class="${LS.mode === 'muscle' ? 'on' : ''}">By muscle</button><button data-act="lib-mode" data-v="equip" class="${LS.mode === 'equip' ? 'on' : ''}">By equipment</button></div>
    </div>
    <div id="chips"></div><div id="list"></div>`;
  renderChips(); renderList();
  $('#q').addEventListener('input', e => { LS.q = e.target.value; renderList(); });
}
function renderChips() {
  let h = '';
  if (LS.mode === 'muscle') {
    h = `<div class="chips">${chip('lib-group', 'all', 'All', LS.group === 'all')}${GROUPS.map(g => chip('lib-group', g.id, g.name, LS.group === g.id)).join('')}</div>`;
    const g = GROUPS.find(x => x.id === LS.group);
    if (g) h += `<div class="chips sub" style="margin-top:6px">${chip('lib-sub', 'all', 'All ' + g.name.toLowerCase(), LS.sub === 'all')}${g.muscles.map(m => chip('lib-sub', m, MUSCLES[m].name, LS.sub === m)).join('')}</div>`;
  } else {
    h = `<div class="chips">${chip('lib-equip', 'all', 'All', LS.equip === 'all')}${Object.entries(EQUIP).map(([k, v]) => chip('lib-equip', k, v, LS.equip === k)).join('')}</div>`;
  }
  $('#chips').innerHTML = h;
}
function matchQ(ex, q) {
  q = q.trim().toLowerCase();
  if (!q) return true;
  const hay = [ex.name, ...[...ex.pri, ...ex.sec].map(m => `${MUSCLES[m].name} ${MUSCLES[m].latin} ${GROUPS.find(g => g.id === MUSCLES[m].group).name}`), ...ex.eq.map(e => EQUIP[e])].join(' ').toLowerCase();
  return q.split(/\s+/).every(w => hay.includes(w));
}
function card(ex) {
  return `<a class="card" href="#/ex/${ex.id}"><div class="fig-box">${thumb(ex)}</div><div class="card-body">
    <div class="card-title">${ex.name}</div><div class="card-sub">${ex.pri.map(m => MUSCLES[m].name).join(' · ')}</div>
    <div class="card-eq">${ex.eq.map(e => EQUIP[e]).join(' · ')}</div></div></a>`;
}
function renderList() {
  const pool = EXERCISES.filter(e => matchQ(e, LS.q));
  let secs;
  if (LS.mode === 'muscle') {
    const g = GROUPS.find(x => x.id === LS.group);
    if (!g) secs = GROUPS.map(g => ({ t: g.name, items: pool.filter(e => e.pri.some(m => MUSCLES[m].group === g.id)) }));
    else {
      const ms = LS.sub === 'all' ? g.muscles : [LS.sub];
      const main = pool.filter(e => e.pri.some(m => ms.includes(m)));
      const also = pool.filter(e => !main.includes(e) && e.sec.some(m => ms.includes(m)));
      secs = [{ t: 'Main focus', items: main }, { t: 'Also works it', items: also }];
    }
  } else {
    secs = LS.equip === 'all'
      ? Object.entries(EQUIP).map(([k, v]) => ({ t: v, items: pool.filter(e => e.eq.includes(k)) }))
      : [{ t: EQUIP[LS.equip], items: pool.filter(e => e.eq.includes(LS.equip)) }];
  }
  secs = secs.filter(s => s.items.length);
  $('#list').innerHTML = secs.length
    ? secs.map(s => `<div class="group-title"><h2>${s.t}</h2><span>${s.items.length}</span></div><div class="grid">${s.items.map(card).join('')}</div>`).join('')
    : `<div class="empty">No exercises match “${esc(LS.q)}”.</div>`;
}

// ---------- exercise detail ----------
function legendRows(ms, cls) {
  return ms.map(m => {
    const g = GROUPS.find(x => x.id === MUSCLES[m].group);
    return `<div class="row"><span class="dot ${cls}"></span><div><b>${MUSCLES[m].name}</b> <span class="lat">· ${g.name} · ${MUSCLES[m].latin}</span></div></div>`;
  }).join('');
}
function recHTML(ex, last) {
  const r = ex.rec;
  const target = ex.reps.split('×').pop().trim();
  const p = db.profile;
  const lastRow = last ? `<div class="rec-row small"><span class="muted">Last time · ${fmtDate(last.date)}</span><span>${last.sets.map(fmtSet).join(', ')}</span></div>` : '';
  if (r.bw) return `<div class="rec-big">Bodyweight</div><p class="muted small">Target: ${ex.reps}. ${r.note}</p>${lastRow}`;
  if (r.band) return `<div class="rec-big">${bandRec()}</div><p class="muted small">Target: ${ex.reps}. Pick a band that makes the last 3–4 reps hard.</p>${lastRow}`;
  const base = recWeight(ex);
  let h = `<div class="rec-row"><div><div class="muted small">Starting weight</div><div class="rec-big">${fmtW(base)} <small>${PER_LABEL[r.per]}</small></div></div></div>`;
  if (last) {
    const sg = suggest(ex, last);
    const best = Math.max(0, ...last.sets.map(s => e1rm(s.w, s.r) || 0));
    h += `<div class="rec-row"><div><div class="muted small">Next time (from your log)</div><div class="rec-big">${fmtW(sg.kg)}</div><div class="small muted">${sg.why}</div></div></div>${lastRow}`;
    if (best) h += `<div class="rec-row small"><span class="muted">Estimated 1-rep max</span><span>${fmtW(best)}</span></div>`;
  }
  const lvl = { beginner: 'beginner', intermediate: 'intermediate', advanced: 'advanced' }[p.level];
  h += `<p class="note">${p.set ? `Based on ${disp(p.bw)} ${unit()} bodyweight, ${lvl}.` : 'Using a default profile (70 kg, beginner).'} <a href="#/me" style="color:var(--accent)">Edit profile</a>. Pick a weight where ${target} reps leave 1–2 in reserve.</p>`;
  return h;
}
function chartSVG(pts) {
  const W = 320, H = 120, pad = 18;
  const ys = pts.map(p => p.y), lo = Math.min(...ys), hi = Math.max(...ys), span = hi - lo || 1;
  const X = i => pad + (W - pad * 2) * (pts.length === 1 ? 0.5 : i / (pts.length - 1));
  const Y = v => H - pad - (H - pad * 2) * ((v - lo) / span);
  const line = pts.map((p, i) => `${X(i).toFixed(1)},${Y(p.y).toFixed(1)}`).join(' ');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
    <polygon class="ar" points="${X(0)},${H - pad} ${line} ${X(pts.length - 1)},${H - pad}"/>
    <polyline class="ln" points="${line}"/>${pts.map((p, i) => `<circle class="pt" cx="${X(i)}" cy="${Y(p.y)}" r="3.5"/>`).join('')}
    <text x="2" y="${Y(hi) + 3}">${disp(hi)}</text><text x="2" y="${Y(lo) + 3}">${disp(lo)}</text></svg>`;
}
function historyHTML(id) {
  const h = history(id);
  if (!h.length) return `<p class="muted small">Nothing logged yet. Add this exercise to a workout and log your weights. Your progress shows up here.</p>`;
  const pts = h.filter(x => x.top > 0).slice(-12).map(x => ({ y: x.top }));
  return (pts.length > 1 ? `<div class="small muted">Top weight per session (${unit()})</div>${chartSVG(pts)}` : '') +
    `<div class="hist-list">${h.slice(-8).reverse().map(x => `<a class="hist-item" href="#/day/${x.date}"><span class="muted">${fmtDate(x.date)}</span><span>${x.sets.map(fmtSet).join(', ')}</span></a>`).join('')}</div>`;
}
function exerciseView(id) {
  const ex = EX[id];
  if (!ex) { location.hash = '#/ex'; return; }
  setTop(ex.name, { back: true });
  const last = lastPerf(id, '9999-12-31');
  const hl = hlFor(ex, MUSCLES);
  const dodont = ex.fig.bad ? `<div class="dodont">
      <figure class="ok"><div class="fig-box">${thumb(ex, ex.fig.bad.from === 's' ? 's' : 'e')}</div><figcaption><b>✓</b> Correct</figcaption></figure>
      <figure class="no"><div class="fig-box">${thumb(ex, 'bad')}</div><figcaption><b>✕</b> ${ex.fig.bad.txt}</figcaption></figure></div>` : '';
  view.innerHTML = `
    <div class="hero"><div class="fig-box" id="anim"></div>
      <div class="hero-ctl">
        <button class="play" data-act="anim-toggle" aria-label="Pause">${ICON.pause}</button>
        <div class="seg" id="anim-seg"><button data-act="anim-show" data-k="0">Start</button><button data-act="anim-show" data-k="1">End</button></div>
      </div></div>
    <div class="ex-head"><h1>${ex.name}</h1>
      <div>${ex.eq.map(e => `<span class="tag">${EQUIP[e]}</span>`).join('')}<span class="tag lvl">${ex.level}</span><span class="tag">${ex.reps}</span></div></div>
    <section class="sec"><h2>Muscles worked</h2>${bodyMap(ex.pri, ex.sec)}
      <div class="legend"><div class="small muted">Main target</div>${legendRows(ex.pri, 'is-pri')}
      ${ex.sec.length ? `<div class="small muted" style="margin-top:6px">Also works</div>${legendRows(ex.sec, 'is-sec')}` : ''}</div></section>
    <section class="sec"><h2>Recommended weight</h2>${recHTML(ex, last)}</section>
    <section class="sec"><h2>How to do it</h2><ol class="steps">${ex.steps.map(s => `<li>${s}</li>`).join('')}</ol></section>
    <section class="sec"><h2>What to avoid</h2>${dodont}<ul class="avoid">${ex.avoid.map(s => `<li>${s}</li>`).join('')}</ul></section>
    <section class="sec"><h2>Your history</h2>${historyHTML(id)}</section>
    <div class="cta"><button class="btn primary" data-act="add-ex" data-id="${id}">${ICON.plus} Add to a workout</button></div>`;
  document.body.classList.add('has-cta');
  anim = animate($('#anim'), ex, hl);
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
    const cls = ['d', d.slice(0, 7) !== m && 'out', d === t && 'today', has && 'has', has && (s.done ? 'done' : 'plan')].filter(Boolean).join(' ');
    grid += `<a class="${cls}" href="#/day/${d}"><span class="n">${Number(d.slice(8))}</span>${has ? `<span class="w">${esc(s.name)}</span>` : ''}</a>`;
  }
  const all = Object.entries(db.sessions).filter(([, s]) => s.items.length).sort(([a], [b]) => a < b ? -1 : 1);
  const up = all.filter(([d]) => d >= t).slice(0, 6);
  const past = all.filter(([d]) => d < t).slice(-6).reverse();
  const row = ([d, s]) => {
    const pd = parseISO(d);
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
    <p class="note" style="margin-top:8px">Tap a day to plan or log a workout. <span style="color:var(--accent)">○</span> planned · <span style="color:var(--ok)">●</span> done</p>
    <div class="group-title"><h2>Coming up</h2></div>
    <div class="up-list">${up.length ? up.map(row).join('') : `<div class="empty small">Nothing planned. Tap a day above to load a plan.</div>`}</div>
    ${past.length ? `<div class="group-title"><h2>Recent</h2></div><div class="up-list">${past.map(row).join('')}</div>` : ''}`;
}

// ---------- day ----------
function itemHTML(date, it, idx) {
  const ex = EX[it.ex];
  if (!ex) return '';
  const last = lastPerf(it.ex, date);
  const sg = suggest(ex, last, it.reps);
  const [lo] = parseReps(it.reps);
  const timed = isTimed(it.reps) || isTimed(ex.reps);
  const bw = ex.rec.bw || ex.rec.band;
  let prevW = null;
  const rows = it.sets.map((s, i) => {
    const ls = last?.sets[i];
    const phW = prevW != null ? disp(prevW) : sg.kg != null ? disp(sg.kg) : ls?.w != null ? disp(ls.w) : (bw ? '0' : '');
    if (s.w != null) prevW = s.w;
    const phR = ls?.r ?? lo ?? '';
    return `<div class="set-row ${s.done ? 'done' : ''}" data-i="${i}">
      <span class="n">${i + 1}</span><span class="last">${ls ? fmtSet(ls) : '—'}</span>
      <input data-f="w" type="number" inputmode="decimal" step="any" min="0" value="${disp(s.w)}" placeholder="${phW}" aria-label="Weight set ${i + 1}">
      <input data-f="r" type="number" inputmode="numeric" min="0" value="${s.r ?? ''}" placeholder="${phR}" aria-label="${timed ? 'Seconds' : 'Reps'} set ${i + 1}">
      <button class="chk" data-act="set-done" aria-label="Mark set ${i + 1} done">${ICON.check}</button></div>`;
  }).join('');
  const sugLine = bw ? (ex.rec.band ? `Suggested: ${bandRec()}` : 'Bodyweight. Log any added weight.') : sg.kg != null ? `Suggested: <b>${fmtW(sg.kg)}</b> · ${sg.why}` : '';
  return `<div class="item" data-idx="${idx}">
    <div class="item-head"><a class="fig-box" href="#/ex/${ex.id}">${thumb(ex)}</a>
      <div class="info"><a href="#/ex/${ex.id}">${ex.name}</a>
        <div class="meta">Target <b>${it.sets.length} × ${esc(it.reps)}</b>${last ? ` · Last time ${fmtDate(last.date, { day: 'numeric', month: 'short' })}: <b>${last.sets.map(fmtSet).join(', ')}</b>` : ' · First time'}</div>
        ${sugLine ? `<div class="sug">${sugLine}</div>` : ''}</div></div>
    <div class="sets"><div class="set-row hdr"><span>Set</span><span style="text-align:center">Last</span><span style="text-align:center">${bw ? '+' : ''}${unit()}</span><span style="text-align:center">${timed ? 'Sec' : 'Reps'}</span><span></span></div>${rows}</div>
    <div class="item-foot">
      <button class="btn sm" data-act="add-set">${ICON.plus.replace('<svg', '<svg width="15" height="15"')} Set</button>
      <button class="btn sm" data-act="rm-set">− Set</button>
      ${last ? `<button class="btn sm" data-act="fill-last">Use last</button>` : ''}
      <span style="flex:1"></span>
      <button class="btn sm ghost" data-act="item-up" aria-label="Move up">${ICON.up.replace('<svg', '<svg width="15" height="15"')}</button>
      <button class="btn sm ghost danger" data-act="rm-item" aria-label="Remove exercise">${ICON.trash.replace('<svg', '<svg width="15" height="15"')}</button>
    </div></div>`;
}
let curDate = null;
function dayView(date) {
  curDate = date;
  const t = today();
  const rel = date === t ? 'Today' : date === addDays(t, 1) ? 'Tomorrow' : date === addDays(t, -1) ? 'Yesterday' : '';
  setTop(fmtDate(date, { weekday: 'long', day: 'numeric', month: 'long' }), { back: '#/cal' });
  const s = getSession(date);
  const nav = `<div class="day-head"><a class="icon-btn" href="#/day/${addDays(date, -1)}" aria-label="Previous day">${ICON.back}</a>
    <div class="t"><b>${rel || fmtDate(date, { weekday: 'long' })}</b><span class="small muted">${fmtDate(date, { day: 'numeric', month: 'long', year: 'numeric' })}</span></div>
    <a class="icon-btn" href="#/day/${addDays(date, 1)}" aria-label="Next day">${ICON.next}</a></div>`;
  if (!s || !s.items.length) {
    view.innerHTML = `${nav}<div class="empty">${ICON.cal}<p>No workout on this day yet.</p></div>
      <div class="opt-list">
        <button class="opt" data-act="load-plan"><div><b>Load a plan</b><span>For example Glutes & Quads Day, Push Day, or one of yours</span></div></button>
        <button class="opt" data-act="pick-ex"><div><b>Build a custom workout</b><span>Pick exercises from the library</span></div></button>
      </div>`;
    return;
  }
  const allDone = s.items.length && s.items.every(it => it.sets.every(x => x.done));
  view.innerHTML = `${nav}
    ${s.done ? `<div class="done-banner"><span>✓ Workout complete</span><button class="btn sm ghost" data-act="toggle-done">Undo</button></div>` : ''}
    <input class="name-in" id="day-name" value="${esc(s.name)}" aria-label="Workout name">
    <div id="items">${s.items.map((it, i) => itemHTML(date, it, i)).join('')}</div>
    <div class="day-actions">
      <button class="btn" data-act="pick-ex">${ICON.plus.replace('<svg', '<svg width="16" height="16"')} Add exercises</button>
      <button class="btn" data-act="load-plan">Load a plan</button>
      <button class="btn" data-act="save-plan">Save as plan</button>
      <button class="btn danger" data-act="clear-day">Clear day</button>
    </div>
    ${!s.done ? `<button class="btn ${allDone ? 'primary' : ''} block" style="margin-top:10px" data-act="toggle-done">${ICON.check.replace('<svg', '<svg width="16" height="16"')} Finish workout</button>` : ''}`;
}
function refreshItem(idx) {
  const s = getSession(curDate);
  const el = view.querySelector(`.item[data-idx="${idx}"]`);
  if (el) el.outerHTML = itemHTML(curDate, s.items[idx], idx);
}

// ---------- plans ----------
function planCard(t) {
  const ex = t.items.slice(0, 4).map(i => EX[i.ex]).filter(Boolean);
  return `<a class="plan" href="#/plan/${t.id}"><div class="thumbs">${ex.map(e => `<div class="fig-box">${thumb(e)}</div>`).join('')}</div>
    <div class="t"><b>${esc(t.name)}</b><span>${t.items.length} exercises${t.desc ? ' · ' + esc(t.desc) : ''}</span></div>${ICON.next.replace('<svg', '<svg width="18" height="18" style="color:var(--dim);flex:none"')}</a>`;
}
function plansView() {
  setTop('Plans', { actions: `<button class="btn sm primary" data-act="new-plan">${ICON.plus.replace('<svg', '<svg width="15" height="15"')} New plan</button>` });
  const mine = db.templates;
  view.innerHTML = `
    <div class="group-title" style="margin-top:4px"><h2>My plans</h2><span>${mine.length}</span></div>
    ${mine.length ? mine.map(planCard).join('') : `<div class="sec small muted" style="margin-top:0">Create your own plan from any exercises, or copy a ready-made plan below and change it.</div>`}
    <div class="group-title"><h2>Ready-made plans</h2></div>
    ${allTemplates().filter(t => t.builtin).map(planCard).join('')}`;
}
function planView(id) {
  const t = getTemplate(id);
  if (!t) { location.hash = '#/plans'; return; }
  if (t.builtin) {
    setTop(t.name, { back: '#/plans' });
    view.innerHTML = `<p class="muted" style="margin-top:0">${esc(t.desc)}</p>
      ${t.items.map(it => { const ex = EX[it.ex]; return `<a class="pi" href="#/ex/${ex.id}"><div class="fig-box">${thumb(ex)}</div><div class="t"><b>${ex.name}</b><span class="small muted">${it.sets} × ${it.reps} · ${ex.pri.map(m => MUSCLES[m].name).join(', ')}</span></div></a>`; }).join('')}
      <div class="btn-row" style="margin-top:12px"><button class="btn primary" data-act="sched-plan" data-id="${t.id}">${ICON.cal.replace('<svg', '<svg width="16" height="16"')} Schedule on a day</button>
      <button class="btn" data-act="dup-plan" data-id="${t.id}">Copy & customize</button></div>`;
    return;
  }
  setTop('Edit plan', { back: '#/plans' });
  view.innerHTML = `
    <div class="field"><label for="plan-name">Plan name</label><input id="plan-name" data-plan="${t.id}" value="${esc(t.name)}"></div>
    <div id="plan-items">${t.items.map((it, i) => {
      const ex = EX[it.ex];
      if (!ex) return '';
      return `<div class="pi" data-i="${i}"><a class="fig-box" href="#/ex/${ex.id}">${thumb(ex)}</a><div class="t"><b>${ex.name}</b>
        <div class="ctl"><label>Sets</label><input data-pf="sets" type="number" inputmode="numeric" min="1" max="12" value="${it.sets}">
        <label>Reps</label><input class="reps" data-pf="reps" value="${esc(it.reps)}"></div></div>
        <div class="mv"><button data-act="plan-mv" data-v="-1" aria-label="Move up">${ICON.up}</button><button data-act="plan-mv" data-v="1" aria-label="Move down">${ICON.down}</button></div>
        <button class="icon-btn" data-act="plan-rm" aria-label="Remove" style="color:var(--bad)">${ICON.trash}</button></div>`;
    }).join('') || `<div class="empty small">No exercises yet.</div>`}</div>
    <button class="btn block" data-act="plan-add" data-id="${t.id}">${ICON.plus.replace('<svg', '<svg width="16" height="16"')} Add exercises</button>
    <div class="btn-row" style="margin-top:10px"><button class="btn primary" data-act="sched-plan" data-id="${t.id}" ${t.items.length ? '' : 'disabled'}>${ICON.cal.replace('<svg', '<svg width="16" height="16"')} Schedule on a day</button>
    <button class="btn danger" data-act="del-plan" data-id="${t.id}">Delete plan</button></div>`;
}

// ---------- profile ----------
function profileView() {
  const p = db.profile;
  setTop('Profile & settings');
  view.innerHTML = `
    <section class="sec" style="margin-top:0"><h2>About you</h2>
      <p class="note" style="margin-top:-4px">Used to estimate starting weights. After your first workout, suggestions come from your own log.</p>
      <div class="two">
        <div class="field"><label for="bw">Bodyweight (${p.unit})</label><input id="bw" data-p="bw" type="number" inputmode="decimal" value="${disp(p.bw)}"></div>
        <div class="field"><label for="sex">Sex</label><select id="sex" data-p="sex">
          <option value="f" ${p.sex === 'f' ? 'selected' : ''}>Female</option><option value="m" ${p.sex === 'm' ? 'selected' : ''}>Male</option>
          <option value="x" ${p.sex === 'x' ? 'selected' : ''}>Prefer not to say</option></select></div>
      </div>
      <div class="field"><label for="level">Experience</label><select id="level" data-p="level">
        <option value="beginner" ${p.level === 'beginner' ? 'selected' : ''}>Beginner (under 1 year of regular training)</option>
        <option value="intermediate" ${p.level === 'intermediate' ? 'selected' : ''}>Intermediate (1–3 years)</option>
        <option value="advanced" ${p.level === 'advanced' ? 'selected' : ''}>Advanced (3+ years)</option></select></div>
      <div class="field"><label>Units</label><div class="seg"><button data-act="unit" data-v="kg" class="${p.unit === 'kg' ? 'on' : ''}">kg</button><button data-act="unit" data-v="lb" class="${p.unit === 'lb' ? 'on' : ''}">lb</button></div></div>
    </section>
    <section class="sec"><h2>Your data</h2>
      <p class="note" style="margin-top:-4px">Everything is stored only on this phone. Export a backup now and then so you don't lose your log if you clear the browser or switch phones.</p>
      <div class="btn-row"><button class="btn" data-act="export">Export backup</button>
        <label class="btn">Import backup<input type="file" id="import" accept="application/json,.json" hidden></label></div>
      <p class="small muted" style="margin-bottom:0">${Object.keys(db.sessions).length} workout days · ${db.templates.length} custom plans</p>
    </section>
    ${pendingInstall ? `<section class="sec"><h2>Install</h2><p class="note" style="margin-top:-4px">Add Gym Atlas to your home screen so it opens like a normal app and works offline.</p><button class="btn primary" data-act="install">Install app</button></section>` : ''}
    <section class="sec"><h2>Good to know</h2><p class="small muted" style="margin:0">Recommended weights are starting estimates, not prescriptions. Warm up, use a weight you can control with good form, and stop if something hurts.</p></section>
    <button class="btn danger block" style="margin-top:14px" data-act="reset">Delete all my data</button>`;
}

// ---------- sheets ----------
function pickExercises(title, onDone) {
  const sel = [];
  const st = { q: '', g: 'all' };
  sheet(`${sheetHead(title)}
    <div class="sheet-body"><input class="search" data-s="q" type="search" placeholder="Search" autocomplete="off">
      <div class="chips" data-s="chips" style="margin:8px -14px 4px"></div><div data-s="list"></div></div>
    <div class="sheet-foot"><button class="btn primary block" data-s="done" disabled>Add exercises</button></div>`, (el, close) => {
    const list = el.querySelector('[data-s="list"]'), done = el.querySelector('[data-s="done"]');
    const chipsEl = el.querySelector('[data-s="chips"]');
    const draw = () => {
      chipsEl.innerHTML = [['all', 'All'], ...GROUPS.map(g => [g.id, g.name])].map(([v, l]) => `<button class="chip ${st.g === v ? 'on' : ''}" data-g="${v}">${l}</button>`).join('');
      const items = EXERCISES.filter(e => matchQ(e, st.q) && (st.g === 'all' || e.pri.some(m => MUSCLES[m].group === st.g)));
      list.innerHTML = items.map(e => `<div class="pick ${sel.includes(e.id) ? 'on' : ''}" data-id="${e.id}"><div class="fig-box">${thumb(e)}</div>
        <div class="t"><b>${e.name}</b><span>${e.pri.map(m => MUSCLES[m].name).join(' · ')} · ${e.eq.map(q => EQUIP[q]).join(', ')}</span></div><span class="box"></span></div>`).join('') || '<div class="empty small">No match</div>';
      done.disabled = !sel.length;
      done.textContent = sel.length ? `Add ${sel.length} exercise${sel.length > 1 ? 's' : ''}` : 'Add exercises';
    };
    el.querySelector('[data-s="q"]').addEventListener('input', e => { st.q = e.target.value; draw(); });
    el.addEventListener('click', e => {
      const c = e.target.closest('[data-g]');
      if (c) { st.g = c.dataset.g; draw(); return; }
      const p = e.target.closest('.pick');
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
      if (o) { applyTemplate(date, getTemplate(o.dataset.id), mode === 'replace'); close(); dayView(date); window.scrollTo(0, 0); }
    });
  });
}

// ---------- actions ----------
const curItem = b => Number(b.closest('.item')?.dataset.idx);
const ACT = {
  back(b) { if (b.dataset.to) location.hash = b.dataset.to; else if (window.history.length > 1) window.history.back(); else location.hash = '#/ex'; },
  'lib-mode'(b) { LS.mode = b.dataset.v; libraryView(); },
  'lib-group'(b) { LS.group = b.dataset.v; LS.sub = 'all'; renderChips(); renderList(); },
  'lib-sub'(b) { LS.sub = b.dataset.v; renderChips(); renderList(); },
  'lib-equip'(b) { LS.equip = b.dataset.v; renderChips(); renderList(); },
  'anim-toggle'(b) {
    if (!anim) return;
    if (anim.playing) { anim.pause(); b.innerHTML = ICON.play; b.setAttribute('aria-label', 'Play'); }
    else { anim.play(); b.innerHTML = ICON.pause; b.setAttribute('aria-label', 'Pause'); $('#anim-seg').querySelectorAll('button').forEach(x => x.classList.remove('on')); }
  },
  'anim-show'(b) {
    anim?.show(Number(b.dataset.k));
    const p = $('.play'); p.innerHTML = ICON.play; p.setAttribute('aria-label', 'Play');
    $('#anim-seg').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  },
  'add-ex'(b) {
    const id = b.dataset.id;
    pickDate(`Add ${EX[id].name} to…`, d => {
      const s = ensureSession(d, 'Workout');
      s.items.push(newItem(id, 3));
      s.done = false;
      save();
      toast(`Added to ${fmtDate(d)}`, ['Open', `#/day/${d}`]);
    });
  },
  'cal-move'(b) {
    const m = calMonth || today().slice(0, 7);
    const [y, mo] = m.split('-').map(Number);
    const d = new Date(y, mo - 1 + Number(b.dataset.v), 1);
    calMonth = iso(d).slice(0, 7);
    calendarView();
  },
  'load-plan'() { choosePlan(curDate); },
  'pick-ex'() {
    pickExercises('Add exercises', ids => {
      const s = ensureSession(curDate, 'Custom workout');
      for (const id of ids) s.items.push(newItem(id, 3));
      s.done = false;
      save(); dayView(curDate);
    });
  },
  'set-done'(b) {
    const idx = curItem(b), row = b.closest('.set-row'), i = Number(row.dataset.i);
    const s = getSession(curDate), set = s.items[idx].sets[i];
    const wIn = row.querySelector('[data-f="w"]'), rIn = row.querySelector('[data-f="r"]');
    if (!set.done) {
      if (set.w == null && wIn.placeholder !== '') { set.w = toKg(wIn.placeholder); wIn.value = disp(set.w); }
      if (set.r == null && rIn.placeholder !== '') { set.r = Number(rIn.placeholder); rIn.value = set.r; }
    }
    set.done = !set.done;
    row.classList.toggle('done', set.done);
    save();
    if (set.done && s.items.every(it => it.sets.every(x => x.done))) {
      s.done = true; save();
      toast('Workout complete. Nice work!');
      dayView(curDate);
    }
  },
  'add-set'(b) {
    const idx = curItem(b), it = getSession(curDate).items[idx];
    const prev = it.sets[it.sets.length - 1];
    it.sets.push({ w: prev?.w ?? null, r: null, done: false });
    save(); refreshItem(idx);
  },
  'rm-set'(b) {
    const idx = curItem(b), it = getSession(curDate).items[idx];
    if (it.sets.length > 1) { it.sets.pop(); save(); refreshItem(idx); }
  },
  'fill-last'(b) {
    const idx = curItem(b), it = getSession(curDate).items[idx];
    const last = lastPerf(it.ex, curDate);
    if (!last) return;
    while (it.sets.length < last.sets.length) it.sets.push({ w: null, r: null, done: false });
    it.sets.forEach((s, i) => { const l = last.sets[i] || last.sets[last.sets.length - 1]; if (!s.done) { s.w = l.w; s.r = l.r; } });
    save(); refreshItem(idx);
  },
  'item-up'(b) {
    const idx = curItem(b), s = getSession(curDate);
    if (idx > 0) { [s.items[idx - 1], s.items[idx]] = [s.items[idx], s.items[idx - 1]]; save(); dayView(curDate); }
  },
  'rm-item'(b) {
    const idx = curItem(b), s = getSession(curDate);
    if (!confirm(`Remove ${EX[s.items[idx].ex].name} from this day?`)) return;
    s.items.splice(idx, 1);
    if (!s.items.length) delete db.sessions[curDate];
    save(); dayView(curDate);
  },
  'toggle-done'() { const s = getSession(curDate); s.done = !s.done; save(); dayView(curDate); if (s.done) toast('Workout marked as done'); },
  'clear-day'() {
    if (!confirm('Remove this workout and everything logged in it?')) return;
    delete db.sessions[curDate]; save(); dayView(curDate);
  },
  'save-plan'() {
    const s = getSession(curDate);
    const name = prompt('Name for this plan', s.name || 'My plan');
    if (!name) return;
    const t = { id: 'u-' + uid(), name: name.trim(), desc: '', items: s.items.map(it => ({ ex: it.ex, sets: it.sets.length, reps: it.reps })) };
    db.templates.unshift(t); save();
    toast('Saved to your plans', ['View', `#/plan/${t.id}`]);
  },
  'new-plan'() {
    const t = { id: 'u-' + uid(), name: 'My plan', desc: '', items: [] };
    db.templates.unshift(t); save();
    location.hash = `#/plan/${t.id}`;
    setTimeout(() => pickExercises('Add exercises to your plan', ids => addToPlan(t.id, ids)), 50);
  },
  'dup-plan'(b) {
    const src = getTemplate(b.dataset.id);
    const t = { id: 'u-' + uid(), name: src.name + ' (mine)', desc: src.desc, items: src.items.map(i => ({ ...i })) };
    db.templates.unshift(t); save();
    location.hash = `#/plan/${t.id}`;
  },
  'del-plan'(b) {
    if (!confirm('Delete this plan? Workouts already on your calendar are kept.')) return;
    db.templates = db.templates.filter(t => t.id !== b.dataset.id); save();
    location.hash = '#/plans';
  },
  'plan-add'(b) { pickExercises('Add exercises to your plan', ids => addToPlan(b.dataset.id, ids)); },
  'plan-mv'(b) {
    const t = getTemplate($('#plan-name').dataset.plan), i = Number(b.closest('.pi').dataset.i), j = i + Number(b.dataset.v);
    if (j < 0 || j >= t.items.length) return;
    [t.items[i], t.items[j]] = [t.items[j], t.items[i]]; save(); planView(t.id);
  },
  'plan-rm'(b) {
    const t = getTemplate($('#plan-name').dataset.plan);
    t.items.splice(Number(b.closest('.pi').dataset.i), 1); save(); planView(t.id);
  },
  'sched-plan'(b) {
    const t = getTemplate(b.dataset.id);
    pickDate(`Schedule “${t.name}”`, d => {
      const s = getSession(d);
      const replace = !(s && s.items.length) || confirm(`${fmtDate(d)} already has a workout. Replace it? (Cancel adds these exercises to it instead.)`);
      applyTemplate(d, t, replace);
      location.hash = `#/day/${d}`;
    });
  },
  unit(b) {
    db.profile.unit = b.dataset.v; save(); profileView();
  },
  export() {
    const blob = new Blob([JSON.stringify({ app: 'gym-atlas', version: 1, exported: new Date().toISOString(), ...db }, null, 2)], { type: 'application/json' });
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
    if (!confirm('Delete your profile, plans and every logged workout from this phone? This cannot be undone.')) return;
    replaceAll({}); toast('All data deleted'); profileView();
  },
};
function addToPlan(id, ids) {
  const t = getTemplate(id);
  for (const ex of ids) t.items.push({ ex, sets: 3, reps: EX[ex].reps.split('×').pop().trim() });
  save(); planView(id);
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled) return;
  const fn = ACT[b.dataset.act];
  if (fn) { e.preventDefault(); fn(b, e); }
});
view.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.f) {
    const idx = curItem(t), i = Number(t.closest('.set-row').dataset.i);
    const set = getSession(curDate).items[idx].sets[i];
    if (t.dataset.f === 'w') {
      set.w = toKg(t.value);
      // later empty sets default to the weight just entered
      let row = t.closest('.set-row').nextElementSibling;
      while (row && set.w != null) {
        const inp = row.querySelector('[data-f="w"]');
        if (inp.value !== '') break;
        inp.placeholder = disp(set.w);
        row = row.nextElementSibling;
      }
    } else set.r = t.value === '' ? null : Math.round(Number(t.value));
    save();
  } else if (t.dataset.pf) {
    const tpl = getTemplate($('#plan-name').dataset.plan);
    const it = tpl.items[Number(t.closest('.pi').dataset.i)];
    if (t.dataset.pf === 'sets') it.sets = Math.max(1, Math.min(12, Number(t.value) || 3));
    else it.reps = t.value.trim() || it.reps;
    save();
  } else if (t.dataset.p) {
    const p = db.profile;
    if (t.dataset.p === 'bw') p.bw = toKg(t.value) || p.bw;
    else p[t.dataset.p] = t.value;
    p.set = true; save();
    toast('Profile saved');
  } else if (t.id === 'import' && t.files[0]) {
    t.files[0].text().then(txt => {
      const data = JSON.parse(txt);
      if (!data.sessions || !data.profile) throw new Error('bad');
      if (!confirm('Replace all data on this phone with the backup?')) return;
      replaceAll({ profile: data.profile, templates: data.templates || [], sessions: data.sessions });
      toast('Backup restored'); profileView();
    }).catch(() => toast('That file is not a Gym Atlas backup'));
  }
});
view.addEventListener('input', e => {
  if (e.target.id === 'day-name') { getSession(curDate).name = e.target.value; save(); }
  if (e.target.id === 'plan-name') { getTemplate(e.target.dataset.plan).name = e.target.value; save(); }
});
// Select all text in a number field on focus so a new value can be typed straight away.
view.addEventListener('focusin', e => { if (e.target.matches('.set-row input')) setTimeout(() => e.target.select(), 0); });

window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); pendingInstall = e; });
window.addEventListener('hashchange', route);
route();

if ('serviceWorker' in navigator && (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname) || location.search.includes('sw'))) {
  navigator.serviceWorker.register('sw.js');
}
