// What belongs to a week next to the workouts: yoga, Pilates and practice sessions, challenge days, moving all of it to
// other days (#/arrange/<monday>), how much of it you want, and favourite or disliked exercises.
// app.js passes its helpers in H. The data side is in agenda.js.
import { EX } from './data.js';
import { MOVE } from './mobility.js';
import { FLOW, flowMin, levelFor, sessionId, agendaOf, setAgenda, isAfter, isSession, listOf, ownFlows } from './flows.js';
import { STUDIO_HOW, STUDIO_KINDS, studioOf, goalsOf } from './goals.js';
import { flowsOn, challengesOn, ownSession, hasItems, started, blocked, moveWorkout, pushChain, pushLater, moveFlow, moveChallenge, snapshot, link, unlink, openActs, moveAct, noSwitch, switchDays } from './agenda.js';
import { activitiesOn, activityName, kindOf } from './energy.js';
import { db, save, today, addDays, parseISO, fmtDate, likeOf, setLike } from './store.js';

const WORD = ['', 'Easy', 'Medium', 'Hard'];
export const flowEmoji = f => (f.kind === 'pilates' ? '🤸‍♀️' : f.group?.startsWith('learn.') || f.kind === 'pose' ? '🎯' : f.kind === 'mobility' ? '🌅' : '🧘‍♀️');
// "Yoga", "Pilates", "Front split practice": short names for badges and the calendar
export const flowShort = f => (f.own ? f.name : f.kind === 'pilates' && f.group ? 'Pilates' : f.kind === 'yoga' && f.group ? 'Yoga' : f.pose ? `${MOVE[f.pose].name} practice` : f.name);

export default function weekViews(H) {
  const { $, view, esc, small, ICON, thumb, setTop, sheet, sheetHead, toast, keepScroll, redraw, scoreOf } = H;
  const day = d => fmtDate(d, { weekday: 'long', day: 'numeric', month: 'short' });
  const dayS = d => fmtDate(d, { weekday: 'short', day: 'numeric' });
  const dist = d => (d === today() ? 'today' : d === addDays(today(), 1) ? 'tomorrow' : fmtDate(d, { weekday: 'long' }));

  // ---------- how much, what, which positions (profile and Plan my week) ----------
  let posesOpen = false;
  const chip = (act, v, label, on) => `<button class="chip ${on ? 'on' : ''}" aria-pressed="${on}" data-act="${act}" data-v="${v}">${label}</button>`;
  function studioHTML(p) {
    const S = studioOf(p), poses = listOf('pose'), learn = goalsOf(p).includes('skill') || (S.own > 0 && S.kinds.includes('learn'));
    return `<div class="studio"><div class="field"><label>Yoga, Pilates and positions</label>
        <div class="seg how-seg">${Object.entries(STUDIO_HOW).map(([k, [l]]) => `<button data-act="st-how" data-v="${k}" class="${S.how === k ? 'on' : ''}" aria-pressed="${S.how === k}">${l}</button>`).join('')}</div>
        <span class="note">${STUDIO_HOW[S.how][1]}.${S.after ? ' Long stretches come after the weights, and one full rest day stays free.' : ''}</span></div>
      ${S.own ? `<div class="field"><label>What kind of session</label><div class="chips wrap">${Object.entries(STUDIO_KINDS).map(([k, [l]]) => chip('st-kind', k, l, S.kinds.includes(k))).join('')}</div>
        <span class="note">${S.kinds.map(k => `${STUDIO_KINDS[k][0]}: ${STUDIO_KINDS[k][1].toLowerCase()}`).join('. ')}.${S.kinds.length > S.own ? ' They take turns from week to week.' : ''}</span></div>
      <div class="field"><label>Length</label><div class="seg">${[15, 30, 45].map(m => `<button data-act="st-min" data-v="${m}" class="${S.min === m ? 'on' : ''}">${m} min</button>`).join('')}</div></div>` : ''}
      ${learn && S.after ? `<div class="field"><label>Positions you want to learn</label>${S.chosen.length && !posesOpen ? `<div class="chips wrap">${S.chosen.map(id => `<span class="chip on">${esc(MOVE[id].name)}</span>`).join('')}<button class="chip" data-act="st-poses">${small(ICON.edit, 13)} Change</button></div>` : `<div class="pose-grid">${poses.map(m => `<button class="pose-pick ${S.chosen.includes(m.id) ? 'on' : ''}" aria-pressed="${S.chosen.includes(m.id)}" data-act="st-pose" data-v="${m.id}"><span class="fig-box">${thumb(m)}</span><b>${esc(m.name)}</b><small>${WORD[m.level]}</small></button>`).join('')}</div>${S.chosen.length ? '<button class="btn block sm" style="margin-top:10px" data-act="st-poses">Done</button>' : ''}`}
        <span class="note">${S.chosen.length ? `${S.chosen.length} chosen.${S.chosen.length > 3 ? ' With more than 3, each one gets little practice.' : ' They take turns over the week, and the practice gets harder as you improve.'}` : `Pick one or more. Until then you practise the ${MOVE[S.poses[0]]?.name.toLowerCase() || 'boat'}.`}</span></div>` : ''}</div>`;
  }
  const setStudio = o => { if (!H.mayChange()) return; db.profile.studio = { ...db.profile.studio, ...o }; save(); redraw(); };

  // ---------- what else is on a day ----------
  const taskText = H.dayText;
  const more = (act, data) => `<button class="icon-btn" data-act="${act}" ${data} aria-label="Move, change or remove">${small(ICON.more, 20)}</button>`;
  function flowRow(date, x, tools = true) {
    const f = x.f, late = !x.done && date < today();
    return `<div class="ch-row ${x.done ? 'done' : ''}"><a class="ch-go" href="#/flow/${f.id}"><span class="ch-emo">${flowEmoji(f)}</span><span class="t"><b>${esc(f.name)}</b><span>${flowMin(f)} min${f.level ? ` · ${WORD[f.level]}` : ''}${isAfter(f) && hasItems(date) && !x.done ? ' · after your workout' : ''}${late ? ' · not done' : ''}</span></span></a>
      ${x.done ? `<span class="badge ok">${small(ICON.check, 13)} Done</span>` : `${date === today() ? `<a class="rt-play" href="#/flow/${f.id}" aria-label="Start ${esc(f.name)}">${ICON.play}</a>` : ''}${tools ? more('flow-more', `data-date="${date}" data-id="${x.id}"`) : ''}`}</div>`;
  }
  function chRow(date, x, tools = true) {
    return `<div class="ch-row ${x.done ? 'done' : ''}"><a class="ch-go" href="#/challenge/${x.c.id}"><span class="ch-emo">${x.c.emoji}</span><span class="t"><b>${esc(x.c.name)}</b><span>Day ${x.i + 1}: ${esc(taskText(x.c, x.day))}${x.inside && !x.done ? ' · in this workout, tick it once' : ''}</span></span></a>
      ${x.done ? `<span class="badge ok">${small(ICON.check, 13)} Done</span>` : tools ? more('chd-more', `data-date="${date}" data-id="${x.c.id}"`) : small(ICON.next, 18)}</div>`;
  }
  const isTest = x => x.day.k === 'test' && !x.done;
  const afterRows = date => flowsOn(date).filter(x => x.planned && isAfter(x.f) && hasItems(date));
  // Tests come first, while you are fresh
  const testsHTML = date => {
    const l = challengesOn(date).filter(isTest);
    return l.length ? `<section class="sec ch-first"><h2>${small(ICON.target, 17)} Test first, while you are fresh</h2>${l.map(x => chRow(date, x)).join('')}</section>` : '';
  };
  // In place of the stretching of the workout
  const afterHTML = date => {
    const l = afterRows(date);
    return l.length ? `<section class="sec after-sec"><h2>${small(ICON.leaf, 17)} After your workout</h2>${l.map(x => flowRow(date, x)).join('')}</section>` : '';
  };
  function extrasHTML(date) {
    const has = hasItems(date), F = flowsOn(date).filter(x => !(x.planned && isAfter(x.f) && has)), C = challengesOn(date).filter(x => !has || !isTest(x));
    return `<section class="sec"><h2>Yoga, Pilates and challenges</h2>${C.map(x => chRow(date, x)).join('')}${F.map(x => flowRow(date, x)).join('')}
      ${F.length || C.length ? '' : '<p class="note" style="margin-top:-4px">Guided sessions of 10 to 45 minutes, for this day or any other.</p>'}
      ${date >= today() ? `<button class="btn block" style="margin-top:10px" data-act="flow-add" data-date="${date}">${small(ICON.plus)} Add a session</button>` : ''}</section>`;
  }
  // Today: sessions and challenges of today, and what the challenges ask for next
  function todayHTML(skip) {
    const t = today(), F = flowsOn(t).filter(x => x.id !== skip), C = challengesOn(t), rest = H.resting(C.map(x => x.c.id));
    return F.length || C.length || rest ? `<section class="sec ch-sec"><div class="sec-h"><h2>${hasItems(t) ? 'Also today' : 'Today'}</h2><a class="link-btn" href="#/challenges">Challenges ${small(ICON.next, 14)}</a></div>
      ${C.map(x => chRow(t, x, false)).join('')}${F.map(x => flowRow(t, x, false)).join('')}${rest}</section>` : '';
  }

  // ---------- choose a session ----------
  function sessionSheet(title, onPick, after = false) {
    const S = studioOf(db.profile), poses = [...new Set([...S.poses, ...listOf('pose').map(m => m.id)])];
    const own = ownFlows();
    let group = S.kinds[0] === 'pilates' ? 'pilates' : 'yoga', pose = S.poses[0] || 'po-front-split';
    sheet(`${sheetHead(title)}<div class="sheet-body" data-s="body"></div>`, (el, close) => {
      const body = el.querySelector('[data-s="body"]');
      const draw = () => {
        const named = group === 'short' || group === 'own', g = group === 'learn' ? `learn.${pose}` : group, lv = levelFor(g), mins = group === 'learn' ? [10, 15, 30, 45] : [15, 30, 45];
        body.innerHTML = `<div class="seg wide">${[['pilates', 'Pilates'], ['yoga', 'Yoga'], ['learn', 'Positions'], ['short', 'Stretching'], ...(own.length ? [['own', 'Mine']] : [])].map(([k, l]) => `<button data-g="${k}" class="${group === k ? 'on' : ''}">${l}</button>`).join('')}</div>
          ${group === 'learn' ? `<div class="chips wrap" style="margin:12px 0 4px">${poses.map(id => `<button class="chip ${pose === id ? 'on' : ''}" data-p="${id}">${esc(MOVE[id].name)}</button>`).join('')}</div>` : ''}
          <div style="margin-top:12px">${(group === 'own' ? own.map(f => f.id) : group === 'short' ? ['after-legs', 'after-upper', 'after-full', 'morning', 'hips', 'relax'] : mins.map(m => sessionId(g, m, lv))).map(id => FLOW[id]).filter(Boolean).map(f => `<button class="opt" data-id="${f.id}"><span class="ch-emo">${flowEmoji(f)}</span><div><b>${named ? esc(f.name) : `${flowMin(f)} min`}</b><span>${named ? `${flowMin(f)} min · ${esc(f.sub)}` : `${WORD[f.level]} · ${f.moves.length} moves${isAfter(f) ? ' · good right after a workout' : ''}`}</span></div></button>`).join('')}</div>
          ${named ? '' : '<p class="note">Change the level in Plans, Yoga & Pilates, Ready-made.</p>'}`;
      };
      if (after) group = 'short';
      el.addEventListener('click', e => {
        const a = e.target.closest('[data-g]'), b = e.target.closest('[data-p]'), c = e.target.closest('[data-id]');
        if (a) { group = a.dataset.g; draw(); }
        if (b) { pose = b.dataset.p; draw(); }
        if (c) { close(); onPick(c.dataset.id); }
      });
      draw();
    });
  }

  // ---------- move to another day ----------
  const moved = (text, undo) => { redraw(); toast(text, ['Undo', () => { undo(); redraw(); toast('Undone'); }]); };
  // days: [{ date, what, note, off }], push: text for "one day later" or ''
  function daySheet(title, days, onPick, push, onPush) {
    sheet(`${sheetHead(title)}<div class="sheet-body">
      ${push ? `<button class="opt" data-push><span class="ic">${ICON.next}</span><div><b>One day later, and the rest moves along</b><span>${esc(push)}</span></div></button><div class="small muted" style="margin:12px 0 8px">Or choose a day</div>` : ''}
      <div class="mv-days">${days.map(d => `<button data-d="${d.date}" ${d.off ? 'disabled' : ''}><span class="mv-d"><b>${parseISO(d.date).getDate()}</b><small>${fmtDate(d.date, { weekday: 'short' })}</small></span><span class="mv-t"><b>${esc(d.what || 'Free')}</b><small>${esc(d.note || '')}</small></span></button>`).join('')}</div></div>`, (el, close) => el.addEventListener('click', e => {
      const d = e.target.closest('[data-d]');
      if (d && !d.disabled) { close(); onPick(d.dataset.d); }
      if (e.target.closest('[data-push]')) { close(); onPush(); }
    }));
  }
  const onDay = d => [hasItems(d) && db.sessions[d].name, ...openActs(d).map(activityName), ...flowsOn(d).filter(x => ownSession(x.f)).map(x => flowShort(x.f)), ...challengesOn(d).filter(x => !x.inside).map(x => x.c.name)].filter(Boolean).join(' + ');
  const ahead = from => { const a = from < today() ? today() : addDays(today(), 0), n = Math.max(10, Math.round((parseISO(from) - parseISO(a)) / 864e5) + 8); return Array.from({ length: n }, (_, i) => addDays(a, i)); };
  const say = L => L.map(x => `${x.name} to ${dayS(x.to)}`).join(', ');
  function doWorkout(from, to) { const no = blocked(from, to); if (no) return toast(no); const undo = snapshot(), L = moveWorkout(from, to); H.afterMove(from, to); moved(`Moved ${esc(say(L))}`, undo); }
  function doFlow(id, from, to) { if (from === to) return; const undo = snapshot(); moveFlow(id, from, to); moved(`${esc(flowShort(FLOW[id]))} moved to ${dayS(to)}`, undo); }
  function doChallenge(id, from, to) {
    if (from === to) return;
    if (to < today()) return toast('That day is over');
    const undo = snapshot(), name = challengesOn(from).find(x => x.c.id === id)?.c.name || 'Challenge day';
    if (!moveChallenge(id, from, to)) { undo(); return toast('That day already has this challenge'); }
    moved(`${esc(name)} moved to ${dayS(to)}`, undo);
  }
  function doAct(id, from, to) { if (from === to) return; if (to < today()) return toast('That day is over'); const undo = snapshot(), a = openActs(from).find(x => x.id === id); moveAct(id, from, to); moved(`${esc(activityName(a))} moved to ${dayS(to)}`, undo); }
  // two days change places, with everything on them
  function doSwitch(a, b) { const no = noSwitch(a, b); if (no) return toast(no); const undo = snapshot(); switchDays(a, b); moved(`${dayS(a)} and ${dayS(b)} changed places`, undo); }
  function switchSheet(a) {
    const what = onDay(a);
    daySheet(`Switch ${dist(a)} with…`, ahead(a).slice(0, 14).map(d => { const b = onDay(d), no = noSwitch(a, d); return { date: d, what: b || 'Rest', off: !!no || (!what && !b), note: d === a ? 'This day' : no || (b && what ? 'They change places' : b ? `It goes to ${fmtDate(a, { weekday: 'long' })}` : what ? `${what} goes here` : '') }; }), b => doSwitch(a, b));
  }
  function moveWorkoutSheet(from) {
    if (started(from)) return toast('This workout is already started');
    const chain = pushChain(from), days = ahead(from).map(d => ({ date: d, what: onDay(d), off: !!blocked(from, d), note: d === from ? 'It is here now' : blocked(from, d) || (!hasItems(d) ? '' : from < today() ? 'The workouts after it move along' : 'They change places') }));
    daySheet(`Move “${esc(db.sessions[from].name)}”`, days, to => doWorkout(from, to), say(chain), () => { const undo = snapshot(), L = pushLater(from); H.afterMove(from, L[0].to); moved(`Moved ${esc(say(L))}`, undo); });
  }
  const moveFlowSheet = (id, from) => daySheet(`Move “${esc(FLOW[id].name)}”`, ahead(from).map(d => ({ date: d, what: onDay(d), off: d === from || agendaOf(d).includes(id), note: d === from ? 'It is here now' : '' })), to => doFlow(id, from, to));
  function moveChSheet(id, from) {
    const x = challengesOn(from).find(y => y.c.id === id), has = d => challengesOn(d).some(y => y.c.id === id);
    daySheet(`Move “${esc(x.c.name)}”`, ahead(from).map(d => ({ date: d, what: onDay(d), off: has(d), note: d === from ? 'It is here now' : has(d) ? 'This challenge is already on that day' : '' })), to => doChallenge(id, from, to));
  }

  // ---------- the week, to move things around ----------
  let cur = null;
  function arrangeView(start) {
    const t = today();
    cur = start = H.weekStart(start || t);
    setTop('Move or switch days', { back: '#/cal' });
    const days = [0, 1, 2, 3, 4, 5, 6].map(n => addDays(start, n));
    const item = (kind, id, date, body, fixed) => `<div class="arr-i ${kind} ${fixed ? 'fixed' : ''}" data-k="${kind}" data-id="${id}" data-date="${date}">${fixed ? '' : `<span class="drag" aria-hidden="true">${ICON.grip}</span>`}<button class="arr-b" data-act="arr-pick" ${fixed ? 'disabled' : ''}>${body}</button>${fixed ? `<span class="badge ${fixed === 'Done' ? 'ok' : ''}">${fixed}</span>` : ''}</div>`;
    const R = scoreOf(start), warn = R.findings.filter(f => f.type === 'warn' && /in a row|rest day/i.test(f.title));
    view.innerHTML = `<div class="week-nav"><button class="icon-btn" data-act="arr-week" data-v="-7" aria-label="Previous week">${ICON.back}</button><b>${fmtDate(start, { day: 'numeric', month: 'short' })} – ${fmtDate(days[6], { day: 'numeric', month: 'short' })}</b><button class="icon-btn" data-act="arr-week" data-v="7" aria-label="Next week">${ICON.next}</button></div>
      <p class="sec-intro">Drag ${small(ICON.grip, 14)} to another day, or tap to choose one. Tap ${small(ICON.swap, 14)} to switch two whole days.</p>
      <div class="arr">${days.map(d => {
        const s = db.sessions[d], has = hasItems(d), C = challengesOn(d), inn = C.filter(x => x.inside), F = flowsOn(d).filter(x => !(isAfter(x.f) && has && x.planned));
        const after = has ? afterRows(d) : [];
        const w = has ? item('w', '', d, `<b>${esc(s.name)}</b><small>${s.items.length} exercise${s.items.length === 1 ? '' : 's'}${after.length ? ` · then ${after[0].f.id.startsWith('after-') ? 'stretching' : esc(flowShort(after[0].f).toLowerCase())}` : ''}</small>${inn.length ? `<span class="arr-in">${inn.map(x => `${x.c.emoji} ${esc(x.c.name)}`).join(' · ')}</span>` : ''}`, s.done ? 'Done' : started(d) ? (d < t ? 'Partly done' : 'Started') : '') : '';
        const rows = [w, ...C.filter(x => !x.inside).map(x => item('c', x.c.id, d, `<b>${x.c.emoji} ${esc(x.c.name)}</b><small>Day ${x.i + 1}${x.day.k === 'test' ? ', test' : ''}</small>`, x.done ? 'Done' : '')), ...F.map(x => item('f', x.id, d, `<b>${flowEmoji(x.f)} ${esc(flowShort(x.f))}</b><small>${flowMin(x.f)} min</small>`, x.done ? 'Done' : '')), ...activitiesOn(d).map(a => item('a', esc(a.id), d, `<b>${kindOf(a).emoji} ${esc(activityName(a))}</b><small>${a.min} min</small>`, openActs(d).includes(a) ? '' : 'Done'))].filter(Boolean);
        return `<section class="arr-d ${d === t ? 'today' : ''} ${d < t ? 'past' : ''}" data-d="${d}"><div class="arr-h"><b>${parseISO(d).getDate()}</b><span>${fmtDate(d, { weekday: 'short' })}</span></div><div class="arr-l">${rows.join('') || `<span class="arr-free">${d < t ? '' : 'Rest'}</span>`}</div>${d < t || (has && started(d)) ? '' : `<button class="icon-btn arr-sw" data-act="switch-day" data-date="${d}" aria-label="Switch ${fmtDate(d, { weekday: 'long' })} with another day" title="Switch with another day">${ICON.swap}</button>`}</section>`;
      }).join('')}</div>
      ${warn.map(f => `<div class="fit-note">${small(ICON.alert, 18)}<span><b>${esc(f.title)}.</b> About two days between hard sessions for the same muscles works best.</span></div>`).join('')}
      <div class="btn-row two-btns" style="margin-top:12px"><button class="btn" data-act="week-check">${small(ICON.spark)} Check the week</button><a class="btn" href="#/week/${start < H.weekStart(t) ? H.weekStart(t) : start}">Plan my week</a></div>`;
  }
  const drop = (kind, id, from, to) => (kind === 'w' ? doWorkout(from, to) : kind === 'f' ? doFlow(id, from, to) : kind === 'a' ? doAct(id, from, to) : doChallenge(id, from, to));
  // drag by the grip; the day under the finger is marked
  document.addEventListener('pointerdown', e => {
    const g = e.target.closest('.arr-i .drag');
    if (!g || e.button > 0) return;
    e.preventDefault();
    const el = g.closest('.arr-i'), { k, id, date } = el.dataset, secs = [...document.querySelectorAll('.arr-d')], y0 = e.clientY + window.scrollY, x0 = e.clientX;
    let last = e, over = null, raf = 0;
    el.classList.add('dragging');
    const upd = () => {
      el.style.transform = `translate(${(last.clientX - x0) * 0.25}px, ${last.clientY + window.scrollY - y0}px)`;
      const hit = secs.find(s => { const r = s.getBoundingClientRect(); return last.clientY >= r.top - 4 && last.clientY <= r.bottom + 4; }), ok = hit && hit.dataset.d !== date && hit.dataset.d >= today();
      if (over !== hit) { over?.classList.remove('over'); over = ok ? hit : null; over?.classList.add('over'); if (over) navigator.vibrate?.(10); }
    };
    const tick = () => { const v = last.clientY < 110 ? -(110 - last.clientY) / 7 : last.clientY > innerHeight - 130 ? (last.clientY - innerHeight + 130) / 7 : 0; if (v) { window.scrollBy(0, v); upd(); } raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    const mv = ev => { last = ev; upd(); };
    const end = ev => {
      cancelAnimationFrame(raf);
      document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', end); document.removeEventListener('pointercancel', end);
      el.classList.remove('dragging'); el.style.transform = ''; over?.classList.remove('over');
      if (over && ev.type === 'pointerup') drop(k, id, date, over.dataset.d);
    };
    document.addEventListener('pointermove', mv); document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
  });

  // ---------- favourites and dislikes ----------
  const mark = id => (likeOf(id) > 0 ? `<span class="like-mark" title="Favourite" aria-label="Favourite">${small(ICON.heart, 13)}</span>` : likeOf(id) < 0 ? `<span class="like-mark no" title="You don't like this one" aria-label="Disliked">${small(ICON.ban, 13)}</span>` : '');
  const likeHTML = id => `<div class="like-row"><button class="${likeOf(id) > 0 ? 'on' : ''}" aria-pressed="${likeOf(id) > 0}" data-act="like" data-id="${id}" data-v="1">${small(ICON.heart, 17)} Favourite</button><button class="no ${likeOf(id) < 0 ? 'on' : ''}" aria-pressed="${likeOf(id) < 0}" data-act="like" data-id="${id}" data-v="-1">${small(ICON.ban, 17)} Not for me</button></div>`;
  const likeLink = id => `<button class="setup-link like-link ${likeOf(id) > 0 ? 'on' : ''}" aria-pressed="${likeOf(id) > 0}" data-act="like" data-id="${id}" data-v="1">${small(ICON.heart, 13)} ${likeOf(id) > 0 ? 'Favourite' : 'Add to favourites'}</button>`;
  function like(id, v) {
    const now = likeOf(id) === v ? 0 : v;
    setLike(id, now);
    toast(now > 0 ? 'Favourite: suggested first' : now < 0 ? `${esc(EX[id].name)} won't be suggested any more` : now === 0 && v > 0 ? 'No longer a favourite' : 'It can be suggested again');
  }

  const menu = (title, opts, run) => sheet(`${sheetHead(title)}<div class="sheet-body menu">${opts.filter(Boolean).map(([k, ic, t, sub, cls = '']) => `<button class="opt ${cls}" data-m="${k}"><span class="ic">${ic}</span><div><b>${t}</b><span>${sub}</span></div></button>`).join('')}</div>`, (el, close) => el.addEventListener('click', e => { const m = e.target.closest('[data-m]'); if (m) { close(); run(m.dataset.m); } }));
  const acts = {
    'st-how'(b) { setStudio({ how: b.dataset.v }); },
    'st-min'(b) { setStudio({ min: Number(b.dataset.v) }); },
    'st-kind'(b) {
      const S = studioOf(db.profile), v = b.dataset.v, kinds = Object.keys(STUDIO_KINDS).filter(k => (k === v ? !S.kinds.includes(k) : S.kinds.includes(k)));
      if (!kinds.length) return toast('Keep at least one kind');
      setStudio({ kinds });
    },
    'st-poses'() { posesOpen = !posesOpen; redraw(); },
    'st-pose'(b) { posesOpen = true; const S = studioOf(db.profile), v = b.dataset.v; setStudio({ poses: S.chosen.includes(v) ? S.chosen.filter(x => x !== v) : [...S.chosen, v] }); },
    like(b) { like(b.dataset.id, Number(b.dataset.v)); H.afterLike(b); },
    'switch-day'(b) { switchSheet(b.dataset.date || H.curDate()); },
    'move-day'(b) { moveWorkoutSheet(b.dataset.date || H.curDate()); },
    'flow-add'(b) { const d = b.dataset.date; sessionSheet(`Add to ${dist(d)}`, id => { setAgenda(d, [...agendaOf(d), id]); save(); redraw(); toast(`${esc(FLOW[id].name)} added`); }); },
    'flow-plan'(b) { H.pickDate('Plan it on…', d => { setAgenda(d, [...agendaOf(d), b.dataset.id]); save(); toast(`Planned for ${day(d)}`, ['Open', `#/day/${d}`]); }); },
    'flow-more'(b) {
      const { date, id } = b.dataset, f = FLOW[id];
      menu(esc(f.name), [date >= today() && ['move', ICON.cal, 'Move to another day', `It is on ${day(date)} now`], date < today() && ['move', ICON.cal, 'Do it on another day', 'It was not done'], ['change', ICON.swap, 'Change it', isSession(f) ? 'Another length, or yoga, Pilates or a position' : 'Another routine'], ['rm', ICON.trash, 'Remove', 'Only from this day', 'danger']], m => {
        if (m === 'move') moveFlowSheet(id, date);
        if (m === 'change') sessionSheet('Change it to', to => { setAgenda(date, agendaOf(date).map(x => (x === id ? to : x))); save(); redraw(); }, f.id.startsWith('after-'));
        if (m === 'rm') { const undo = snapshot(); setAgenda(date, agendaOf(date).filter(x => x !== id)); save(); moved('Removed', undo); }
      });
    },
    'chd-more'(b) {
      const { date, id } = b.dataset, x = challengesOn(date).find(y => y.c.id === id), ex = x.day.k === 'do' && x.day.tasks.some(t => t.ex), can = ex && hasItems(date) && !started(date);
      menu(`${x.c.emoji} ${esc(x.c.name)}`, [['move', ICON.cal, 'Move this day', 'The days stay in order, only the date changes'], can && !x.inside && ['in', ICON.dumbbell, 'Put it in the workout', 'One tick counts for both'], x.inside && !started(date) && ['out', ICON.x, 'Take it out of the workout', 'You can still do it on its own'], ['open', ICON.target, 'Open the challenge', 'Progress, tests and all days']], m => {
        if (m === 'move') moveChSheet(id, date);
        if (m === 'in') { link(date, id); save(); redraw(); toast('Added to the workout'); }
        if (m === 'out') { unlink(date, id); save(); redraw(); toast('Taken out of the workout'); }
        if (m === 'open') location.hash = `#/challenge/${id}`;
      });
    },
    'arr-week'(b) { H.navReplace(`#/arrange/${addDays(cur, Number(b.dataset.v))}`); },
    'arr-pick'(b) { const { k, id, date } = b.closest('.arr-i').dataset; if (k === 'w') moveWorkoutSheet(date); else if (k === 'f') moveFlowSheet(id, date); else if (k === 'a') daySheet(`Move “${esc(activityName(openActs(date).find(a => a.id === id)))}”`, ahead(date).map(d => ({ date: d, what: onDay(d), off: d === date, note: d === date ? 'It is here now' : '' })), to => doAct(id, date, to)); else if (date >= today()) moveChSheet(id, date); },
  };
  return { studioHTML, testsHTML, afterHTML, extrasHTML, todayHTML, arrangeView, sessionSheet, daySheet, afterRows, mark, likeHTML, likeLink, like, acts };
}
