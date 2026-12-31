"""La vuelta: vestido con capa girando en el salón a oscuras. python night.py frame w h spp [hq] [vista]"""

import sys

sys.path.insert(0, '.')
import comp
from gowns import *
from studio import *


def gown(hq, c='#f9ead0'):
    rng = np.random.default_rng(734)
    zl = waist_line('basque')
    base('#cbbfae')
    _, P = falda_tul(c, rng, zl, R=0.72, layers=5, alpha=0.22, glit=0.16, glit_color='#ffe6b4', hq=hq)
    _, B = corpino(c, 'sweetheart', zl, hq)
    L = '#fff0d6'
    encaje_corpino(B, tex('bodice'), L, trans=0.04, glit=0.05)
    cenefa(P, tex('hem'), L, W=1.2, H=0.66, glit=0.05)
    cenefa(P, tex('hem'), L, W=0.85, H=0.40, flip=True, glit=0.05, repeats=2, rot=0.37)
    drapeado(c, rng, hq)
    capa(c, rng, P, alpha=0.15, hq=hq, train=0.62, glit=0.05, lace_img=tex('hem'), lace_color=L)
    lazada(c, zl)


def bokeh(rng, n=150, front=False, alto=False):
    pts = []
    col = []
    m = [
        mats.emit(f'b{i}', c, s)
        for i, (c, s) in enumerate((('#ffcf8a', 60), ('#ffb765', 42), ('#ffe3b8', 80), ('#ff9f4d', 30)))
    ]
    groups = {i: [] for i in range(4)}
    # candelabros suspendidos: anillos de velas al fondo
    for cx, cy, cz, R, k in (
        ((-3.3, 6.5, 2.35, 0.80, 18), (3.5, 8.0, 2.65, 0.95, 20))
        + (() if alto else ((0.4, 13, 3.0, 1.2, 22),))
        + ((-6.4, 11.5, 3.0, 1.0, 18), (7.4, 12.5, 3.05, 1.1, 18))
    ):
        for ring, (rr, dz) in enumerate(((1, 0), (0.6, 0.38), (0.28, 0.7))):
            for a in np.linspace(0, TAU, int(k * rr) + 4, endpoint=False):
                groups[rng.integers(0, 3)].append([cx + R * rr * math.cos(a), cy + R * rr * math.sin(a), cz + dz])
    if alto:  # versión vertical: más candelabros hacia el techo
        r2 = np.random.default_rng(12)
        for cx, cy, cz, R, k in (
            (-1.75, 11, 4.55, 0.80, 18),
            (2.15, 9.4, 4.70, 0.62, 16),
            (-0.10, 13.0, 6.10, 0.90, 20),
        ):
            for ring, (rr, dz) in enumerate(((1, 0), (0.6, 0.34), (0.28, 0.62))):
                for a in np.linspace(0, TAU, int(k * rr) + 4, endpoint=False):
                    groups[r2.integers(0, 3)].append([cx + R * rr * math.cos(a), cy + R * rr * math.sin(a), cz + dz])
    # velas bajas en las mesas
    for _ in range(90):
        x = rng.uniform(-9, 9)
        y = rng.uniform(6.5, 14)
        groups[rng.integers(0, 4)].append([x, y, rng.uniform(0.75, 1.15)])
    for i in range(4):
        if groups[i]:
            perlas(groups[i], 0.016, m[i], rng, f'bok{i}')


def set_night():
    world((0.012, 0.010, 0.009), 1.0)
    fl = bpy.data.materials.new('piso')
    fl.use_nodes = True
    p = fl.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (0.012, 0.0095, 0.008, 1)
    p.inputs['Roughness'].default_value = 0.17
    p.inputs['Specular IOR Level'].default_value = 0.6
    grid_mesh('piso', np.array([[[x, y, 0] for x in (-20, 20)] for y in (-12, 24)], float), closed_u=False, mat=fl)
    # telón y arcos apenas insinuados
    dk = mats.plaster('muro', '#3a2a1f', 0.9, 0.1, 2)
    for k in range(-3, 4):
        x = k * 3.1
        w = 2.2
        for sx in (-1, 1):
            box('pil', (x + sx * w / 2 + sx * 0.2, 15.5, 2.0), (0.42, 0.5, 4.0), dk)
        a = np.linspace(0, math.pi, 40)
        r1, r2 = w / 2, w / 2 + 0.42
        P = np.array(
            [[[x + r * math.cos(t), 15.25, 4.0 + r * math.sin(t)] for t in a] for r in (r1, r2)]
            + [[[x + 1.56 * math.cos(t), 15.3, 13.0] for t in a]]
        )
        grid_mesh('arco', P, closed_u=False, mat=dk)
        l = area((x, 15.0, 0.25), (x, 16, 3.5), (1.5, 0.3), 24, (1, 0.62, 0.30))
    spot((-3.0, 2.6, 2.9), (0, 0, 0.75), 900, 0.62, 0.8, (1, 0.80, 0.56), 0.25)
    spot((3.1, 2.4, 2.7), (0, 0, 0.80), 820, 0.62, 0.8, (1, 0.76, 0.50), 0.25)
    spot((0.2, 3.8, 4.6), (0, 0.1, 1.1), 420, 0.45, 0.9, (1, 0.86, 0.66), 0.2)
    area((-2.6, -3.4, 2.7), (0, 0, 0.9), (1.5, 2.0), 40, (1, 0.88, 0.72))
    area((3.2, -3.0, 1.3), (0, 0, 0.7), (1.4, 1.6), 8, (1, 0.80, 0.62))


def frame_cam(kind='wide'):
    if kind == 'wide':
        c = camera((0, -7.6, 1.02), (0, 0, 0.93), 70, 1.6, (0, -0.3, 0.9))
    if kind == 'close':
        c = camera((-0.5, -3.3, 1.36), (0.05, 0, 1.12), 85, 2.0, (0, -0.12, 1.15))
    bpy.context.scene.camera.data.dof.aperture_blades = 9
    return c


def mode_gown(deg, hq, w, h, spp, out, kind='wide'):
    reset()
    IMG.clear()
    gown(hq)
    G = set(o.name for o in bpy.data.objects)
    turn(deg)
    G.add('eje')
    bokeh(np.random.default_rng(5))
    set_night()
    frame_cam(kind)
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.name not in G:
            o.visible_camera = False
    setup(w, h, spp, exposure=0.45)
    comp.alpha_out(out)


def mode_plate(w, h, spp, out):
    reset()
    IMG.clear()
    bokeh(np.random.default_rng(5))
    set_night()
    c = frame_cam('wide')
    c.data.dof.aperture_fstop = 0.95
    setup(w, h, spp, exposure=0.45)
    shoot(out)


def mode_plate_m(w, h, spp, out):
    '''Recorte vertical de la misma cámara: 72 % del ancho y 1,8 veces el alto, desde 0,42 altos por debajo del encuadre.'''
    reset()
    IMG.clear()
    bokeh(np.random.default_rng(5), alto=True)
    set_night()
    c = frame_cam('wide')
    d = c.data
    d.sensor_fit = 'HORIZONTAL'
    d.lens = 70 / 0.72
    d.shift_y = -0.0174
    d.dof.aperture_fstop = 0.95 / 0.72
    setup(w, h, spp, exposure=0.45)
    shoot(out)


if __name__ == '__main__':
    m = sys.argv[1]
    if m == 'plate':
        mode_plate(*map(int, sys.argv[2:5]), sys.argv[5])
    if m == 'platem':
        mode_plate_m(*map(int, sys.argv[2:5]), sys.argv[5])
    if m == 'one':
        mode_gown(
            float(sys.argv[2]),
            float(sys.argv[6]),
            *map(int, sys.argv[3:6]),
            sys.argv[7],
            sys.argv[8] if len(sys.argv) > 8 else 'wide',
        )
    if m == 'spin':
        n, w, h, spp = map(int, sys.argv[2:6])
        d = sys.argv[6]
        os.makedirs(d, exist_ok=True)
        for i in range(n):
            fn = f'{d}/{i:02d}.png'
            if not os.path.exists(fn):
                mode_gown(8 + 360 * i / n, 1.0, w, h, spp, fn)
