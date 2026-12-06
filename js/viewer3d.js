// The moving 3D figure: draws any moment of an exercise with WebGL, so the whole movement plays smoothly
// and can be turned and zoomed. One shared WebGL canvas draws every figure on the page and copies it to
// that figure's own canvas, because phones allow only a few WebGL canvases at a time.
import { pose3D, skinRows, readBody, frameOf, focusPoints, cameraFor, camDir, camAxes, MATERIALS, PAIR_OF, N_MATS, N_BONES, add, sub, mul, dot, cross, unit, len } from './body3d.js';
import { PARTS } from './body-rig.js';
import { detailFor } from './detail3d.js';

const BG = [0.012, 0.014, 0.019], FOV = 22 * Math.PI / 180;
const VS = `#version 300 es
precision highp float; precision highp int;
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec4 aIdx; layout(location=3) in vec4 aWgt; layout(location=4) in vec3 aTint;
uniform mat4 uVP, uLight, uModel; uniform bool uSkin, uDepth; uniform sampler2D uBones; uniform int uPair[${N_BONES}];
out vec3 vPos, vNor, vTint; out vec4 vSh;
vec4 row(int i, int r) { return texelFetch(uBones, ivec2(r, i), 0); }
vec3 spin(vec3 v, vec3 u, float a) { float c = cos(a); return v * c + cross(u, v) * sin(a) + u * dot(u, v) * (1.0 - c); }
void main() {
  vec4 p = vec4(aPos, 1); vec3 n = aNor;
  if (uSkin) {
    vec3 sp = vec3(0), sn = vec3(0);
    for (int j = 0; j < 4; j++) {
      float w = aWgt[j]; if (w <= 0.0) continue;
      int b = int(aIdx[j] + 0.5), q = uPair[b]; vec4 r0 = row(b, 0), r1 = row(b, 1), r2 = row(b, 2);
      vec3 bp = vec3(dot(r0, p), dot(r1, p), dot(r2, p)), bn = vec3(dot(r0.xyz, n), dot(r1.xyz, n), dot(r2.xyz, n));
      if (q >= 0) { vec4 t = row(q, 0); vec3 h = row(q, 1).xyz; float a = t.w * aTint.z; bp = h + spin(bp - h, t.xyz, a); bn = spin(bn, t.xyz, a); }   // the limb's twist
      sp += w * bp; sn += w * bn;
    }
    p = vec4(sp, 1); n = sn;
  } else { p = uModel * p; n = mat3(uModel) * n; }
  vPos = p.xyz; vNor = n; vTint = aTint; vSh = uLight * vec4(p.xyz, 1);
  gl_Position = uDepth ? vSh : uVP * vec4(p.xyz, 1);
}`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vPos, vNor, vTint; in vec4 vSh; out vec4 o;
uniform bool uDepth, uSkin; uniform int uFloor; uniform vec3 uEye, uColor, uKey, uFill, uRim, uMid; uniform float uRough, uMetal; uniform sampler2DShadow uShadow;
const vec3 BG = vec3(${BG.join(',')});
float shadow(vec3 n) {
  vec3 s = vSh.xyz / vSh.w * 0.5 + 0.5; if (s.x < 0.0 || s.x > 1.0 || s.y < 0.0 || s.y > 1.0 || s.z > 1.0) return 1.0;
  float b = 0.0012 + 0.003 * (1.0 - max(dot(n, uKey), 0.0)), t = 0.0;
  for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) t += texture(uShadow, vec3(s.xy + vec2(x, y) * 0.0011, s.z - b));
  return t / 25.0;
}
vec3 light(vec3 n, vec3 v, vec3 l, vec3 c, vec3 alb, vec3 f0, float r) {
  float nl = max(dot(n, l), 0.0); if (nl <= 0.0) return vec3(0);
  vec3 h = normalize(l + v); float nh = max(dot(n, h), 0.0), nv = max(dot(n, v), 0.02), a = r * r, a2 = a * a, d = nh * nh * (a2 - 1.0) + 1.0;
  float D = a2 / (3.1416 * d * d), k = (r + 1.0) * (r + 1.0) / 8.0, G = 1.0 / ((nl * (1.0 - k) + k) * (nv * (1.0 - k) + k) * 4.0);
  vec3 F = f0 + (1.0 - f0) * pow(1.0 - max(dot(h, v), 0.0), 5.0);
  return (alb / 3.1416 * (1.0 - F) + D * G * F) * c * nl;
}
void main() {
  if (uDepth) { o = vec4(1); return; }
  vec3 n = normalize(vNor), v = normalize(uEye - vPos); if (dot(n, v) < 0.0 && uFloor == 0) n = -n;
  vec3 alb = uColor; float r = uRough, m = uMetal;
  if (uSkin) {
    float cloth = smoothstep(0.42, 0.58, vTint.x), mus = smoothstep(0.3, 0.55, vTint.y);
    alb = mix(mix(vec3(0.56, 0.58, 0.62), vec3(0.03, 0.034, 0.042), cloth), vec3(1.0, 0.16, 0.05), mus); r = mix(0.62, 0.8, cloth);
  }
  vec3 f0 = mix(vec3(uSkin ? 0.025 : 0.03), alb, m); alb *= 1.0 - m;
  float sh = shadow(n), up = n.z * 0.5 + 0.5, fr = pow(1.0 - max(dot(n, v), 0.0), 3.0);
  vec3 c = light(n, v, uKey, vec3(3.5, 3.4, 3.25) * sh, alb, f0, r) + light(n, v, uFill, vec3(1.0, 1.06, 1.18), alb, f0, r) + light(n, v, uRim, vec3(1.3, 1.45, 1.65), alb, f0, r);
  vec3 sky = mix(vec3(0.07, 0.072, 0.08), vec3(0.2, 0.21, 0.235), up);
  c += alb * sky + f0 * sky * (1.5 - r) + fr * 0.05 * (1.0 - r);
  if (uFloor == 1) { float d = length(vPos.xy - uMid.xy); c = mix(c, BG, smoothstep(0.9, 4.2, d)); }
  c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14);
  o = vec4(pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)), 1);
}`;

// ---------- matrices (column-major, for WebGL) ----------
const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]; };
const ortho = (s, n, f) => [1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, 2 / (n - f), 0, 0, 0, (f + n) / (n - f), 1];
const view = (eye, at) => { const z = unit(sub(eye, at)), x = unit(cross([0, 0, 1], z)), y = cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]; };
const mm4 = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const model = (x, y, z, p) => [...x, 0, ...y, 0, ...z, 0, ...p, 1];

// ---------- shared renderer ----------
let GL = null, loading = null;
export const supported = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };
export function load() {
  return loading = loading || fetch('img/body.bin').then(r => { if (!r.ok) throw new Error('no body'); return r.arrayBuffer(); }).then(b => { GL = setup(readBody(b)); }).catch(e => { loading = null; throw e; });
}
function setup(body) {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' });
  if (!gl) throw new Error('WebGL2 is not available');
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const U = new Proxy({}, { get: (t, n) => (n in t ? t[n] : (t[n] = gl.getUniformLocation(prog, n))) });
  const mesh = (parts, index) => {
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    for (const [loc, size, data] of parts) { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0); }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
    return { vao, n: index.length };
  };
  // body: smooth normals, two triangles per quad
  const { nv, nf, pos, quads } = body, nor = new Float32Array(nv * 3), tri = new Uint16Array(nf * 6);
  const V = i => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
  for (let f = 0; f < nf; f++) {
    const [a, b, c, d] = quads.subarray(f * 4, f * 4 + 4), n = cross(sub(V(c), V(a)), sub(V(d), V(b)));
    for (const i of [a, b, c, d]) for (let r = 0; r < 3; r++) nor[i * 3 + r] += n[r];
    tri.set([a, b, c, a, c, d], f * 6);
  }
  for (let i = 0; i < nv; i++) nor.set(unit(nor.subarray(i * 3, i * 3 + 3)), i * 3);
  const bodyMesh = mesh([[0, 3, pos], [1, 3, nor], [2, 4, Float32Array.from(body.idx)], [3, 4, Float32Array.from(body.wgt, v => v / 255)]], tri);
  const tintBuf = gl.createBuffer(); gl.bindVertexArray(bodyMesh.vao); gl.bindBuffer(gl.ARRAY_BUFFER, tintBuf); gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 3, gl.FLOAT, false, 0, 0);
  const tints = {};
  const tint = hl => {                                  // clothing, highlighted muscles, limb twist
    const key = hl.join();
    if (!tints[key]) {
      const t = tints[key] = new Float32Array(nv * 3), cols = hl.map(p => PARTS.indexOf(p)).filter(i => i > 0);
      for (let i = 0; i < nv; i++) { let m = 0; for (const c of cols) m += body.masks[i * body.np + c]; t[i * 3] = body.masks[i * body.np] / 255; t[i * 3 + 1] = Math.min(1, m / 255); t[i * 3 + 2] = body.tw[i]; }
    }
    return tints[key];
  };
  let curTint = null;
  // unit shapes
  const shapes = {};
  const cylinder = n => shapes['c' + n] = shapes['c' + n] || (() => {
    const p = [], q = [], ix = [];
    for (let i = 0; i <= n; i++) { const a = i / n * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a); for (const z of [-0.5, 0.5]) { p.push(c, s, z); q.push(c, s, 0); } }
    for (let i = 0; i < n; i++) ix.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
    for (const z of [-0.5, 0.5]) { const o = p.length / 3; p.push(0, 0, z); q.push(0, 0, z * 2); for (let i = 0; i <= n; i++) { const a = i / n * 2 * Math.PI; p.push(Math.cos(a), Math.sin(a), z); q.push(0, 0, z * 2); } for (let i = 1; i <= n; i++) ix.push(o, o + i, o + i + 1); }
    return mesh([[0, 3, new Float32Array(p)], [1, 3, new Float32Array(q)]], new Uint16Array(ix));
  })();
  const ball = () => shapes.ball = shapes.ball || (() => {
    const p = [], ix = [], A = 28, B = 16;
    for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const t = j / B * Math.PI, f = i / A * 2 * Math.PI; p.push(Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f), Math.cos(t)); }
    for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const a = j * (A + 1) + i, b = a + A + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
    return mesh([[0, 3, new Float32Array(p)], [1, 3, new Float32Array(p)]], new Uint16Array(ix));
  })();
  const boxOf = (size, b) => {                           // box with rounded edges
    const key = 'b' + [...size, b].map(v => v.toFixed(4));
    return shapes[key] = shapes[key] || (() => {
      const h = size.map(v => v / 2), r = Math.min(b, ...h.map(v => v * 0.95)), p = [], q = [], ix = [], steps = [0, 0.5, 1];
      for (let ax = 0; ax < 3; ax++) for (const sg of [-1, 1]) {
        const u = (ax + 1) % 3, w = (ax + 2) % 3, o = p.length / 3;
        const line = H => [...steps.map(t => [-H, -Math.tan((1 - t) * Math.PI / 4)]), ...steps.map(t => [H, Math.tan(t * Math.PI / 4)])];
        const U_ = line(h[u] - r), W_ = line(h[w] - r);
        for (const [a, na] of U_) for (const [c, nc] of W_) {
          const n = [0, 0, 0]; n[ax] = sg; n[u] = na; n[w] = nc; const nn = unit(n), pt = [0, 0, 0];
          pt[ax] = sg * (h[ax] - r) + nn[ax] * r; pt[u] = a + nn[u] * r; pt[w] = c + nn[w] * r; p.push(...pt); q.push(...nn);
        }
        for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const a = o + i * 6 + j; ix.push(a, a + 6, a + 1, a + 1, a + 6, a + 7); }
      }
      return mesh([[0, 3, new Float32Array(p)], [1, 3, new Float32Array(q)]], new Uint16Array(ix));
    })();
  };
  const floor = mesh([[0, 3, new Float32Array([-9, -9, 0, 9, -9, 0, 9, 9, 0, -9, 9, 0])], [1, 3, new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1])]], new Uint16Array([0, 1, 2, 0, 2, 3]));
  // bone matrices go in a small texture (phones allow few uniforms)
  const boneTex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, boneTex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 3, N_MATS, 0, gl.RGBA, gl.FLOAT, null);
  for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.NEAREST);
  for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
  const SM = 2048, shTex = gl.createTexture(), fbo = gl.createFramebuffer();
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, shTex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SM, SM, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR);
  for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shTex, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.uniform1i(U.uBones, 0); gl.uniform1i(U.uShadow, 1); gl.uniform1iv(gl.getUniformLocation(prog, 'uPair[0]'), new Int32Array(PAIR_OF));
  gl.enable(gl.DEPTH_TEST);
  const rows = new Float32Array(N_MATS * 12);
  const drawMesh = m => { gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); };
  function drawScene(sc, depth) {
    gl.uniform1i(U.uDepth, depth ? 1 : 0); gl.uniform1i(U.uFloor, 0); gl.uniform1i(U.uSkin, 1);
    drawMesh(bodyMesh);
    gl.uniform1i(U.uSkin, 0);
    for (const p of sc.props) {
      const m = MATERIALS[p.m];
      let M, shape;
      if (p.k === 'box') { const R = p.R; M = model([R[0][0], R[1][0], R[2][0]], [R[0][1], R[1][1], R[2][1]], [R[0][2], R[1][2], R[2][2]], p.c); shape = boxOf(p.size, p.b); }
      else if (p.k === 'ball') { M = model([p.r, 0, 0], [0, p.r, 0], [0, 0, p.r], p.c); shape = ball(); }
      else { const d = sub(p.b, p.a), z = unit(d), x = unit(cross(Math.abs(z[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0], z)), y = cross(z, x); M = model(mul(x, p.r), mul(y, p.r), d, mul(add(p.a, p.b), 0.5)); shape = cylinder(p.v); }
      gl.uniformMatrix4fv(U.uModel, false, M);
      gl.uniform3fv(U.uColor, m.c); gl.uniform1f(U.uRough, m.rough); gl.uniform1f(U.uMetal, m.metal);
      drawMesh(shape);
    }
    if (!depth) { gl.uniformMatrix4fv(U.uModel, false, model([1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, 0])); gl.uniform1i(U.uFloor, 1); gl.uniform3fv(U.uColor, [0.02, 0.0225, 0.028]); gl.uniform1f(U.uRough, 0.9); gl.uniform1f(U.uMetal, 0); drawMesh(floor); }
  }
  // cam: { c: centre, h: visible height, yaw, pitch }
  function draw(sc, cam, hl, w, h) {
    if (canvas.width < w || canvas.height < h) { canvas.width = Math.max(canvas.width, w); canvas.height = Math.max(canvas.height, h); }
    const dir = camDir(cam.yaw, cam.pitch), eye = add(cam.c, dir, cam.h / 2 / Math.tan(FOV / 2));
    if (eye[2] < 0.05) eye[2] = 0.05;
    const { right } = camAxes(dir), away = unit([dir[0], dir[1], 0]);
    const keyL = unit(add(add(mul(away, 0.75), right, -0.55), [0, 0, 1], 1.05)), T = tint(hl), mid = [sc.joints.P[0], sc.joints.P[1], 0.8];
    gl.uniform3fv(U.uKey, keyL); gl.uniform3fv(U.uFill, unit(add(add(away, right, 0.9), [0, 0, 1], 0.25))); gl.uniform3fv(U.uRim, unit(add(add(mul(away, -1), right, 0.35), [0, 0, 1], 0.7)));
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, boneTex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 3, N_MATS, gl.RGBA, gl.FLOAT, skinRows(sc.mats, rows));
    if (curTint !== T) { gl.bindBuffer(gl.ARRAY_BUFFER, tintBuf); gl.bufferData(gl.ARRAY_BUFFER, T, gl.DYNAMIC_DRAW); curTint = T; }
    gl.uniformMatrix4fv(U.uLight, false, mm4(ortho(1.9, 0.5, 9), view(add(mid, keyL, 4.5), mid)));
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3);
    drawScene(sc, true);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, shTex);
    gl.viewport(0, canvas.height - h, w, h);
    gl.clearColor(...BG.map(c => { const x = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14); return x ** (1 / 2.2); }), 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(U.uVP, false, mm4(persp(FOV, w / h, 0.05, 40), view(eye, cam.c)));
    gl.uniform3fv(U.uEye, eye); gl.uniform3fv(U.uMid, mid);
    drawScene(sc, false);
    return canvas;
  }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); GL = null; loading = null; });
  return { draw };
}

// One picture of a moment, drawn into a 2D canvas. frames: the moments that must fit in the picture.
export function still(canvas, ex, hl, k, cam = {}, frames = undefined) {
  const c = { ...cameraFor(ex, hl), ...cam }, f = cam.c ? cam : frameOf(ex, camDir(c.yaw, c.pitch), canvas.width / canvas.height, frames);
  canvas.getContext('2d').drawImage(GL.draw(pose3D(ex, k), { c: f.c, h: f.h, yaw: c.yaw, pitch: c.pitch }, hl, canvas.width, canvas.height), 0, 0, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height);
}

// ---------- player ----------
// Slower phones get a slightly less sharp picture so the movement stays smooth
let sharp = 1, slow = 0;
function pace(dt) {
  slow = dt > 34 ? slow + 1 : Math.max(0, slow - 2);
  if (slow > 25 && sharp > 0.55) { sharp -= 0.15; slow = 0; }
}
const ease = k => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);
// Plays an exercise in `host`. opts.controls: drag to turn, pinch / wheel / double tap to zoom.
// opts.onFrame(position 0..1, playing): for a progress slider.
export function play3D(host, ex, hl, opts = {}) {
  const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
  canvas.className = 'v3d'; canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', `${ex.name}: the whole movement in 3D`);
  host.append(canvas);
  const cyc = !!detailFor(ex).cycle, MOVE = cyc ? 0.5 : 0.36, HOLD = cyc ? 0 : 0.14;   // share of a repetition spent moving each way and holding
  const period = (detailFor(ex).sec || (cyc ? 1.2 : 3.6)) * 1000;
  let playing = true, pos = 0, speed = 1, lastT = 0, raf = 0, stopped = false, dirty = true;
  const base = cameraFor(ex, hl), home = { ...base }, cam = { c: [0, 0, 0.9], h: 2, ...base };
  let goal = null, fitAsp = 0, spot = 'all', touched = false;
  // position in the repetition (0..1) -> moment of the movement, and whether it is the way back
  const at = p => { if (cyc) return p < 0.5 ? [(1 - Math.cos(p * 2 * Math.PI)) / 2, false] : [(1 - Math.cos(p * 2 * Math.PI)) / 2, true]; if (p < MOVE) return [ease(p / MOVE), false]; if (p < MOVE + HOLD) return [1, false]; const q = (p - MOVE - HOLD) / MOVE; return q < 1 ? [1 - ease(q), true] : [0, true]; };
  const fit = asp => { const f = frameOf(ex, camDir(home.yaw, home.pitch), asp); Object.assign(home, f); fitAsp = asp; };
  const limit = () => { cam.pitch = Math.max(-4, Math.min(80, cam.pitch)); cam.h = Math.max(0.28, Math.min(home.h * 1.5, cam.h)); };
  function frame(now) {
    if (stopped) return;
    if (!canvas.isConnected) { if (lastT) return; }
    raf = requestAnimationFrame(frame);
    const dt = Math.min(60, now - (lastT || now)); lastT = now;
    const b = canvas.getBoundingClientRect();
    if (!GL || !b.width || b.bottom < -50 || b.top > innerHeight + 50 || document.hidden) return;
    if (playing) { pos = (pos + dt * speed / period) % 1; dirty = true; }
    if (playing && dt) pace(dt);
    const q = Math.max(1, Math.min(devicePixelRatio || 1, opts.controls ? 2 : 1.5) * sharp), w = Math.round(b.width * q), h = Math.round(b.height * q);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; dirty = true; }
    if (Math.abs(fitAsp - w / h) > 0.02) { fit(w / h); if (!touched) Object.assign(cam, home); }
    const sc = dirty || goal || spot !== 'all' ? pose3D(ex, ...at(pos)) : null;
    if (spot !== 'all' && !touched && sc) goal = { ...goal, ...focusPoints(sc, hl)[spot] };      // follow the spot while it moves
    if (goal) {
      const e = 1 - Math.exp(-dt / 130);
      let rest = 0;
      for (const n of ['h', 'yaw', 'pitch']) if (goal[n] != null) { rest += Math.abs(goal[n] - cam[n]) * (n === 'h' ? 1 : 0.02); cam[n] += (goal[n] - cam[n]) * e; }
      if (goal.c) { rest += len(sub(goal.c, cam.c)); cam.c = add(cam.c, sub(goal.c, cam.c), e); }
      if (rest < 0.003 && spot === 'all') goal = null;
      dirty = true;
    }
    if (!dirty) return;
    dirty = false;
    ctx.drawImage(GL.draw(sc || pose3D(ex, ...at(pos)), cam, hl, w, h), 0, 0, w, h, 0, 0, w, h);
    canvas.classList.add('on');
    opts.onFrame?.(pos, playing);
  }
  const api = {
    get playing() { return playing; }, get position() { return pos; },
    play() { playing = true; }, pause() { playing = false; dirty = true; },
    seek(p) { playing = false; pos = Math.min(0.9999, Math.max(0, p)); dirty = true; },
    show(v) { playing = false; pos = v ? MOVE + HOLD / 2 : 0; dirty = true; },
    speed(s) { speed = s; },
    // zoom to 'all', 'target', 'grip' or 'feet'
    focus(s) { spot = s; touched = false; goal = s === 'all' ? { c: home.c, h: home.h, yaw: home.yaw, pitch: home.pitch } : {}; dirty = true; },
    look(yaw, pitch = 8) { touched = spot === 'all' ? touched : false; goal = { ...goal, yaw: yaw + 360 * Math.round((cam.yaw - yaw) / 360), pitch }; dirty = true; },
    zoom(f) { spot = 'all'; touched = true; goal = null; cam.h *= f; limit(); dirty = true; opts.onMove?.(); },
    stop() { stopped = true; cancelAnimationFrame(raf); },
  };
  if (opts.controls) gestures(canvas, cam, () => { if (spot !== 'all' || goal) { spot = 'all'; goal = null; } touched = true; limit(); dirty = true; opts.onMove?.(); }, api);
  load().then(() => { raf = requestAnimationFrame(frame); }, e => opts.onError?.(e));
  return api;
}

// One finger turns, two fingers pinch and move, wheel zooms, double tap zooms in on that spot and back out.
// A mostly vertical swipe with one finger still scrolls the page, unless the picture is zoomed in.
function gestures(el, cam, moved, api) {
  const pts = new Map();
  let lastTap = 0, travel = 0, pinch = null, zoomed = false;
  const size = () => el.getBoundingClientRect();
  const shift = (dx, dy) => { const s = cam.h / size().height, { right, up } = camAxes(camDir(cam.yaw, cam.pitch)); cam.c = add(add(cam.c, right, -dx * s), up, dy * s); };
  const mid = () => { const [a, b] = [...pts.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 }; };
  const zoomAt = (f, x, y) => { const b = size(), px = x - b.left - b.width / 2, py = y - b.top - b.height / 2; shift(-px * (1 - f), -py * (1 - f)); cam.h *= f; };
  const setTouch = () => { zoomed = cam.h < el._full * 0.9; el.style.touchAction = zoomed ? 'none' : 'pan-y'; };
  el.style.touchAction = 'pan-y';
  el.addEventListener('pointerdown', e => { el._full = el._full || cam.h; el.setPointerCapture?.(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); travel = 0; pinch = pts.size === 2 ? mid() : null; });
  el.addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    travel += Math.abs(dx) + Math.abs(dy);
    p.x = e.clientX; p.y = e.clientY;
    if (pts.size === 2 && pinch) { const m = mid(); shift(m.x - pinch.x, m.y - pinch.y); zoomAt(Math.max(0.5, Math.min(2, pinch.d / m.d)), m.x, m.y); pinch = m; }
    else if (e.shiftKey || e.buttons === 2) shift(dx, dy);
    else { cam.yaw += dx * 0.45; cam.pitch += dy * 0.3; }
    moved();
  });
  const up = e => {
    if (!pts.delete(e.pointerId)) return;
    pinch = null;
    if (e.type === 'pointerup' && travel < 8 && !pts.size) {
      const t = performance.now();
      if (t - lastTap < 320) { lastTap = 0; if (cam.h < el._full * 0.9) api.focus('all'); else { zoomAt(0.45, e.clientX, e.clientY); moved(); } } else lastTap = t;
    }
    setTimeout(setTouch, 50);
  };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  // two fingers must zoom the figure, not the page
  el.addEventListener('touchstart', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
  el.addEventListener('wheel', e => { if (!e.ctrlKey && !e.altKey && !el.matches(':focus-visible') && cam.h >= (el._full || cam.h) * 0.99 && e.deltaY > 0) return; e.preventDefault(); el._full = el._full || cam.h; zoomAt(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.004), e.clientX, e.clientY); moved(); setTouch(); }, { passive: false });
  el.addEventListener('contextmenu', e => e.preventDefault());
}
