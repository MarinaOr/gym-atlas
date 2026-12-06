// Parametric exercise illustrations, drawn in code.
// A pose gives pelvis position P, torso angle t, and targets for hands (W1/W2)
// and ankles (A1/A2) or toes (T1/T2). Arms and legs are solved with 2-bone IK,
// so animating between two poses keeps limb lengths constant and planted feet planted.

export const FLOOR = 164;
const L = { torso: 50, ua: 28, fa: 26, th: 40, sh: 38, foot: 13, footF: 7, head: 13 };
const RAD = Math.PI / 180;
const dir = a => [Math.cos(a * RAD), Math.sin(a * RAD)];
const add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k];
const mix = (a, b, k) => a + (b - a) * k;
const mix2 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
const r1 = n => Math.round(n * 10) / 10;

function ik(root, target, a, b, sign) {
  const dx = target[0] - root[0], dy = target[1] - root[1];
  const d = Math.hypot(dx, dy) || 0.001;
  const ux = dx / d, uy = dy / d;
  const dc = Math.min(Math.max(d, Math.abs(a - b) + 0.5), a + b - 0.01);
  const c = (a * a + dc * dc - b * b) / (2 * a * dc);
  const A = Math.acos(Math.max(-1, Math.min(1, c))) * sign;
  const ca = Math.cos(A), sa = Math.sin(A);
  const e = [root[0] + a * (ux * ca - uy * sa), root[1] + a * (ux * sa + uy * ca)];
  const tx = target[0] - e[0], ty = target[1] - e[1];
  const tl = Math.hypot(tx, ty) || 1;
  return [e, [e[0] + tx / tl * b, e[1] + ty / tl * b]];
}

// Point references:
//  [x, y]                 absolute
//  'J'                    a joint
//  ['J', dx, dy]          joint + global offset
//  ['J', along, front, 'l'] joint + offset in the torso frame
//  {seg:['K1','A1'], u, v} point along a limb segment (props only)
function norm(r) {
  if (r == null) return null;
  if (typeof r === 'string') return { j: r, dx: 0, dy: 0, l: 0 };
  if (!Array.isArray(r)) return { s: r };
  if (typeof r[0] === 'number') return { abs: r };
  return { j: r[0], dx: r[1] || 0, dy: r[2] || 0, l: r[3] === 'l' ? 1 : 0 };
}
function at(n, J) {
  if (n.abs) return n.abs;
  if (n.s) {
    const a = J[n.s.seg[0]], b = J[n.s.seg[1]];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    const u = n.s.u ?? 0.5, v = n.s.v || 0;
    return [a[0] + dx * u - dy / len * v, a[1] + dy * u + dx / len * v];
  }
  const j = J[n.j];
  if (!j) return [0, 0];
  if (n.l) return [j[0] + J.td[0] * n.dx + J.pf[0] * n.dy, j[1] + J.td[1] * n.dx + J.pf[1] * n.dy];
  return [j[0] + n.dx, j[1] + n.dy];
}
const pt = (r, J) => at(norm(r), J);

function torso(p, front) {
  const td = dir(p.t), pf = [-td[1], td[0]];
  const tl = L.torso * p.sc.t;
  const P = p.P;
  const N = add(P, td, tl);
  const S = add(P, td, tl - 6 + p.shr);
  const H = add(N, dir(p.t + p.h), L.head);
  const J = { P, N, S, H, td, pf };
  if (front) {
    J.S1 = add(S, pf, -12); J.S2 = add(S, pf, 12);
    J.P1 = add(P, pf, -7); J.P2 = add(P, pf, 7);
  } else { J.S1 = J.S2 = S; J.P1 = J.P2 = P; }
  return J;
}

// A limb halfway between two poses: the hip/shoulder and knee/elbow angles turn at the same pace, so
// hands and feet travel in arcs like real joints and a straight arm stays straight on the way.
const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const near = d => Math.atan2(Math.sin(d), Math.cos(d));
function swing(root, A, B, names, a, b, k) {
  const [r0, m0, e0] = names.map(n => A[n]), [r1_, m1, e1] = names.map(n => B[n]);
  const u0 = ang(r0, m0), u1 = ang(r1_, m1), f0 = near(ang(m0, e0) - u0), f1 = near(ang(m1, e1) - u1);
  const u = u0 + near(u1 - u0) * k, v = u + mix(f0, f1, k);
  return [root[0] + Math.cos(u) * a + Math.cos(v) * b, root[1] + Math.sin(u) * a + Math.sin(v) * b];
}
const sameRef = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const TG = ['W1', 'W2', 'A1', 'A2', 'T1', 'T2'];
function mk(spec, front) {
  const o = { ...spec };
  o.sp = spec.sp || 0; o.h = spec.h || 0; o.shr = spec.shr || 0;
  o.sc = { t: 1, ua: 1, fa: 1, th: 1, sh: 1, ...(spec.sc || {}) };
  o.ft1 = spec.ft1 ?? (front ? 95 : 0);
  o.ft2 = spec.ft2 ?? (front ? 180 - o.ft1 : o.ft1);
  o.eb1 = spec.eb1 ?? 1; o.eb2 = spec.eb2 ?? (front ? -1 : o.eb1);
  o.kb1 = spec.kb1 ?? (front ? 1 : -1); o.kb2 = spec.kb2 ?? (front ? -1 : o.kb1);
  for (const k of TG) o[k] = spec[k] != null ? norm(spec[k]) : null;
  if (!o.W2) o.W2 = o.W1;
  if (!o.A2 && !o.T2) { o.A2 = o.A1; o.T2 = o.T1; }
  o._J = torso(o, front);
  return o;
}

function blend(s, e, k, front) {
  if (k <= 0) return s;
  if (k >= 1) return e;
  const o = { P: mix2(s.P, e.P, k), t: mix(s.t, e.t, k), sc: {} };
  for (const key of ['sp', 'h', 'shr', 'ft1', 'ft2']) o[key] = mix(s[key], e[key], k);
  for (const key of Object.keys(s.sc)) o.sc[key] = mix(s.sc[key], e.sc[key], k);
  for (const key of ['eb1', 'eb2', 'kb1', 'kb2']) o[key] = k < 0.5 ? s[key] : e[key];
  o.shr = mix(s.shr, e.shr, k);
  const k0 = k;
  for (const key of TG) {
    const a = s[key], b = e[key];
    k = key[0] === 'W' && s.lag ? Math.max(0, (k0 - s.lag) / (1 - s.lag)) : k0;      // arms that start pulling later (rowing)
    if (!a || !b) { o[key] = a || b; continue; }
    // a hand or foot that stays put (or stays on the same spot of the body) keeps its target; the others swing
    if (!s.line && !sameRef(a, b) && key[0] !== 'T') {
      if (!s._K) { s._K = solve(s, front); e._K = solve(e, front); }
      const i = key[1], arm = key[0] === 'W', J = o._J || (o._J = torso(o, front)), c = o.sc;
      o[key] = { abs: arm ? swing(J['S' + i], s._K, e._K, ['S' + i, 'E' + i, 'W' + i], L.ua * c.ua, L.fa * c.fa, k)
        : swing(J['P' + i], s._K, e._K, ['P' + i, 'K' + i, 'A' + i], L.th * c.th, L.sh * c.sh, k) };
    } else if (a.j && b.j && a.j === b.j && a.l === b.l) o[key] = { j: a.j, l: a.l, dx: mix(a.dx, b.dx, k), dy: mix(a.dy, b.dy, k) };
    else o[key] = { abs: mix2(at(a, s._J), at(b, e._J), k) };
  }
  return o;
}

function solve(p, front) {
  const J = torso(p, front);
  const sc = p.sc;
  const ua = L.ua * sc.ua, fa = L.fa * sc.fa, th = L.th * sc.th, sh = L.sh * sc.sh;
  [J.E1, J.W1] = ik(J.S1, at(p.W1, J), ua, fa, p.eb1);
  [J.E2, J.W2] = ik(J.S2, at(p.W2, J), ua, fa, p.eb2);
  const fl = front ? L.footF : L.foot;
  const foot = (A, T, ft) => A ? at(A, J) : add(at(T, J), dir(ft), -fl);
  [J.K1, J.A1] = ik(J.P1, foot(p.A1, p.T1, p.ft1), th, sh, p.kb1);
  [J.K2, J.A2] = ik(J.P2, foot(p.A2, p.T2, p.ft2), th, sh, p.kb2);
  J.T1 = add(J.A1, dir(p.ft1), fl);
  J.T2 = add(J.A2, dir(p.ft2), fl);
  J.sp = p.sp;
  return J;
}

// ---------- drawing ----------
const ln = (a, b, w, c) => `<line x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}" stroke-width="${w}" class="${c}"/>`;
const circ = (p, r, c) => `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r}" class="${c}"/>`;
const bez = (P, C, N, u) => {
  const a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u;
  return [a * P[0] + b * C[0] + c * N[0], a * P[1] + b * C[1] + c * N[1]];
};
function ctrl(J) {
  const mid = mix2(J.P, J.N, 0.5);
  return add(mid, J.pf, -J.sp);
}
function band(J, u0, u1, off, w, c) {
  const C = ctrl(J), pts = [];
  for (let i = 0; i <= 8; i++) {
    const p = add(bez(J.P, C, J.N, u0 + (u1 - u0) * i / 8), J.pf, off);
    pts.push(`${r1(p[0])},${r1(p[1])}`);
  }
  return `<polyline points="${pts.join(' ')}" stroke-width="${w}" class="${c}" fill="none"/>`;
}

function arm(S, E, W, c, hl) {
  const h = c === 'f' ? 'hf' : 'h';
  let s = ln(S, E, 9, c) + ln(E, W, 8, c);
  if (hl.ua) s += ln(S, E, 5, h);
  if (hl.fa) s += ln(E, W, 4.5, h);
  return s + circ(W, 4.6, c + ' fillc');
}
function leg(P, K, A, T, c, hl) {
  const h = c === 'f' ? 'hf' : 'h';
  let s = ln(P, K, 13, c) + ln(K, A, 10, c) + ln(A, T, 6, c);
  if (hl.thigh) s += ln(P, K, 7.5, h);
  if (hl.shin) s += ln(K, A, 5.5, h);
  return s;
}

function torsoSide(J, hl) {
  const C = ctrl(J);
  let s = `<path d="M${r1(J.P[0])} ${r1(J.P[1])} Q${r1(C[0])} ${r1(C[1])} ${r1(J.N[0])} ${r1(J.N[1])}" stroke-width="21" class="b" fill="none"/>`;
  const G = add(add(J.P, J.pf, -5), J.td, -1);
  s += circ(G, 10, 'b fillc');
  s += ln(J.N, J.H, 8, 'b') + circ(J.H, 10, 'b fillc');
  if (hl.glute) s += circ(G, 6.5, 'h fillc');
  if (hl.chest) s += band(J, 0.56, 0.92, 6, 8, 'h');
  if (hl.abs) s += band(J, 0.1, 0.55, 6.5, 7, 'h');
  if (hl.obl) s += band(J, 0.14, 0.55, 0, 8, 'h');
  if (hl.lats) s += band(J, 0.45, 0.85, -6, 8, 'h');
  if (hl.midback) s += band(J, 0.62, 0.95, -6.5, 7, 'h');
  if (hl.lowback) s += band(J, 0.05, 0.45, -6.5, 7, 'h');
  if (hl.traps) s += band(J, 0.86, 1.02, -5, 7, 'h') + ln(J.N, mix2(J.N, J.H, 0.5), 4, 'h');
  if (hl.delt) s += circ(J.S, 6, 'h fillc');
  return s;
}
function torsoFront(J, hl) {
  const { S1, S2, P1, P2, td, pf } = J;
  const a = add(add(S1, pf, -3), td, 3), b = add(add(S2, pf, 3), td, 3), c = add(P2, pf, 3), d = add(P1, pf, -3);
  const P = q => `${r1(q[0])},${r1(q[1])}`;
  let s = `<polygon points="${P(a)} ${P(b)} ${P(c)} ${P(d)}" stroke-width="8" class="b fillc" stroke-linejoin="round"/>`;
  s += ln(J.N, J.H, 9, 'b') + circ(J.H, 10, 'b fillc');
  if (hl.chest) {
    const a2 = mix2(a, d, 0.42), b2 = mix2(b, c, 0.42);
    s += `<polygon points="${P(add(a, pf, 3))} ${P(add(b, pf, -3))} ${P(add(b2, pf, -2))} ${P(add(a2, pf, 2))}" class="h fillc" stroke-width="2"/>`;
  }
  if (hl.abs) s += band(J, 0.08, 0.55, 0, 9, 'h');
  if (hl.obl) s += band(J, 0.1, 0.5, -10, 5, 'h') + band(J, 0.1, 0.5, 10, 5, 'h');
  if (hl.lats) s += band(J, 0.5, 0.85, -12, 5, 'h') + band(J, 0.5, 0.85, 12, 5, 'h');
  if (hl.traps) s += ln(S1, J.N, 5, 'h') + ln(J.N, S2, 5, 'h');
  if (hl.glute) s += circ(P1, 5, 'h fillc') + circ(P2, 5, 'h fillc');
  if (hl.delt) s += circ(S1, 6, 'h fillc') + circ(S2, 6, 'h fillc');
  return s;
}

const BACK = new Set(['bench', 'rect', 'pad', 'line', 'circ', 'stack', 'mat']);
function prop(pr, J) {
  switch (pr.k) {
    case 'bench': {
      const { x, y, w } = pr;
      return ln([x + 7, y + 4], [x + 7, FLOOR], 4, 'p2') + ln([x + w - 7, y + 4], [x + w - 7, FLOOR], 4, 'p2') +
        `<rect x="${x}" y="${y}" width="${w}" height="7" rx="3" class="p fillc"/>`;
    }
    case 'rect': {
      if (pr.at) {
        const c = pt(pr.at, J);
        return `<rect x="${r1(c[0] - pr.w / 2)}" y="${r1(c[1] - pr.h / 2)}" width="${pr.w}" height="${pr.h}" rx="${pr.rx ?? 3}" class="${pr.c || 'p'} fillc"/>`;
      }
      return `<rect x="${pr.x}" y="${pr.y}" width="${pr.w}" height="${pr.h}" rx="${pr.rx ?? 3}" class="${pr.c || 'p'} fillc"/>`;
    }
    case 'mat': return `<rect x="${pr.x}" y="${FLOOR - 3}" width="${pr.w}" height="4" rx="2" class="mat fillc"/>`;
    case 'pad': return ln(pt(pr.a, J), pt(pr.b, J), pr.w || 8, pr.c || 'p');
    case 'line': return ln(pt(pr.a, J), pt(pr.b, J), pr.w || 3, pr.c || 'p2');
    case 'circ': return circ(pt(pr.at, J), pr.r || 6, (pr.c || 'p') + ' fillc');
    case 'stack': {
      const { x, y, h } = pr;
      let s = `<rect x="${x}" y="${y}" width="16" height="${h}" rx="2" class="p2 fillc"/>`;
      for (let i = 1; i < 6; i++) s += ln([x + 2, y + h - i * 6], [x + 14, y + h - i * 6], 1.2, 'p');
      return s;
    }
    case 'bar': {
      const c = pt(pr.at, J), r = pr.r || 17;
      return `<circle cx="${r1(c[0])}" cy="${r1(c[1])}" r="${r}" stroke-width="${r > 14 ? 5 : 4}" class="plate"/>` + circ(c, 3, 'p fillc');
    }
    case 'barF': {
      const a = pt(pr.a || 'W1', J), b = pt(pr.b || 'W2', J);
      const c = mix2(a, b, 0.5), hw = pr.hw || 62;
      return ln([c[0] - hw, c[1]], [c[0] + hw, c[1]], 3, 'p') +
        `<rect x="${r1(c[0] - hw + 2)}" y="${r1(c[1] - 17)}" width="7" height="34" rx="2" class="plateF fillc"/>` +
        `<rect x="${r1(c[0] + hw - 9)}" y="${r1(c[1] - 17)}" width="7" height="34" rx="2" class="plateF fillc"/>`;
    }
    case 'db': {
      const c = pt(pr.at, J);
      return `<rect x="${r1(c[0] - 8)}" y="${r1(c[1] - 4.5)}" width="16" height="9" rx="3" class="dbk fillc"/>`;
    }
    case 'kb': {
      const c = pt(pr.at, J);
      return `<path d="M${r1(c[0] - 4)} ${r1(c[1] + 4)} Q${r1(c[0])} ${r1(c[1] - 5)} ${r1(c[0] + 4)} ${r1(c[1] + 4)}" stroke-width="2.5" class="dbk" fill="none"/>` + circ([c[0], c[1] + 10], 8, 'dbk fillc');
    }
    case 'cable': {
      const a = pt(pr.from, J), b = pt(pr.to || 'W1', J);
      return ln(a, b, 1.6, 'cab') + circ(a, 4.5, 'p2 fillc');
    }
    case 'band': return ln(pt(pr.a, J), pt(pr.b, J), 3, 'band');
    case 'handle': {
      const c = pt(pr.at || 'W1', J);
      return `<rect x="${r1(c[0] - 3)}" y="${r1(c[1] - 6)}" width="6" height="12" rx="3" class="dbk fillc"/>`;
    }
    case 'wheel': {
      const c = pt(pr.at, J), r = pr.r || 9;
      return circ(c, r, 'dbk fillc') + circ(c, 3, 'p fillc');
    }
  }
  return '';
}

function drawJ(J, fig, hl, vb) {
  const front = fig.v === 'front';
  const props = fig.props || [];
  let s = '';
  if (!fig.nofloor) s += ln([vb[0], FLOOR], [vb[0] + vb[2], FLOOR], 2, 'fl');
  for (const pr of props) if ((pr.z || (BACK.has(pr.k) ? 'b' : 'f')) === 'b') s += prop(pr, J);
  if (front) {
    s += leg(J.P1, J.K1, J.A1, J.T1, 'b', hl) + leg(J.P2, J.K2, J.A2, J.T2, 'b', hl);
    s += torsoFront(J, hl);
    s += arm(J.S1, J.E1, J.W1, 'b', hl) + arm(J.S2, J.E2, J.W2, 'b', hl);
  } else {
    s += arm(J.S2, J.E2, J.W2, 'f', hl) + leg(J.P2, J.K2, J.A2, J.T2, 'f', hl);
    s += torsoSide(J, hl);
    s += leg(J.P1, J.K1, J.A1, J.T1, 'b', hl) + arm(J.S1, J.E1, J.W1, 'b', hl);
  }
  for (const pr of props) if ((pr.z || (BACK.has(pr.k) ? 'b' : 'f')) === 'f') s += prop(pr, J);
  return s;
}

// ---------- public API ----------
const cache = new Map();
function compile(ex) {
  if (cache.has(ex.id)) return cache.get(ex.id);
  const f = ex.fig, front = f.v === 'front';
  const e = { ...f.s, ...(f.e || {}) };
  const c = { front, s: mk(f.s, front), e: mk(e, front), vb: f.vb || [0, 0, 240, 180] };
  c.s.lag = f.lag || 0;
  c.s.line = f.path === 'line';      // feet or hands pushing a sled on rails: straight path
  if (f.bad) c.bad = mk({ ...(f.bad.from === 's' ? f.s : e), ...f.bad.o }, front);
  cache.set(ex.id, c);
  return c;
}
function wrap(inner, vb, cls = '') {
  return `<svg class="fig ${cls}" viewBox="${vb.join(' ')}" preserveAspectRatio="xMidYMid meet" role="img">${inner}</svg>`;
}
export function hlFor(ex, MUSCLES) {
  const o = {};
  for (const m of ex.pri) { const p = MUSCLES[m]?.part; if (p) for (const x of p.split(' ')) o[x] = 1; }
  return o;
}
export function render(ex, k, hl) {
  const c = compile(ex);
  const pose = k === 'bad' ? c.bad : blend(c.s, c.e, k, c.front);
  return drawJ(solve(pose, c.front), ex.fig, hl, c.vb);
}
const svgCache = new Map();
export function figSVG(ex, hl, which = 'thumb') {
  const key = ex.id + which;
  if (svgCache.has(key)) return svgCache.get(key);
  const c = compile(ex);
  const k = which === 'bad' ? 'bad' : which === 's' ? 0 : which === 'e' ? 1 : (ex.fig.thumb ?? 1);
  const out = wrap(render(ex, k, hl), c.vb, which === 'bad' ? 'bad' : '');
  svgCache.set(key, out);
  return out;
}

// Joint positions and resolved equipment for one moment of an exercise (k: 0 start … 1 end, or 'bad').
// Used by body3d.js to pose the 3D figure.
const JOINTS = ['P', 'N', 'S', 'H', 'S1', 'S2', 'P1', 'P2', 'E1', 'W1', 'E2', 'W2', 'K1', 'A1', 'T1', 'K2', 'A2', 'T2'];
export function sceneData(ex, k, exact = false) {
  const r1 = exact ? n => n : n => Math.round(n * 10) / 10;
  const c = compile(ex);
  const pose = k === 'bad' ? c.bad : blend(c.s, c.e, k, c.front);
  const J = solve(pose, c.front);
  const joints = Object.fromEntries(JOINTS.map(n => [n, J[n].map(r1)]));
  const P = r => (r == null ? r : pt(r, J).map(r1));
  // the joint a point is attached to (W1, A1, K1 …), so the 3D renderer can follow the 3D body
  const jointOf = r => (typeof r === 'string' ? r : Array.isArray(r) && typeof r[0] === 'string' ? r[0] : r && r.seg ? r.seg[0] : null);
  const props = (ex.fig.props || []).map(pr => {
    const o = { ...pr, refs: {} };
    for (const key of ['at', 'a', 'b', 'from', 'to']) if (pr[key] != null) o.refs[key] = jointOf(pr[key]);
    if (pr.k === 'barF') { o.refs.a = jointOf(pr.a || 'W1'); o.refs.b = jointOf(pr.b || 'W2'); }
    if ((pr.k === 'cable' && pr.to == null) || (pr.k === 'handle' && pr.at == null)) o.refs[pr.k === 'cable' ? 'to' : 'at'] = 'W1';
    for (const key of ['at', 'a', 'b', 'from', 'to']) if (pr[key] != null) o[key] = P(pr[key]);
    if (pr.k === 'barF') { o.a = P(pr.a || 'W1'); o.b = P(pr.b || 'W2'); }
    if (pr.k === 'cable' && pr.to == null) o.to = P('W1');
    if (pr.k === 'handle' && pr.at == null) o.at = P('W1');
    return o;
  });
  return { view: c.front ? 'front' : 'side', t: pose.t, sp: pose.sp, h: pose.h, shr: pose.shr, sc: pose.sc, ft1: pose.ft1, ft2: pose.ft2, joints, props, vb: c.vb, nofloor: !!ex.fig.nofloor };
}

// Animated figure: loops start -> end -> start.
export function animate(host, ex, hl) {
  const c = compile(ex);
  host.innerHTML = wrap('', c.vb, 'anim');
  const svg = host.firstChild;
  const period = 3400;
  let playing = true, fixed = null, t0 = performance.now(), off = 0, raf = 0;
  const ease = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  function phase(ms) {
    const x = (ms % period) / period;
    let k;
    if (x < 0.12) k = 0; else if (x < 0.46) k = (x - 0.12) / 0.34;
    else if (x < 0.62) k = 1; else if (x < 0.96) k = 1 - (x - 0.62) / 0.34; else k = 0;
    return ease(k);
  }
  function draw(k) { svg.innerHTML = render(ex, k, hl); }
  function frame(now) {
    if (!svg.isConnected) return;
    if (playing) draw(phase(now - t0 + off));
    raf = requestAnimationFrame(frame);
  }
  draw(0);
  raf = requestAnimationFrame(frame);
  return {
    get playing() { return playing; },
    play() { if (!playing) { playing = true; t0 = performance.now(); off = fixed === 1 ? period * 0.46 : 0; fixed = null; } },
    pause() { playing = false; },
    show(k) { playing = false; fixed = k; draw(k); },
    stop() { cancelAnimationFrame(raf); },
  };
}
