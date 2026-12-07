// Draws the right and the wrong way of a pair from js/form.js: the same camera for both, zoomed in on the body
// part it is about, with a dotted line on that part (green = right, red = wrong), an arrow that shows which way
// it went wrong, and a tick or a cross. Used by tools/stills.html.
import { pose3D, camDir, camAxes, add, sub, mul, dot, unit } from '/js/body3d.js';
import { still } from '/js/viewer3d.js';

const mid = (a, b) => mul(add(a, b), 0.5), mul3 = (a, k) => a.map(x => x * k), GREEN = '#22c55e', RED = '#ff3b3b';
// The back of the trunk, just outside the skin
const BACK = [['pelvis', 0.092, 0.95], ['spine_01', 0.048, 1.02], ['spine_02', 0.034, 1.085], ['spine_03', 0.044, 1.16], ['spine_03', 0.066, 1.24], ['spine_03', 0.076, 1.32], ['neck_01', 0.042, 1.42]];
// name: lines through points of a moment. far: how far the arrow stays from the line (the body's thickness), in metres
export const MARKS = {
  spine: { far: 0.035, lines: s => [BACK.map(([b, y, z]) => s.point(b, [0, y, z]))] },
  torso: { point: 1, far: 0.16, lines: ({ joints: J }) => [[J.P, J.N, J.H]] },
  hinge: { point: 1, far: 0.15, lines: ({ joints: J }) => [[J.N, J.P, mid(J.K1, J.K2), mid(J.A1, J.A2)]] },
  sit: { point: 1, far: 0.15, lines: ({ joints: J }) => [[J.N, J.P, mid(J.K1, J.K2)]] },
  hipline: { point: 1, far: 0.15, lines: ({ joints: J }) => [[J.N, J.P, mid(J.K1, J.K2)]] },
  plank: { point: 1, far: 0.15, lines: ({ joints: J }) => [[J.N, J.P, mid(J.A1, J.A2)]] },
  hang: { far: 0.13, lines: ({ joints: J }) => [[J.S, J.P, mid(J.K1, J.K2), mid(J.A1, J.A2)]] },
  sideline: { point: 1, far: 0.16, lines: ({ joints: J }) => [[J.N, J.P, mid(J.A1, J.A2)]] },
  leg1: { point: 1, far: 0.1, lines: ({ joints: J }) => [[J.P1, J.K1, J.A1]] },
  shin1: { far: 0.09, lines: ({ joints: J }) => [[J.K1, J.A1, J.T1]] },
  knee1: { far: 0.09, into: true, lines: ({ joints: J }) => [[J.P1, J.K1, J.A1]] },
  knees: { far: 0.09, into: true, lines: ({ joints: J }) => [[J.P1, J.K1, J.A1], [J.P2, J.K2, J.A2]] },
  feet: { far: 0.06, lines: s => ['r'].map(n => { const x = -0.172; return [s.point('foot_' + n, [x, 0.03, 0.005]), s.point('ball_' + n, [x, -0.13, 0.002]), s.point('ball_' + n, [x, -0.2, 0.004])]; }) },
  foot2: { far: 0.1, lines: s => [[s.joints.K2, s.joints.A2, s.point('ball_l', [0.177, -0.19, 0.02])]] },
  arm1: { point: 1, far: 0.08, lines: ({ joints: J }) => [[J.S1, J.E1, J.W1]] },
  wrist: { point: 1, far: 0.05, lines: s => [[mid(s.joints.E1, s.joints.W1), s.joints.W1, add(s.joints.W1, s.hand[1].y, 0.1)]] },
  arms: { point: 1, far: 0.08, lines: ({ joints: J }) => [[J.S1, J.E1, J.W1], [J.S2, J.E2, J.W2]] },
  shrug: { far: 0.08, lines: ({ joints: J }) => [[J.S1, J.N], [J.S2, J.N]] },
  shoulders: { far: 0.1, lines: ({ joints: J }) => [[J.S1, J.S2]] },
  hips: { far: 0.1, lines: ({ joints: J }) => [[J.P1, J.P2]] },
  neck: { far: 0.12, lines: ({ joints: J }) => [[mid(J.P, J.N), J.N, J.H]] },
  jump: { far: 0.02, lines: ({ joints: J }) => [J.A1, J.A2].map(a => [[a[0], a[1], 0], add(a, [0, 0, -0.07])]) },
};

// Camera for a pair: both moments in one frame around the marked part
export function frame(pair, asp) {
  const dir = camDir(pair.yaw, pair.pitch), { right, up } = camAxes(dir), M = MARKS[pair.mark];
  const scenes = [pose3D(pair.ex, pair.k), pose3D(pair.ex, 'bad')], lines = scenes.map(M.lines), pts = lines.flat(2);
  const xs = pts.map(p => dot(p, right)), ys = pts.map(p => dot(p, up)), box = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const h = pair.h || Math.max(0.8, box[3] - box[2] + 0.5, (box[1] - box[0] + 0.56) / asp);
  let c = add(mul(right, (box[0] + box[1]) / 2), up, (box[2] + box[3]) / 2);
  c = add(c, dir, dot(scenes[0].joints.P, dir));
  if (pair.move) c = add(add(c, right, pair.move[0]), up, pair.move[1]);
  return { cam: { c, h, yaw: pair.yaw, pitch: pair.pitch }, scenes, lines, right, up, dir };
}

// A smooth line through screen points
function curve(p, n = 14) {
  if (p.length < 3) return p;
  const out = [], g = i => p[Math.max(0, Math.min(p.length - 1, i))];
  for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < n; j++) { const t = j / n, [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t))); }
  return [...out, p[p.length - 1]];
}

// way: 'ok' or 'no'. big: a canvas of twice the size to draw the figure in
export function drawForm(canvas, big, pair, way) {
  const W = canvas.width, H = canvas.height, ctx = canvas.getContext('2d'), F = frame(pair, W / H), M = MARKS[pair.mark], bad = way === 'no';
  // what stands between the camera and the body is left out: weight plates and rails on the near side
  const hide = p => (p.k === 'cyl' && ((p.m === 'plate' && p.r > 0.06) || (p.m === 'frame' && !pair.keep)) && dot(mid(p.a, p.b), F.dir) > 0.24) || (pair.clear && p.rides) || (pair.open && !p.held && dot(p.c || mid(p.a, p.b), F.dir) > 0.24);
  // seats, pads and benches stay where they are when the body moves wrong
  const fixed = F.scenes[0].props, stay = (p, i) => (bad && !pair.own && p.k === 'box' && !p.rides && fixed[i]?.k === 'box' ? fixed[i] : p);
  still(big, pair.ex, [], bad ? 'bad' : pair.k, F.cam, undefined, { plain: true, props: list => list.map(stay).filter(p => !hide(p)) });
  ctx.imageSmoothingQuality = 'high'; ctx.drawImage(big, 0, 0, W, H);
  const eye = F.cam.h / 2 / Math.tan(11 * Math.PI / 180), s = H / F.cam.h;
  const at = p => { const d = sub(p, F.cam.c), z = eye / (eye - dot(d, F.dir)); return [W / 2 + dot(d, F.right) * s * z, H / 2 - dot(d, F.up) * s * z]; };
  const right = F.lines[0].map(l => l.map(at)), wrong = F.lines[1].map(l => l.map(at)), lines = bad ? wrong : right, col = bad ? RED : GREEN, U = Math.min(W, H * 1.05), w = U / 52;
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const l of lines) {
    const c = pair.mark === 'spine' ? curve(l) : l;
    const path = () => { ctx.beginPath(); c.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
    ctx.setLineDash([]); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = w * 1.75; path();
    ctx.setLineDash([0.01, w * 1.75]); ctx.strokeStyle = '#0a0a0a'; ctx.lineWidth = w * 1.4; path();
    ctx.strokeStyle = col; ctx.lineWidth = w; path(); ctx.setLineDash([]);
    if (pair.mark !== 'spine') for (const [x, y] of l) { ctx.beginPath(); ctx.arc(x, y, w * 1.05, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = w * 0.6; ctx.strokeStyle = col; ctx.stroke(); }
  }
  if (bad && pair.way !== false) wrong.forEach((l, i) => {
    // the point that is furthest from where it should be
    let best = -1, a = l[0], v = [0, 1];
    l.forEach((p, j) => { const q = right[i][j], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if ((pair.point ?? M.point) == null ? d > best : j === (pair.point ?? M.point)) { best = d; a = p; v = [p[0] - q[0], p[1] - q[1]]; } });
    if (pair.mark === 'spine') {                     // where the back bends most differently, straight out from the body
      const bow = l => { const A = l[0], B = l[l.length - 1], n = Math.hypot(B[0] - A[0], B[1] - A[1]), q = [(B[1] - A[1]) / n, -(B[0] - A[0]) / n]; return [l.map(p => (p[0] - A[0]) * q[0] + (p[1] - A[1]) * q[1]), q]; };
      const [x, q] = bow(l), [y] = bow(right[i]);
      best = 0; x.forEach((v1, j) => { const d = v1 - y[j]; if (Math.abs(d) > Math.abs(best)) { best = d; a = l[pair.point ?? j]; v = mul3(q, Math.sign(d)); } });
      best = Math.abs(best);
      const J = F.scenes[1].joints, inner = at(mid(J.P, J.N)), c = l[3], out = [c[0] - inner[0], c[1] - inner[1]];
      if (v[0] * out[0] + v[1] * out[1] < 0) { a = [a[0] - v[0] * (0.1 * s + U * 0.17), a[1] - v[1] * (0.1 * s + U * 0.17)]; }      // arching in: the arrow pushes from behind
    }
    if (best < 3 && !pair.way) return;
    if (pair.way) v = [pair.way[0] * (i ? -1 : 1), -pair.way[1]];
    const n = Math.hypot(...v) || 1, u = v.map(x => x / n), L = U * 0.17, gap = (pair.far ?? M.far) * s;
    const from = M.into ? [a[0] - u[0] * (gap + L), a[1] - u[1] * (gap + L)] : [a[0] + u[0] * gap, a[1] + u[1] * gap], to = [from[0] + u[0] * L, from[1] + u[1] * L];
    arrow(ctx, from, to, U / 34);
  });
  // tick or cross
  const R = U * 0.066, x = R * 1.45, y = R * 1.45;
  ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fillStyle = bad ? '#dc2626' : '#16a34a'; ctx.fill(); ctx.lineWidth = R * 0.12; ctx.strokeStyle = '#fff'; ctx.stroke();
  ctx.lineWidth = R * 0.26; ctx.beginPath();
  if (bad) { const d = R * 0.36; ctx.moveTo(x - d, y - d); ctx.lineTo(x + d, y + d); ctx.moveTo(x + d, y - d); ctx.lineTo(x - d, y + d); } else { ctx.moveTo(x - R * 0.42, y + R * 0.04); ctx.lineTo(x - R * 0.1, y + R * 0.36); ctx.lineTo(x + R * 0.44, y - R * 0.32); }
  ctx.stroke();
}
function arrow(ctx, a, b, w) {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  ctx.save(); ctx.translate(...a); ctx.rotate(ang); ctx.beginPath();
  for (const [i, [x, y]] of [[0, -w / 2], [L - w * 1.7, -w / 2], [L - w * 1.7, -w * 1.3], [L, 0], [L - w * 1.7, w * 1.3], [L - w * 1.7, w / 2], [0, w / 2]].entries()) i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  ctx.closePath(); ctx.lineJoin = 'round'; ctx.lineWidth = w * 0.5; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.fillStyle = RED; ctx.fill(); ctx.restore();
}
