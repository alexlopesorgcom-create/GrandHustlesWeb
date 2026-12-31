"""Platós: atelier de día y salón de noche; render."""

import bpy, math, os, time, numpy as np
from mathutils import Vector
from core import *
import mats


def aim(o, look):
    o.rotation_euler = (Vector(look) - o.location).to_track_quat('-Z', 'Y').to_euler()


def area(loc, look, size, power, color=(1, 1, 1), spread=None):
    l = bpy.data.lights.new('a', 'AREA')
    l.shape = 'RECTANGLE'
    l.size, l.size_y = size
    l.energy = power
    l.color = color
    if spread:
        l.spread = spread
    o = bpy.data.objects.new('a', l)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    aim(o, look)
    return o


def sun(direction, power, angle, color):
    l = bpy.data.lights.new('s', 'SUN')
    l.energy = power
    l.angle = angle
    l.color = color
    o = bpy.data.objects.new('s', l)
    bpy.context.scene.collection.objects.link(o)
    o.rotation_euler = Vector(direction).to_track_quat('-Z', 'Y').to_euler()
    return o


def spot(loc, look, power, size, blend=0.6, color=(1, 1, 1), radius=0.15):
    l = bpy.data.lights.new('sp', 'SPOT')
    l.energy = power
    l.spot_size = size
    l.spot_blend = blend
    l.color = color
    l.shadow_soft_size = radius
    o = bpy.data.objects.new('sp', l)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    aim(o, look)
    return o


def world(color, strength):
    s = bpy.context.scene
    w = bpy.data.worlds.new('w')
    s.world = w
    w.use_nodes = True
    b = w.node_tree.nodes['Background']
    b.inputs[0].default_value = (*color, 1)
    b.inputs[1].default_value = strength


def camera(loc, look, lens=85, fstop=None, focus=None, shift=(0, 0)):
    s = bpy.context.scene
    c = bpy.data.cameras.new('c')
    o = bpy.data.objects.new('c', c)
    s.collection.objects.link(o)
    s.camera = o
    o.location = loc
    aim(o, look)
    c.lens = lens
    c.shift_x, c.shift_y = shift
    if fstop:
        c.dof.use_dof = True
        c.dof.aperture_fstop = fstop
        c.dof.focus_distance = (Vector(focus or look) - Vector(loc)).length
    return o


def cyc(color='#f3e3ca', y=2.1, bump=0.06, mat=None):
    prof = (
        [(-8, 0)]
        + [(y + 1.3 * math.sin(a), 1.3 - 1.3 * math.cos(a)) for a in np.linspace(0, math.pi / 2, 28)]
        + [(y + 1.3, 7)]
    )
    P = np.array([[[x, p[0], p[1]] for x in (-9, 0, 9)] for p in prof], float)
    return grid_mesh('cyc', P, closed_u=False, mat=mat or mats.plaster('wall', color, 0.9, bump, 3))


def box(name, c, s, mat):
    from pieces import raw_mesh

    c = np.array(c, float)
    s = np.array(s, float) / 2
    V = np.array([[i, j, k] for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)], float) * s + c
    F = np.array([[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]])
    return raw_mesh(name, V, F, mat, False)


def gobo(mat):
    """Ventana de atelier: proyecta su sombra, invisible a cámara."""
    o = []
    x = -3.6
    # plano perpendicular al sol: barrotes
    return o


def atelier(power=1.0):
    cyc()
    area((-3.4, -2.6, 2.7), (0, 0, 0.8), (1.5, 2.4), 300 * power, (1, 0.95, 0.88))
    area((3.8, -1.6, 1.9), (0, 0, 0.8), (2, 3), 46 * power, (0.93, 0.96, 1))
    area((2.0, 2.4, 2.9), (0, 0.2, 1.0), (0.9, 1.6), 90 * power, (1, 0.93, 0.83))
    world((0.93, 0.89, 0.83), 0.34)
    # luz de ventana sobre el muro
    d = Vector((1.0, 0.95, -0.62))
    d.normalize()
    sun(d, 2.3 * power, math.radians(1.1), (1, 0.90, 0.74))
    m = mats.plaster('g', '#000000')
    up = Vector((0, 0, 1))
    r = d.cross(up).normalized()
    u = r.cross(d).normalized()
    c = Vector((1.55, 3.4, 1.75)) - d * 5.2

    def bar(a, b, w, h):
        cc = c + r * a + u * b
        V = [cc + r * i * w / 2 + u * j * h / 2 for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        from pieces import raw_mesh

        o = raw_mesh('gobo', np.array([list(v) for v in V]), np.array([[0, 1, 2, 3]]), m, False)
        o.visible_camera = False
        o.visible_diffuse = False
        o.visible_glossy = False

    W, H = 1.15, 2.3
    bar(-W / 2 - 6, 0, 12, 30)
    bar(W / 2 + 6, 0, 12, 30)
    bar(0, H / 2 + 6, 12, 12)
    bar(0, -H / 2 - 6, 12, 12)
    bar(0, 0, 0.045, H)
    for k in (-1, 0, 1):
        bar(0, k * H / 4, W, 0.04)


def setup(w, h, spp=32, thr=0.03, look='AgX - Medium High Contrast', exposure=0.62, trans=24, vidrio=False):
    s = bpy.context.scene
    r = s.render
    r.resolution_x, r.resolution_y = w, h
    r.resolution_percentage = 100
    c = s.cycles
    c.samples = spp
    c.use_adaptive_sampling = True
    c.adaptive_threshold = thr
    c.use_denoising = True
    c.denoiser = 'OPENIMAGEDENOISE'
    c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
    c.transparent_max_bounces = trans
    c.max_bounces = 7
    c.diffuse_bounces = 3
    c.glossy_bounces = 3
    c.transmission_bounces = 4
    c.sample_clamp_indirect = 4
    c.caustics_reflective = False
    c.caustics_refractive = False
    if vidrio:
        c.max_bounces = 16
        c.transmission_bounces = 16
        c.glossy_bounces = 6
    vt = os.environ.get('VT', 'AgX')
    s.view_settings.view_transform = vt
    s.view_settings.look = os.environ.get('LK', look) if vt == 'AgX' else 'None'
    s.view_settings.exposure = float(os.environ.get('EX', exposure))
    r.use_persistent_data = True
    r.image_settings.file_format = 'PNG'


def shoot(fn):
    r = bpy.context.scene.render
    r.filepath = os.path.abspath(fn)
    t = time.time()
    bpy.ops.render.render(write_still=True)
    print('RENDER', fn, round(time.time() - t, 1), flush=True)
