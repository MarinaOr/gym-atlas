# Writes the figure used by the app's 3D viewer: img/body.bin (mesh, skin weights, muscle masks) and
# js/body-rig.js (rest positions of the bones, the eyes and the hair tie).
#
#   blender -b -P tools/blender/export_model.py
#
# The body comes from the MPFB add-on (MakeHuman base mesh, CC0), shaped by BODY and SHAPE below.
# Colours, clothes, brows and the ponytail are added by the viewer. Run again only when the body changes.
import numpy as np
import bpy, json, os, struct, addon_utils
from array import array
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
mod = [m for m in addon_utils.modules() if m.__name__.endswith('mpfb')][0]
mpfb, TARGETS = mod.__name__, os.path.join(os.path.dirname(mod.__file__), 'data', 'targets')
HumanService = __import__(mpfb + '.services.humanservice', fromlist=['x']).HumanService
TargetService = __import__(mpfb + '.services.targetservice', fromlist=['x']).TargetService

# ---------------------------------------------------------------- shape
BODY = {'gender': 0.0, 'age': 0.54, 'muscle': 0.6, 'weight': 0.3, 'proportions': 0.85, 'height': 0.5, 'cupsize': 0.4, 'firmness': 0.6,
        'race': {'asian': 0.0, 'caucasian': 1.0, 'african': 0.0}}
SHAPE = {
    'head/head-oval': 0.5, 'head/head-scale-horiz-decr': 0.55, 'head/head-scale-vert-decr': 0.05, 'head/head-scale-depth-decr': 0.2,
    'forehead/forehead-scale-vert-incr': 0.1,
    'cheek/*-cheek-bones-incr': 0.2, 'cheek/*-cheek-volume-incr': 0.35, 'cheek/*-cheek-inner-incr': 0.15,
    'chin/chin-height-decr': 0.35, 'chin/chin-width-decr': 0.35, 'chin/chin-prominent-decr': 0.1, 'chin/chin-bones-decr': 0.3,
    'nose/nose-point-width-incr': 0.75, 'nose/nose-scale-horiz-incr': 0.15,
    'nose/nose-septumangle-incr': 1.0, 'nose/nose-point-down': 0.24, 'nose/nose-nostrils-angle-down': 0.4, 'nose/nose-flaring-incr': 0.2, 'nose/nose-scale-depth-decr': 0.3,      # a level underside, the tip not turned up
    'mouth/mouth-upperlip-volume-incr': 0.15, 'mouth/mouth-lowerlip-volume-incr': 0.15, 'mouth/mouth-laugh-lines-in': 0.1,
    'eyes/*-eye-height2-decr': 0.55, 'eyes/*-eye-scale-incr': 0.25, 'eyebrows/eyebrows-trans-down': 0.3,
    'stomach/stomach-tone-incr': 0.8, 'buttocks/buttocks-volume-incr': 0.3, 'torso/measure-waist-circ-decr': 0.5, 'torso/torso-vshape-decr': 0.15,
}
EYE_SIZE, EYE_OUT, EYE_REACH = 1.12, 0.0028, 0.04      # size, distance further out and how far around it the face follows, metres
SMILE, LIPS, MOUTH_WIDE = 0.008, 0.95, 1.16          # how far the corners go up (metres), height of the lips, width of the mouth
LIP_UP, LIP_OUT, NOSE_STRAIGHT = 0.0042, 0.0016, 0.95        # closes and fills the lower lip; 1 = the bridge of the nose is a straight line
JAW = 0.1            # how much narrower the face gets from the cheeks down to the chin
HAIR = 0.012          # thickness of the hair over the head, metres

for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)
macro = TargetService.get_default_macro_info_dict()
macro.update(BODY)
body = HumanService.create_human(macro_detail_dict=macro)
for name, w in SHAPE.items():
    for n in ([name.replace('*', 'l'), name.replace('*', 'r')] if '*' in name else [name]):
        TargetService.load_target(body, os.path.join(TARGETS, *n.split('/')) + '.target.gz', weight=w)
rig = HumanService.add_builtin_rig(body, 'game_engine')
for m in body.modifiers:
    if m.type == 'MASK':
        m.show_viewport = m.show_render = False        # the eyes are part of the helper geometry
bpy.context.view_layer.update()
B = rig.data.bones
names = [b.name for b in B if b.name != 'Root']
me = body.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
gname = {g.index: g.name for g in body.vertex_groups}
groups = [{gname[g.group]: g.weight for g in v.groups} for v in me.vertices]

# smooth the chest, so the sports top lies flat
soft = {i for i, g in enumerate(groups) if 'nipple' in g or 'nippleTip' in g}
link = {}
for e in me.edges:
    a, b = e.vertices
    link.setdefault(a, []).append(b); link.setdefault(b, []).append(a)
for sg in (-1, 1):             # the round shape of the area around it continues over the middle
    mid = [me.vertices[i].co for i in soft if me.vertices[i].co.x * sg > 0]
    tip = sum(mid, Vector()) / len(mid)
    skin = [v for v in me.vertices if (v.co - tip).length < 0.06 and 'body' in groups[v.index]]
    ring = np.array([v.co[:] for v in skin if 0.026 < (v.co - tip).length < 0.052])
    q = np.linalg.lstsq(np.c_[2 * ring, np.ones(len(ring))], (ring ** 2).sum(1), rcond=None)[0]
    ball = Vector(q[:3]); size = (q[3] + ball.length_squared) ** 0.5
    print('BUST', len(skin), len(ring), [round(x, 3) for x in ball], round(size, 3))
    for v in skin:
        t = max(0.0, min(1.0, (0.056 - (v.co - tip).length) / 0.034))
        v.co = v.co.lerp(ball + (v.co - ball).normalized() * size, t * t * (3 - 2 * t))
me.update()

# the eyes a little bigger and further apart than the targets allow: everything close to an eye moves with it
for side in ('l', 'r'):
    ps = [me.vertices[i].co for i, g in enumerate(groups) if f'helper-{side}-eye' in g]
    c = sum(ps, Vector()) / len(ps)
    for v in me.vertices:
        d = v.co - c
        t = max(0.0, min(1.0, (EYE_REACH - Vector((d.x, d.y * 0.6, d.z * 1.15)).length) / (EYE_REACH - 0.017)))
        t = t * t * (3 - 2 * t)
        v.co = v.co + d * (EYE_SIZE - 1) * t + Vector((EYE_OUT * (1 if c.x > 0 else -1) * t, 0, 0))
# a closed smile: the mouth wider, the corners up and a little back
lip = [me.vertices[i].co for i, g in enumerate(groups) if g.get('lips', 0) > 0.5]
c = sum(lip, Vector()) / len(lip)
half = max(abs(p.x) for p in lip)
for v in me.vertices:
    d = v.co - c
    if d.y > 0.05: continue
    t = max(0.0, 1 - (d.x / (half * 2.1)) ** 2 - (d.z / 0.034) ** 2)
    t = t * t * (3 - 2 * t)
    u = min(1.0, abs(d.x) / half)
    v.co.z += t * (SMILE * (u * u - 0.35) - d.z * (1 - LIPS) * max(0.0, 1 - (d.z / 0.02) ** 2))
    v.co.x += t * d.x * (MOUTH_WIDE - 1)
    v.co.y += t * 0.0025 * u * u
    # the lips on one line from the side, the lower one a little fuller
    k = d.z + 0.0045 - 0.005 * u * u
    w = max(0.0, 1 - (d.x / (half * 1.25)) ** 2)
    if k > 0: v.co.z -= w * 0.4 * max(0.0, min(0.009, -0.0035 + 0.004 * u * u - d.y)) * max(0.0, min(1.0, (0.017 - k) / 0.009))      # the upper lip rests on the lower one
    v.co.y += w * (0.001 * max(0.0, 1 - ((k - 0.007) / 0.011) ** 2) - 0.0022 * max(0.0, 1 - ((k + 0.0045) / 0.0085) ** 2))
# the lower lip comes up and forward until the lips close: LIP_UP and LIP_OUT metres in the middle, less towards the corners
for v in me.vertices:
    x, d = abs(v.co.x), v.co - c
    if x > 0.028 or d.y > 0.012 or 'body' not in groups[v.index]: continue
    low = -0.0042 + 0.226 * x - d.z            # how far below the line between the lips
    if low <= 0: continue
    side, fall = max(0.0, 1 - (x / 0.019) ** 2), max(0.0, 1 - low / 0.013)
    v.co.z += LIP_UP * (1 - 20 * x) * min(1.0, (0.028 - x) / 0.004) * fall
    v.co.y -= LIP_OUT * side * max(0.0, 1 - ((low - 0.004) / 0.0125) ** 2)
# a straight bridge: the line of the nose from between the eyes to the tip
mid = sorted((v.co.z, v.co.y) for v in me.vertices if abs(v.co.x) < 0.001 and 0.02 < v.co.z - c.z < 0.1 and v.co.y < c.y + 0.01 and 'body' in groups[v.index])
y_at = lambda z: np.interp(z, [p[0] for p in mid], [p[1] for p in mid])
top, end = c.z + 0.0664, min(mid, key=lambda p: p[1])[0] + 0.005
y0, y1 = y_at(top), y_at(end)
for v in me.vertices:
    if end < v.co.z < top and abs(v.co.x) < 0.03 and v.co.y < c.y + 0.03 and 'body' in groups[v.index]:
        line = y1 + (y0 - y1) * (v.co.z - end) / (top - end)
        v.co.y += (line - y_at(v.co.z)) * NOSE_STRAIGHT * np.exp(-(v.co.x / 0.0095) ** 2)
for i, v in enumerate(me.vertices):
    k = max(0.0, min(1.0, (c.z + 0.03 - v.co.z) / 0.05)) * groups[i].get('head', 0.0)
    v.co.x *= 1 - JAW * k * k * (3 - 2 * k)
me.update()

# ---------------------------------------------------------------- masks
# The limits below were set on an earlier body: its landmarks, to translate this one's coordinates
OLD = {'hip': 0.872, 'neck': 1.414, 'sh': 0.176}
hip, neck, sh = B['thigh_l'].head_local.z, B['neck_01'].head_local.z, B['upperarm_l'].head_local.x
def smooth(e0, e1, x):
    t = max(0.0, min(1.0, (x - e0) / (e1 - e0)))
    return t * t * (3 - 2 * t)
def band(lo, hi, x, soft=0.02):
    return smooth(lo - soft, lo + soft, x) * (1 - smooth(hi - soft, hi + soft, x))
def part_mask(part, w, c, n):
    g = lambda *ns: min(1.0, sum(w.get(x, 0.0) for x in ns))
    ax, z = abs(c.x) * OLD['sh'] / sh, OLD['hip'] + (c.z - hip) * (OLD['neck'] - OLD['hip']) / (neck - hip)
    front, back = smooth(-0.05, -0.35, n.y), smooth(0.05, 0.35, n.y)
    if part == 'thigh': return g('thigh')
    if part == 'shin': return g('calf')
    if part == 'ua': return g('upperarm')
    if part == 'fa': return g('lowerarm')
    if part == 'glute': return g('pelvis', 'thigh') * back * band(0.76, 0.98, z)
    if part == 'chest': return g('spine_03', 'spine_02') * front * band(1.13, 1.36, z) * (1 - g('upperarm'))
    if part == 'abs': return g('spine_01', 'spine_02', 'spine_03', 'pelvis') * front * band(0.9, 1.16, z) * (1 - smooth(0.085, 0.115, ax))
    if part == 'obl': return g('spine_01', 'spine_02', 'pelvis') * smooth(0.45, 0.7, abs(n.x)) * band(0.92, 1.18, z)
    if part == 'lats': return g('spine_02', 'spine_03') * smooth(0.0, 0.25, n.y) * smooth(0.06, 0.09, ax) * band(1.02, 1.3, z) * (1 - g('upperarm'))
    if part == 'midback': return g('spine_03') * back * (1 - smooth(0.1, 0.13, ax)) * band(1.14, 1.4, z)
    if part == 'lowback': return g('spine_01', 'spine_02', 'pelvis') * back * (1 - smooth(0.1, 0.13, ax)) * band(0.95, 1.12, z)
    if part == 'traps': return g('neck_01', 'clavicle', 'spine_03') * smooth(-0.1, 0.2, n.y) * band(1.33, 1.5, z) * (1 - g('head'))
    if part == 'delt': return g('upperarm', 'clavicle') * smooth(0.13, 0.16, ax) * smooth(1.18, 1.24, z)
    return 0.0

# ---------------------------------------------------------------- vertices: body, eyes, lashes, hair over the scalp
PARTS = ['kind', 'lips', 'nails', 'scalp', 'thigh', 'shin', 'ua', 'fa', 'glute', 'chest', 'abs', 'obl', 'lats', 'midback', 'lowback', 'traps', 'delt']
SKIN, EYE, LASH, HAIRCAP = 0, 1, 2, 3
def kind_of(g):
    if 'body' in g: return SKIN
    if 'helper-l-eye' in g or 'helper-r-eye' in g: return EYE
    if any('eyelashes' in k for k in g): return LASH
    return None
kinds = [kind_of(g) for g in groups]
verts, index = [], {}                                   # (position, normal, groups, kind)
def add(key, co, no, g, kind):
    index[key] = len(verts)
    verts.append((co, no, g, kind))
for v in me.vertices:
    if kinds[v.index] is not None:
        add(v.index, v.co.copy(), v.normal.copy(), dict(groups[v.index], _i=v.index), kinds[v.index])
quads = []
def face(keys):
    ks = [index[k] for k in keys]
    quads.append(ks if len(ks) == 4 else ks[:3] + [ks[2]])
for p in me.polygons:
    if all(kinds[i] is not None for i in p.vertices):
        face(list(p.vertices))

# the skin under the hair is painted as hair, fading out just past the hairline
scalp_mask = {v.index: 1.0 for v in me.vertices if 'scalp' in groups[v.index] and kinds[v.index] == SKIN}
for p in me.polygons:
    if any(i in scalp_mask and scalp_mask[i] == 1.0 for i in p.vertices):
        for i in p.vertices: scalp_mask.setdefault(i, 0.45)
for _ in range(2):       # an even line, without the steps of the mesh
    scalp_mask = {i: max(scalp_mask[i] * 0.5, 0.5 * scalp_mask[i] + 0.5 * sum(scalp_mask.get(j, 0.0) for j in link[i]) / len(link[i])) for i in scalp_mask}
# the hair: the scalp again, lifted off the head; thin at the hairline
scalp = {v.index for v in me.vertices if 'scalp' in groups[v.index] and kinds[v.index] == SKIN}
sf = [list(p.vertices) for p in me.polygons if all(i in scalp for i in p.vertices)]
near = {}
for f in sf:
    for a, b in zip(f, f[1:] + f[:1]):
        near.setdefault(a, set()).add(b); near.setdefault(b, set()).add(a)
edges = {}
for f in sf:
    for a, b in zip(f, f[1:] + f[:1]):
        edges[frozenset((a, b))] = edges.get(frozenset((a, b)), 0) + 1
ring = {i for e, n in edges.items() if n == 1 for i in e}
depth = {i: 0 for i in ring}
layer = set(ring)
while layer:
    layer = {j for i in layer for j in near[i] if j not in depth and not depth.update({j: depth[i] + 1})}
for i in near:
    v = me.vertices[i]
    t = min(1.0, depth.get(i, 9) / 3.0)
    add(('hair', i), v.co + v.normal * (0.0015 + HAIR * (1 - (1 - t) ** 2)), v.normal.copy(), {'head': 1.0}, HAIRCAP)
for f in sf:
    face([('hair', i) for i in f])

# ---------------------------------------------------------------- write
SCALE = 16000.0     # int16 units per metre (the body fits in +-2 m)
UP = OLD['neck'] / neck      # the exercise details (js/detail3d.js) are measured on a body of this size
pos, idx, wgt, masks = array('h'), array('B'), array('B'), array('B')
for co, no, g, kind in verts:
    pos.extend(int(round(c * UP * SCALE)) for c in co)
    full = sorted(((w, n) for n, w in g.items() if n in names), reverse=True) if kind in (SKIN,) else [(1.0, 'head')]
    top = full[:4] or [(1.0, 'pelvis')]
    tot = sum(w for w, _ in top)
    q = [int(round(w / tot * 255)) for w, _ in top]
    q[0] += 255 - sum(q)
    ids = [names.index(n) for _, n in top]
    while len(q) < 4: q.append(0); ids.append(0)
    idx.extend(ids); wgt.extend(q)
    base = {}
    for w, n in full:
        k = n[:-2] if n[-2:] in ('_l', '_r') else n
        base[k] = base.get(k, 0.0) + w
    for p in PARTS:
        if p == 'kind': masks.append(kind * 60)
        elif p == 'lips': masks.append(int(round(255 * min(1.0, g.get('lips', 0.0)))) if kind == SKIN else 0)
        elif p == 'scalp': masks.append(int(255 * scalp_mask.get(g.get('_i', -1), 0.0)) if kind == SKIN else 0)
        elif p == 'nails': masks.append(int(round(255 * min(1.0, g.get('fingernails', 0.0) + g.get('toenails', 0.0)))) if kind == SKIN else 0)
        else: masks.append(int(round(255 * part_mask(p, base, co, no))) if kind == SKIN else 0)
flat = array('H', [i for f in quads for i in f])
with open(os.path.join(ROOT, 'img', 'body.bin'), 'wb') as f:
    f.write(struct.pack('<4I', len(verts), len(quads), len(PARTS), 0))
    for a in (pos, flat, idx, wgt, masks): a.tofile(f)

r = lambda v: [round(c * UP, 4) for c in v]
def centre(group):
    ps = [me.vertices[i].co for i, g in enumerate(groups) if group in g]
    lo, hi = Vector([min(p[k] for p in ps) for k in range(3)]), Vector([max(p[k] for p in ps) for k in range(3)])
    return (lo + hi) / 2, (hi - lo).length / 2 / 3 ** 0.5
eye, eye_r = centre('helper-l-eye')
hair = [v[0] for v in verts if v[3] == HAIRCAP]
lips = [me.vertices[i].co for i, g in enumerate(groups) if g.get('lips', 0) > 0.5 and kinds[i] == SKIN]
nipple = [me.vertices[i].co for i, g in enumerate(groups) if 'nipple' in g and me.vertices[i].co.x > 0]
mean = lambda ps: sum(ps, Vector()) / len(ps)
bones = [[b.name, names.index(b.parent.name) if b.parent and b.parent.name in names else -1, r(b.head_local), r(b.tail_local)] for b in B if b.name in names]
marks = {
    'eye': r(eye), 'eyeR': round(eye_r * UP, 4), 'mouth': r(mean(lips)), 'bust': r(mean(nipple)),
    'hairTop': round(max(p.z for p in hair) * UP, 4), 'hairBack': round(max(p.y for p in hair) * UP, 4), 'hairFront': round(min(p.y for p in hair) * UP, 4), 'hairSide': round(max(p.x for p in hair) * UP, 4), 'hairLow': round(min(p.z for p in hair) * UP, 4),
}
with open(os.path.join(ROOT, 'js', 'body-rig.js'), 'w', encoding='utf-8', newline='\n') as f:
    f.write('// Generated by tools/blender/export_model.py: rest skeleton of the figure in img/body.bin.\n// Metres, Z up, the person faces -Y. Each bone: [name, parent index, head, tail].\n')
    f.write(f'export const POS_SCALE = {int(SCALE)};\nexport const PARTS = {json.dumps(PARTS)};\nexport const MARKS = {json.dumps(marks)};\nexport const BONES = [\n' + ''.join(f'  {json.dumps(b)},\n' for b in bones) + '];\n')
print('MODEL', len(verts), 'verts', len(quads), 'faces', len(bones), 'bones', marks)
print('SIZES hip', round(hip, 3), 'neck', round(neck, 3), 'sh', round(sh, 3), 'top', round(max(v[0].z for v in verts), 3))
