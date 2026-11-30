// Writes the 2D start/end poses of every exercise (and focus option) to tools/blender/poses.json,
// which tools/blender/render.py turns into 3D renders.
// Usage: node tools/export-poses.mjs [exerciseId,exerciseId,...]
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

globalThis.localStorage = { getItem: () => null, setItem() {} };
const { EXERCISES, MUSCLES, withFocus } = await import('../js/data.js');
const { sceneData, hlFor } = await import('../js/figure.js');

const only = process.argv[2]?.split(',');
const list = (only ? EXERCISES.filter(e => only.includes(e.id)) : EXERCISES)
  .flatMap(e => [e, ...(e.focus?.options || []).map(o => withFocus(e, o.id))]);

const out = {};
for (const ex of list) {
  out[ex.id] = {
    name: ex.name,
    highlight: Object.keys(hlFor(ex, MUSCLES)),
    s: sceneData(ex, 0),
    e: sceneData(ex, 1),
  };
}
const dir = fileURLToPath(new URL('./blender/', import.meta.url));
mkdirSync(dir, { recursive: true });
writeFileSync(dir + 'poses.json', JSON.stringify(out));
console.log(`wrote ${Object.keys(out).length} poses to ${dir}poses.json`);
