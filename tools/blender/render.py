# Renders 3D exercise images from tools/blender/poses.json (written by tools/export-poses.mjs).
#
#   blender -b -P tools/blender/render.py -- [ids,comma,separated] [--out img/ex] [--size 960]
#
# A neutral MPFB mannequin is posed from the app's 2D joint data: the pelvis and spine follow the
# torso line, arms and legs are solved with 2-bone IK (using the 3D model's own bone lengths) so
# hands and feet land where the 2D pose puts them, and equipment is rebuilt as simple 3D shapes.
import bpy, bmesh, json, math, os, sys, time, addon_utils
T0 = time.time()
def log(*a):
    print(f'[{time.time() - T0:7.1f}s]', *a, flush=True)
from mathutils import Vector, Matrix, Quaternion

ARGV = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'img', 'ex')
SIZE = 960
ENGINE = 'eevee'
ONLY = None
WHICH = ('s', 'e', 'b')   # start, end, and the wrong pose (when there is one)
i = 0
while i < len(ARGV):
    a = ARGV[i]
    if a == '--out': OUT = os.path.join(ROOT, ARGV[i + 1]); i += 2; continue
    if a == '--size': SIZE = int(ARGV[i + 1]); i += 2; continue
    if a == '--which': WHICH = tuple(ARGV[i + 1].split(',')); i += 2; continue
    if a == '--engine': ENGINE = ARGV[i + 1]; i += 2; continue
    ONLY = a.split(','); i += 1
os.makedirs(OUT, exist_ok=True)
POSES = json.load(open(os.path.join(os.path.dirname(__file__), 'poses.json')))

FLOOR = 164.0          # 2D floor line
CX = 120.0             # 2D horizontal centre
MODEL = {'ua': 28, 'fa': 26, 'th': 40, 'sh': 38, 'foot': 13, 'torso': 50}

# ---------------------------------------------------------------- human + rig
mpfb = [m.__name__ for m in addon_utils.modules() if m.__name__.endswith('mpfb')][0]
HumanService = __import__(mpfb + '.services.humanservice', fromlist=['x']).HumanService
TargetService = __import__(mpfb + '.services.targetservice', fromlist=['x']).TargetService

def clear_scene():
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    for coll in (bpy.data.meshes, bpy.data.materials, bpy.data.armatures, bpy.data.lights, bpy.data.cameras, bpy.data.curves):
        for d in list(coll):
            if d.users == 0:
                coll.remove(d)

clear_scene()
macro = TargetService.get_default_macro_info_dict()
macro.update({'muscle': 0.68, 'weight': 0.45, 'proportions': 0.7, 'height': 0.5, 'gender': 0.5})
body = HumanService.create_human(macro_detail_dict=macro)
rig = HumanService.add_builtin_rig(body, 'game_engine')
for m in body.modifiers:
    if m.type == 'MASK':
        bpy.context.view_layer.objects.active = body
body.modifiers.new('Smooth', 'SUBSURF').levels = 1
body.modifiers['Smooth'].render_levels = 1
for m in body.modifiers:
    m.show_viewport = False     # posing updates stay fast; show_render keeps them in the final image
bpy.context.view_layer.update()
log('human ready')

B = rig.data.bones
LEG = B['thigh_l'].length + B['calf_l'].length
S = LEG / (MODEL['th'] + MODEL['sh'])        # metres per 2D unit
SIDE_FOR = {'1': 'r', '2': 'l'}               # 2D limb 1 = near / screen-left = the body's right side
FOOT_TILT = math.atan2(-(B['foot_l'].tail_local.z - B['foot_l'].head_local.z),
                       abs(B['foot_l'].tail_local.y - B['foot_l'].head_local.y))

# rest-pose data per vertex for the smooth muscle and clothing masks
def smooth(e0, e1, x):
    t = max(0.0, min(1.0, (x - e0) / (e1 - e0)))
    return t * t * (3 - 2 * t)

def band(lo, hi, x, soft=0.02):
    return smooth(lo - soft, lo + soft, x) * (1 - smooth(hi - soft, hi + soft, x))

def vertex_info():
    gname = {g.index: g.name for g in body.vertex_groups}
    out = []
    for v in body.data.vertices:
        w = {}
        for g in v.groups:
            n = gname.get(g.group, '')
            if n in B:
                base = n[:-2] if n[-2:] in ('_l', '_r') else n
                w[base] = w.get(base, 0.0) + g.weight
        out.append((w, v.co.copy(), v.normal.copy()))
    return out
VERTS = vertex_info()
log('vertex info ready')

def part_mask(part, w, c, n):
    g = lambda *names: min(1.0, sum(w.get(x, 0.0) for x in names))
    ax, z = abs(c.x), c.z
    front, back = smooth(-0.05, -0.35, n.y), smooth(0.05, 0.35, n.y)
    if part == 'thigh': return g('thigh')
    if part == 'shin': return g('calf')
    if part == 'ua': return g('upperarm')
    if part == 'fa': return g('lowerarm')
    if part == 'glute': return g('pelvis', 'thigh') * back * band(0.76, 0.98, z)
    if part == 'chest': return g('spine_03', 'spine_02') * front * band(1.13, 1.36, z) * (1 - g('upperarm'))
    if part == 'abs': return g('spine_01', 'spine_02', 'spine_03', 'pelvis') * front * band(0.9, 1.16, z) * (1 - smooth(0.11, 0.14, ax))
    if part == 'obl': return g('spine_01', 'spine_02', 'pelvis') * smooth(0.45, 0.7, abs(n.x)) * band(0.92, 1.18, z)
    if part == 'lats': return g('spine_02', 'spine_03') * smooth(0.0, 0.25, n.y) * smooth(0.06, 0.09, ax) * band(1.02, 1.3, z) * (1 - g('upperarm'))
    if part == 'midback': return g('spine_03') * back * (1 - smooth(0.1, 0.13, ax)) * band(1.14, 1.4, z)
    if part == 'lowback': return g('spine_01', 'spine_02', 'pelvis') * back * (1 - smooth(0.1, 0.13, ax)) * band(0.95, 1.12, z)
    if part == 'traps': return g('neck_01', 'clavicle', 'spine_03') * smooth(-0.1, 0.2, n.y) * band(1.33, 1.5, z) * (1 - g('head'))
    if part == 'delt': return g('upperarm', 'clavicle') * smooth(0.13, 0.16, ax) * smooth(1.18, 1.24, z)
    return 0.0

ARM_KEYS = ('arm', 'hand', 'thumb', 'index', 'middle', 'ring', 'pinky')
def cloth_mask(w, c, n):
    armw = min(1.0, sum(v for k, v in w.items() if any(s in k for s in ARM_KEYS)))
    headw = min(1.0, w.get('head', 0.0) + w.get('neck_01', 0.0))
    return smooth(0.68, 0.71, c.z) * (1 - smooth(1.34, 1.37, c.z)) * (1 - armw) * (1 - headw)

def set_attr(name, values):
    me = body.data
    a = me.attributes.get(name) or me.attributes.new(name, 'FLOAT', 'POINT')
    a.data.foreach_set('value', values)
    me.update()

set_attr('mask_cloth', [cloth_mask(w, c, n) for w, c, n in VERTS])

# ---------------------------------------------------------------- materials
def mat(name, color, rough=0.5, metal=0.0, emit=None):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    try:
        m.use_nodes = True
    except Exception:
        pass
    p = m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value = (*color, 1)
    p.inputs['Roughness'].default_value = rough
    p.inputs['Metallic'].default_value = metal
    return m
METAL = mat('Metal', (0.42, 0.45, 0.5), 0.32, 0.75)
DARK = mat('Upholstery', (0.035, 0.04, 0.05), 0.55)
FRAME = mat('Frame', (0.09, 0.1, 0.12), 0.4, 0.5)
PLATE = mat('Plate', (0.06, 0.065, 0.075), 0.45, 0.2)
CABLE = mat('Cable', (0.6, 0.62, 0.66), 0.3, 0.8)
BAND = mat('Band', (0.15, 0.7, 0.45), 0.5)
FLOOR_M = mat('Floor', (0.03, 0.034, 0.042), 0.85)
# one body material: mannequin grey, dark sportswear and orange target muscles blended by the masks
def sock(node, ident, out=False):
    return next(s for s in (node.outputs if out else node.inputs) if s.identifier == ident)

BODY_MAT = bpy.data.materials.new('Body')
try:
    BODY_MAT.use_nodes = True
except Exception:
    pass
nt = BODY_MAT.node_tree
bsdf = nt.nodes.get('Principled BSDF')
def attr(name):
    a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_type = 'GEOMETRY'; a.attribute_name = name
    return a
a_cloth, a_mus = attr('mask_cloth'), attr('mask_muscle')
ramp = nt.nodes.new('ShaderNodeMapRange')
ramp.inputs['From Min'].default_value, ramp.inputs['From Max'].default_value = 0.3, 0.55
nt.links.new(a_mus.outputs['Fac'], ramp.inputs['Value'])
mix_cloth = nt.nodes.new('ShaderNodeMix'); mix_cloth.data_type = 'RGBA'
sock(mix_cloth, 'A_Color').default_value = (0.56, 0.58, 0.62, 1)
sock(mix_cloth, 'B_Color').default_value = (0.03, 0.034, 0.042, 1)
hem = nt.nodes.new('ShaderNodeMapRange')
hem.inputs['From Min'].default_value, hem.inputs['From Max'].default_value = 0.42, 0.58
nt.links.new(a_cloth.outputs['Fac'], hem.inputs['Value'])
nt.links.new(hem.outputs['Result'], sock(mix_cloth, 'Factor_Float'))
mix_mus = nt.nodes.new('ShaderNodeMix'); mix_mus.data_type = 'RGBA'
nt.links.new(sock(mix_cloth, 'Result_Color', True), sock(mix_mus, 'A_Color'))
sock(mix_mus, 'B_Color').default_value = (1.0, 0.16, 0.05, 1)
nt.links.new(ramp.outputs['Result'], sock(mix_mus, 'Factor_Float'))
nt.links.new(sock(mix_mus, 'Result_Color', True), bsdf.inputs['Base Color'])
mix_r = nt.nodes.new('ShaderNodeMix'); mix_r.data_type = 'FLOAT'
sock(mix_r, 'A_Float').default_value, sock(mix_r, 'B_Float').default_value = 0.42, 0.75
nt.links.new(hem.outputs['Result'], sock(mix_r, 'Factor_Float'))
nt.links.new(sock(mix_r, 'Result_Float', True), bsdf.inputs['Roughness'])
body.data.materials.clear()
body.data.materials.append(BODY_MAT)

def highlight(parts):
    set_attr('mask_muscle', [min(1.0, sum(part_mask(p, w, c, n) for p in parts)) for w, c, n in VERTS])

# ---------------------------------------------------------------- 2D -> 3D mapping
class Frame:
    def __init__(self, pose):
        self.side = pose['view'] == 'side'
        self.pose = pose
        self.J = {k: Vector(v) for k, v in pose['joints'].items()}
        t = math.radians(pose['t'])
        td = Vector((math.cos(t), math.sin(t)))
        self.pf = Vector((-td.y, td.x))          # 2D "front of the torso" direction
        self.depth = {}
        if not self.side:
            self._front_depths()

    def map(self, p, depth=0.0):
        """2D point -> world. Side view: the person faces -Y (2D +x), lateral is X.
        Front view: the person faces -Y toward the camera, 2D x is X, depth (toward camera) is -Y."""
        x, y = p
        if self.side:
            return Vector((0.0, -(x - CX) * S, (FLOOR - y) * S))
        return Vector(((x - CX) * S, -depth * S, (FLOOR - y) * S))

    def mapd(self, d):
        x, y = d
        return Vector((0.0, -x, -y)) if self.side else Vector((x, 0.0, -y))

    def _front_depths(self):
        # foreshortened segments get depth toward the camera (front view only)
        J, sc = self.J, self.pose['sc']
        def dz(a, b, L):
            d = (J[b] - J[a]).length
            return math.sqrt(max(0.0, L * L - d * d))
        D = self.depth
        D['P'] = 0.0
        D['N'] = D['S'] = D['H'] = dz('P', 'N', MODEL['torso'])
        for i in '12':
            D['S' + i] = D['S']
            D['E' + i] = D['S'] + dz('S' + i, 'E' + i, MODEL['ua'])
            D['W' + i] = D['E' + i] + dz('E' + i, 'W' + i, MODEL['fa'])
            D['P' + i] = 0.0
            D['K' + i] = dz('P' + i, 'K' + i, MODEL['th'])
            D['A' + i] = D['K' + i] + dz('K' + i, 'A' + i, MODEL['sh'])
            D['T' + i] = D['A' + i] + dz('A' + i, 'T' + i, MODEL['foot'])

    def joint(self, name, lateral=0.0):
        p = self.map(self.J[name], self.depth.get(name, 0.0))
        if self.side:
            p.x = lateral
        return p

# ---------------------------------------------------------------- posing
def reset_pose():
    for pb in rig.pose.bones:
        pb.matrix_basis = Matrix.Identity(4)
    rig.matrix_world = Matrix.Identity(4)
    bpy.context.view_layer.update()

def world_head(name):
    return rig.matrix_world @ rig.pose.bones[name].head

def world_tail(name):
    return rig.matrix_world @ rig.pose.bones[name].tail

def aim(name, direction):
    """Rotate a pose bone (minimal rotation) so it points along a world direction."""
    if direction.length < 1e-6:
        return
    pb = rig.pose.bones[name]
    bpy.context.view_layer.update()
    m = rig.matrix_world @ pb.matrix
    cur = (m.to_3x3() @ Vector((0, 1, 0))).normalized()
    q = cur.rotation_difference(direction.normalized())
    loc = m.to_translation()
    new = Matrix.Translation(loc) @ q.to_matrix().to_4x4() @ m.to_3x3().normalized().to_4x4()
    pb.matrix = rig.matrix_world.inverted() @ new
    bpy.context.view_layer.update()

def two_bone(root, target, a, b, pole):
    """Elbow/knee position for a 2-bone chain of lengths a, b bending toward the pole point."""
    d = target - root
    dist = max(min(d.length, a + b - 1e-4), abs(a - b) + 1e-4)
    u = d.normalized()
    v = (pole - root) - u * (pole - root).dot(u)
    if v.length < 1e-6:
        v = u.orthogonal()
    v.normalize()
    cos_a = (a * a + dist * dist - b * b) / (2 * a * dist)
    sin_a = math.sqrt(max(0.0, 1 - cos_a * cos_a))
    return root + (u * cos_a + v * sin_a) * a

def curl_fingers(amount=1.0):
    for pb in rig.pose.bones:
        n = pb.name
        if any(k in n for k in ('index', 'middle', 'ring', 'pinky')):
            pb.rotation_mode = 'XYZ'
            pb.rotation_euler = (math.radians(55 * amount), 0, 0)
        elif 'thumb' in n and not n.startswith('thumb_01'):
            pb.rotation_mode = 'XYZ'
            pb.rotation_euler = (math.radians(25 * amount), 0, 0)

def pose_figure(F):
    reset_pose()
    pose, J = F.pose, F.J
    # --- spine along the 2D torso curve (quadratic bezier P -> N, bulging by sp)
    P2, N2 = J['P'], J['N']
    mid = (P2 + N2) / 2
    C2 = mid - F.pf * pose['sp']
    def bez(u):
        return P2 * (1 - u) ** 2 + C2 * 2 * (1 - u) * u + N2 * u * u
    dN = F.depth.get('N', 0.0)
    def bez3(u):
        return F.map(bez(u), dN * u)
    for bone, (u0, u1) in (('pelvis', (0.0, 0.18)), ('spine_01', (0.18, 0.4)), ('spine_02', (0.4, 0.62)), ('spine_03', (0.62, 1.0))):
        aim(bone, bez3(u1) - bez3(u0))
    head_dir = F.map(J['H'], F.depth.get('H', 0.0)) - F.map(J['N'], dN)
    aim('neck_01', head_dir)
    aim('head', head_dir)
    # --- move the body so the hip centre sits on the 2D pelvis point
    hips = (world_head('thigh_l') + world_head('thigh_r')) / 2
    rig.location = F.joint('P') - hips
    bpy.context.view_layer.update()
    # --- legs and arms: 2-bone IK toward the 2D ankle / wrist, bending toward the 2D knee / elbow
    for i in '12':
        s = SIDE_FOR[i]
        hip = world_head('thigh_' + s)
        lat = hip.x
        knee = F.joint('K' + i, lat)
        ankle = F.joint('A' + i, lat)
        toe = F.joint('T' + i, lat)
        k = two_bone(hip, ankle, B['thigh_' + s].length, B['calf_' + s].length, knee)
        aim('thigh_' + s, k - hip)
        aim('calf_' + s, ankle - k)
        fd = toe - ankle
        if fd.length > 1e-6:
            fd.normalize()
            side_axis = Vector((1, 0, 0)) if F.side else fd.cross(Vector((0, 0, 1))).normalized()
            fd = Quaternion(side_axis, FOOT_TILT) @ fd if F.side else (fd + Vector((0, 0, -math.tan(FOOT_TILT)))).normalized()
            aim('foot_' + s, fd)

        sh = world_head('upperarm_' + s)
        lat = sh.x
        elbow = F.joint('E' + i, lat)
        wrist = F.joint('W' + i, lat)
        e = two_bone(sh, wrist, B['upperarm_' + s].length, B['lowerarm_' + s].length, elbow)
        aim('upperarm_' + s, e - sh)
        aim('lowerarm_' + s, wrist - e)
    curl_fingers(0.9)
    bpy.context.view_layer.update()

def rig_joints(F):
    """3D positions of the 2D joint names, read from the posed body."""
    r = {}
    for i, s in SIDE_FOR.items():
        r['S' + i] = world_head('upperarm_' + s)
        r['E' + i] = world_head('lowerarm_' + s)
        r['W' + i] = world_head('hand_' + s) + (world_tail('hand_' + s) - world_head('hand_' + s)).normalized() * 0.06
        r['P' + i] = world_head('thigh_' + s)
        r['K' + i] = world_head('calf_' + s)
        r['A' + i] = world_head('foot_' + s)
        r['T' + i] = world_tail('ball_' + s)
    r['S'] = (r['S1'] + r['S2']) / 2
    r['P'] = (r['P1'] + r['P2']) / 2
    r['N'] = world_head('neck_01')
    r['H'] = world_head('head') + (world_tail('head') - world_head('head')) * 0.45
    return r

# ---------------------------------------------------------------- props
# exercises done hanging from a pull-up bar: the 2D bar end becomes a full-width bar
HANG_BAR = {'pull-up', 'chin-up', 'negative-pull-up', 'scapular-pull-up', 'dead-hang', 'hanging-leg-raise', 'hanging-knee-raise', 'toes-to-bar'}
def dip_bars(R):
    """Parallel dip bars under both hands, running front to back, on posts to the floor."""
    for i in ('1', '2'):
        h = R['W' + i].copy()
        h.z -= 0.035
        a, b = h + Vector((0, -0.38, 0)), h + Vector((0, 0.32, 0))
        cyl(a, b, 0.022, METAL, 'dip bar')
        for e in (a, b):
            cyl(e, Vector((e.x, e.y, 0.0)), 0.024, FRAME, 'dip post')

def lay_down(F):
    """Front-view poses drawn from above (lying on a bench): tip the body and props onto their back,
    the head toward +Y, with the bench top at bench height and legs under it. Returns the move applied."""
    pivot = F.map(F.J['P'])
    rot = Matrix.Translation(pivot) @ Matrix.Rotation(-math.pi / 2, 4, 'X') @ Matrix.Translation(-pivot)
    objs = [rig] + PROPS
    for o in objs:
        o.matrix_world = rot @ o.matrix_world
    bpy.context.view_layer.update()
    bench = PROPS[0]
    pts = [bench.matrix_world @ Vector(c) for c in bench.bound_box]
    dz = 0.40 - min(p.z for p in pts)
    for o in objs:
        o.location.z += dz
    bpy.context.view_layer.update()
    xs, ys = [p.x for p in pts], [p.y for p in pts]
    top = 0.40
    for x in (min(xs) + 0.05, max(xs) - 0.05):
        for y in (min(ys) + 0.12, max(ys) - 0.12):
            cyl((x, y, top), (x, y, 0.0), 0.02, FRAME, 'bench leg')
    return Matrix.Translation((0, 0, dz)) @ rot

PROPS = []
def add(obj, material):
    obj.data.materials.clear()
    obj.data.materials.append(material)
    for p in obj.data.polygons:
        p.use_smooth = True
    PROPS.append(obj)
    return obj

def box(center, size, material, name='box', bevel=0.012):
    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.mesh.primitive_cube_add(size=1, location=center)
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)   # keep the position: pads rotate around their own centre
    if bevel:
        m = o.modifiers.new('bevel', 'BEVEL'); m.width = bevel; m.segments = 3
    return add(o, material)

def cyl(a, b, radius, material, name='cyl', verts=32):
    a, b = Vector(a), Vector(b)
    d = b - a
    if d.length < 1e-5:
        d = Vector((0, 0, 1e-4))
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=d.length, location=(a + b) / 2)
    o = bpy.context.active_object
    o.name = name
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d.normalized())
    return add(o, material)

def sphere(center, radius, material):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=radius, location=center, segments=32, ring_count=16)
    return add(bpy.context.active_object, material)

def lateral(F):
    return Vector((1, 0, 0))

def build_props(F, pose, R, ex_id=''):
    for o in PROPS:
        bpy.data.objects.remove(o, do_unlink=True)
    PROPS.clear()
    J2 = F.J
    def P(pr, key):
        """3D point of a prop coordinate; follows the 3D body when it was attached to a joint."""
        p2 = Vector(pr[key])
        j = pr.get('refs', {}).get(key)
        base = F.map(p2, F.depth.get(j, 0.0) if j else 0.0)
        if j and j in R and j in J2:
            base = base + (R[j] - F.joint(j, 0.0 if F.side else 0.0))
            if F.side and j[-1] not in '12' and j not in ('W1', 'W2'):
                base.x = R[j].x
        return base
    X = Vector((1, 0, 0))
    W = 0.34    # lateral width of benches, seats, pads
    for pr in pose['props']:
        k = pr['k']
        if k == 'bench':
            x0, y0, w = pr['x'], pr['y'], pr['w']
            top = F.map(((x0 + x0 + w) / 2, y0 + 3.5))
            box(top, (W, w * S, 7 * S), DARK, 'bench pad', 0.02) if F.side else box(top, (w * S, W, 7 * S), DARK, 'bench pad', 0.02)
            for xx in (x0 + 7, x0 + w - 7):
                for lx in (-W / 2 + 0.04, W / 2 - 0.04):
                    a, b = F.map((xx, y0 + 4)), F.map((xx, FLOOR))
                    if F.side: a.x = b.x = lx
                    else: a.y = b.y = lx
                    cyl(a, b, 0.018, FRAME)
        elif k == 'rect':
            if pr.get('at'):
                c = P(pr, 'at'); w2, h2 = pr['w'], pr['h']
            else:
                x0, y0, w2, h2 = pr['x'], pr['y'], pr['w'], pr['h']
                c = F.map((x0 + w2 / 2, y0 + h2 / 2))
            frame = pr.get('c') == 'p2'
            depth = 0.42 if frame else W
            if F.side:
                box(c, (depth, w2 * S, h2 * S), FRAME if frame and h2 > 60 else DARK, 'rect')
            else:
                c.y += 0.12 if frame else 0.0
                box(c, (w2 * S, depth if not frame else 0.08, h2 * S), FRAME if frame and h2 > 100 else DARK, 'rect')
        elif k == 'mat':
            c = F.map((pr['x'] + pr['w'] / 2, FLOOR - 1))
            box(c, (0.7, pr['w'] * S, 0.012) if F.side else (pr['w'] * S, 0.7, 0.012), mat('Mat', (0.05, 0.06, 0.08), 0.8), 'mat', 0.004)
        elif k in ('pad', 'line'):
            a, b = P(pr, 'a'), P(pr, 'b')
            r = (pr.get('w', 8 if k == 'pad' else 3) / 2) * S
            if k == 'pad':
                # upholstered pad: a box along a->b, wide laterally
                d = b - a
                if d.length < 1e-4: continue
                c = (a + b) / 2
                o = box(c, (W if F.side else r * 2, d.length + r * 2, r * 2) if F.side else (r * 2, r * 2, d.length + r * 2), DARK, 'pad', 0.02)
                o.rotation_mode = 'XYZ'
                if F.side:
                    o.rotation_euler = (math.atan2(d.z, d.y), 0, 0)          # local Y along a->b, turned about the lateral axis
                else:
                    o.rotation_euler = (0, math.atan2(d.x, d.z), 0)          # local Z along a->b, turned about the depth axis
            else:
                lat = 0.0 if not F.side else (0.0 if pr.get('refs', {}).get('a') else 0.26)
                if not F.side and not pr.get('refs', {}).get('a'):
                    a.y = b.y = 0.32
                if F.side: a.x = b.x = lat if not pr.get('refs', {}).get('a') else a.x
                cyl(a, b, max(r, 0.014), FRAME, 'post')
        elif k == 'circ' and pr.get('refs', {}).get('at') in ('W1', 'W2') and pr.get('r', 6) < 5:
            c = P(pr, 'at')
            if F.side: c.x = 0.0
            half = 0.55 if 'pulldown' in ex_id else 0.12
            cyl(c - X * half, c + X * half, 0.016, METAL if half > 0.2 else DARK, 'bar' if half > 0.2 else 'rope')
        elif k == 'circ':
            c = P(pr, 'at'); r = pr.get('r', 6) * S
            if F.side and ex_id.split('@')[0] in HANG_BAR:
                cyl(c - X * 0.6, c + X * 0.6, 0.017, METAL, 'pull-up bar')     # the bar the hands hang from
            elif F.side: cyl(c - X * 0.17, c + X * 0.17, r, DARK, 'roller')
            else: cyl(c + Vector((0, -0.1, 0)), c + Vector((0, 0.1, 0)), r, DARK, 'roller')
        elif k == 'stack':
            x0, y0, h2 = pr['x'], pr['y'], pr['h']
            c = F.map((x0 + 8, y0 + h2 / 2))
            if F.side: c.x = 0.28
            else: c.y = 0.45
            box(c, (0.3, 16 * S, h2 * S) if F.side else (16 * S, 0.3, h2 * S), FRAME, 'stack')
        elif k == 'bar':
            c = P(pr, 'at'); r = pr.get('r', 17) * S
            if F.side:
                c.x = 0.0
                half = 1.05 if r > 0.12 else 0.6
                cyl(c - X * half, c + X * half, 0.014, METAL, 'bar')
                for sgn in (-1, 1):
                    cyl(c + X * sgn * (half - 0.32), c + X * sgn * (half - 0.26), r, PLATE, 'plate')
                    cyl(c + X * sgn * (half - 0.34), c + X * sgn * (half - 0.32), 0.03, METAL, 'collar')
        elif k == 'barF':
            a, b = P(pr, 'a'), P(pr, 'b')
            c = (a + b) / 2
            half = pr.get('hw', 62) * S
            cyl(c - X * half, c + X * half, 0.014, METAL, 'bar')
            for sgn in (-1, 1):
                cyl(c + X * sgn * (half - 0.06), c + X * sgn * (half - 0.0), 17 * S, PLATE, 'plate')
        elif k in ('db', 'kb', 'handle', 'wheel'):
            j = pr.get('refs', {}).get('at')
            pts = [P(pr, 'at')]
            if F.side and j in ('W1', 'W2'):
                pts = [R['W1'], R['W2']]              # side view: one at each hand
            for c in pts:
                if k == 'db':
                    ax = X * 0.075
                    cyl(c - ax, c + ax, 0.016, METAL, 'db handle')
                    for sgn in (-1, 1):
                        cyl(c + ax * sgn, c + ax * sgn * 1.9, 0.05, PLATE, 'db head', 8)
                elif k == 'kb':
                    c2 = Vector((0, c.y, c.z)) if F.side else c
                    sphere(c2 + Vector((0, 0, -0.12)), 0.1, PLATE)
                    cyl(c2 - X * 0.06, c2 + X * 0.06, 0.014, PLATE, 'kb handle')
                elif k == 'handle':
                    cyl(c - X * 0.06, c + X * 0.06, 0.017, DARK, 'handle')
                elif k == 'wheel':
                    c2 = Vector((0, c.y, c.z)) if F.side else c
                    cyl(c2 - X * 0.04, c2 + X * 0.04, pr.get('r', 9) * S, DARK, 'wheel')
                    cyl(c2 - X * 0.16, c2 + X * 0.16, 0.012, METAL, 'axle')
        elif k == 'cable':
            a, b = P(pr, 'from'), P(pr, 'to')
            if F.side: a.x = b.x
            cyl(a, b, 0.004, CABLE, 'cable', 8)
            cyl(a - X * 0.03, a + X * 0.03, 0.035, FRAME, 'pulley')
        elif k == 'band':
            a, b = P(pr, 'a'), P(pr, 'b')
            cyl(a, b, 0.008, BAND, 'band', 8)

# ---------------------------------------------------------------- scene: floor, lights, camera
scene = bpy.context.scene
# EEVEE needs `--gpu-backend opengl` on this machine (the default Vulkan backend hangs in background mode)
if ENGINE == 'cycles':
    scene.render.engine = 'CYCLES'
    scene.cycles.device = 'CPU'
    scene.cycles.samples = 96
    scene.cycles.use_denoising = True
else:
    scene.render.engine = 'BLENDER_EEVEE'
scene.render.resolution_x = SIZE
scene.render.resolution_y = SIZE * 3 // 4
scene.render.film_transparent = False
scene.view_settings.view_transform = 'AgX'
try:
    scene.view_settings.look = 'AgX - Medium High Contrast'
except Exception:
    pass
try:
    scene.eevee.taa_render_samples = 64
    scene.eevee.use_shadows = True
except Exception:
    pass
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.quality = 84
world = bpy.data.worlds.get('World') or bpy.data.worlds.new('World')
scene.world = world
try:
    world.use_nodes = True
except Exception:
    pass
world.node_tree.nodes['Background'].inputs['Color'].default_value = (0.008, 0.009, 0.013, 1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value = 1.0

bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, 0))
floor = bpy.context.active_object
floor.data.materials.append(FLOOR_M)

def light(name, kind, loc, energy, size, color=(1, 1, 1)):
    d = bpy.data.lights.new(name, kind)
    d.energy = energy
    d.color = color
    if kind == 'AREA':
        d.size = size
    o = bpy.data.objects.new(name, d)
    scene.collection.objects.link(o)
    o.location = loc
    return o

def look_at(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()

cam_data = bpy.data.cameras.new('Camera')
cam_data.type = 'ORTHO'
cam = bpy.data.objects.new('Camera', cam_data)
scene.collection.objects.link(cam)
scene.camera = cam
key = light('Key', 'AREA', (0, 0, 0), 900, 3.0, (1.0, 0.97, 0.93))
fill = light('Fill', 'AREA', (0, 0, 0), 250, 4.0, (0.85, 0.9, 1.0))
rim = light('Rim', 'AREA', (0, 0, 0), 700, 2.0, (0.9, 0.95, 1.0))

POSE_BACK = False
BACK_PARTS = {'midback', 'lats', 'lowback', 'traps'}
FRONT_PARTS = {'chest', 'abs'}
# back muscles, but the movement happens in front of the body: always film from the front
FRONT_CAM = {'wu-pull-apart'}
def place_camera(F, vb, parts=(), moved=None):
    cx, cy = vb[0] + vb[2] / 2, vb[1] + vb[3] / 2
    target = F.map((cx, cy))
    if moved is not None:
        # lying on a bench: seen from above, past the feet, so the arms read left and right
        target = moved @ target
        direction = Vector((-0.32, -0.62, 0.72)).normalized()
    elif F.side:
        yaw = math.radians(22)          # from the near side, turned a little toward the front
        direction = Vector((-math.cos(yaw), -math.sin(yaw), 0.12)).normalized()
    else:
        yaw = math.radians(18)
        behind = (set(parts) & BACK_PARTS or 'delt' in parts and not set(parts) & FRONT_PARTS and POSE_BACK) and not set(parts) & FRONT_PARTS
        sgn = 1 if behind else -1
        direction = Vector((-math.sin(yaw), sgn * math.cos(yaw), 0.1)).normalized()
    cam.location = target + direction * 12
    look_at(cam, target)
    # fit the 2D frame's width, or its height when it is tall (the image is 4:3)
    cam_data.ortho_scale = max(vb[2] * 0.88, vb[3] * 4 / 3 * 0.84) * S
    cam_data.clip_end = 40
    # lights relative to the camera
    right = direction.cross(Vector((0, 0, 1))).normalized()
    key.location = target + direction * 4 + right * -3 + Vector((0, 0, 3.5)); look_at(key, target)
    fill.location = target + direction * 5 + right * 4 + Vector((0, 0, 1)); look_at(fill, target)
    rim.location = target - direction * 4 + right * 1.5 + Vector((0, 0, 3)); look_at(rim, target)

# ---------------------------------------------------------------- render loop
ids = [i for i in POSES if ONLY is None or i in ONLY or i.split('@')[0] in ONLY]
print(f'Rendering {len(ids)} exercises at {SIZE}px into {OUT}')
for ex_id in ids:
    data = POSES[ex_id]
    highlight(data['highlight'])
    floor.hide_render = data['s'].get('nofloor', False)
    for which in WHICH:
        if which not in data: continue
        pose = data[which]
        F = Frame(pose)
        pose_figure(F)
        log(ex_id, which, 'posed')
        R = rig_joints(F)
        build_props(F, pose, R, ex_id)
        if ex_id.split('@')[0] == 'dips':
            for o in PROPS: bpy.data.objects.remove(o, do_unlink=True)
            PROPS.clear()
            dip_bars(R)
        moved = lay_down(F) if data['s'].get('nofloor') and not F.side else None
        floor.hide_render = data['s'].get('nofloor', False) and moved is None
        log(ex_id, which, 'props built')
        if os.environ.get('DEBUG_PROPS'):
            for o in PROPS: log('  prop', o.name, tuple(round(v, 2) for v in o.location), tuple(round(v, 2) for v in o.dimensions))
        POSE_BACK = 'reverse' in ex_id or 'rear' in data['name'].lower()
        place_camera(F, data['s']['vb'], () if ex_id in FRONT_CAM else data['highlight'], moved)
        scene.render.filepath = os.path.join(OUT, f"{ex_id.replace('@', '--')}-{which}.webp")
        bpy.ops.render.render(write_still=True)
        log('RENDERED', scene.render.filepath)
