// Screens for mobility, flexibility and positions (#/moves/<kind>, #/move/<id>) and for the challenges
// (#/challenges, #/challenge/<id>). app.js passes its helpers in H and shows the routines (#/flow/<id>).
import { EX, MUSCLES } from './data.js';
import { MOVE } from './mobility.js';
import { KINDS, AREA_NAME, POSE_LEVEL, areaOf, listOf, FLOWS, FLOW, flowMoves, flowMin, flowDone, stretchMinutes, FLEX_SOURCES, LENGTHS, sessionId, levelFor, timesDone } from './flows.js';
import { studioOf } from './goals.js';
import { refreshLinks, tickWorkout, challengesOn } from './agenda.js';
import { CHALLENGES, CHALLENGE, taskText, unitText, statusOf, resultsOf } from './challenges.js';
import { db, save, today, addDays, fmtDate } from './store.js';
import { startRest, stopRest, restNow, restFor, restText } from './rest.js';

export const TAG = { warmup: 'Warm-up', stretch: 'Stretch', core: 'Core', mobility: 'Mobility', flex: 'Flexibility', pose: 'Position', pilates: 'Pilates', yoga: 'Yoga' };
const SECTIONS = [['', 'Exercises'], ['mobility', 'Mobility'], ['flex', 'Flexibility'], ['pose', 'Positions'], ['studio', 'Yoga & Pilates']];
export const sectionBar = on => `<div class="seg sec-bar">${SECTIONS.map(([k, l]) => `<button class="${k === on ? 'on' : ''}" ${k === on ? 'aria-current="page"' : ''} data-act="sec-go" data-v="${k}">${l}</button>`).join('')}</div>`;

export default function moveViews(H) {
  const { $, view, esc, small, ICON, thumb, setTop, sheet, sheetHead, toast, exHref, fmtClock, beep, party, keepScroll } = H;

  // ---------- lists ----------
  const muscles = ms => ms.map(m => MUSCLES[m].name).join(' · ');
  const moveCard = m => `<a class="card" href="#/move/${m.id}"><div class="fig-box">${thumb(m)}</div><div class="card-body">
    <div class="card-title">${esc(m.name)}</div><div class="card-tag dim">${m.weeks ? `about ${m.weeks}` : m.dose}</div><div class="card-sub">${muscles(m.pri)}</div></div></a>`;
  const flowCard = f => {
    const ms = flowMoves(f), done = flowDone(f.id).all;
    return `<a class="plan flow" href="#/flow/${f.id}"><div class="thumbs">${ms.slice(-4).map(m => `<div class="fig-box">${thumb(m)}</div>`).join('')}</div>
      <div class="t"><b>${esc(f.name)}</b><span>${flowMin(f)} min · ${ms.length} moves · ${esc(f.sub)}</span></div>${done ? `<span class="badge ok">${small(ICON.check, 13)} Today</span>` : small(ICON.next, 18)}</a>`;
  };
  function weekStretch() {
    const M = stretchMinutes(), GOAL = 10;
    return `<section class="sec"><div class="sec-h"><h2>Stretching, last 7 days</h2></div><div class="st-min">${Object.entries(M).map(([a, v]) => `<div><span>${AREA_NAME[a]}</span><div class="progress" role="img" aria-label="${Math.round(v)} of ${GOAL} minutes"><span class="${v >= GOAL ? 'full' : ''}" style="width:${Math.min(100, v / GOAL * 100)}%"></span></div><b>${v && v < 1 ? '<1' : Math.round(v)}<small> / ${GOAL} min</small></b></div>`).join('')}</div>
      <p class="note">Most of the gain comes from about 10 minutes a week. Only areas you want to improve need that much. Stretching after workouts counts too.</p></section>`;
  }
  // Yoga and Pilates: sessions in three lengths and levels, practice for each position, and all the moves
  let POSE = null;
  const levelSeg = g => `<div class="seg" role="group" aria-label="Level">${['Easy', 'Medium', 'Hard'].map((l, i) => `<button data-act="studio-lv" data-g="${g}" data-v="${i + 1}" class="${levelFor(g) === i + 1 ? 'on' : ''}" aria-pressed="${levelFor(g) === i + 1}">${l}</button>`).join('')}</div>`;
  const lenCards = (g, mins) => `<div class="len-row">${mins.map(m => { const f = FLOW[sessionId(g, m, levelFor(g))]; return `<a class="len ${flowDone(f.id).all ? 'done' : ''}" href="#/flow/${f.id}"><span class="fig-box">${thumb(MOVE[f.pose && m === 10 ? f.pose : f.moves[Math.floor(f.moves.length * 0.6)]])}</span><b>${m} min</b><small>${f.moves.length} moves</small></a>`; }).join('')}</div>`;
  const oftenText = g => { const n = timesDone(g); return n ? `Done ${n} time${n === 1 ? '' : 's'}. ` : ''; };
  function studioView() {
    setTop('Exercises');
    const S = studioOf(db.profile), poses = listOf('pose');
    POSE = POSE || S.chosen[0] || 'po-front-split';
    const by = (kind, names) => Object.entries(names).map(([k, name]) => { const ms = listOf(kind).filter(m => !k || String(m.level) === k); return ms.length ? `<div class="group-title"><h2>${name}</h2><span>${ms.length}</span></div><div class="grid">${ms.map(moveCard).join('')}</div>` : ''; }).join('');
    view.innerHTML = `${sectionBar('studio')}
      <p class="sec-intro">Guided sessions with a timer. The level starts from your experience and goes up as you do more of them.</p>
      <section class="sec"><div class="sec-h"><h2>🤸‍♀️ Pilates</h2>${levelSeg('pilates')}</div><p class="note">${oftenText('pilates')}Core, control and glutes. Good for a firm waist.</p>${lenCards('pilates', LENGTHS)}</section>
      <section class="sec"><div class="sec-h"><h2>🧘‍♀️ Yoga</h2>${levelSeg('yoga')}</div><p class="note">${oftenText('yoga')}Mobility, balance and stretching. Ends with a position of your level.</p>${lenCards('yoga', LENGTHS)}</section>
      <section class="sec"><div class="sec-h"><h2>🎯 Learn a position</h2>${levelSeg('learn.' + POSE)}</div>
        <div class="pose-strip" data-row="pose">${poses.map(m => `<button class="pose-pick ${m.id === POSE ? 'on' : ''}" aria-pressed="${m.id === POSE}" data-act="studio-pose" data-v="${m.id}"><span class="fig-box">${thumb(m)}</span><b>${esc(m.name)}</b></button>`).join('')}</div>
        <p class="note">${oftenText('learn.' + POSE)}${esc(MOVE[POSE].name)}: preparation first, then the position. The 10 minutes fit right after a workout.</p>${lenCards('learn.' + POSE, [10, ...LENGTHS])}</section>
      <a class="plan flow" href="#/week"><span class="ch-emo">🗓️</span><div class="t"><b>Put it in my week</b><span>Plan my week finds the right days between your workouts</span></div>${small(ICON.next, 18)}</a>
      ${by('pilates', { 1: 'Pilates, easy', 2: 'Pilates, medium', 3: 'Pilates, hard' })}${by('yoga', { '': 'Yoga poses' })}`;
  }
  function movesView(kind) {
    if (kind === 'studio' || kind === 'pilates' || kind === 'yoga') { studioView(); return; }
    const K = KINDS[kind];
    if (!K) { location.hash = '#/ex'; return; }
    setTop('Exercises');
    const list = listOf(kind), by = kind === 'pose' ? m => m.level : areaOf, names = kind === 'pose' ? POSE_LEVEL : AREA_NAME;
    const groups = Object.entries(names).map(([k, name]) => { const ms = list.filter(m => String(by(m)) === k); return ms.length ? `<div class="group-title"><h2>${name}</h2><span>${ms.length}</span></div><div class="grid">${ms.map(moveCard).join('')}</div>` : ''; }).join('');
    view.innerHTML = `${sectionBar(kind)}
      <p class="sec-intro">${K.intro}</p>
      ${kind === 'flex' ? weekStretch() : ''}
      ${kind === 'pose' ? groups : ''}
      <div class="group-title"><h2>Guided routines</h2><span>with a timer</span></div>
      ${FLOWS.filter(f => f.kind === kind).map(flowCard).join('')}
      <a class="plan flow" href="#/challenges"><span class="ch-emo">🏆</span><div class="t"><b>Challenges</b><span>${kind === 'mobility' ? '30 days of mobility, dead hang, plank and more' : 'Splits, bridge, crow, handstand: a plan for every day'}</span></div>${small(ICON.next, 18)}</a>
      ${kind === 'pose' ? '' : groups}
      ${kind === 'flex' ? `<section class="sec"><h2>What research says</h2><ul class="cues">${FLEX_SOURCES.map(s => `<li>${s.text} <a class="fi-src" href="${s.url}" target="_blank" rel="noopener">${s.cite}</a></li>`).join('')}</ul></section>` : ''}`;
  }
  // moves that match a search in the exercise list
  const findMoves = q => {
    const ws = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const ms = ws.length ? [...new Set(Object.keys(KINDS).flatMap(listOf))].filter(m => { const hay = `${m.name} ${TAG[m.kind]} ${AREA_NAME[areaOf(m)] || ''} ${[...m.pri, ...m.sec_m].map(x => `${MUSCLES[x].name} ${MUSCLES[x].latin}`).join(' ')}`.toLowerCase(); return ws.every(w => hay.includes(w)); }) : [];
    return ms.length ? `<div class="group-title"><h2>Mobility and flexibility</h2><span>${ms.length}</span></div><div class="grid">${ms.map(moveCard).join('')}</div>` : '';
  };

  // ---------- one move ----------
  const wayRow = (w, i) => {
    const x = w.startsWith('x:') ? EX[w.slice(2)] : MOVE[w];
    return x ? `<a class="row-link way" href="${w.startsWith('x:') ? exHref(x.id) : `#/move/${x.id}`}"><span class="rt-n">${i + 1}</span><span class="fig-box">${thumb(x)}</span><span class="t"><b>${esc(x.name)}</b><small>${esc(x.dose || x.reps)}</small></span>${small(ICON.next, 18)}</a>` : '';
  };
  function moveView(id) {
    const m = MOVE[id];
    if (!m) { location.hash = '#/moves/mobility'; return; }
    if (m.kind === 'core') { H.navReplace(exHref(m.use)); return; }
    const K = KINDS[m.kind] || KINDS[m.kind === 'stretch' ? 'flex' : 'mobility'], a = areaOf(m);
    const ch = CHALLENGES.find(c => c.pic === id), inFlows = FLOWS.filter(f => f.moves.includes(id)), mine = m.kind === 'pilates' || m.kind === 'yoga' ? [15, 30].map(x => FLOW[sessionId(m.kind, x, Math.max(levelFor(m.kind), m.level || 1))]).filter(f => f.moves.includes(id)) : [];
    setTop(m.name, { back: true });
    view.innerHTML = `${H.heroHTML(m)}
      <div class="ex-head"><h1>${esc(m.name)}</h1><div><span class="tag lvl">${TAG[m.kind]}</span><span class="tag">${m.dose}</span>${a ? `<span class="tag">${AREA_NAME[a]}</span>` : ''}${m.level ? `<span class="tag">${['', 'Easy', 'Medium', 'Hard'][m.level]}</span>` : ''}</div></div>
      ${H.howHTML(m)}
      ${m.care ? `<div class="fit-note">${small(ICON.alert, 18)}<span>${m.care}</span></div>` : ''}
      <section class="sec"><h2>How to do it</h2><ol class="steps">${m.steps.map(s => `<li>${s}</li>`).join('')}</ol>
        ${m.easier ? `<p class="easier"><b>Easier:</b> ${m.easier}</p>` : ''}<p class="note">${K.note}</p></section>
      ${m.way ? `<section class="sec"><h2>The way there</h2><p class="note" style="margin-top:-4px">Practise these first, 3–5 times a week. It often takes about ${m.weeks}, but this differs a lot from person to person.</p>
        ${m.way.map(wayRow).join('')}<a class="btn primary block" style="margin-top:12px" href="#/flow/to-${id}">${small(ICON.play, 15)} Practise step by step · ${flowMin(FLOW['to-' + id])} min</a>
        ${ch ? `<a class="btn block" style="margin-top:8px" href="#/challenge/${ch.id}">${ch.emoji} ${esc(ch.name)}</a>` : ''}</section>` : ''}
      <section class="sec"><h2>${m.kind === 'pose' ? 'Muscles that work' : m.kind === 'flex' || m.kind === 'stretch' ? 'Muscles you stretch' : 'Muscles involved'}</h2>${H.musclePic(m.pri, m.sec_m)}
        <div class="legend list"><div class="small muted">Main</div>${H.legendRows(m.pri, 'is-pri')}${m.sec_m.length ? `<div class="small muted" style="margin-top:6px">Also</div>${H.legendRows(m.sec_m, 'is-sec')}` : ''}</div></section>
      ${inFlows.length || mine.length ? `<div class="group-title"><h2>In these routines</h2></div>${[...mine, ...inFlows].map(flowCard).join('')}` : ''}
      <div class="follow-bar" id="follow-bar" hidden></div>
      <div class="cta two"><button class="btn primary" data-act="move-go" data-id="${id}">${ICON.play} Timer ${fmtClock(m.sec)}</button><button class="btn" data-act="move-add" data-id="${id}">${ICON.plus} Add to a workout</button></div>`;
    document.body.classList.add('has-cta');
    H.startHero(m);
    H.drawMuscles();
  }

  // ---------- challenges ----------
  const active = () => CHALLENGES.filter(c => db.challenges[c.id]?.start && !db.challenges[c.id].done);
  const taskName = t => (t.flow ? FLOW[t.flow].name : t.check ? t.name : EX[t.ex].name);
  const dayText = (c, D) => (D.k === 'test' ? 'Test day: see how far you are' : D.tasks.map(t => (t.flow ? `${FLOW[t.flow].name}, ${flowMin(FLOW[t.flow])} min` : t.check ? t.name : `${EX[t.ex].name} ${taskText(t)}`)).join(' + '));
  const rel = d => (d === today() ? 'today' : d === addDays(today(), 1) ? 'tomorrow' : `on ${fmtDate(d, { weekday: 'long' })}`);
  const pic = (c, cls = '') => `<div class="fig-box ${cls}">${thumb(EX[c.pic] || MOVE[c.pic])}</div>`;
  const open = (st, S) => S.i !== null && (S.isDue || st.early === S.i);

  function chCard(c) {
    const st = db.challenges[c.id], S = st?.start ? statusOf(c, st, today()) : null;
    const sub = !S ? `${c.days} days · about ${c.min} min · ${c.level}` : st.done ? `Done on ${fmtDate(st.done)}` : open(st, S) ? `Day ${S.i + 1}: ${dayText(c, S.P[S.i])}` : `${S.doneToday ? 'Done for today' : 'Rest day'}. Next ${rel(S.due)}`;
    return `<a class="ch-card ${S && !st.done ? 'on' : ''}" href="#/challenge/${c.id}">${pic(c)}<div class="t"><b>${c.emoji} ${esc(c.name)}</b><span>${esc(sub)}</span>
      ${S ? `<div class="progress"><span class="${st.done ? 'full' : ''}" style="width:${S.pct * 100}%"></span></div>` : ''}</div>${st?.done ? '<span class="ch-emo">🏅</span>' : small(ICON.next, 18)}</a>`;
  }
  function challengesView() {
    setTop('Challenges', { back: true });
    const on = active(), rest = CHALLENGES.filter(c => !on.includes(c));
    view.innerHTML = `${on.length ? `<div class="group-title" style="margin-top:4px"><h2>Your challenges</h2><span>${on.length}</span></div>${on.map(chCard).join('')}` : '<p class="sec-intro">Pick one, do a short test, and get a plan that starts from what you can do today.</p>'}
      ${on.length > 2 ? `<div class="fit-note">${small(ICON.info, 18)}<span>You have ${on.length} at the same time. One or two are easier to finish, and your muscles need rest too.</span></div>` : ''}
      ${['Strength', 'Flexibility', 'Balance', 'Body'].map(g => { const l = rest.filter(c => c.group === g); return l.length ? `<div class="group-title"><h2>${g}</h2></div>${l.map(chCard).join('')}` : ''; }).join('')}`;
  }
  const grid = (c, st, S) => `<div class="ch-grid" role="img" aria-label="${S.done} of ${S.work} days done">${S.P.map((D, i) => {
    const dn = st.log[i], cls = dn ? 'done' : i === S.i ? 'now' : D.k;
    return `<span class="${cls} ${D.k === 'test' ? 'is-test' : ''}">${dn ? small(ICON.check, 13) : D.k === 'rest' ? '·' : D.k === 'test' ? '★' : i + 1}</span>`;
  }).join('')}</div><p class="note ch-key"><span><i class="k done"></i> done</span><span><i class="k now"></i> next</span><span>· rest</span>${c.tests.length ? '<span>★ test</span>' : ''}</p>`;
  const result = (c, v) => `${v}${unitText(c.test.unit)}`;
  function resultsHTML(c, st) {
    const R = resultsOf(c, st);
    if (!R.length) return '';
    const d = R[R.length - 1][1] - R[0][1], better = c.test.up ? d > 0 : d < 0;
    return `<section class="sec"><h2>Your results</h2><div class="ch-res">${R.map(([l, v]) => `<div><b>${result(c, v)}</b><span>${l}</span></div>`).join('<i>→</i>')}</div>
      ${R.length > 1 ? `<p class="small ${better ? 'ch-up' : 'muted'}">${better ? `${Math.round(Math.abs(d) * 10) / 10}${unitText(c.test.unit) || ' reps'} ${c.test.up ? 'more' : 'less'} than at the start 🎉` : d === 0 ? 'The same as at the start.' : 'Not better than at the start yet. Sleep, food and stress change a single test a lot.'}</p>` : ''}</section>`;
  }
  // the field for a test result; holds can be timed with the stopwatch
  const testHTML = (c, v) => {
    const T = c.test, x = T.ex && EX[T.ex];
    return `<label class="ch-test"><span>${T.ask}</span><span class="ch-in"><input type="number" inputmode="decimal" id="ch-v" min="${T.min}" max="${T.max}" step="${T.unit === 'cm' ? 0.5 : 1}" value="${v ?? ''}" placeholder="${T.def}"><b>${T.unit === 's' ? 'seconds' : T.unit}</b></span></label>
      ${T.unit === 's' ? `<button class="btn block" data-act="ch-watch">${small(ICON.clock, 16)} Measure with the stopwatch</button>` : ''}
      <p class="note">${T.tip}${x ? ` <a href="${exHref(x.id)}">How to do it</a>` : ''}</p>`;
  };
  const isSet = (st, S, k) => (st.part?.i === S.i ? st.part.done[k] || 0 : 0);
  function taskHTML(c, st, S, t, k) {
    const n = isSet(st, S, k);
    if (t.flow) {
      const f = FLOW[t.flow], ms = flowMoves(f), all = n > 0;
      return `<div class="ch-task ${all ? 'done' : ''}"><div class="ch-th"><div class="thumbs">${ms.slice(-4).map(m => `<div class="fig-box">${thumb(m)}</div>`).join('')}</div><div class="t"><b>${esc(f.name)}</b><span>${flowMin(f)} min · ${ms.length} moves</span></div>
        <button class="chk ${all ? 'on' : ''}" data-act="ch-set" data-k="${k}" data-j="0" aria-label="Mark ${esc(f.name)} done">${ICON.check}</button></div>
        ${all ? '' : `<a class="btn primary block" href="#/flow/${f.id}">${small(ICON.play, 15)} Start the routine</a>`}</div>`;
    }
    if (t.check) return `<div class="ch-task ${n ? 'done' : ''}"><div class="ch-th"><span class="ch-emo">🚶‍♀️</span><div class="t"><b>${t.name}</b><span>${t.text}</span></div><button class="chk ${n ? 'on' : ''}" data-act="ch-set" data-k="${k}" data-j="0" aria-label="Mark ${esc(t.name)} done">${ICON.check}</button></div></div>`;
    const x = EX[t.ex], r = restFor({ ex: t.ex, reps: t.unit === 's' ? `${t.n} s` : String(t.n) });
    return `<div class="ch-task ${n >= t.sets ? 'done' : ''}"><a class="ch-th" href="${exHref(t.ex)}"><div class="fig-box">${thumb(x)}</div><div class="t"><b>${esc(x.name)}</b><span class="big">${taskText(t)}</span><span>${t.note ? `${t.note}. ` : ''}${r ? `Rest ${restText(r)}` : ''}</span></div>${small(ICON.info, 18)}</a>
      <div class="ch-sets">${Array.from({ length: t.sets }, (_, j) => `<button class="chk ${j < n ? 'on' : ''}" data-act="ch-set" data-k="${k}" data-j="${j}" aria-label="Set ${j + 1} of ${t.sets}" aria-pressed="${j < n}">${j < n ? ICON.check : j + 1}</button>`).join('')}
        ${t.unit === 's' && n < t.sets ? `<button class="btn primary" data-act="ch-hold" data-k="${k}">${small(ICON.play, 15)} ${t.n} s</button>` : ''}</div></div>`;
  }
  function challengeView(id) {
    const c = CHALLENGE[id];
    if (!c) { location.hash = '#/challenges'; return; }
    const st = db.challenges[id], bar = '<div class="follow-bar" id="follow-bar" hidden></div>';
    setTop(c.name, { back: true, actions: st?.start ? `<button class="icon-btn" data-act="ch-more" aria-label="More actions">${ICON.more}</button>` : '' });
    const head = `<div class="ch-head">${pic(c)}<div><h1>${c.emoji} ${esc(c.name)}</h1><div><span class="tag">${c.days} days</span><span class="tag">about ${c.min} min</span><span class="tag">${c.level}</span></div></div></div>`;
    const about = `<p class="sec-intro">${c.desc}</p>${c.care ? `<div class="fit-note">${small(ICON.alert, 18)}<span>${c.care}</span></div>` : ''}${c.also ? `<div class="fit-note ok">${small(ICON.target, 18)}<span>${c.also}</span></div>` : ''}`;
    if (!st?.start) {
      const P = statusOf(c, { start: today(), log: {} }, today()).P;
      view.innerHTML = `${head}${about}
        <section class="sec"><h2>${c.test ? 'First a short test' : 'Ready?'}</h2>${c.test ? testHTML(c) : ''}
          <button class="btn primary block lg" data-act="ch-start">${small(ICON.play, 16)} Start today</button></section>
        <section class="sec"><h2>The plan</h2>${grid(c, { log: {} }, { P, i: 0, done: 0, work: P.length })}
          <ul class="cues"><li>${P.filter(x => x.k === 'do').length} short sessions with rest days in between.</li>${c.tests.length ? '<li>The tests set your new targets.</li>' : ''}<li>A day missed? The plan waits for you and goes on where you stopped.</li></ul></section>
        ${st?.past?.length ? `<p class="note">You finished it before: ${st.past.map(p => fmtDate(p.done)).join(', ')}.</p>` : ''}${bar}`;
      return;
    }
    const S = statusOf(c, st, today());
    let main;
    if (st.done) main = `<section class="hero-card is-done"><span class="eyebrow">Challenge complete</span><h2>🏅 You did it!</h2><p class="muted small">${S.work} days done, finished on ${fmtDate(st.done)}.</p><button class="btn block" data-act="ch-again">Do it again</button></section>`;
    else if (!open(st, S)) {
      main = `<section class="hero-card empty-card"><span class="eyebrow">${S.doneToday ? 'Done for today' : 'Rest day'}</span><h2>${S.doneToday ? 'See you ' + rel(S.due) : 'Recover today'}</h2>
        <p class="muted small">Next ${rel(S.due)}, day ${S.i + 1}: ${esc(dayText(c, S.P[S.i]))}. ${S.due > addDays(today(), 1) ? 'Rest days are part of the plan.' : ''}</p>${c.group === 'Strength' ? '' : '<button class="btn block" data-act="ch-early">Do it now anyway</button>'}</section>`;
    } else {
      const D = S.P[S.i], inside = challengesOn(today()).find(x => x.c === c)?.inside;
      main = `<section class="sec ch-today"><div class="sec-h"><h2>Day ${S.i + 1}${D.k === 'test' ? ': test' : ''}</h2><span class="small muted">${D.k === 'test' ? 'Warm up first' : `${S.work - S.done} to go`}</span></div>
        ${S.late ? `<div class="fit-note">${small(ICON.info, 18)}<span>Good to see you back. Do one set less today if it feels hard.</span></div>` : ''}
        ${inside ? `<div class="fit-note ok">${small(ICON.dumbbell, 18)}<span>This day is in your workout. Tick the sets <a class="in-link" href="#/day/${today()}">there</a> or here, they count in both.</span></div>` : ''}
        ${D.k === 'test' ? `${testHTML(c)}<button class="btn primary block lg" data-act="ch-test">${small(ICON.check, 16)} Save the result</button>` : D.tasks.map((t, k) => taskHTML(c, st, S, t, k)).join('')}</section>`;
    }
    view.innerHTML = `${head}${main}
      ${st.done ? '' : `<div class="btn-row two-btns" style="margin:10px 0"><a class="btn" href="#/week">${small(ICON.spark)} Fit it into my week</a><a class="btn" href="#/arrange">${small(ICON.cal)} Move its days</a></div>`}
      <section class="sec"><div class="sec-h"><h2>Progress</h2><span class="small muted">${S.done} of ${S.work} days${st.done ? '' : ` · ready about ${fmtDate(S.end, { day: 'numeric', month: 'short' })}`}</span></div>${grid(c, st, S)}</section>
      ${resultsHTML(c, st)}${about}${bar}`;
  }
  const redraw = id => { if (location.hash === `#/challenge/${id}`) keepScroll(() => challengeView(id)); };
  const here = () => location.hash.split('/')[2];

  // One more set (or a routine, or cardio) done; the day is complete when all are
  function setCount(id, k, n) {
    const c = CHALLENGE[id], st = db.challenges[id], S = statusOf(c, st, today());
    if (!open(st, S)) return;
    if (st.part?.i !== S.i) st.part = { i: S.i, done: {} };
    const t = S.P[S.i].tasks[k], was = st.part.done[k] || 0;
    st.part.done[k] = n; save();
    tickWorkout(id, t, n);                              // the same sets in today's workout
    if (S.P[S.i].tasks.every((x, j) => (st.part.done[j] || 0) >= (x.sets || 1))) { finishDay(id, S.i); return; }
    if (t.sets && n > was) startRest(today(), k, { ex: t.ex, reps: t.unit === 's' ? `${t.n} s` : String(t.n) }, id);
    else if (restNow()?.ch === id) stopRest();
    redraw(id);
  }
  function finishDay(id, i, v) {
    const c = CHALLENGE[id], st = db.challenges[id];
    if (restNow()?.ch === id) stopRest();
    st.log[i] = v == null ? { date: today(), ...(st.part?.i === i ? { w: st.part } : {}) } : { date: today(), v };
    delete st.part; delete st.early;
    const S = statusOf(c, st, today());
    if (S.i === null) st.done = today();
    save(); refreshLinks(); redraw(id);
    const R = c.test ? resultsOf(c, st) : [], gain = R.length > 1 ? `${result(c, R[0][1])} → ${result(c, R[R.length - 1][1])}` : '';
    if (st.done) party('🏅', 'Challenge complete!', `${esc(c.name)}: ${S.work} days done${gain ? ` · ${gain}` : ''}`);
    else party(v == null ? c.emoji : '⭐', v == null ? `Day ${i + 1} done!` : 'Test done!', `${v == null ? `${S.done} of ${S.work} days` : gain + '. Your next targets fit this result'} · next ${rel(S.due)}`);
  }
  // A routine was finished: it counts for every challenge that has it today
  function flowFinished(flow) {
    for (const c of active()) {
      const st = db.challenges[c.id], S = statusOf(c, st, today());
      if (!open(st, S)) continue;
      const k = S.P[S.i].tasks.findIndex(t => t.flow === flow);
      if (k >= 0 && !isSet(st, S, k)) { setCount(c.id, k, 1); return c; }
    }
    return null;
  }
  // For the rest countdown: the next set of the challenge
  function nextOf(R) {
    const c = CHALLENGE[R.ch], st = db.challenges[R.ch];
    if (!st?.start || st.done) return null;
    const S = statusOf(c, st, today());
    if (!open(st, S)) return null;
    const T = S.P[S.i].tasks, i = [R.i, ...T.keys()].find(k => T[k]?.sets && isSet(st, S, k) < T[k].sets);
    return i === undefined ? null : { i, j: isSet(st, S, i), label: EX[T[i].ex].name, sub: `Set ${isSet(st, S, i) + 1} of ${T[i].sets} · ${T[i].n}${T[i].unit === 's' ? ' s' : ' reps'}${T[i].each ? ' each side' : ''}`, href: `#/challenge/${R.ch}` };
  }

  // ---------- timer for holds, and a stopwatch for the tests ----------
  let W = null;      // { up, label, sec, each, phase, left, total, t, last, timer, wake, then }
  function runWatch(o) {
    stopWatch(); stopRest();
    W = { ...o, phase: 'ready', left: 5, total: 5, t: 0, last: performance.now() };
    const w = W;
    navigator.wakeLock?.request('screen').then(x => { if (W === w) w.wake = x; else x.release(); }).catch(() => {});
    document.body.classList.add('following');
    W.timer = setInterval(tickWatch, 200);
    drawWatch();
  }
  function stopWatch() {
    if (!W) return;
    clearInterval(W.timer); W.wake?.release?.(); W = null;
    document.body.classList.remove('following');
    const b = $('#follow-bar'); if (b) b.hidden = true;
  }
  function tickWatch() {
    const now = performance.now(), dt = (now - W.last) / 1000, before = W.left;
    W.last = now;
    if (W.phase === 'go' && W.up) { W.t += dt; drawWatch(); return; }
    W.left -= dt;
    if (W.phase === 'ready' && W.left > 0 && W.left < 3.5 && Math.ceil(before) !== Math.ceil(W.left)) beep(520, 90);
    if (W.phase === 'go' && W.each && before > W.total / 2 && W.left <= W.total / 2) { W.second = true; beep(660, 220); navigator.vibrate?.(120); }
    if (W.left <= 0) {
      if (W.phase === 'ready') { W.phase = 'go'; W.left = W.total = W.up ? 1 : W.sec * (W.each ? 2 : 1); beep(880, 200); navigator.vibrate?.(80); }
      else { const then = W.then; beep(990, 260); navigator.vibrate?.([60, 60, 60]); stopWatch(); then(); return; }
    }
    drawWatch();
  }
  function drawWatch() {
    const b = $('#follow-bar');
    if (!b) { stopWatch(); return; }
    b.hidden = false;
    const go = W.phase === 'go', p = go && W.up ? (W.t % 60) / 60 : Math.max(0, Math.min(1, 1 - W.left / W.total));
    b.innerHTML = `<div class="fb-main"><div class="fb-clock ${W.phase}" style="--p:${p}"><span>${!go ? Math.ceil(W.left) : fmtClock(W.up ? Math.floor(W.t) : Math.ceil(W.left))}</span></div>
      <div class="fb-t"><small>${!go ? 'Get ready' : W.up ? 'Hold as long as you can' : W.each ? (W.second ? 'Second side' : 'First side') : 'Hold'}</small><b>${esc(W.label)}</b><span>${W.up ? 'Stop when your form breaks' : `${W.sec} s${W.each ? ' each side' : ''}`}</span></div></div>
      <div class="fb-btns">${W.up && go ? '<button class="btn primary" data-act="ch-watch-ok">Stop and save</button>' : ''}<button class="btn" data-act="ch-watch-stop">Cancel</button></div>`;
  }

  const value = c => {
    const x = $('#ch-v'), v = x.value === '' ? NaN : Number(x.value.replace(',', '.'));
    if (!(v >= c.test.min && v <= c.test.max)) { toast(x.value === '' ? 'Fill in your result first' : `Use a number from ${c.test.min} to ${c.test.max}`); x.focus(); return null; }
    return v;
  };
  const acts = {
    'studio-lv'(b) { const s = db.profile.studio || {}; db.profile.studio = { ...s, level: { ...s.level, [b.dataset.g]: Number(b.dataset.v) } }; save(); keepScroll(studioView); },
    'studio-pose'(b) { const x = $('.pose-strip').scrollLeft; POSE = b.dataset.v; keepScroll(studioView); $('.pose-strip').scrollLeft = x; },
    'sec-go'(b) { H.navReplace(b.dataset.v ? `#/moves/${b.dataset.v}` : '#/ex'); },
    'ch-start'() {
      const id = here(), c = CHALLENGE[id], v = c.test ? value(c) : null;
      if (c.test && v === null) return;
      stopWatch();
      db.challenges[id] = { start: today(), log: {}, past: db.challenges[id]?.past || [], ...(c.test ? { base: v } : {}) };
      save(); challengeView(id); window.scrollTo(0, 0);
      toast('Started. It can go into your workouts too', ['Plan my week', '#/week']);
    },
    'ch-again'() { const id = here(), st = db.challenges[id], R = resultsOf(CHALLENGE[id], st); db.challenges[id] = { past: [...(st.past || []), { start: st.start, done: st.done, res: R.map(x => x[1]) }] }; save(); challengeView(id); window.scrollTo(0, 0); },
    'ch-early'() { const id = here(), st = db.challenges[id]; st.early = statusOf(CHALLENGE[id], st, today()).i; save(); redraw(id); },
    'ch-set'(b) { const id = here(), k = Number(b.dataset.k), j = Number(b.dataset.j), on = b.classList.contains('on'); setCount(id, k, on ? j : j + 1); },
    'ch-hold'(b) {
      const id = here(), k = Number(b.dataset.k), st = db.challenges[id], S = statusOf(CHALLENGE[id], st, today()), t = S.P[S.i].tasks[k];
      runWatch({ label: EX[t.ex].name, sec: t.n, each: t.each, then: () => setCount(id, k, isSet(st, S, k) + 1) });
    },
    'ch-watch'() { const c = CHALLENGE[here()], x = EX[c.test.ex] || MOVE[c.pic]; runWatch({ up: true, label: x.name }); },
    'ch-watch-ok'() { const v = Math.floor(W.t); stopWatch(); const x = $('#ch-v'); if (x) x.value = v; toast(`${v} seconds`); },
    'ch-watch-stop'() { stopWatch(); },
    'ch-test'() { const id = here(), c = CHALLENGE[id], v = value(c); if (v === null) return; stopWatch(); finishDay(id, statusOf(c, db.challenges[id], today()).i, v); },
    'ch-more'() {
      const id = here(), c = CHALLENGE[id], st = db.challenges[id], S = statusOf(c, st, today());
      const last = Math.max(-1, ...Object.keys(st.log).map(Number));
      sheet(`${sheetHead(esc(c.name))}<div class="sheet-body menu">
        ${last >= 0 ? `<button class="opt" data-m="undo"><span class="ic">${ICON.back}</span><div><b>Undo day ${last + 1}</b><span>When you ticked it by mistake</span></div></button>` : ''}
        ${open(st, S) && !st.done ? `<button class="opt" data-m="skip"><span class="ic">${ICON.next}</span><div><b>Count day ${S.i + 1} as done</b><span>When you did something similar${S.P[S.i].k === 'test' ? ', or skip the test' : ''}</span></div></button>` : ''}
        <button class="opt danger" data-m="stop"><span class="ic">${ICON.trash}</span><div><b>Stop the challenge</b><span>Deletes its progress</span></div></button></div>`, (el, close) => el.addEventListener('click', e => {
        const a = e.target.closest('[data-m]')?.dataset.m;
        if (!a) return;
        close();
        if (a === 'undo') { delete st.log[last]; delete st.done; delete st.part; st.early = last; save(); refreshLinks(); redraw(id); }
        if (a === 'skip') finishDay(id, S.i);
        if (a === 'stop' && confirm(`Stop "${c.name}" and delete its progress?`)) { if (restNow()?.ch === id) stopRest(); if (st.past?.length) db.challenges[id] = { past: st.past }; else delete db.challenges[id]; save(); refreshLinks(); challengeView(id); window.scrollTo(0, 0); }
      }));
    },
  };
  // Challenges that rest today: when they go on
  const resting = skip => active().filter(c => !skip.includes(c.id)).map(c => {
    const S = statusOf(c, db.challenges[c.id], today());
    return `<a class="ch-row rest" href="#/challenge/${c.id}"><span class="ch-emo">${c.emoji}</span><span class="t"><b>${esc(c.name)}</b><span>${open(db.challenges[c.id], S) ? `Day ${S.i + 1}: ${esc(dayText(c, S.P[S.i]))}` : `Rest day · next ${rel(S.due)}`}</span></span>${small(ICON.next, 18)}</a>`;
  }).join('');
  return { movesView, moveView, challengesView, challengeView, findMoves, flowFinished, nextOf, resting, dayText, stopWatch, setCount, acts, taskName };
}
