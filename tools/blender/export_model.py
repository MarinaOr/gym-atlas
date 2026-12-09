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
    'mouth/mouth-laugh-lines-in': 0.1,
    'eyes/*-eye-height2-decr': 0.55, 'eyes/*-eye-scale-incr': 0.25, 'eyebrows/eyebrows-trans-down': 0.3,
    'stomach/stomach-tone-incr': 0.8, 'buttocks/buttocks-volume-incr': 0.3, 'torso/measure-waist-circ-decr': 0.5, 'torso/torso-vshape-decr': 0.15,
}
EYE_SIZE, EYE_OUT, EYE_REACH = 1.12, 0.0028, 0.04      # size, distance further out and how far around it the face follows, metres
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
# the lower half of the face in a finer mesh (one Catmull-Clark step), so that the nose and the lips are round
WARP = 0.003      # how softly the points in between follow, metres
OLD_N = len(me.vertices)
eye_at = [sum((me.vertices[i].co for i, g in enumerate(groups) if f'helper-{s}-eye' in g), Vector()) / sum(f'helper-{s}-eye' in g for g in groups) for s in 'lr']
P = np.array([v.co[:] for v in me.vertices])
polys = [list(p.vertices) for p in me.polygons]
def in_face(p):
    if len(p) != 4 or any('body' not in groups[i] or 'scalp' in groups[i] for i in p): return False
    q = P[p].mean(0)
    return abs(q[0]) < 0.048 and q[1] < -0.085 and 1.398 < q[2] < 1.512 and all((Vector(q) - e).length > 0.019 for e in eye_at)
fine = [k for k, p in enumerate(polys) if in_face(p)]
is_fine = set(fine)
edge_faces, vert_faces, vert_edges = {}, {}, {}
for k, p in enumerate(polys):
    if 'body' not in groups[p[0]]: continue
    for a, b in zip(p, p[1:] + p[:1]):
        edge_faces.setdefault(frozenset((a, b)), []).append(k)
    for a in p: vert_faces.setdefault(a, []).append(k)
for e in edge_faces:
    for a in e: vert_edges.setdefault(a, []).append(e)
def blend(ids):
    g = {}
    for i in ids:
        for k, w in groups[i].items(): g[k] = g.get(k, 0.0) + w / len(ids)
    return g
newP, mid_of, centre_of = list(P), {}, {}
middle = {k: P[polys[k]].mean(0) for k in fine}
for k in fine:
    centre_of[k] = len(newP); newP.append(middle[k]); groups.append(blend(polys[k]))
for e, fs in edge_faces.items():
    if not any(f in is_fine for f in fs): continue
    a, b = e
    inner = len(fs) == 2 and all(f in is_fine for f in fs)
    mid_of[e] = len(newP)
    newP.append((P[a] + P[b] + middle[fs[0]] + middle[fs[1]]) / 4 if inner else (P[a] + P[b]) / 2)
    groups.append(blend([a, b]))
for a, fs in vert_faces.items():
    es = vert_edges[a]
    if all(f in is_fine for f in fs) and all(len(edge_faces[e]) == 2 for e in es):
        n = len(fs)
        newP[a] = (sum(middle[f] for f in fs) / n + 2 * sum(P[list(e)].mean(0) for e in es) / n + (n - 3) * P[a]) / n
newF = []
for k, p in enumerate(polys):
    es = [mid_of.get(frozenset((a, b))) for a, b in zip(p, p[1:] + p[:1])]
    if k in is_fine:
        newF += [[a, es[i], centre_of[k], es[i - 1]] for i, a in enumerate(p)]
    else:
        newF.append([x for a, m in zip(p, es) for x in (a, m) if x is not None])
P = np.array(newP)
print('FACE MODEL', len(fine), 'faces finer,', len(P) - OLD_N, 'new points')

# the nose, the lips and the chin follow a measured profile: (y, z) in mm, from between the eyes down to under the chin.
# Each group: mesh points on the middle line of the face, and the piece of the profile they are spread over.
PROFILE = [
    ([135, 131, 5063, 164, 201, 291, 5134, 294, 5054, 297],
     [(-145.6, 1500.0), (-146.4, 1496.3), (-148.4, 1492.4), (-151.6, 1487.3), (-154.8, 1482.8), (-158.1, 1477.6), (-159.9, 1474.7), (-160.6, 1471.3)]),
    ([297, 302, 307, 312, 317, 343],
     [(-160.6, 1471.3), (-160.1, 1468.6), (-158.5, 1466.3), (-156.0, 1465.1), (-153.6, 1464.3), (-149.2, 1463.9), (-147.9, 1463.0)]),
    ([343, 5072, 5342, 362], [(-147.9, 1463.0), (-147.9, 1460.5), (-148.3, 1458.8), (-149.2, 1455.6), (-150.1, 1453.0)]),
    ([362, 455, 466, 467, 509, 468, 474, 523], [(-150.1, 1453.0), (-150.3, 1450.6), (-149.8, 1448.8), (-148.5, 1447.3), (-146.8, 1446.4), (-143.6, 1446.0)]),
    ([520, 493, 494, 513, 495], [(-143.4, 1445.8), (-145.9, 1444.1), (-147.2, 1442.2), (-147.2, 1441.2)]),
    ([495, 496, 492], [(-147.2, 1441.2), (-146.6, 1440.0), (-145.0, 1438.8)]),
    ([492, 491, 724], [(-145.0, 1438.8), (-142.7, 1435.8), (-140.9, 1434.0), (-139.6, 1432.5), (-138.9, 1430.3)]),
    ([724, 733, 5162, 5211, 5171, 5225, 5296, 732],
     [(-138.9, 1430.3), (-139.4, 1424.7), (-139.4, 1420.1), (-138.7, 1416.8), (-136.1, 1412.9), (-132.2, 1409.9), (-127.6, 1409.0), (-123.5, 1408.8)]),
]
# the same beside the middle: mesh point -> (x, y, z) in mm, for her left side; the right side is its mirror image
BESIDE = {
    # the round tip, the wing and the nostril
    11668: (8.6, -155.2, 1471.4), 11674: (11.4, -150.6, 1471.0), 7056: (12.9, -146.6, 1466.2), 11672: (15.5, -141.0, 1469.0), 11673: (15.9, -137.2, 1467.6), 7080: (14.6, -138.8, 1464.2),
    7083: (10.6, -146.6, 1465.0), 7068: (3.4, -152.4, 1465.0), 7055: (12.8, -137.4, 1462.6), 7094: (7.4, -142.7, 1463.5), 7155: (7.0, -147.6, 1472.6), 7153: (7.9, -145.0, 1471.6),
    # the edge of the upper lip, the line between the lips, the lower lip and its edge
    7117: (4.2, -149.4, 1453.9), 7116: (6.5, -148.6, 1453.7), 11966: (11.4, -145.0, 1452.2), 11943: (14.0, -142.0, 1451.3), 7135: (16.8, -138.6, 1450.5), 7123: (19.8, -134.8, 1449.8), 7129: (23.2, -130.3, 1449.4),
    7226: (9.1, -142.4, 1446.5), 7225: (13.0, -139.0, 1447.0), 7247: (17.4, -135.0, 1447.9), 7249: (21.0, -131.2, 1448.8),
    7236: (9.7, -141.4, 1446.2), 7231: (14.1, -137.4, 1446.3), 7251: (17.8, -134.0, 1447.3),
    7244: (5.6, -146.6, 1440.4), 7238: (11.6, -142.4, 1442.1), 7233: (16.0, -137.4, 1444.2),
    7241: (6.0, -143.8, 1438.4), 7235: (12.0, -139.9, 1440.6), 7130: (16.0, -135.6, 1443.0), 7131: (20.0, -132.2, 1445.6), 7133: (22.0, -130.8, 1447.6),
}
goal = {}
for ids, line in PROFILE:
    line = np.array(line) / 1000
    a = np.r_[0, np.cumsum(np.linalg.norm(np.diff(line, axis=0), axis=1))]
    b = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P[ids][:, 1:], axis=0), axis=1))]
    for i, t in zip(ids, b / b[-1] * a[-1]):
        goal[i] = np.array([0.0, np.interp(t, a, line[:, 0]), np.interp(t, a, line[:, 1])])
skin_ids = np.array([i for i, g in enumerate(groups) if 'body' in g and g.get('head', 0) > 0.5 and P[i][1] < 0])
for i, q in BESIDE.items():
    q = np.array(q) / 1000
    twin = skin_ids[np.argmin(np.linalg.norm(P[skin_ids] * [-1, 1, 1] - P[i], axis=1))]
    goal[i] = q
    goal[int(twin)] = q * [-1, 1, 1]
# what must stay where it is: the eyes, the brows, the cheekbones, the jaw and everything behind them
still = [i for i in skin_ids if i < OLD_N and (abs(P[i][0]) > 0.036 or P[i][2] > 1.506 or P[i][1] > -0.09 or P[i][2] < 1.395 or min(np.linalg.norm(P[i] - np.array(e)) for e in eye_at) < 0.02)]
keep = []
for i in still:
    if all(np.linalg.norm(P[i] - P[j]) > 0.007 for j in keep): keep.append(i)
at = np.array([P[i] for i in goal] + [P[i] for i in keep])
by = np.array([goal[i] - P[i] for i in goal] + [np.zeros(3)] * len(keep))
R = lambda a, b: np.sqrt(((a[:, None] - b[None]) ** 2).sum(2) + WARP ** 2)
pull = np.linalg.solve(R(at, at) - np.eye(len(at)) * 1e-5, by)
face_ids = np.array([i for i in range(len(P)) if P[i][2] > 1.385 and P[i][1] < -0.05 and groups[i].get('head', 1) > 0.5])
P[face_ids] += R(P[face_ids], at) @ pull
print('FACE MODEL', len(goal), 'points moved,', len(keep), 'kept, most', round(float(np.abs(by).max() * 1000), 1), 'mm')
me = bpy.data.meshes.new('figure')
me.from_pydata([tuple(p) for p in P], [], newF)
me.update()
link = {}
for e in me.edges:
    a, b = e.vertices
    link.setdefault(a, []).append(b); link.setdefault(b, []).append(a)
c = Vector((0, 0, 1.446))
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
    while len(ks) > 4:                 # beside the finer mesh: cut corners off until four are left
        n = next(i for i, k in enumerate(keys) if isinstance(k, int) and k >= OLD_N)
        quads.append([ks[n - 2], ks[n - 1], ks[n], ks[n]])
        ks = [k for i, k in enumerate(ks) if i != (n - 1) % len(ks)]; keys = [k for i, k in enumerate(keys) if i != (n - 1) % len(keys)]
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
    'eye': r(eye), 'eyeR': round(eye_r * UP, 4), 'mouth': r(mean(lips)), 'nostril': r(mean([me.vertices[i].co for i in (7126, 7155, 7153, 7145, 7157)])), 'bust': r(mean(nipple)),
    'hairTop': round(max(p.z for p in hair) * UP, 4), 'hairBack': round(max(p.y for p in hair) * UP, 4), 'hairFront': round(min(p.y for p in hair) * UP, 4), 'hairSide': round(max(p.x for p in hair) * UP, 4), 'hairLow': round(min(p.z for p in hair) * UP, 4),
}
with open(os.path.join(ROOT, 'js', 'body-rig.js'), 'w', encoding='utf-8', newline='\n') as f:
    f.write('// Generated by tools/blender/export_model.py: rest skeleton of the figure in img/body.bin.\n// Metres, Z up, the person faces -Y. Each bone: [name, parent index, head, tail].\n')
    f.write(f'export const POS_SCALE = {int(SCALE)};\nexport const PARTS = {json.dumps(PARTS)};\nexport const MARKS = {json.dumps(marks)};\nexport const BONES = [\n' + ''.join(f'  {json.dumps(b)},\n' for b in bones) + '];\n')
print('MODEL', len(verts), 'verts', len(quads), 'faces', len(bones), 'bones', marks)
print('SIZES hip', round(hip, 3), 'neck', round(neck, 3), 'sh', round(sh, 3), 'top', round(max(v[0].z for v in verts), 3))
