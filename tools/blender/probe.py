# Probe: create an MPFB human with the game-engine rig and print its bones.
# blender -b --factory-startup? no: run with the user's prefs so the MPFB extension is enabled:
#   blender -b -P tools/blender/probe.py
import bpy, sys, addon_utils

mods = [m.__name__ for m in addon_utils.modules() if 'mpfb' in m.__name__]
print('MPFB modules:', mods)
ns = mods[0] if mods else 'bl_ext.blender_org.mpfb'
HumanService = __import__(ns + '.services.humanservice', fromlist=['HumanService']).HumanService
TargetService = __import__(ns + '.services.targetservice', fromlist=['TargetService']).TargetService

for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)

macro = TargetService.get_default_macro_info_dict()
print('macro defaults:', macro)
macro['muscle'] = 0.7
basemesh = HumanService.create_human(macro_detail_dict=macro)
rig = HumanService.add_builtin_rig(basemesh, 'game_engine')
print('basemesh', basemesh.name, 'dims', tuple(round(d, 3) for d in basemesh.dimensions), 'verts', len(basemesh.data.vertices))
print('rig', rig.name, 'loc', tuple(rig.location), 'rot', tuple(rig.rotation_euler))
print('modifiers', [(m.name, m.type) for m in basemesh.modifiers])
for b in rig.data.bones:
    if any(k in b.name for k in ('thumb', 'index', 'middle', 'ring', 'pinky')):
        continue
    h = rig.matrix_world @ b.head_local
    t = rig.matrix_world @ b.tail_local
    print(f'BONE {b.name:12s} parent={b.parent.name if b.parent else None!s:12s} len={b.length:.3f} head=({h.x:.3f},{h.y:.3f},{h.z:.3f}) tail=({t.x:.3f},{t.y:.3f},{t.z:.3f})')
print('engines', [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items])
print('vgroups sample', [g.name for g in basemesh.vertex_groups][:40])
