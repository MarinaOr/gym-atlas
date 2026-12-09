// Challenges: a plan of days that starts from what you can do now and grows from there.
// Kept in db.challenges: id -> { start, base, log: { day: { date, v, feel, skip } }, part: { i, done: { task: sets } }, done, past: [],
// tries: { day: [dates] } }.
// It adapts to you: a day that was too easy can jump ahead to a later day (the days between are logged with skip: true and
// were not trained), and a day that was too hard is done again (a try), which makes the plan longer.
// on: [dates] the days you planned for it (Plan my week, or moved by you); the next days of the plan take those dates in order.
// Without them the rest days of the plan decide. The plan waits for you: a missed day is simply done later.
import { addDays } from './store.js';

const r5 = x => (x < 30 ? Math.max(5, Math.round(x)) : Math.round(x / 5) * 5), rep = x => Math.max(1, Math.round(x));
const hold = (ex, sets, n, note = '', each = false) => ({ ex, sets, n: r5(n), unit: 's', note, each });
const reps = (ex, sets, n, note = '', each = false) => ({ ex, sets, n: rep(n), unit: 'reps', note, each });
const flow = id => ({ flow: id });
const cardio = (min, text) => ({ check: true, min, name: `${min} min of cardio`, text });

// week: x = train, . = rest, repeated. tests: days (from 1) with a test instead of training.
// day(B, p, n, d): the tasks; B = your latest result, p = 0..1 how far between two tests, n = number of the training day, d = day.
export const CHALLENGES = [
  {
    id: 'plank', name: '30-day plank', emoji: '🪵', days: 30, week: 'xxx.', tests: [15, 30], level: 'For everyone', min: 8, pic: 'plank', group: 'Strength',
    goal: 'until your last plank test',
    desc: 'Three or four short holds a day, with side planks and dead bugs in between, so your whole trunk gets stronger and not only your patience.',
    test: { ex: 'plank', ask: 'How long can you hold a plank with a straight body?', unit: 's', def: 25, min: 5, max: 600, up: true, tip: 'Stop the clock when your hips drop or you hold your breath.' },
    day: (B, p, n) => [hold('plank', 3, B * (0.6 + 0.35 * p)), n % 2 ? hold('side-plank', 2, B * (0.35 + 0.2 * p), '', true) : reps('dead-bug', 2, 6 + 4 * p, 'Slow', true)],
  },
  {
    id: 'push-up', name: '30 days to better push-ups', emoji: '💪', days: 30, week: 'x.', tests: [15, 29], last: 29, level: 'For everyone', min: 10, pic: 'push-up', group: 'Strength',
    goal: 'until your last push-up test',
    desc: 'Five easy sets every other day. You never go to your limit, so you can do more good reps in a week. That is what makes your best set grow.',
    test: { ex: 'push-up', ask: 'How many push-ups can you do in a row, with your chest close to the floor?', unit: 'reps', def: 5, min: 1, max: 150, up: true, tip: 'None yet? Put your hands on a bench or a table and count those. Use the same height for the whole challenge.' },
    day: (B, p) => [reps('push-up', 5, B * (0.5 + 0.3 * p), 'Leave 2 or more reps in the tank'), hold('plank', 2, 25 + 15 * p)],
  },
  {
    id: 'squat', name: '30-day squat challenge', emoji: '🍑', days: 30, week: 'xx.', tests: [15, 30], level: 'For everyone', min: 10, pic: 'bw-squat', group: 'Strength',
    goal: 'until your last squat test',
    desc: 'Squats, glute bridges and lunges without equipment. The number grows from your own start, not from a list on the internet.',
    test: { ex: 'bw-squat', ask: 'How many deep squats can you do in a row?', unit: 'reps', def: 25, min: 5, max: 500, up: true, tip: 'Thighs at least level with the floor, heels down.' },
    day: (B, p, n) => [reps('bw-squat', 4, B * (0.5 + 0.3 * p)), n % 2 ? reps('glute-bridge', 3, 12 + 8 * p, 'Squeeze for 2 s at the top') : reps('walking-lunge', 3, 8 + 4 * p, 'Without weight', true)],
  },
  {
    id: 'hang', name: '21-day dead hang', emoji: '🐒', days: 21, week: 'xx.', tests: [11, 21], last: 21, level: 'For everyone', min: 6, pic: 'dead-hang', group: 'Strength',
    goal: 'until your last hang test',
    desc: 'Grip, shoulders and the start of every pull-up. You only need a bar.',
    test: { ex: 'dead-hang', ask: 'How long can you hang from a bar?', unit: 's', def: 15, min: 3, max: 400, up: true, tip: 'If it is less than 5 seconds, keep your toes on the floor and take part of your weight.' },
    day: (B, p, n) => [hold('dead-hang', 4, B * (0.55 + 0.35 * p), 'Rest 90 s between the hangs'), ...(n % 2 ? [reps('scapular-pull-up', 2, 5 + 3 * p)] : [])],
  },
  {
    id: 'pull-up', name: 'My first pull-up', emoji: '🏆', days: 56, week: 'x.x.x..', tests: [28, 54], last: 54, level: 'Needs a pull-up bar', min: 20, pic: 'pull-up', group: 'Strength',
    goal: 'for your first pull-up',
    desc: 'Three short sessions a week: first hang and pull your shoulder blades down, then learn the way down, then the way up.',
    test: { ex: 'chin-up', ask: 'How many pull-ups or chin-ups can you do now?', unit: 'reps', def: 0, min: 0, max: 50, up: true, tip: 'From a dead hang until your chin is over the bar. Zero is a fine place to start.' },
    day: (B, p, n) => (n < 6 ? [reps('scapular-pull-up', 3, 6 + n * 0.6), reps('assisted-pull-up', 3, 8, 'Or lat pulldown'), hold('dead-hang', 2, 20 + n * 2)]
      : n < 16 ? [reps('negative-pull-up', 4, 2 + (n - 6) * 0.3, 'Take 5 s on the way down'), reps('assisted-pull-up', 3, 6, 'A little less help every week'), hold('dead-hang', 2, 30)]
        : [reps('negative-pull-up', 3, 5, 'Take 6–8 s on the way down'), reps('assisted-pull-up', 3, 4, 'As little help as possible'), reps('scapular-pull-up', 2, 10)]),
  },
  {
    id: 'waist', name: '28-day waist', emoji: '⏳', days: 28, week: 'xxx.xx.', tests: [14, 28], level: 'For everyone', min: 35, pic: 'stomach-vacuum', group: 'Body',
    goal: 'until your last waist measurement',
    desc: 'Five minutes of deep core work, plus cardio on most days. The core work makes your waist firmer. Cardio and what you eat are what make it smaller, so don\'t expect much from the core work alone.',
    test: { ask: 'Your waist at the height of your belly button', unit: 'cm', def: 80, min: 45, max: 200, up: false, tip: 'Measure in the morning, standing, after breathing out. Don\'t pull the tape tight. One or two cm up or down between days is normal.' },
    day: (B, p, n) => [flow('waist'), cardio(n < 8 ? 25 : 35, 'Brisk walk uphill, bike, stairs or a class. You can talk, but not sing. The cardio of your workout counts.')],
    also: 'It works best with Define waist as one of your goals in the profile, so your weekly plan fits too.',
  },
  {
    id: 'mobility', name: '30 days of mobility', emoji: '🌅', days: 30, week: 'xxxxxx.', tests: [], level: 'For everyone', min: 6, pic: 'mo-lunge-turn', group: 'Flexibility',
    goal: 'to finish 30 days of mobility',
    desc: 'One short routine a day, always a different part of your body. Good next to any training plan.',
    day: (B, p, n) => [flow(['morning', 'deep-squat', 'shoulders', 'relax', 'desk'][n % 5])],
  },
  {
    id: 'toes', name: 'Touch your toes in 21 days', emoji: '👣', days: 21, week: 'xxxxxx.', tests: [11, 20], last: 20, level: 'For everyone', min: 7, pic: 'fl-seated-fold', group: 'Flexibility',
    goal: 'to touch your toes',
    desc: 'The back of your legs, almost every day, for a few minutes.',
    test: { ask: 'Stand with straight legs and reach down. How far are your fingertips from the floor?', unit: 'cm', def: 15, min: 0, max: 80, up: false, tip: 'Always measure at the same time of the day, after a short warm-up. 0 = you touch the floor.' },
    day: () => [flow('toes')],
  },
  {
    id: 'split', name: 'Front split in 60 days', emoji: '🤸', days: 60, week: 'xxx.xx.', tests: [16, 30, 44, 60], level: 'Medium', min: 11, pic: 'po-front-split', group: 'Flexibility',
    goal: 'for your front split',
    desc: 'Five days a week, 10–12 minutes. Some people get all the way down, others need months longer. You will see the distance to the floor get smaller either way.',
    test: { ask: 'Slide into your split, warm, on your stiffer side. How far are your hips from the floor?', unit: 'cm', def: 30, min: 0, max: 90, up: false, tip: 'Ask someone to measure, or stack books under you and measure those. 0 = you are sitting in the split.' },
    day: (B, p, n) => [flow(n < 8 ? 'split-1' : 'to-po-front-split')],
  },
  {
    id: 'bridge', name: 'Bridge in 30 days', emoji: '🌉', days: 30, week: 'xx.xxx.', tests: [15, 30], level: 'Medium', min: 8, pic: 'po-bridge', group: 'Flexibility',
    goal: 'for your bridge',
    desc: 'First open your shoulders and hips, then build the arch, then press up. Stay with the first two weeks longer if your lower back pinches.',
    test: { ask: 'How long can you hold a bridge with your head off the floor?', unit: 's', def: 0, min: 0, max: 300, up: true, tip: 'Not possible yet? Write 0.' },
    day: (B, p, n) => [flow(n < 6 ? 'bridge-1' : n < 12 ? 'bridge-2' : 'to-po-bridge')],
  },
  {
    id: 'crow', name: 'Crow in 21 days', emoji: '🐦', days: 21, week: 'xx.', tests: [11, 20], last: 20, level: 'Medium', min: 5, pic: 'po-crow', group: 'Balance',
    goal: 'for your crow',
    desc: 'Strong wrists, a round back and the courage to lean forward.',
    test: { ask: 'How long can you hold the crow with both feet off the floor?', unit: 's', def: 0, min: 0, max: 300, up: true, tip: 'Not possible yet? Write 0.' },
    day: (B, p, n) => [flow(n < 4 ? 'arms-1' : 'to-po-crow')],
  },
  {
    id: 'handstand', name: 'Wall handstand in 30 days', emoji: '🙃', days: 30, week: 'x.xx.x.', tests: [16, 30], level: 'Hard', min: 6, pic: 'po-handstand', group: 'Balance',
    goal: 'for your wall handstand',
    desc: 'Four days a week: wrists and shoulders first, then upside down with the wall behind you.',
    test: { ask: 'How long can you hold a handstand with your heels on the wall?', unit: 's', def: 0, min: 0, max: 300, up: true, tip: 'Not possible yet? Write 0.' },
    care: 'Not with wrist or shoulder pain, high blood pressure, glaucoma or when you are pregnant.',
    day: (B, p, n) => [flow(n < 5 ? 'arms-1' : 'to-po-handstand')],
  },
];
export const CHALLENGE = Object.fromEntries(CHALLENGES.map(c => [c.id, c]));

// All days: { k: 'do' | 'rest' | 'test', tasks }
export function planOf(c, st = {}) {
  const out = [], tests = c.tests;
  let n = 0;
  for (let d = 1; d <= (c.last || c.days); d++) {
    if (tests.includes(d)) { out.push({ k: 'test', tasks: [] }); continue; }
    if (c.week[(d - 1) % c.week.length] === '.' || (c.test && tests.includes(d + 1) && d + 1 > 2)) { out.push({ k: 'rest', tasks: [] }); continue; }      // rested for a test
    const from = Math.max(0, ...tests.filter(t => t < d)), to = Math.min(c.days + 1, ...tests.filter(t => t > d));
    let B = st.base ?? c.test?.def ?? 0;
    for (const t of tests) if (t < d && st.log?.[t - 1]?.v != null) B = st.log[t - 1].v;
    out.push({ k: 'do', tasks: c.day(B, (d - 1 - from) / Math.max(1, to - from - 1), n++, d) });
  }
  return out;
}
export const unitText = u => (u === 'reps' ? '' : ' ' + u);
export function taskText(t, sets = t.sets) { return t.unit === 's' ? `${sets} × ${t.n} s${t.each ? ' each side' : ''}` : `${sets} × ${t.n}${t.each ? ' each side' : ''}`; }

// Where you are: i = the next day to do (null = finished), due = the first date it is meant for, end = the last day,
// tries = how often day i was too hard, skipped = days jumped over
export function statusOf(c, st, now) {
  const P = planOf(c, st), todo = P.findIndex((x, i) => x.k !== 'rest' && !st.log[i]);
  const work = P.filter(x => x.k !== 'rest').length, done = P.filter((x, i) => x.k !== 'rest' && st.log[i]).length;
  const skipped = Object.values(st.log).filter(x => x.skip).length;
  if (todo < 0) return { P, i: null, done, work, skipped, pct: 1, due: null };
  let last = -1;
  for (let i = 0; i < todo; i++) if (st.log[i]) last = i;
  // a day that was too hard comes again after the rest the plan has after it
  const tries = st.tries?.[todo] || [], tried = tries[tries.length - 1];
  const after = last >= 0 ? st.log[last].date : null, retry = tried && (!after || tried >= after);
  const since = retry ? tried : after;
  const set = (st.on || []).find(d => (since ? d > since : d >= st.start));
  const due = set || (!since ? addDays(st.start, todo) : retry ? addDays(tried, Math.max(1, nextDo(P, todo) - todo)) : addDays(after, todo - last));
  const left = P.length - 1 - todo, from = due > now ? due : now;
  const doneToday = Object.values(st.log).some(x => !x.skip && x.date === now) || Object.values(st.tries || {}).some(l => l.includes(now));
  return { P, i: todo, done, work, skipped, tries: tries.length, pct: done / work, again: Object.values(st.tries || {}).flat().length, due, isDue: due <= now, late: since && addDays(due, 7) < now, end: addDays(from, left), doneToday };
}
// The day after i that has training or a test (for the rest before a day is done again)
const nextDo = (P, i) => { for (let k = i + 1; k < P.length; k++) if (P[k].k !== 'rest') return k; return i + 1; };
// Days from today to the end, both counted
export const daysLeft = (S, now) => (S.i === null ? 0 : Math.max(1, Math.round((new Date(S.end) - new Date(now)) / 864e5) + 1));
// The days you could jump to from day i: the training days up to and including the next test (a test sets new targets,
// so it can't be jumped over)
export function jumpTargets(S) {
  const out = [];
  for (let k = S.i + 1; k < S.P.length && out.length < 14; k++) {
    if (S.P[k].k === 'rest') continue;
    out.push(k);
    if (S.P[k].k === 'test') break;
  }
  return out;
}
// The days to come: [{ date, i }], i = the day of the challenge that falls on it, up to the date `to`
export function aheadOf(c, st, now, to) {
  if (!st?.start || st.done) return [];
  const S = statusOf(c, st, now), out = [];
  if (S.i === null) return out;
  const days = S.P.map((x, i) => (x.k !== 'rest' && i >= S.i && !st.log[i] ? i : -1)).filter(i => i >= 0), from = S.doneToday ? addDays(now, 1) : now;
  const on = (st.on || []).filter(d => d >= from);
  let prev = null;
  days.forEach((i, n) => {
    const date = on[n] || (prev ? addDays(prev.date, Math.max(1, i - prev.i)) : S.due > from ? S.due : from);
    prev = { date, i };
    if (date <= to) out.push(prev);
  });
  return out;
}
// What falls on a date: { i, day, done } or null
export function challengeOn(c, st, date, now) {
  if (!st?.start) return null;
  const P = planOf(c, st), i = Object.keys(st.log || {}).find(k => st.log[k].date === date && !st.log[k].skip);
  if (i !== undefined) return { i: Number(i), day: P[i], done: true };
  const t = Object.keys(st.tries || {}).find(k => st.tries[k].includes(date));        // done, but too hard: it comes again
  if (t !== undefined) return { i: Number(t), day: P[t], done: true };
  const x = date >= now ? aheadOf(c, st, now, date).find(y => y.date === date) : null;
  return x ? { i: x.i, day: P[x.i], done: false } : null;
}
export const activeChallenges = list => CHALLENGES.filter(c => list[c.id]?.start && !list[c.id].done);
// A task as an exercise of a workout
export const taskItem = (t, ch) => ({ ex: t.ex, focus: '', sets: t.sets, reps: `${t.n}${t.unit === 's' ? ' s' : ''}${t.each ? ' each side' : ''}`, ch });
// Days a week it asks for, and the most days in a row
export const perWeek = c => Math.round([...c.week].filter(x => x === 'x').length / c.week.length * 7);
export const inARow = c => Math.max(...(c.week + c.week).split('.').map(x => x.length));

// Results of the tests, from the start: [[label, value], …]
export const resultsOf = (c, st) => (c.test && st.base != null ? [['Start', st.base], ...c.tests.filter(t => st.log[t - 1]?.v != null).map(t => [`Day ${t}`, st.log[t - 1].v])] : []);
