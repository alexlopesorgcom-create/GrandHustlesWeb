"""La colección de demostración: doce vestidos paramétricos."""

from pieces import *
from core import *
import mats, bpy

IMG = {}


def tex(n):
    if n not in IMG or IMG[n].name not in bpy.data.images:
        IMG[n] = bpy.data.images.load(__import__('os').path.abspath(f'tex/{n}.png'))
        IMG[n].colorspace_settings.name = 'Non-Color'
    return IMG[n]


def base(form='#e8dccb'):
    return maniqui(mats.plaster('lino', form, 0.92, 0.05, 300), mats.metal('laton'))


def scatter(P, rng, n, tlo, thi, ang=None, bias=1.0, mind=0.045):
    nv, nu, _ = P.shape
    pts = []
    idx = []
    tries = 0
    while len(idx) < n and tries < n * 40:
        tries += 1
        t = tlo + (thi - tlo) * rng.random() ** bias
        j = int(t * (nv - 1))
        th = rng.uniform(0, TAU)
        if ang is not None and rng.random() > ang(th, t):
            continue
        i = int(th / TAU * nu) % nu
        p = P[j, i]
        if pts and np.min(np.linalg.norm(np.array(pts) - p, axis=1)) < mind:
            continue
        pts.append(p)
        idx.append((j, i))
    return idx


def build(name, hq=1.0, color=None, view='front'):
    rng = np.random.default_rng(abs(hash(name)) % 1000 if False else sum(map(ord, name)))
    G = globals()['g_' + name]
    base('#e8dccb')
    return G(hq, color, rng)


def turn(deg):
    e = bpy.data.objects.new('eje', None)
    bpy.context.scene.collection.objects.link(e)
    for o in list(bpy.data.objects):
        if o.type == 'MESH':
            o.parent = e
    e.rotation_euler = (0, 0, math.radians(deg))
    return e


def g_azahar(q, c, rng):
    c = c or '#fffcf4'
    zl = waist_line('basque')
    _, P = falda_tul(c, rng, zl, R=0.70, layers=4, alpha=0.24, hq=q)
    _, B = corpino('#f1e3cb', "sweetheart", zl, q)
    encaje_corpino(B, tex('bodice'), '#fff3de', trans=0.04)
    drapeado(c, rng, q)
    N = normals(P)
    pet = mats.satin('petalo', '#fffaf0', 0.45, 0.3, trans=0.25)
    ce = mats.metal('polen', '#d9b25f', 0.35)
    a = lambda th, t: (
        np.exp(-(((((th + math.pi / 2 + 0.9 * (t - 0.1) + math.pi) % TAU) - math.pi) / (0.30 + 0.75 * t)) ** 2))
        + 0.10 * (t > 0.6)
    )
    flores(
        P,
        N,
        scatter(P, rng, 210, 0.03, 0.97, a, 0.8, 0.036),
        rng,
        pet,
        ce,
        R=0.034,
        petals=5,
        rings=2,
        slim=0.42,
        cup=0.42,
    )
    lazada(c, zl)
    cinturon(zl, mats.satin('cint', c, 0.3, 0.3), 0.003, 1)
    return P, B


def g_jacaranda(q, c, rng):
    c = c or '#cfc0ea'
    zl = waist_line('natural')
    _, P = falda_tul(c, rng, zl, R=0.70, layers=4, alpha=0.26, glit=0.05, glit_color='#f4ecff', hq=q)
    _, B = corpino(c, 'sweetheart', zl, q)
    encaje_corpino(B, tex('bodice'), c)
    globos(c, rng, q, alpha=0.42, glit=0.03)
    N = normals(P)
    pet = mats.satin('petalo', '#ddd0f2' if c == '#cfc0ea' else c, 0.5, 0.3, trans=0.3)
    ce = mats.metal('p', '#e8d6b0', 0.3)
    a = lambda th, t: 0.15 + 0.85 * t**1.5
    flores(
        P,
        N,
        scatter(P, rng, 190, 0.35, 0.99, a, 0.6, 0.05),
        rng,
        pet,
        ce,
        R=0.032,
        petals=5,
        rings=2,
        slim=0.55,
        cup=0.34,
    )
    lazada(c, zl)
    cinturon(zl, mats.satin('cint', c, 0.3, 0.3), 0.004, 2)
    return P, B


def g_bugambilia(q, c, rng):
    c = c or '#dc4f92'
    zl = waist_line('basque')
    _, P = falda_volantes(c, rng, zl, R=0.70, tiers=6, hq=q, amp=0.060, kf=30)
    _, B = corpino(c, 'sweetheart', zl, q)
    encaje_corpino(B, tex('bodice'), c, glit=0.04)
    lazada(c, zl)
    return P, B


def g_obsidiana(q, c, rng):
    c = c or '#141216'
    zl = waist_line('basque')
    _, P = falda_saten(c, rng, zl, R=0.70, hq=q, rough=0.52, folds=22, amp=0.042, sheen=0.45)
    _, B = corpino(c, 'straight', zl, q, rough=0.32, sheen=0.15)
    g = '#d2ab62'
    cenefa(P, tex('charro'), g, W=0.95, H=0.52, metal_=0.75, rough=0.34, lift=0.005, trans=0)
    encaje_corpino(B, tex('bodice'), g, metal_=0.75, rough=0.34, trans=0)
    lazada(c, zl)
    cinturon(zl, mats.metal('oro', g, 0.3), 0.0028, 2)
    drapeado(c, rng, q)
    return P, B


def g_granada(q, c, rng):
    c = c or '#7d1427'
    zl = waist_line('basque')
    _, P = falda_saten(c, rng, zl, R=0.70, hq=q, rough=0.48, train=0.35, folds=24, amp=0.040)
    _, B = corpino(c, 'sweetheart', zl, q)
    g = '#cfa66a'
    cenefa(P, tex('hem'), g, W=1.15, H=0.62, metal_=0.6, rough=0.38, lift=0.005, trans=0)
    encaje_corpino(B, tex('bodice'), g, metal_=0.6, rough=0.38, trans=0)
    drapeado(c, rng, q)
    lazada(c, zl)
    return P, B


def g_laurel(q, c, rng):
    c = c or '#0f5a45'
    zl = waist_line('basque')
    _, P = falda_tul(c, rng, zl, R=0.69, layers=4, alpha=0.32, glit=0.05, glit_color='#ffe9b8', hq=q)
    _, B = corpino(c, 'vneck', zl, q)
    g = '#cfae6e'
    cenefa(P, tex('hem'), g, W=1.15, H=0.66, metal_=0.6, rough=0.38, trans=0)
    encaje_corpino(B, tex('bodice'), g, metal_=0.6, rough=0.38, trans=0)
    tirantes_ilusion(c, B, alpha=0.16, color=g)
    capa(c, rng, P, alpha=0.20, hq=q, train=0.7)
    lazada(c, zl)
    return P, B


def g_rocio(q, c, rng):
    c = c or '#c3d9e8'
    zl = waist_line('natural')
    _, P = falda_tul(c, rng, zl, R=0.70, layers=5, alpha=0.22, glit=0.11, glit_color='#ffffff', hq=q)
    _, B = corpino(c, 'sweetheart', zl, q)
    encaje_corpino(B, tex('bodice'), '#dbe8f0', glit=0.10)
    capa(c, rng, P, alpha=0.16, hq=q, train=0.9, glit=0.05)
    lazada(c, zl)
    cinturon(zl, mats.metal('plata', '#dfe3e8', 0.22), 0.003, 2)
    return P, B


def g_nacar(q, c, rng):
    c = c or '#f0e7d8'
    zl = waist_line('natural')
    _, P = falda_saten(c, rng, zl, R=0.70, hq=q, rough=0.40, train=0.55, folds=18, amp=0.046)
    _, B = corpino(c, 'straight', zl, q, rough=0.40)
    mono(c, [0, 0.098, 1.02], [0, 1, 0.10], 1.25, 0.85, rng, q)
    botones(c, zl)
    cinturon(zl, mats.satin('cint', c, 0.3, 0.3), 0.006, 2)
    return P, B


def g_candela(q, c, rng):
    c = c or '#f7e8cf'
    zl = waist_line('basque')
    _, P = falda_tul(c, rng, zl, R=0.70, layers=5, alpha=0.24, glit=0.13, glit_color='#ffe6b4', hq=q)
    _, B = corpino(c, 'sweetheart', zl, q)
    encaje_corpino(B, tex('bodice'), '#fff1d9', glit=0.06)
    cenefa(P, tex('hem'), '#fff1d9', W=1.2, H=0.66, glit=0.05)
    cenefa(P, tex('hem'), '#fff1d9', W=0.85, H=0.40, flip=True, glit=0.05, repeats=2, rot=0.37)
    drapeado(c, rng, q)
    lazada(c, zl)
    return P, B


def g_castilla(q, c, rng):
    c = c or '#f4d3cb'
    zl = waist_line('natural')
    _, P = falda_volantes(c, rng, zl, R=0.70, tiers=6, hq=q, opaque=0.70, amp=0.058, kf=26)
    _, B = corpino(c, 'sweetheart', zl, q)
    encaje_corpino(B, tex('bodice'), '#fff0ea')
    globos(c, rng, q, alpha=0.55)
    N = normals(B)
    lazada(c, zl)
    cinturon(zl, mats.satin('cint', c, 0.3, 0.3), 0.004, 2)
    return P, B


def g_medianoche(q, c, rng):
    c = c or '#16244a'
    zl = waist_line('basque')
    _, P = falda_tul(c, rng, zl, R=0.70, layers=4, alpha=0.34, glit=0.16, glit_color='#e9f0ff', hq=q)
    _, B = corpino(c, 'vneck', zl, q)
    g = '#c9d2e4'
    encaje_corpino(B, tex('bodice'), g, metal_=0.5, rough=0.35, trans=0, glit=0.06)
    cenefa(P, tex('hem'), g, W=0.85, H=0.46, flip=True, metal_=0.5, rough=0.35, repeats=2, trans=0)
    tirantes_ilusion(c, B, alpha=0.18, color=g)
    lazada(c, zl)
    return P, B


def g_trigo(q, c, rng):
    c = c or '#dcb878'
    zl = waist_line('natural')
    _, P = falda_linea(c, rng, zl, R=0.56, hq=q, alpha=0.34, glit=0.14, glit_color='#ffe2a0', train=0.5)
    _, B = corpino(c, 'vneck', zl, q)
    encaje_corpino(B, tex('bodice'), '#dcb978', metal_=0.4, trans=0, glit=0.05)
    cenefa(P, tex('hem'), '#dcb978', W=1.0, H=0.60, metal_=0.4, trans=0)
    tirantes_ilusion(c, B, alpha=0.16, color='#dcb978')
    lazada(c, zl)
    return P, B


ALL = [
    'azahar',
    'candela',
    'nacar',
    'castilla',
    'bugambilia',
    'granada',
    'jacaranda',
    'rocio',
    'medianoche',
    'laurel',
    'trigo',
    'obsidiana',
]
