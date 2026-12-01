// Writes the 2D poses of every exercise (start, end, and the "wrong" pose), every focus option and
// every warm-up / stretching move to tools/blender/poses.json, which tools/blender/render.py turns into 3D renders.
// Usage: node tools/export-poses.mjs [id,id,...]
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

globalThis.localStorage = { getItem: () => null, setItem() {} };
const { EXERCISES, MUSCLES, withFocus } = await import('../js/data.js');
await import('../js/faults.js');
const { MOVES } = await import('../js/mobility.js');
const { sceneData, hlFor } = await import('../js/figure.js');

const only = process.argv[2]?.split(',');
const pick = id => !only || only.includes(id);
const out = {};
const add = (ex, bad) => {
  out[ex.id] = { name: ex.name, highlight: Object.keys(hlFor(ex, MUSCLES)), s: sceneData(ex, 0), e: sceneData(ex, 1) };
  if (bad && ex.fig.bad) out[ex.id].b = sceneData(ex, 'bad');
};
for (const e of EXERCISES.filter(e => pick(e.id))) {
  add(e, true);
  for (const o of e.focus?.options || []) add(withFocus(e, o.id), false);
}
// moves that borrow an exercise's illustration use that exercise's images
for (const m of MOVES.filter(m => !m.use && pick(m.id))) add(m, false);

const dir = fileURLToPath(new URL('./blender/', import.meta.url));
mkdirSync(dir, { recursive: true });
writeFileSync(dir + 'poses.json', JSON.stringify(out));
console.log(`wrote ${Object.keys(out).length} poses (${Object.values(out).filter(x => x.b).length} with a wrong pose) to ${dir}poses.json`);
