// Rounds: a few exercises done one after the other, one set each, with only a short break to change; after the
// last one a longer rest, then the next round. In a workout the exercises of a circuit carry it.circ = { id, name, rest },
// sit next to each other, and each set is a round. Ready-made core circuits can go at the end of any workout.
import { EX } from './data.js';
import { uid } from './store.js';

// [exercise, reps or seconds for one round]
export const CIRCUITS = [
  { id: 'core-floor', name: 'Core on the floor', sub: 'No equipment: belly, waist and the deep core', rounds: 3, rest: 60,
    items: [['dead-bug', '6 each side'], ['reverse-crunch', '10–12'], ['bicycle-crunch', '8 each side'], ['side-plank', '20 s each side'], ['plank', '30 s']] },
  { id: 'core-weights', name: 'Core with weights', sub: 'One dumbbell or plate', rounds: 3, rest: 75,
    items: [['weighted-crunch', '10–12'], ['russian-twist', '8 each side'], ['weighted-dead-bug', '6 each side'], ['weighted-toe-reach', '10–12']] },
  { id: 'core-roller', name: 'Core with the foam roller', sub: 'Balance on the roller for the deep core', rounds: 2, rest: 60,
    items: [['roller-dead-bug', '5 each side'], ['roller-crunch', '12'], ['bird-dog', '6 each side'], ['side-plank', '20 s each side']] },
  { id: 'core-waist', name: 'Waist and deep core', sub: 'Holds the belly in and the trunk steady', rounds: 3, rest: 45,
    items: [['stomach-vacuum', '20 s'], ['dead-bug', '6 each side'], ['bird-dog', '6 each side'], ['side-plank', '20 s each side']] },
  { id: 'core-quick', name: 'Quick core finisher', sub: 'About 6 minutes, a little out of breath', rounds: 2, rest: 45,
    items: [['mountain-climber', '30 s'], ['flutter-kicks', '20 s'], ['v-up', '8'], ['plank', '30 s']] },
];
export const CIRCUIT = Object.fromEntries(CIRCUITS.map(c => [c.id, c]));
// Seconds between the exercises of one round: just enough to change [too soon, fine, long enough]
export const SWITCH = [10, 15, 30];
// Rest after a round [too soon, fine, long enough] around the circuit's own rest
export const roundRest = sec => [Math.round(sec * 0.5), sec, Math.round(sec * 1.5)];

// New workout items for a circuit, with fresh sets
export function circuitItems(c, newItem, rounds = c.rounds) {
  const circ = { id: uid(), name: c.name, rest: c.rest };
  return c.items.filter(([ex]) => EX[ex]).map(([ex, reps]) => ({ ...newItem(ex, rounds, reps), circ: { ...circ } }));
}
// A circuit of the user's own exercises
export const ownCircuit = (ids, newItem, rounds = 3) => circuitItems({ name: 'My circuit', rest: 60, items: ids.map(id => [id, EX[id].reps.split('×').pop().trim()]) }, newItem, rounds);

// The members of a circuit stay together, where its first exercise is
export function tidy(items) {
  const out = [], seen = new Set();
  for (const it of items) {
    const c = it.circ?.id;
    if (!c) { out.push(it); continue; }
    if (seen.has(c)) continue;
    seen.add(c);
    out.push(...items.filter(x => x.circ?.id === c));
  }
  const moved = out.some((x, i) => x !== items[i]);
  if (moved) items.splice(0, items.length, ...out);
  return moved;
}
export const members = (items, id) => items.map((it, i) => [it, i]).filter(([it]) => it.circ?.id === id).map(([, i]) => i);
// The round a circuit is in: the fewest sets done of its exercises
export const roundOf = (items, id) => Math.min(...members(items, id).map(i => items[i].sets.filter(x => x.done).length));
