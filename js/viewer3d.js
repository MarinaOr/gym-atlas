// The moving 3D figure: draws any moment of an exercise with WebGL, so the whole movement plays smoothly
// and can be turned and zoomed. One shared WebGL canvas draws every figure on the page and copies it to
// that figure's own canvas, because phones allow only a few WebGL canvases at a time.
import { pose3D, skinRows, readBody, frameOf, focusPoints, cameraFor, camDir, camAxes, MATERIALS, PAIR_OF, N_MATS, N_BONES, add, sub, mul, dot, cross, unit, len } from './body3d.js';
import { PARTS, MARKS, BONES } from './body-rig.js';
import { makeHair, TIE, HAIR_VERTS, HAIR_INDEX, TAIL_INDEX } from './hair3d.js';
import { detailFor } from './detail3d.js';
import { bellies, MAX_BELLIES } from './muscles3d.js';

const BG = [0.012, 0.014, 0.019], FOV = 22 * Math.PI / 180;
// What she wears, as areas on the resting body: a sports top with straps, and bike shorts. arm = part of an arm
const f3 = v => v.toFixed(4), Bz = MARKS.bust[2];
const CLOTHES = `
uniform float uSoft;                       // 1 in the muscle picture
float topCloth(vec3 p, vec3 n, float arm) {
  float x = abs(p.x), back = smoothstep(-0.02, 0.05, p.y + 0.02), low = ${f3(Bz - 0.082)};
  float neck = mix(1.262, 1.275, back) + 0.17 * pow(x / 0.06, 6.0);                              // a round neckline, rising into the straps
  float hole = mix(0.2, mix(0.079, 0.082, back), smoothstep(${f3(Bz - 0.012)}, ${f3(Bz + 0.063)}, p.z));
  if (p.z > 1.45) return 0.0;
  return smoothstep(low - 0.002, low + 0.002, p.z) * (1.0 - smoothstep(neck - 0.002, neck + 0.002, p.z)) * (1.0 - smoothstep(hole - 0.002, hole + 0.002, x)) * (1.0 - smoothstep(0.87, 0.98, arm * smoothstep(0.1, 0.112, x)));      // closer to the neck than that it is never the arm
}
float shorts(vec3 p, float arm) {
  float waist = 0.975 - 0.018 * smoothstep(0.0, -0.1, p.y), hem = 0.645;
  return smoothstep(hem - 0.002, hem + 0.002, p.z) * (1.0 - smoothstep(waist - 0.002, waist + 0.002, p.z)) * (1.0 - smoothstep(0.3, 0.5, arm));
}`;
const VS = `#version 300 es
precision highp float; precision highp int;
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec4 aIdx; layout(location=3) in vec4 aWgt; layout(location=4) in vec4 aTint; layout(location=5) in vec3 aTan;
uniform mat4 uVP, uLight, uModel; uniform bool uSkin, uDepth; uniform int uMat; uniform sampler2D uBones; uniform int uPair[${N_BONES}];
out vec3 vPos, vNor, vRest, vRestN, vTan; out vec4 vTint, vSh;
${CLOTHES}
vec4 row(int i, int r) { return texelFetch(uBones, ivec2(r, i), 0); }
// A young face: the skin under the eyes, in the eye sockets and from the nose to the mouth lies smooth and full, so it
// catches the light instead of shadows that look like bags or tired eyes
vec3 youngFace(vec3 p, vec3 n) {
  vec2 e = vec2(abs(p.x) - ${f3(MARKS.eye[0])}, p.z - ${f3(MARKS.eye[2])}), u = (e - vec2(0.0, -0.0105)) / vec2(0.017, 0.005), o = (e - vec2(0.002, 0.0105)) / vec2(0.016, 0.0035);
  float fz = ${f3(MARKS.nostril[2])} - p.z, fold = exp(-pow((abs(p.x) - 0.019 - fz * 0.3) / 0.007, 2.0)) * smoothstep(-0.004, 0.004, fz) * (1.0 - smoothstep(0.05, 0.065, fz));   // nose to mouth and down to the chin
  float w = 0.9 * exp(-dot(u, u)) * smoothstep(-0.004, -0.007, e.y) + 0.6 * exp(-dot(o, o)) * smoothstep(0.005, 0.0075, e.y) + 0.7 * fold;
  vec3 s = normalize(p - vec3(0.0, ${f3(MARKS.eye[1] + 0.07)}, ${f3(MARKS.eye[2] - 0.012)}));
  return normalize(mix(n, s, min(0.9, w)));
}
vec3 spin(vec3 v, vec3 u, float a) { float c = cos(a); return v * c + cross(u, v) * sin(a) + u * dot(u, v) * (1.0 - c); }
void main() {
  vec4 p = vec4(aPos, 1); vec3 n = aNor, tg = aTan;
  if (uSkin && aTint.x < 0.1 && aPos.z > 1.47 && aPos.y < -0.08) n = youngFace(aPos, n);
  if (uSkin) {
    vec3 sp = vec3(0), sn = vec3(0), st = vec3(0);
    if (aTint.x < 0.1) p.xyz += n * 0.0015 * max(topCloth(aPos, n, aTint.w), shorts(aPos, aTint.w));      // clothes have a little thickness
    for (int j = 0; j < 4; j++) {
      float w = aWgt[j]; if (w <= 0.0) continue;
      int b = int(aIdx[j] + 0.5), q = uPair[b]; vec4 r0 = row(b, 0), r1 = row(b, 1), r2 = row(b, 2);
      vec3 bp = vec3(dot(r0, p), dot(r1, p), dot(r2, p)), bn = vec3(dot(r0.xyz, n), dot(r1.xyz, n), dot(r2.xyz, n)); st += w * vec3(dot(r0.xyz, tg), dot(r1.xyz, tg), dot(r2.xyz, tg));
      if (q >= 0) { vec4 t = row(q, 0); vec3 h = row(q, 1).xyz; float a = t.w * aTint.z; bp = h + spin(bp - h, t.xyz, a); bn = spin(bn, t.xyz, a); }   // the limb's twist
      sp += w * bp; sn += w * bn;
    }
    p = vec4(sp, 1); n = sn; tg = st;
  } else { p = uModel * p; n = mat3(uModel) * n; }
  vRest = aPos; vRestN = aNor; vTan = tg;
  vPos = p.xyz; vNor = n; vTint = aTint; vSh = uLight * vec4(p.xyz, 1);
  gl_Position = uDepth ? vSh : uVP * vec4(p.xyz, 1);
}`;
// Colours of the skin, face, eyes and hair, computed from the place on the resting body
const E = MARKS.eye, M0 = MARKS.mouth;
const LOOK = `
float hash(vec3 p) { p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y), mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }
const float EYER = ${f3(MARKS.eyeR)};
const vec3 EYE = vec3(${E.map(f3)}), MOUTH = vec3(${M0.map(f3)}), NOSTRIL = vec3(${MARKS.nostril.map(f3)}), TIE = vec3(${TIE.map(f3)});
// dark blond at the roots, blonder toward the ends
vec3 hairColor(float t, float strand, float along) {
  float s = noise(vec3(strand * 3.0, along, 2.0)), f = noise(vec3(strand * 14.0, along * 0.6, 9.0));
  vec3 c = mix(vec3(0.06, 0.033, 0.017), vec3(0.38, 0.235, 0.105), smoothstep(0.1, 1.0, t + (s - 0.5) * 0.5));
  return c * (0.55 + 0.9 * f);
}
// strands combed back over the head: the same all along a line to the hair tie
vec3 capColor(vec3 p) {
  vec3 ax = normalize(vec3(0.0, 0.82, 0.42)), d = p - TIE; float al = dot(d, ax); vec3 e = normalize(d - ax * al);
  float s = noise(e * 9.0 + al * 3.0), f = noise(vec3(e.x * 58.0, e.z * 58.0, e.y * 58.0 + al * 8.0)), g = noise(e * 130.0 + al * 10.0);
  float h = noise(vec3(e.x * 260.0, e.z * 260.0, e.y * 260.0 + al * 14.0));
  vec3 c = mix(vec3(0.052, 0.029, 0.0165), vec3(0.085, 0.048, 0.025), s) * (0.5 + 0.3 * f + 0.45 * g + 0.55 * h);
  float part = exp(-pow(p.x / 0.0016, 2.0)) * smoothstep(0.0, -0.03, p.y) * step(EYE.z, p.z);
  return mix(c, vec3(0.24, 0.13, 0.08), part * 0.4);                 // a soft parting
}
vec3 eyeColor(vec3 p) {
  vec3 c = vec3(sign(p.x) * EYE.x, EYE.yz), d = normalize(p - c); float a = length(d.xz) / max(0.2, -d.y);
  vec3 iris = mix(vec3(0.185, 0.235, 0.255), vec3(0.085, 0.12, 0.14), smoothstep(0.14, 0.42, a)) * (0.75 + 0.5 * noise(vec3(atan(d.z, d.x) * 9.0, a * 4.0, 1.0)));
  iris = mix(iris, vec3(0.28, 0.2, 0.09), 0.35 * (1.0 - smoothstep(0.14, 0.26, a)));
  vec3 e = mix(iris * 1.15, vec3(0.74, 0.70, 0.67), smoothstep(0.40, 0.44, a));
  e = mix(e, vec3(0.02, 0.03, 0.035), smoothstep(0.34, 0.40, a) * (1.0 - smoothstep(0.42, 0.46, a)) * 0.8);
  return mix(vec3(0.004), e, smoothstep(0.15, 0.18, a)) * mix(0.5, 1.0, smoothstep(0.5, 0.12, d.z));        // the lid shades the top
}
vec4 skinColor(vec3 p, vec3 n, float extra) {
  vec3 c = vec3(0.565, 0.292, 0.185) * (0.975 + 0.05 * noise(p * 60.0)); float r = 0.5;
  float x = abs(p.x);
  if (p.z > ${f3(M0[2] - 0.09)} && p.y < -0.02) {
    vec2 e = vec2(x - EYE.x, p.z - EYE.z), m = vec2(x, p.z - MOUTH.z);
    c = mix(c, vec3(0.68, 0.24, 0.20), 0.45 * exp(-dot(e - vec2(0.010, -0.029), e - vec2(0.010, -0.029)) / 0.00045));          // cheeks: a soft rosy blush
    c = mix(c, vec3(0.60, 0.22, 0.15), 0.3 * exp(-(x * x + pow(p.z - EYE.z + 0.034, 2.0)) / 0.00022));                        // nose
    float under = exp(-dot((e - vec2(-0.001, -0.0115)) * vec2(0.75, 1.9), (e - vec2(-0.001, -0.0115)) * vec2(0.75, 1.9)) / 0.00009);   // under the eyes: no shadows or bags
    vec2 f = vec2(x - 0.021, p.z - MOUTH.z - 0.022); float fold = exp(-pow((f.x + f.y * 0.45) / 0.005, 2.0)) * exp(-pow(f.y / 0.017, 2.0));   // from the nose to the corner of the mouth
    c = mix(c, vec3(0.80, 0.52, 0.39), min(1.0, under * 0.55 + fold * 0.3)); r = mix(r, 0.38, under * 0.5);
    // make-up: warm shadow on the lid, deeper at the outer corner, a light on the brow bone, the cheekbones and the nose
    float lid = smoothstep(0.000, 0.004, e.y) * (1.0 - smoothstep(0.0075, 0.0135, e.y - 0.1 * e.x)) * (1.0 - smoothstep(0.013, 0.021, abs(e.x - 0.0015)));
    c = mix(c, mix(vec3(0.62, 0.30, 0.22), vec3(0.42, 0.19, 0.14), smoothstep(-0.002, 0.016, e.x)), lid * 0.35);
    float bone = exp(-dot((e - vec2(0.017, -0.021)) * vec2(0.8, 1.6), (e - vec2(0.017, -0.021)) * vec2(0.8, 1.6)) / 0.00009) + 0.6 * exp(-pow(x / 0.0035, 2.0)) * smoothstep(0.034, 0.026, abs(p.z - EYE.z + 0.012));
    c = mix(c, vec3(0.78, 0.50, 0.38), bone * 0.35); r = mix(r, 0.32, min(1.0, bone) * 0.7);
    // brows: an arch with fine hairs, thinner toward the temple
    float u = (x - EYE.x * 0.47) / (EYE.x * 1.4), arch = 0.0143 + 0.0042 * sin(clamp(u, 0.0, 1.0) * 2.55) - 0.0025 * u * u, th = mix(0.0031, 0.001, smoothstep(0.3, 1.0, u)) * smoothstep(-0.2, 0.15, u);
    float b = (1.0 - smoothstep(th * 0.55, th * 1.25, abs(e.y - arch))) * smoothstep(-0.08, 0.34, u) * (1.0 - smoothstep(0.85, 1.03, u));
    c = mix(c, vec3(0.060, 0.034, 0.023), b * (0.74 + 0.22 * noise(vec3((x * 1.2 - p.z * 0.8) * 900.0, p.z * 250.0, 3.0))));
  }
  if (x < 0.02) { vec3 q = vec3(x, p.yz) - NOSTRIL; q = vec3(q.x * 0.92 - q.y * 0.38, q.x * 0.38 + q.y * 0.92, q.z); float hole = (1.0 - smoothstep(0.55, 1.15, length(q / vec3(0.0034, 0.0066, 0.0052)))) ; c = mix(c, vec3(0.07, 0.022, 0.016), hole * 0.92); r = mix(r, 1.0, hole); }
  float paint = smoothstep(1.35, 2.4, extra), lip = paint * step(${f3(M0[2] - 0.05)}, p.z);
  c = mix(c, vec3(0.58, 0.17, 0.17), lip * 0.86); r = mix(r, 0.36, lip);
  float inside = lip * max(smoothstep(-0.5, -0.1, n.y), smoothstep(0.42, 0.75, n.z)); c = mix(c, vec3(0.12, 0.03, 0.028), inside * 0.9); r = mix(r, 0.9, inside);     // the line between the lips
  c = mix(c, vec3(0.62, 0.34, 0.26), paint - lip);                                                                        // nails
  if (extra < 0.0) { float h = smoothstep(0.1, 0.75, -extra + 0.16 * (noise(p * 420.0) - 0.5)); c = mix(c, capColor(p) * vec3(1.15, 0.95, 0.8), h); r = mix(r, 1.5, h); }              // soft hairline
  return vec4(c, r);
}`;
// The worked muscles, painted on the skin with their fibres: main muscles red, helpers orange. In the muscle picture
// (uSoft) the bellies flow together into one shape with a soft edge, so it looks like the body and not like paint.
const MUSCLE = `
uniform int uMN; uniform vec4 uMA[${MAX_BELLIES}], uMB[${MAX_BELLIES}], uMC[${MAX_BELLIES}];
vec4 muscle(vec3 p, vec3 n, float arm) {
  vec4 o = vec4(0); vec2 soft = vec2(0), fibre = vec2(0), weight = vec2(0.0001), relief = vec2(0); float s = p.x < 0.0 ? -1.0 : 1.0; p.x *= s; n.x *= s;
  for (int i = 0; i < uMN; i++) {
    vec3 a = uMA[i].xyz, d = uMC[i].xyz, v = p - a, e = uMB[i].xyz - a; float far = dot(v, d), slope = dot(e, d); v -= d * far; e -= d * slope;
    float l2 = dot(e, e), t = dot(v, e) / l2; if (t < 0.0 || t > 1.0 || abs(far - slope * t) > 0.16 || p.z > 1.5) continue;
    float level = floor(uMC[i].w + 0.5), R = uMA[i].w * (1.0 + (uMC[i].w - level) * 2.0 * (1.0 - 2.0 * t)) * pow(sin(3.14159 * (0.02 + 0.96 * t)), uMB[i].w); vec3 q = v - e * t; float x = length(q); if (x > R + 0.004 + 0.03 * uSoft) continue;
    bool round = dot(d, d) < 0.5;
    float in1 = round ? smoothstep(0.0, 0.04, t) * (1.0 - smoothstep(0.96, 1.0, t)) : (1.0 - smoothstep(R - 0.003, R + 0.0015, x)) * smoothstep(0.05, 0.3, dot(n, d));
    if (a.x < 0.14 && uMB[i].x < 0.2) in1 *= 1.0 - smoothstep(0.75, 0.95, arm);            // muscles of the trunk end at the arm
    float u = round ? atan(dot(q, vec3(0.0, 0.6, -0.8)), dot(q, vec3(0.75, 0.5, 0.45))) : dot(q, cross(normalize(e), d)) / max(R, 0.004);
    float fib = noise(vec3(u * 7.0 + float(i) * 3.7, t * 2.2, 4.0)) * 0.6 + noise(vec3(u * 19.0, t * 3.0, float(i))) * 0.4;
    float shade = (round ? 1.0 : 1.08 - 0.5 * u * u * u * u) * (0.62 + 0.7 * fib);
    vec3 col = (level < 1.5 ? vec3(0.86, 0.035, 0.04) : vec3(0.9, 0.30, 0.055)) * shade;
    if (uSoft > 0.0) {
      // a field around each belly; neighbours add up, so the gaps between them close (not those of the abs, which are what you recognise)
      float ends = smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.94, 1.0, t)), W = uMB[i].w < 0.15 ? R * 1.5 : R * 0.9 + 0.032 * pow(sin(3.14159 * t), 0.7), e1 = round ? ends : pow(max(0.0, 1.0 - x * x / (W * W)), 1.5) * ends * smoothstep(-0.05, 0.35, dot(n, d));
      if (a.x < 0.14 && uMB[i].x < 0.2) e1 *= 1.0 - smoothstep(0.6, 0.95, arm);
      int k = level < 1.5 ? 0 : 1; fibre[k] += e1 * e1 * fib; relief[k] = max(relief[k], e1); weight[k] += e1 * e1; soft[k] += e1;
    } else o = mix(o, vec4(col, 1.0), in1);
  }
  if (uSoft > 0.0) {
    vec2 tone = (0.7 + 0.35 * smoothstep(0.35, 1.0, relief)) * (0.88 + 0.24 * fibre / weight);
    soft = smoothstep(0.22, 0.74, soft);
    vec3 main = vec3(0.78, 0.035, 0.06) * tone.x, help = vec3(0.90, 0.205, 0.03) * tone.y;
    o = vec4(mix(help, main, soft.x), max(soft.x, soft.y));
  }
  return o;
}`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vPos, vNor, vRest, vRestN, vTan; in vec4 vTint, vSh; out vec4 o;
${CLOTHES}
${LOOK}
${MUSCLE}
uniform bool uDepth, uSkin; uniform int uFloor, uMat; uniform vec3 uEye, uColor, uKey, uFill, uRim, uMid; uniform float uRough, uMetal; uniform sampler2DShadow uShadow;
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
  vec3 alb = uColor, glow = vec3(0); float r = uRough, m = uSkin || uMat == 1 ? 0.0 : uMetal, wrap = 0.0, hair = 0.0;
  if (uMat == 1) { hair = 1.0; alb = hairColor(vTint.x, vTint.y * 2.1, vTint.x * 3.0); r = 0.6; }
  else if (uSkin) {
    int kind = int(vTint.x * 255.0 / 60.0 + 0.5);
    if (kind == 1) { alb = eyeColor(vRest); r = 0.12; }
    else if (kind == 2) {
      vec3 d = vRest - vec3(sign(vRest.x) * EYE.x, EYE.yz); float far = length(d) / EYER - 1.0, way = atan(d.z, d.x * sign(vRest.x)) * 26.0, upper = smoothstep(EYE.z - 0.002, EYE.z + 0.002, vRest.z);
      if (far > 0.14 && abs(fract(way + far * 1.5) - 0.5) > 0.5 - smoothstep(0.14, mix(0.3, 0.62, upper), far) * 0.5) discard;
      alb = mix(vec3(0.30, 0.15, 0.09), vec3(0.02, 0.012, 0.008), smoothstep(EYE.z - 0.002, EYE.z + 0.004, vRest.z)); r = 0.8;
    }
    else if (kind == 3) { hair = 1.0; alb = capColor(vRest); r = 0.6; }
    else {
      vec4 s = skinColor(vRest, vRestN, vTint.w); alb = s.rgb; r = s.a; wrap = 0.3;
      float cl = max(topCloth(vRest, vRestN, vTint.w), shorts(vRest, vTint.w));
      if (uSoft > 0.0) { vec3 b = vec3(sign(vRest.x) * ${f3(MARKS.bust[0])}, ${f3(MARKS.bust[1])}, ${f3(MARKS.bust[2])}), d = vRest - b; n = normalize(mix(n, normalize(vRest - b - vec3(0.0, 0.075, -0.005)), cl * exp(-dot(d, d) / 0.0011))); }      // smooth fabric
      alb = mix(alb, vec3(0.017, 0.018, 0.022), cl); r = mix(r, 0.72, cl); wrap *= 1.0 - cl;
      if (uMN > 0) { vec4 mu = muscle(vRest, vRestN, clamp(vTint.w, 0.0, 1.0)); alb = mix(alb, mu.rgb, mu.a * mix(0.95, 0.84, uSoft)); glow = mu.rgb * mix(0.11, 0.06, uSoft) * mu.a; r = mix(r, 0.5, mu.a); wrap *= 1.0 - mu.a * uSoft; }
    }
  }
  vec3 f0 = mix(vec3(uSkin ? 0.028 : 0.03), alb, m); alb *= 1.0 - m;
  float sh = shadow(n), up = n.z * 0.5 + 0.5, fr = pow(1.0 - max(dot(n, v), 0.0), 3.0);
  vec3 c = glow, cK = vec3(3.5, 3.36, 3.15), cF = vec3(1.0, 1.04, 1.12), cR = vec3(1.3, 1.42, 1.6);
  if (hair > 0.5) {
    // light runs along the strands
    vec3 t = normalize(vTan + n * 0.12 * (noise(vRest * 90.0 + vTint.y * 7.0) - 0.5));
    for (int i = 0; i < 3; i++) {
      vec3 l = i == 0 ? uKey : i == 1 ? uFill : uRim, li = i == 0 ? cK * sh : i == 1 ? cF : cR, h = normalize(l + v);
      float tl = dot(t, l), th = dot(t, h), nl = clamp(dot(n, l) * 0.7 + 0.3, 0.0, 1.0);
      c += li * nl * (alb * 0.42 * sqrt(max(0.0, 1.0 - tl * tl)) + (alb * 0.55 + vec3(0.02, 0.0125, 0.007)) * 0.5 * pow(max(0.0, 1.0 - th * th), 22.0));
    }
  } else {
    c += light(n, v, uKey, cK * sh, alb, f0, r) + light(n, v, uFill, cF, alb, f0, r) + light(n, v, uRim, cR, alb, f0, r);
    // soft, warm edge of the shadow on skin
    if (wrap > 0.0) c += alb * vec3(0.42, 0.16, 0.09) * wrap * cK * 0.5 * max(0.0, 1.0 - abs(dot(n, uKey)) * 2.2) * (0.35 + 0.65 * sh);
  }
  vec3 sky = mix(vec3(0.07, 0.07, 0.075), vec3(0.2, 0.208, 0.225), up);
  sky *= 1.0 + 0.9 * uSoft;                        // softer shadows in the muscle picture
  c += alb * sky + f0 * sky * (1.5 - r) * (1.0 - hair) + fr * 0.04 * (1.0 - r);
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
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, powerPreference: 'low-power' });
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
  hugHead(body);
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
  const armw = new Float32Array(nv), LIP = PARTS.indexOf('lips'), NAIL = PARTS.indexOf('nails');
  for (let i = 0; i < nv; i++) for (let j = 0; j < 4; j++) if (/arm|hand|index|middle|ring|pinky|thumb/.test(BONES[body.idx[i * 4 + j]][0])) armw[i] += body.wgt[i * 4 + j] / 255;
  // one number for the painted areas: 0..1 arm, up to 3 lips and nails, below 0 the scalp
  const SCALP = PARTS.indexOf('scalp'), mask = (i, c) => body.masks[i * body.np + c] / 255, area = armw.map((a, i) => (mask(i, SCALP) ? -mask(i, SCALP) : a + 2 * Math.max(mask(i, LIP), mask(i, NAIL))));
  const tintBuf = gl.createBuffer(); gl.bindVertexArray(bodyMesh.vao); gl.bindBuffer(gl.ARRAY_BUFFER, tintBuf); gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 4, gl.FLOAT, false, 0, 0);
  // strands over the head run toward the hair tie
  const tan = new Float32Array(nv * 3);
  for (let i = 0; i < nv; i++) { const n = [...nor.subarray(i * 3, i * 3 + 3)], d = sub(TIE, V(i)); tan.set(unit(add(d, n, -dot(d, n))), i * 3); }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, tan, gl.STATIC_DRAW); gl.enableVertexAttribArray(5); gl.vertexAttribPointer(5, 3, gl.FLOAT, false, 0, 0);
  // ponytail: rebuilt for every frame
  const tail = { vao: gl.createVertexArray(), n: HAIR_INDEX.length, buf: {} };
  gl.bindVertexArray(tail.vao);
  for (const [name, loc, size] of [['pos', 0, 3], ['nor', 1, 3], ['info', 4, 4], ['tan', 5, 3]]) { tail.buf[name] = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, tail.buf[name]); gl.bufferData(gl.ARRAY_BUFFER, HAIR_VERTS * size * 4, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0); }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, HAIR_INDEX, gl.STATIC_DRAW);
  const t4 = new Float32Array(nv * 4);                  // kind of surface, -, limb twist, painted area
  for (let i = 0; i < nv; i++) t4.set([body.masks[i * body.np] / 255, 0, body.tw[i], area[i]], i * 4);
  gl.bindBuffer(gl.ARRAY_BUFFER, tintBuf); gl.bufferData(gl.ARRAY_BUFFER, t4, gl.STATIC_DRAW);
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
    gl.uniform1i(U.uMat, 0);
    if (!sc.bare) drawMesh(bodyMesh);
    gl.uniform1i(U.uSkin, 0);
    if (sc.hair) {
      gl.uniformMatrix4fv(U.uModel, false, model([1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, 0]));
      gl.uniform1i(U.uMat, 1); drawMesh(sc.cut ? { ...tail, n: TAIL_INDEX } : tail); gl.uniform1i(U.uMat, 0);
      const [a, b] = sc.tie, M = MATERIALS.dark;                                        // the hair tie
      const z = unit(sub(b, a)), x = unit(cross([1, 0.2, 0], z)), y = cross(z, x);
      gl.uniformMatrix4fv(U.uModel, false, model(mul(x, 0.0165), mul(y, 0.0165), sub(b, a), mul(add(a, b), 0.5))); gl.uniform3fv(U.uColor, M.c); gl.uniform1f(U.uRough, 0.8); gl.uniform1f(U.uMetal, 0); drawMesh(cylinder(16));
    }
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
    if (!depth && !sc.cut) { gl.uniformMatrix4fv(U.uModel, false, model([1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, 0])); gl.uniform1i(U.uFloor, 1); gl.uniform3fv(U.uColor, [0.02, 0.0225, 0.028]); gl.uniform1f(U.uRough, 0.9); gl.uniform1f(U.uMetal, 0); drawMesh(floor); }
  }
  // cam: { c: centre, h: visible height, yaw, pitch }
  function draw(sc, cam, mus, w, h) {
    if (canvas.width < w || canvas.height < h) { canvas.width = Math.max(canvas.width, w); canvas.height = Math.max(canvas.height, h); }
    const dir = camDir(cam.yaw, cam.pitch), eye = add(cam.c, dir, cam.h / 2 / Math.tan(FOV / 2));
    if (eye[2] < 0.05) eye[2] = 0.05;
    const { right } = camAxes(dir), away = unit([dir[0], dir[1], 0]);
    const keyL = unit(add(add(mul(away, 0.75), right, -0.55), [0, 0, 1], 1.05)), mid = [sc.joints.P[0], sc.joints.P[1], 0.8];
    gl.uniform3fv(U.uKey, keyL); gl.uniform3fv(U.uFill, unit(add(add(away, right, 0.9), [0, 0, 1], 0.25))); gl.uniform3fv(U.uRim, unit(add(add(mul(away, -1), right, 0.35), [0, 0, 1], 0.7)));
    if (sc.hair) for (const n of ['pos', 'nor', 'info', 'tan']) { gl.bindBuffer(gl.ARRAY_BUFFER, tail.buf[n]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, sc.hair[n]); }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, boneTex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 3, N_MATS, gl.RGBA, gl.FLOAT, skinRows(sc.mats, rows));
    gl.uniform1i(U.uMN, mus.n); gl.uniform1f(U.uSoft, mus.soft || 0);
    if (mus.n) for (const [name, v] of [['uMA[0]', mus.a], ['uMB[0]', mus.b], ['uMC[0]', mus.c]]) gl.uniform4fv(U[name], v);
    gl.uniformMatrix4fv(U.uLight, false, mm4(ortho(1.9, 0.5, 9), view(add(mid, keyL, 4.5), mid)));
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3);
    drawScene(sc, true);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, shTex);
    gl.viewport(0, canvas.height - h, w, h);
    if (sc.cut) gl.clearColor(0, 0, 0, 0); else gl.clearColor(...BG.map(c => { const x = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14); return x ** (1 / 2.2); }), 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(U.uVP, false, mm4(persp(FOV, w / h, 0.05, 40), view(eye, cam.c)));
    gl.uniform3fv(U.uEye, eye); gl.uniform3fv(U.uMid, mid);
    drawScene(sc, false);
    return canvas;
  }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); GL = null; loading = null; });
  return { draw };
}

const withHair = (sc, hair, dt, settle) => { sc.hair = hair.update(sc, dt, settle); sc.tie = [sc.point('head', add(TIE, [0, 0.004, 0.002])), sc.point('head', add(TIE, [0, 0.022, 0.011]))]; return sc; };
// One picture of a moment, drawn into a 2D canvas. frames: the moments that must fit in the picture.
// opts.plain: no muscles; opts.way: way back or other leg (see pose3D); opts.props(shapes): changes the equipment
export function still(canvas, ex, hl, k, cam = {}, frames = undefined, opts = {}) {
  const c = { ...cameraFor(ex, hl), ...cam }, f = cam.c ? cam : frameOf(ex, camDir(c.yaw, c.pitch), canvas.width / canvas.height, frames);
  const sc = withHair(pose3D(ex, k, opts.way), makeHair(), 0, true);
  if (opts.props) sc.props = opts.props(sc.props);
  canvas.getContext('2d').drawImage(GL.draw(sc, { c: f.c, h: f.h, yaw: c.yaw, pitch: c.pitch }, bellies(opts.plain ? [] : ex.pri), canvas.width, canvas.height), 0, 0, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height);
}

// The muscle picture: the figure from the front and from behind, main muscles red and helpers orange.
// No floor or background: those come from the page, so they fit the light and the dark colours.
const OVER = [[0, 0.0686, 1.574], [-0.02, 0.094, 1.548], [-0.05, 0.082, 1.515], [-0.076, 0.05, 1.478], [-0.086, 0.01, 1.444], [-0.09, -0.032, 1.41], [-0.09, -0.07, 1.375], [-0.089, -0.098, 1.335], [-0.088, -0.12, 1.295], [-0.087, -0.142, 1.26], [-0.086, -0.158, 1.225], [-0.085, -0.164, 1.19]];      // the ponytail over the shoulder
const STANCE = { id: 'muscle-picture', pri: [], fig: { v: 'front', s: { P: [120, 80], t: -90, A1: [111, 158], A2: [129, 158], W1: ['S1', -13, 50], W2: ['S2', 13, 50] }, e: {}, props: [] } };
export async function musclePicture(canvas, main, help) {
  await load();
  const W = canvas.width, H = canvas.height, sc = withHair(pose3D(STANCE, 0), makeHair(OVER), 0, true), mus = { ...bellies(main, help.filter(m => !main.includes(m)), true), soft: 1 }, ctx = canvas.getContext('2d');
  sc.cut = true;
  const half = Math.round(W / 2), h = Math.max(1.84, 0.82 * H / half);
  ctx.clearRect(0, 0, W, H);
  [0, 180].forEach((yaw, i) => {
    const x = half * (i + 0.5), y = H * 0.945, g = ctx.createRadialGradient(0, 0, 0, 0, 0, half * 0.34);      // soft shadow under the feet
    g.addColorStop(0, 'rgba(40,20,24,.34)'); g.addColorStop(1, 'rgba(40,20,24,0)');
    ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.13); ctx.fillStyle = g; ctx.fillRect(-half / 2, -half / 2, half, half); ctx.restore();
    ctx.drawImage(GL.draw(sc, { c: [0, 0, 0.855], h, yaw, pitch: 3 }, mus, half, H), 0, 0, half, H, i * half, 0, half, H);
  });
  canvas.classList.add('on');
}

// The small pictures of muscles and equipment on the buttons (tools/choices.html), without background.
// o.ex, o.k: exercise and moment; o.main: muscles in red; o.bare: only the equipment; o.props(shapes): changes the equipment;
// o.over: ponytail over the shoulder; o.cam: { c, h, yaw, pitch }
export function cutout(canvas, o) {
  const sc = pose3D(o.ex || STANCE, o.k || 0), W = canvas.width, H = canvas.height;
  if (o.bare) sc.bare = true; else withHair(sc, o.over ? makeHair(OVER) : makeHair(), 0, true);
  if (o.props) sc.props = o.props(sc.props);
  sc.cut = true;
  const ctx = canvas.getContext('2d'); ctx.clearRect(0, 0, W, H);
  ctx.drawImage(GL.draw(sc, o.cam, o.main ? { ...bellies(o.main, [], true), soft: 1 } : { n: 0, soft: 1 }, W, H), 0, 0, W, H, 0, 0, W, H);
  return sc;
}

// Her face up close, to check changes to it (not used in the app)
export async function portrait(canvas, { yaw = 0, pitch = 0, h = 0.26, dz = 0 } = {}) {
  await load();
  const sc = withHair(pose3D(STANCE, 0), makeHair(OVER), 0, true), W = canvas.width, H = canvas.height, e = sc.point('head', [0, MARKS.eye[1], MARKS.eye[2]]);
  sc.cut = true;
  canvas.getContext('2d').drawImage(GL.draw(sc, { c: [0, e[1], e[2] + dz], h, yaw, pitch }, { n: 0, soft: 1 }, W, H), 0, 0, W, H, 0, 0, W, H);
}

// The hair over the head stood 12–14 mm off the skull, which made the top of her head look tall. It lies close
// now, like hair combed back into a ponytail: about 4 mm, a little more where it stood far off.
function hugHead(body) {
  const { nv, np, pos, masks } = body, P = i => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]], skin = [];
  for (let i = 0; i < nv; i++) if (pos[i * 3 + 2] > 1.42 && masks[i * np] < 30) skin.push(P(i));
  for (let i = 0; i < nv; i++) {
    if (Math.round(masks[i * np] / 60) !== 3) continue;
    const p = P(i);
    let q = null, d = 9;
    for (const s of skin) { const e = len(sub(p, s)); if (e < d) { d = e; q = s; } }
    if (!q || d < 0.0035) continue;
    pos.set(add(q, sub(p, q), (0.0035 + 0.12 * (d - 0.0035)) / d), i * 3);
  }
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
  const cyc = !!detailFor(ex).cycle, walks = !cyc && !!detailFor(ex).walk, MOVE = cyc ? 0.5 : walks ? 0.42 : 0.36, HOLD = cyc ? 0 : walks ? 0.1 : 0.14;   // share of a repetition spent moving each way and holding
  // a held stretch or pose (opts.hold): ease in, stay there breathing calmly, ease out, instead of going up and down
  const still = !!opts.hold && !cyc, IN = 0.16, STAY = 0.68, OUT = 0.12;
  const period = still ? 15000 : (detailFor(ex).sec || (cyc ? 1.2 : 3.6)) * 1000;
  let playing = true, pos = 0, rep = 0, speed = 1, lastT = 0, raf = 0, stopped = false, dirty = true, calm = 0;
  const hair = makeHair(), mus = bellies(ex.pri);
  const base = cameraFor(ex, hl), home = { ...base }, cam = { c: [0, 0, 0.9], h: 2, ...base };
  let goal = null, fitAsp = 0, spot = 'all', touched = false, only = null, one = 0, held = null;
  // position in the repetition (0..1) -> moment of the movement, and whether it is the way back
  const at = p => {
    if (still) {
      if (p < IN) return [ease(p / IN), false];
      if (p < IN + STAY) { const t = (p - IN) / STAY, breath = (1 - Math.cos(t * period * STAY / 4800 * 2 * Math.PI)) / 2; return [1 - 0.02 * breath * Math.sin(t * Math.PI), false]; }      // a slow breath, hardly visible
      const q = (p - IN - STAY) / OUT; return q < 1 ? [1 - ease(q), true] : [0, true];
    }
    if (cyc) return p < 0.5 ? [(1 - Math.cos(p * 2 * Math.PI)) / 2, false] : [(1 - Math.cos(p * 2 * Math.PI)) / 2, true]; if (p < MOVE) return [ease(p / MOVE), false]; if (p < MOVE + HOLD) return [1, false]; const q = (p - MOVE - HOLD) / MOVE; return q < 1 ? [1 - ease(q), true] : [0, true]; };
  const now3D = () => { const [k, back] = at(pos); return pose3D(ex, k, (back ? 1 : 0) + (walks && rep % 2 && detailFor(ex).leg1 ? 2 : 0)); };      // a walk goes on with the other leg
  const fit = asp => { const f = frameOf(ex, camDir(home.yaw, home.pitch), asp); Object.assign(home, f); fitAsp = asp; };
  const limit = () => { cam.pitch = Math.max(-4, Math.min(80, cam.pitch)); cam.h = Math.max(0.28, Math.min(home.h * 1.5, cam.h)); };
  function frame(now) {
    if (stopped) return;
    if (!canvas.isConnected) { if (lastT) return; }
    raf = requestAnimationFrame(frame);
    const dt = Math.min(60, now - (lastT || now)); lastT = now;
    const b = canvas.getBoundingClientRect();
    if (!GL || !b.width || b.bottom < -50 || b.top > innerHeight + 50 || document.hidden) return;
    if (playing) { pos = pos + dt * speed / period; if (pos >= 1) { pos %= 1; rep++; } dirty = true; }
    if (playing && dt) pace(dt);
    const q = Math.max(1, Math.min(devicePixelRatio || 1, opts.controls ? 2 : 1.5) * sharp), w = Math.round(b.width * q), h = Math.round(b.height * q);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; dirty = true; }
    if (Math.abs(fitAsp - w / h) > 0.02) { fit(w / h); if (!touched) Object.assign(cam, home); }
    if (calm < 60) { dirty = true; calm++; }                      // after a pause the hair still swings for a moment
    if (playing) calm = 0;
    const sc = dirty || goal || spot !== 'all' ? now3D() : null;
    if (spot !== 'all' && !touched && sc) goal = { ...goal, ...focusPoints(sc, hl)[spot] };      // follow the spot while it moves
    if (spot === 'grip' && one && goal && sc) { goal.c = sc.grips[one]; goal.h = 0.5; }
    if (spot === 'grip' && goal?.c) { if (held) cam.c = add(cam.c, sub(goal.c, held), 0.8); held = goal.c; } else held = null;      // stays on the hands, also when they move fast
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
    const now3 = sc || now3D();
    if (only && cam.h < 0.95) now3.props = only(now3.props);
    ctx.drawImage(GL.draw(withHair(now3, hair, dt / 1000), cam, mus, w, h), 0, 0, w, h, 0, 0, w, h);
    canvas.classList.add('on');
    opts.onFrame?.(pos, playing);
  }
  const api = {
    get playing() { return playing; }, get position() { return pos; },
    play() { playing = true; }, pause() { playing = false; dirty = true; },
    seek(p) { playing = false; pos = Math.min(0.9999, Math.max(0, p)); dirty = true; calm = 0; },
    show(v) { playing = false; rep = 0; pos = v ? (still ? IN + STAY / 2 : MOVE + HOLD / 2) : 0; dirty = true; calm = 0; },
    speed(s) { speed = s; },
    // zoom to 'all', 'target', 'grip' or 'feet'. near(shapes): what is left of the equipment as long as you are that close; hand: only that one
    focus(s, near = null, hand = 0) { spot = s; only = near; one = hand; held = null; touched = false; goal = s === 'all' ? { c: home.c, h: home.h, yaw: home.yaw, pitch: home.pitch } : {}; dirty = true; },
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
