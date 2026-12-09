// Yoga, Pilates and position sessions of 10 to 45 minutes, in three levels, made from the moves of mobility.js.
// Each list is in the order of a class. [move, how important (1 first), from which level, up to which level]:
// a session takes the most important moves until the time is full, and keeps the order.
import { MOVE } from './mobility.js';

const PILATES = [
  ['wu-cat-cow', 1], ['mo-roll-down', 4], ['co-vacuum', 4], ['pi-toe-taps', 1, 1, 1], ['pi-hundred', 1], ['pi-roll-up', 2, 2], ['pi-leg-circles', 2], ['pi-ball', 3], ['pi-one-leg', 1], ['pi-two-leg', 2, 2],
  ['co-dead-bug', 2], ['co-hollow', 4, 3], ['pi-spine', 2], ['pi-saw', 3], ['fl-seated-fold', 5], ['pi-teaser', 1, 3], ['po-boat', 4, 1, 2], ['wu-bridge', 2, 1, 1], ['pi-bridge', 2, 2], ['pi-side-kick', 1], ['pi-clam', 2], ['co-abduction', 4], ['co-side-plank', 3], ['mo-open-book', 4],
  ['pi-swimming', 1], ['st-cobra', 3], ['co-bird-dog', 3], ['co-donkey', 4], ['pi-leg-pull', 3, 2], ['co-plank', 3], ['mo-thread-needle', 4], ['fl-down-dog', 5], ['st-hip-flexor', 5], ['st-figure-4', 4], ['fl-twist', 5], ['st-butterfly', 5], ['mo-90-90', 6], ['st-knees-chest', 4], ['st-childs-pose', 1], ['yo-rest', 5],
];
const YOGA = [
  ['st-childs-pose', 3], ['wu-cat-cow', 1], ['mo-thread-needle', 4], ['fl-down-dog', 1], ['st-hamstring', 4], ['st-side-bend', 6], ['yo-chair', 2], ['yo-low-lunge', 1], ['yo-warrior-1', 2], ['yo-warrior-2', 1], ['yo-triangle', 2], ['mo-squat-hold', 4], ['mo-lunge-turn', 6],
  ['po-tree', 1, 1, 1], ['po-warrior-3', 2, 2], ['po-dancer', 1, 2, 2], ['co-plank', 4], ['st-cobra', 2], ['fl-lizard', 4], ['fl-half-split', 5], ['fl-pigeon', 3], ['fl-couch', 5], ['fl-puppy', 4], ['po-boat', 3, 1, 1], ['po-camel', 3, 2, 2], ['po-bow', 3, 3], ['fl-wrist', 2, 3], ['po-crow', 1, 3],
  ['fl-seated-fold', 2], ['fl-frog', 5], ['st-butterfly', 6], ['fl-twist', 3], ['mo-90-90', 6], ['fl-table', 7], ['yo-happy-baby', 3], ['st-figure-4', 5], ['st-knees-chest', 5], ['yo-rest', 1],
];
// What helps for each kind of position, next to its own way there (`way` in flex.js)
const HELP = {
  split: { day: 'lower', warm: 'wu-leg-swings', moves: ['mo-lunge-turn', 'fl-lizard', 'fl-strap', 'fl-half-split', 'fl-couch', 'fl-pigeon', 'fl-down-dog', 'fl-seated-fold', 'st-figure-4', 'st-quad', 'mo-90-90'] },
  straddle: { day: 'lower', warm: 'wu-side-swings', moves: ['mo-90-90', 'mo-cossack', 'mo-squat-hold', 'st-butterfly', 'fl-frog', 'fl-pancake', 'yo-triangle', 'fl-half-split', 'yo-happy-baby', 'fl-seated-fold', 'yo-warrior-2'] },
  back: { day: 'upper', warm: 'wu-cat-cow', moves: ['fl-wrist', 'mo-pass-through', 'fl-puppy', 'st-cobra', 'fl-couch', 'fl-table', 'wu-bridge', 'pi-swimming', 'st-chest', 'st-quad', 'mo-thread-needle', 'fl-twist', 'st-childs-pose'] },
  hands: { day: 'upper', warm: 'wu-cat-cow', moves: ['fl-wrist', 'mo-squat-hold', 'wu-scap-push-up', 'fl-down-dog', 'mo-wall-slide', 'fl-puppy', 'co-plank', 'co-hollow', 'pi-leg-pull', 'po-boat', 'fl-seated-fold', 'st-childs-pose'] },
  core: { day: 'any', warm: 'wu-cat-cow', moves: ['mo-90-90', 'co-dead-bug', 'pi-one-leg', 'co-hollow', 'co-side-plank', 'pi-side-kick', 'fl-seated-fold', 'pi-roll-up', 'fl-down-dog', 'st-butterfly', 'st-childs-pose'] },
  balance: { day: 'lower', warm: 'wu-leg-swings', moves: ['mo-90-90', 'yo-chair', 'po-tree', 'co-bird-dog', 'st-quad', 'fl-half-split', 'yo-warrior-1', 'pi-side-kick', 'st-hip-flexor', 'st-figure-4'] },
};
const TYPE = { 'po-tree': 'balance', 'po-warrior-3': 'balance', 'po-dancer': 'balance', 'po-boat': 'core', 'po-l-sit': 'core', 'po-star': 'core', 'po-shoulder-stand': 'core', 'po-camel': 'back', 'po-bow': 'back', 'po-bridge': 'back', 'po-crow': 'hands', 'po-handstand': 'hands', 'po-front-split': 'split', 'po-middle-split': 'straddle' };
const CORE = { 'x:plank': 'co-plank', 'x:hollow-hold': 'co-hollow', 'x:side-plank': 'co-side-plank', 'x:dead-bug': 'co-dead-bug' };
// Which workouts a position goes with: its stretches come after the muscles were trained, so they are warm
export const poseDay = id => HELP[TYPE[id]]?.day || 'any';

export const LENGTHS = [15, 30, 45];
const time = id => MOVE[id].sec + 5;                                   // with the 5 seconds to get ready
function fill(list, min, level) {
  const ok = list.filter(([id, , from = 1, to = 3]) => MOVE[id] && level >= from && level <= to), take = new Set();
  let left = min * 60 + 25;
  for (const [id] of [...ok].sort((a, b) => a[1] - b[1])) if (time(id) <= left) { take.add(id); left -= time(id); }
  return ok.map(x => x[0]).filter((id, i, a) => take.has(id) && a.indexOf(id) === i);
}
// Level 1: what prepares the position. 2: also the position. 3: the position first in line, with less around it.
function learn(pose, min, level) {
  const m = MOVE[pose], H = HELP[TYPE[pose]], way = m.way.map(w => CORE[w] || w).filter(w => MOVE[w]), hard = m.level === 3 && level === 1;
  const list = [[H.warm, 1], ...H.moves.filter(x => x !== pose && !way.includes(x)).map((x, i) => [x, 4 + i * 0.1]), ...way.map((x, i) => [x, 2 + i * 0.1]), ...(hard ? [] : [[pose, level === 3 ? 0 : 1]])];
  // what to do after the position, when there is time
  const seen = new Set(list.map(x => x[0])), more = YOGA.filter(([id]) => !seen.has(id) && !id.startsWith('po-') && !['wu-cat-cow', 'yo-rest'].includes(id)).map(([id, p]) => [id, 6 + p]);
  // a long routine starts standing, then goes to the floor and to the position, and ends with a rest
  return fill([list[0], ...more, ...list.slice(1), ...(min >= 30 ? [['yo-rest', 5]] : [])], min, 3);
}
export const LEVEL_WORD = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };
const STAGE = { 1: 'Getting ready', 2: 'Into the position', 3: 'Longer and cleaner' };

export const SESSIONS = {};
const add = f => { SESSIONS[f.id] = f; };
for (const level of [1, 2, 3]) {
  for (const min of LENGTHS) {
    add({ id: `pilates-${min}-${level}`, kind: 'pilates', name: 'Pilates', sub: 'Deep core, waist and glutes, with control', min, level, group: 'pilates', moves: fill(PILATES, min, level) });
    add({ id: `yoga-${min}-${level}`, kind: 'yoga', name: 'Yoga flow', sub: 'Mobility, balance and stretching in one sequence', min, level, group: 'yoga', moves: fill(YOGA, min, level) });
  }
  for (const pose of Object.keys(TYPE)) for (const min of [10, ...LENGTHS]) add({ id: `learn.${pose}-${min}-${level}`, kind: 'pose', name: `${MOVE[pose].name} practice`, sub: STAGE[level], min, level, group: `learn.${pose}`, pose, moves: learn(pose, min, level) });
}
export const sessionId = (group, min, level) => `${group}-${group.startsWith('learn') || min !== 10 ? min : 15}-${level}`;

// ---------- a session made for you ----------
// The parts of the body to choose from, also the filter in the list of positions
export const PARTS = { core: 'Core & waist', glutes: 'Glutes', hips: 'Hips', legs: 'Legs', back: 'Back', shoulders: 'Shoulders & arms', balance: 'Balance' };
const ON_ONE_LEG = ['po-tree', 'po-warrior-3', 'po-dancer', 'po-crow', 'po-star', 'po-handstand', 'co-bird-dog', 'st-quad', 'yo-low-lunge', 'yo-warrior-1', 'wu-leg-swings', 'wu-side-swings'];
const BY_MUSCLE = [['core', /^(abs|obliques)/], ['glutes', /^glute/], ['hips', /^(hip_flexors|adductors)/], ['legs', /^(quad|hams|calves)/], ['back', /^(lower_back|lats|traps)/], ['shoulders', /^(delt|chest|triceps|biceps|forearms|traps_upper)/]];
const BY_AREA = { hips: 'hips', legs: 'legs', spine: 'back', shoulders: 'shoulders', ankles: 'legs', wrists: 'shoulders' };
export function partsOf(m, area) {
  const s = new Set(BY_MUSCLE.filter(([, re]) => m.pri.some(x => re.test(x))).map(x => x[0]));
  if (area) s.add(BY_AREA[area]);
  if (area && m.kind !== 'yoga' && m.kind !== 'pilates' && area !== 'spine') s.delete('core');       // stretched, not trained
  if (ON_ONE_LEG.includes(m.id)) s.add('balance');
  return s;
}
const STRETCH = [
  ['wu-cat-cow', 1], ['wu-arm-circles', 5], ['wu-leg-swings', 3], ['wu-side-swings', 5], ['mo-roll-down', 3], ['st-side-bend', 4], ['st-neck', 5], ['st-chest', 4], ['st-cross-body', 5], ['st-triceps', 6], ['mo-wall-slide', 5], ['st-quad', 4], ['st-calf', 5], ['mo-ankle-wall', 6], ['st-hamstring', 4], ['mo-squat-hold', 4], ['mo-cossack', 5, 2],
  ['fl-down-dog', 2], ['mo-lunge-turn', 4], ['st-hip-flexor', 3, 1, 1], ['fl-lizard', 3, 2], ['fl-couch', 5, 2], ['fl-half-split', 3], ['fl-pigeon', 2, 2], ['fl-wrist', 6], ['fl-puppy', 3], ['mo-thread-needle', 3], ['mo-90-90', 3], ['fl-frog', 5, 2], ['fl-table', 6, 2], ['st-cobra', 3],
  ['fl-seated-fold', 3], ['fl-pancake', 6, 2], ['st-butterfly', 4], ['fl-twist', 3], ['fl-strap', 5], ['mo-open-book', 4], ['st-figure-4', 3], ['yo-happy-baby', 5], ['st-knees-chest', 4], ['st-childs-pose', 1], ['yo-rest', 6],
];
const cut = (l, id) => l.findIndex(x => x[0] === id);
const MIX = [...YOGA.slice(0, cut(YOGA, 'co-plank')), ...PILATES.filter(([id]) => /^(pi|co)-/.test(id)), ...YOGA.slice(cut(YOGA, 'st-cobra'))].filter((x, i, a) => a.findIndex(y => y[0] === x[0]) === i);
export const MAKE_KINDS = { pilates: ['Pilates', 'Core, waist and glutes', PILATES, 'pi-one-leg'], yoga: ['Yoga', 'Balance, strength and stretching', YOGA, 'yo-warrior-2'], stretch: ['Stretching', 'Flexibility and mobility', STRETCH, 'fl-pigeon'], mix: ['A bit of both', 'Yoga and Pilates together', MIX, 'po-boat'] };
export const MAKE_MIN = [10, 15, 20, 30, 45];
// seed: another number gives another version. The first and the last move of the class stay.
export function compose({ kind, focus = [], min, level, seed = 1 }, areaOf) {
  const base = MAKE_KINDS[kind][2], has = id => focus.some(p => partsOf(MOVE[id], areaOf(MOVE[id])).has(p)), seen = new Set(base.map(x => x[0]));
  // stretches for the chosen parts that are not in the class itself: standing ones at the start, the others before its last third
  const more = focus.length && kind !== 'stretch' ? STRETCH.filter(([id]) => !seen.has(id) && has(id)).map(([id, p, ...r]) => [id, p + 3, ...r]) : [], at = Math.floor(base.length * 0.7), up = x => cut(STRETCH, x[0]) < cut(STRETCH, 'fl-down-dog');
  const noise = id => { let h = seed * 7919; for (const c of id) h = (h * 33 + c.charCodeAt(0)) >>> 0; return (h % 1000) / 1000 * (seed === 1 ? 0.4 : 3); };
  const end = kind === 'yoga' || kind === 'mix' ? 'yo-rest' : 'st-childs-pose';
  const list = [base[0], ...(kind === 'pilates' ? [] : more.filter(up)), ...base.slice(1, at), ...more.filter(x => !up(x)), ...base.slice(at)].map(([id, p, from, to]) => [id, id === 'wu-cat-cow' || (id === end && min > 10) ? -9 : p + noise(id) + (focus.length ? (has(id) ? -3 : 2) : 0), from, to]);
  return fill(list, min, level);
}
// another move for the same part of the body
export function otherMove(id, used, { kind, level }, areaOf) {
  const list = [...MAKE_KINDS[kind][2], ...(kind === 'pilates' ? [] : STRETCH)].filter(([x, , from = 1, to = 3], i, a) => level >= from && level <= to && a.findIndex(y => y[0] === x) === i).map(x => x[0]);
  const P = partsOf(MOVE[id], areaOf(MOVE[id])), near = list.filter(x => [...partsOf(MOVE[x], areaOf(MOVE[x]))].some(p => P.has(p))), from = near.indexOf(id);
  return [...near.slice(from + 1), ...near.slice(0, Math.max(0, from))].find(x => !used.includes(x)) || null;
}
