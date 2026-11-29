// Front and back muscle maps. Shapes are drawn for the left half and mirrored.

const OUTLINE = [
  [100, 48], [91, 50], [90, 62], [62, 72], [50, 86], [44, 110], [40, 150], [34, 190], [31, 210], [27, 230], [33, 242],
  [42, 232], [45, 212], [52, 172], [56, 148], [60, 114], [64, 104], [66, 132], [70, 176], [64, 202], [60, 242],
  [66, 290], [63, 322], [71, 368], [63, 386], [88, 390], [86, 370], [89, 330], [91, 292], [95, 242], [100, 214],
];

function smooth(pts) {
  const all = [...pts, ...pts.slice().reverse().map(([x, y]) => [200 - x, y])];
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${mid(all[all.length - 1], all[0]).join(' ')}`;
  for (let i = 0; i < all.length; i++) {
    const p = all[i], n = all[(i + 1) % all.length];
    d += ` Q${p[0]} ${p[1]} ${mid(p, n).join(' ')}`;
  }
  return d + 'Z';
}
const BODY = smooth(OUTLINE);

const e = (cx, cy, rx, ry, rot = 0) => ({ e: [cx, cy, rx, ry, rot] });
const p = d => ({ p: d });

const FRONT = {
  traps_upper: [p('M91 56 Q80 64 70 71 L91 68 Z')],
  delt_front: [e(63, 88, 8, 13, -15)],
  delt_side: [e(53, 92, 6.5, 13, 10)],
  chest_upper: [p('M98 74 Q82 72 71 80 Q68 85 70 90 L98 90 Z')],
  chest_mid: [p('M98 90 L70 90 Q67 98 70 104 Q84 106 98 106 Z')],
  chest_lower: [p('M98 106 Q84 106 70 104 Q72 112 80 116 Q90 118 98 116 Z')],
  biceps: [e(56, 124, 7, 17, 8)],
  brachialis: [e(48.5, 138, 3.5, 10, 10)],
  forearms: [e(45, 176, 7.5, 24, 10)],
  abs_upper: [p('M88 121 h10 v14 h-10 Z'), p('M88 138 h10 v14 h-10 Z')],
  abs_lower: [p('M88 155 h10 v15 h-10 Z'), p('M88 173 L98 173 L98 200 Q92 198 88 190 Z')],
  obliques: [p('M86 120 Q74 124 71 140 Q70 165 74 182 Q80 188 86 190 Z')],
  hip_flexors: [p('M86 194 Q78 196 75 202 Q82 213 94 216 Q92 204 86 194 Z')],
  abductors: [e(67, 212, 5, 12, 10)],
  quad_vl: [e(69, 254, 8, 30, 4)],
  quad_rf: [e(82, 246, 7.5, 30, -3)],
  quad_vm: [e(88, 283, 6.5, 12, -15)],
  adductors: [p('M97 217 Q89 222 88 236 Q90 256 94 262 Q97 240 98 219 Z')],
  tibialis: [e(73, 332, 4.5, 22, -4)],
  calves_gastroc: [e(84.5, 324, 4.5, 16)],
};
const BACKV = {
  traps_upper: [p('M92 52 Q82 64 66 72 Q80 76 96 76 Z')],
  traps_mid: [p('M100 76 L96 76 Q84 78 76 84 Q86 102 100 130 Z')],
  delt_rear: [e(61, 90, 9, 12, 20)],
  delt_side: [e(51.5, 91, 6, 13, 8)],
  lats: [p('M70 102 Q66 120 68 140 Q72 160 84 174 Q92 166 95 150 Q90 130 80 112 Q76 104 70 102 Z')],
  lower_back: [p('M99 140 Q92 150 90 170 Q90 186 92 198 L99 198 Z')],
  triceps_lat: [e(49.5, 122, 6, 16, 8)],
  triceps_long: [e(58, 124, 5.5, 17, 5)],
  forearms: [e(45, 176, 7.5, 24, 10)],
  glute_med: [e(77, 203, 13, 9, -10)],
  glute_max: [e(85, 226, 14.5, 17)],
  hams_bf: [e(73.5, 268, 8, 30, 4)],
  hams_st: [e(87.5, 268, 7.5, 30, -3)],
  adductors: [e(95.5, 246, 3.5, 14)],
  calves_gastroc: [e(76, 318, 7, 19, 5), e(87, 318, 6, 19, -5)],
  calves_soleus: [e(81, 348, 7, 12)],
};

function shapes(map, pri, sec) {
  let out = '';
  for (const [m, list] of Object.entries(map)) {
    const cls = pri.has(m) ? 'm is-pri' : sec.has(m) ? 'm is-sec' : 'm';
    for (const s of list) {
      if (s.e) {
        const [cx, cy, rx, ry, rot] = s.e;
        out += `<ellipse class="${cls}" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})"/>`;
      } else out += `<path class="${cls}" d="${s.p}"/>`;
    }
  }
  return out;
}
function view(map, pri, sec, label) {
  const half = shapes(map, pri, sec);
  return `<figure><svg class="bm" viewBox="20 0 160 400" role="img" aria-label="${label} view">
    <ellipse class="base" cx="100" cy="28" rx="16" ry="20"/>
    <path class="base" d="${BODY}"/>
    <g>${half}</g><g transform="translate(200 0) scale(-1 1)">${half}</g>
  </svg><figcaption>${label}</figcaption></figure>`;
}

export function bodyMap(priList, secList) {
  const pri = new Set(priList), sec = new Set(secList);
  return `<div class="bodymap">${view(FRONT, pri, sec, 'Front')}${view(BACKV, pri, sec, 'Back')}</div>`;
}
