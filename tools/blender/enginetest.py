# Times a tiny render with the engine given after "--" (BLENDER_EEVEE or CYCLES).
import bpy, sys, time, os
eng = sys.argv[sys.argv.index('--') + 1]
s = bpy.context.scene
s.render.engine = eng
s.render.resolution_x, s.render.resolution_y = 320, 240
if eng == 'CYCLES':
    s.cycles.device = 'CPU'
    s.cycles.samples = 16
s.render.filepath = os.path.join(os.path.dirname(__file__), '..', '..', '.claude', 'test', 'enginetest-' + eng + '.png')
t = time.time()
bpy.ops.render.render(write_still=True)
print('ENGINE', eng, 'seconds', round(time.time() - t, 1), flush=True)
