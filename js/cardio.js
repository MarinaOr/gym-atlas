// How hard a cardio exercise was. Four levels for every machine, with what each one means on that machine:
// walking on the flat is a very different workout from walking up a steep incline or running.
// met: 2011 and 2024 Adult Compendium of Physical Activities (pacompendium.com), the closest entries for each machine.
// The talk test is the usual way to tell the levels apart without a heart-rate monitor.
export const LEVELS = [
  { name: 'Light', talk: 'you could chat or even sing' },
  { name: 'Moderate', talk: 'you can talk in full sentences, but not sing' },
  { name: 'Hard', talk: 'only short sentences' },
  { name: 'Very hard', talk: 'a few words at a time' },
];
export const DEFAULT_LEVEL = 1;
const L = (met, how) => ({ met, how });
export const CARDIO_LEVELS = {
  treadmill: [L(3.5, 'Walk on the flat, 3–4.5 km/h'), L(5, 'Brisk walk at 5–6 km/h, or a walk on a 3–5% incline'),
    L(8, 'Walk up a steep incline (8–15%), or jog at 7–8 km/h'), L(10.5, 'Run at 9.5 km/h or faster')],
  'stationary-bike': [L(3.5, 'Light pedalling, about 50 W'), L(5.5, 'Steady pedalling, 60–100 W'),
    L(8.8, 'Hard pedalling, 100–160 W'), L(11, 'Very hard, 160–200 W, or sprints')],
  elliptical: [L(4, 'Slow and easy, low resistance'), L(5, 'Steady pace, medium resistance'),
    L(7, 'Fast, or a high resistance'), L(9, 'Hard intervals, or a very high resistance')],
  'rowing-machine': [L(4.8, 'Easy, about 50–75 W (2:45–3:10 per 500 m)'), L(7, 'Steady, about 100 W (2:30 per 500 m)'),
    L(8.5, 'Hard, about 150 W (2:15 per 500 m)'), L(12, 'Very hard, 200 W or more (2:00 per 500 m or faster)')],
  'stair-climber': [L(4.5, 'Slow, holding the rails lightly'), L(7, 'Steady, without leaning on the rails'),
    L(9, 'Fast and steady'), L(11, 'Very fast, or two steps at a time')],
  'jump-rope': [L(7, 'Short rounds with long breaks'), L(8.8, 'Slow, under 100 skips a minute'),
    L(11.8, 'Moderate, 100–120 skips a minute'), L(12.3, 'Fast, 120–160 skips a minute')],
};
const ANY = [L(3.5, 'Easy pace'), L(5, 'Steady pace'), L(8, 'Fast pace'), L(10, 'As hard as you can keep going')];
export const levelsOf = id => CARDIO_LEVELS[id] || ANY;
export const levelOf = it => Math.min(3, Math.max(0, it.lvl ?? DEFAULT_LEVEL));
export const levelMet = it => levelsOf(it.ex)[levelOf(it)].met;
// Toward the weekly cardio target (WHO): a vigorous minute (6 MET or more) counts as two moderate ones; under 3 MET
// it doesn't count. Workouts without a level chosen count their minutes as they are.
export const cardioFactor = it => (it.lvl == null ? 1 : levelMet(it) >= 6 ? 2 : levelMet(it) >= 3 ? 1 : 0);
// treadmill with a logged distance: the speed (km/h) sets the lowest MET (the level adds the incline)
export const paceMet = v => (v >= 11.2 ? 11 : v >= 9.6 ? 9.3 : v >= 8 ? 8.5 : v >= 7.2 ? 7.5 : v >= 6.4 ? 5.8 : v >= 5.6 ? 4.8 : 3);
