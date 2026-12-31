"""Escenas de eventos. python venues.py escena w h spp salida"""

import sys

sys.path.insert(0, '.')
from decor import *
from gowns import *
from studio import *


def madera(name='piso', c1='#3b2518', c2='#5a3a24', rough=0.22, scale=1.0):
    m, nt, out = mats._nt(name)
    L = nt.links
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Rotation'].default_value = (0, 0, math.pi / 4)
    L.new(tc.outputs['Object'], mp.inputs[0])
    b = nt.nodes.new('ShaderNodeTexBrick')
    b.inputs['Scale'].default_value = scale
    b.inputs['Color1'].default_value = mats.srgb(c1)
    b.inputs['Color2'].default_value = mats.srgb(c2)
    b.inputs['Mortar'].default_value = mats.srgb('#20130b')
    b.inputs['Mortar Size'].default_value = 0.004
    b.inputs['Brick Width'].default_value = 1.1
    b.inputs['Row Height'].default_value = 0.14
    L.new(mp.outputs[0], b.inputs['Vector'])
    p = nt.nodes.new('ShaderNodeBsdfPrincipled')
    L.new(b.outputs['Color'], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = rough
    p.inputs['Coat Weight'].default_value = 0.5
    p.inputs['Coat Roughness'].default_value = 0.08
    L.new(p.outputs[0], out.inputs[0])
    return m


def losas(name='losas', c1='#a98f72', c2='#b89e80', lado=0.62):
    """Barro claro en losas cuadradas, con junta y brillo gastado."""
    m, nt, out = mats._nt(name)
    L = nt.links
    N = nt.nodes
    tc = N.new('ShaderNodeTexCoord')
    mp = N.new('ShaderNodeMapping')
    mp.inputs['Rotation'].default_value = (0, 0, math.pi / 4)
    L.new(tc.outputs['Object'], mp.inputs[0])
    b = N.new('ShaderNodeTexBrick')
    b.offset = 0
    b.inputs['Scale'].default_value = 1
    b.inputs['Color1'].default_value = mats.srgb(c1)
    b.inputs['Color2'].default_value = mats.srgb(c2)
    b.inputs['Mortar'].default_value = mats.srgb('#7a6650')
    b.inputs['Mortar Size'].default_value = 0.006
    b.inputs['Brick Width'].default_value = lado
    b.inputs['Row Height'].default_value = lado
    L.new(mp.outputs[0], b.inputs['Vector'])
    n = N.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value = 2.3
    n.inputs['Detail'].default_value = 6
    L.new(tc.outputs['Object'], n.inputs[0])
    p = N.new('ShaderNodeBsdfPrincipled')
    L.new(b.outputs['Color'], p.inputs['Base Color'])
    ro = N.new('ShaderNodeMapRange')
    ro.inputs[3].default_value = 0.26
    ro.inputs[4].default_value = 0.58
    L.new(n.outputs[0], ro.inputs[0])
    L.new(ro.outputs[0], p.inputs['Roughness'])
    L.new(p.outputs[0], out.inputs[0])
    return m


def marmol(name='marmol', c='#e9dfce', rough=0.12):
    m, nt, out = mats._nt(name)
    L = nt.links
    tc = nt.nodes.new('ShaderNodeTexCoord')
    n = nt.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value = 1.4
    n.inputs['Detail'].default_value = 9
    n.inputs['Distortion'].default_value = 1.8
    L.new(tc.outputs['Object'], n.inputs[0])
    r = nt.nodes.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].position = 0.46
    r.color_ramp.elements[0].color = mats.srgb(c)
    r.color_ramp.elements[1].position = 0.52
    r.color_ramp.elements[1].color = mats.srgb('#cdbca2')
    e = r.color_ramp.elements.new(0.58)
    e.color = mats.srgb(c)
    L.new(n.outputs[0], r.inputs[0])
    p = nt.nodes.new('ShaderNodeBsdfPrincipled')
    L.new(r.outputs[0], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = rough
    L.new(p.outputs[0], out.inputs[0])
    return m


def cielo_noche(a='#0c1730', b='#48506e', f=0.42):
    m, nt, out = mats._nt('noche')
    tc = nt.nodes.new('ShaderNodeTexCoord')
    s = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['Object'], s.inputs[0])
    r = nt.nodes.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].color = mats.srgb(b)
    r.color_ramp.elements[1].color = mats.srgb(a)
    r.color_ramp.elements[1].position = 0.75
    nt.links.new(mats.mth(nt, 'DIVIDE', s.outputs[2], 6.0), r.inputs[0])
    e = nt.nodes.new('ShaderNodeEmission')
    e.inputs[1].default_value = f
    nt.links.new(r.outputs[0], e.inputs[0])
    nt.links.new(e.outputs[0], out.inputs[0])
    return m


HORA_AZUL = ((0, '#c08a5e'), (0.09, '#8f6f68'), (0.24, '#4b4a5c'), (0.50, '#1f2536'), (1, '#0c111d'))


def crepusculo(luz, fuerza, paradas=HORA_AZUL, f=1.0):
    """Ilumina como world(), pero la cámara y los reflejos ven un cielo de hora azul con horizonte cálido."""
    world(luz, fuerza)
    nt = bpy.context.scene.world.node_tree
    L = nt.links
    N = nt.nodes
    bg = N['Background']
    out = [n for n in N if n.type == 'OUTPUT_WORLD'][0]
    tc = N.new('ShaderNodeTexCoord')
    se = N.new('ShaderNodeSeparateXYZ')
    L.new(tc.outputs['Generated'], se.inputs[0])
    ra = N.new('ShaderNodeValToRGB')
    L.new(se.outputs[2], ra.inputs[0])
    e = ra.color_ramp.elements
    while len(e) < len(paradas):
        e.new(0.5)
    for x, (p, c) in zip(sorted(e, key=lambda q: q.position), paradas):
        x.position = p
        x.color = mats.srgb(c)
    b2 = N.new('ShaderNodeBackground')
    b2.inputs[1].default_value = f
    L.new(ra.outputs[0], b2.inputs[0])
    lp = N.new('ShaderNodeLightPath')
    mx = N.new('ShaderNodeMixShader')
    v = mats.mth(
        nt,
        'MAXIMUM',
        mats.mth(nt, 'MAXIMUM', lp.outputs['Is Camera Ray'], lp.outputs['Is Glossy Ray']),
        lp.outputs['Is Transmission Ray'],
    )
    L.new(v, mx.inputs[0])
    L.new(bg.outputs[0], mx.inputs[1])
    L.new(b2.outputs[0], mx.inputs[2])
    L.new(mx.outputs[0], out.inputs[0])


def follaje(name='ciprés'):
    """Verde de ciprés con hoja menuda: dos tonos y relieve fino."""
    m, nt, out = mats._nt(name)
    L = nt.links
    N = nt.nodes
    tc = N.new('ShaderNodeTexCoord')
    n = N.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value = 15
    n.inputs['Detail'].default_value = 7
    n.inputs['Roughness'].default_value = 0.72
    L.new(tc.outputs['Object'], n.inputs['Vector'])
    r = N.new('ShaderNodeValToRGB')
    e = r.color_ramp.elements
    e[0].position = 0.38
    e[0].color = mats.srgb('#1a271b')
    e[1].position = 0.66
    e[1].color = mats.srgb('#74855a')
    L.new(n.outputs[0], r.inputs[0])
    b = N.new('ShaderNodeBump')
    b.inputs['Strength'].default_value = 1
    b.inputs['Distance'].default_value = 0.12
    L.new(n.outputs[0], b.inputs['Height'])
    p = N.new('ShaderNodeBsdfPrincipled')
    p.inputs['Roughness'].default_value = 0.88
    p.inputs['Specular IOR Level'].default_value = 0.2
    L.new(r.outputs[0], p.inputs['Base Color'])
    L.new(b.outputs[0], p.inputs['Normal'])
    L.new(p.outputs[0], out.inputs[0])
    return m


def arbolado(k, puntos, luces=True, ojo=(0, -6), foco=14):
    """Cipreses al fondo, con guías de luz entre las ramas y un foco de jardín al pie, del lado de la cámara."""
    ver = follaje()
    r = k.r
    lu = []
    perfil = lambda t: np.clip(1 - t, 0, 1) ** 0.62 * (0.72 + 0.28 * np.sin(math.pi * np.clip(t * 1.6, 0, 1)))
    for x, y, h, R in puntos:
        t = np.linspace(0, 1, 64)[:, None]
        u = np.linspace(0, TAU, 97)[None, :]
        F = np.zeros((64, 97))
        for i in range(9):
            a, b, c = r.integers(2, 9), r.uniform(6, 26), r.uniform(0, TAU)
            F += np.sin(a * u + b * t + c) / 9
        g = r.normal(0, 1, (64, 97))
        g[:, -1] = g[:, 0]
        q = R * perfil(t) * (1 + 0.34 * F + 0.075 * g) + 0.02
        grid_mesh(
            'cip', np.stack([x + q * np.cos(u), y + q * np.sin(u), h * t + 0.02 * g], -1), closed_u=False, mat=ver
        )
        d = np.array([ojo[0] - x, ojo[1] - y], float)
        d /= np.hypot(*d)
        area(
            (x + d[0] * (R + 0.5), y + d[1] * (R + 0.5), 0.06),
            (x, y, h * 0.55),
            (0.22, 0.22),
            foco * r.uniform(0.5, 1.2) * h / 3,
            (1, 0.80, 0.52),
        )
        if luces:
            for _ in range(int(h * 5)):
                tt = r.uniform(0.06, 0.9)
                a = r.uniform(0, TAU)
                qq = R * float(perfil(tt)) * 1.10
                lu.append((x + qq * math.cos(a), y + qq * math.sin(a), h * tt))
    if lu:
        perlas(np.array(lu), 0.017, mats.emit('luciernaga', '#ffbf76', 30), None, 'lu')


def mate(o):
    o.visible_glossy = False
    return o


def suelo(mat, s=30):
    return grid_mesh('suelo', np.array([[[x, y, 0] for x in (-s, s)] for y in (-s, s)], float), closed_u=False, mat=mat)


def muro_arcos(y, xs, w, spring, H, mat, depth=0.45, x0=-9, x1=9, axis='x', fill=None):
    """Muro perforado con arcos de medio punto. axis 'x': muro a lo largo de x en y."""

    def tr(P):
        P = np.array(P, float)
        if axis == 'y':
            P = P[..., [1, 0, 2]]
        return P

    seg = []
    e = sorted(xs)
    edges = [x0] + [v for x in e for v in (x - w / 2, x + w / 2)] + [x1]
    for i in range(0, len(edges), 2):
        a, b = edges[i], edges[i + 1]
        c = ((a + b) / 2, y, H / 2)
        s = (b - a, depth, H)
        if axis == 'y':
            c = (c[1], c[0], c[2])
            s = (s[1], s[0], s[2])
        box('pilar', c, s, mat)
    for x in e:
        a = np.linspace(math.pi, 0, 36)
        X = x + w / 2 * np.cos(a)
        Z = spring + w / 2 * np.sin(a)
        for yy in (y - depth / 2, y + depth / 2):
            grid_mesh(
                'tim',
                tr([[(p, yy, q) for p, q in zip(X, Z)], [(p, yy, H) for p in X]]),
                closed_u=False,
                mat=mat,
                smooth=False,
            )
        grid_mesh(
            'intra',
            tr([[(p, y - depth / 2, q) for p, q in zip(X, Z)], [(p, y + depth / 2, q) for p, q in zip(X, Z)]]),
            closed_u=False,
            mat=mat,
        )
        # moldura
        r = w / 2 + 0.07
        tube(
            'mold',
            tr(
                [
                    (x + r * math.cos(t), y - depth / 2 - 0.01, spring + r * math.sin(t))
                    for t in np.linspace(math.pi, 0, 40)
                ]
            ),
            0.035,
            False,
            mat,
            10,
        )
        for sg in (-1, 1):
            c = (x + sg * (w / 2 + 0.07), y - depth / 2 - 0.02, spring)
            s = (0.24, 0.10, 0.10)
            if axis == 'y':
                c = (c[1], c[0], c[2])
                s = (s[1], s[0], s[2])
            box('imp', c, s, mat)


def e_arcos(w, h):
    k = Kit(3)
    yeso = mats.plaster('yeso', '#e6d6bd', 0.85, 0.05, 4)
    suelo(madera())
    W = 5.6
    for sx in (-1, 1):
        muro_arcos(sx * W, [-3.2, 0.2, 3.6, 7.0, 10.4], 2.3, 2.7, 5.6, yeso, 0.5, -7, 13, 'y')
    muro_arcos(13.2, [-3.4, 0, 3.4], 2.4, 2.8, 5.6, yeso, 0.5, -W, W)
    box('techo', (0, 4, 5.7), (12, 20, 0.2), yeso)
    for yy in np.arange(-5, 13, 3.4):
        box('viga', (0, yy + 0.0, 5.45), (11.4, 0.32, 0.4), yeso)
    ar = np.random.default_rng(41)
    arbolado(
        k,
        [
            (x + ar.uniform(-0.3, 0.3), 17.5 + ar.uniform(0, 3), ar.uniform(2.2, 4.2), ar.uniform(0.5, 0.9))
            for x in np.arange(-9, 9.1, 1.25)
        ]
        + [
            (sx * (8.2 + ar.uniform(0, 2.6)), y + ar.uniform(-0.3, 0.3), ar.uniform(2.0, 4.0), ar.uniform(0.5, 0.85))
            for sx in (-1, 1)
            for y in np.arange(-6, 18, 1.6)
        ],
    )
    for sx in (-1, 1):
        for yy in (-1.5, 1.9, 5.3, 8.7):
            area((sx * (W - 0.42), yy, 0.12), (sx * (W - 0.1), yy, 3), (0.3, 0.2), 16, (1, 0.70, 0.40))
    for x, y, i in ((-3.2, 1.6, 1), (3.2, 1.4, 2), (-3.3, 4.7, 3), (3.3, 4.8, 4), (-3.2, 8.0, 5), (3.2, 8.1, 6)):
        k.mesa(x, y, 0.80, 8, 'alto' if i % 2 else 'bajo', True, i)
    for y in (2.4, 6.6, 10.8):
        k.candelabro((0, y, 3.15), 0.95, 3, 16, 2.0, 150)
    tela = mats.tulle('gasa', '#fff2dc', 0.5, shade=0.5)
    for yy in (0.4, 4.6, 8.8):
        for sx in (-1, 1):
            k.guirnalda((0, yy, 5.2), (sx * 5.3, yy, 4.9), 0.55, 0.75, tela)
    crepusculo((0.10, 0.12, 0.18), 0.35)
    area((0, -5, 3.4), (0, 4, 1), (5, 2.5), 120, (1, 0.86, 0.68))
    camera(*((0, -6.6, 1.45), (0, 5, 1.95), 30) if h > w else ((0, -6.6, 1.55), (0, 5, 1.72), 28), 5.6, (0, 4, 1.2))
    return 0.55


def e_vals(w, h):
    """Cenital: el vestido como flor en la pista."""
    rng = np.random.default_rng(734)
    zl = waist_line('basque')
    c = '#fbecd3'
    base('#d8cbb8')
    _, P = falda_tul(
        c, rng, zl, R=0.80, layers=5, alpha=0.24, glit=0.16, glit_color='#ffe6b4', hq=1, amp=0.026, folds=48
    )
    _, B = corpino(c, 'sweetheart', zl, 1)
    L = '#fff0d6'
    encaje_corpino(B, tex('bodice'), L, trans=0.04, glit=0.05)
    cenefa(P, tex('hem'), L, W=1.2, H=0.66, glit=0.05)
    drapeado(c, rng, 1)
    capa(c, rng, P, alpha=0.17, hq=1, train=0.95, glit=0.05, lace_img=tex('hem'), lace_color=L)
    lazada(c, zl)
    turn(-128)
    D.objects['cap'].data.materials[0] = mats.satin('capm', '#e7cf9f', 0.4, 0.2)
    suelo(madera('pista', '#2a1a10', '#40281a', 0.13, 1.0))
    k = Kit(4)
    r = np.random.default_rng(8)
    pet = [
        k._stash(
            raw_mesh(
                'pet', *flor_mesh(np.random.default_rng(i), petals=1, rings=1, R=1, slim=0.8, cup=0.25), k.mr[i % 3]
            )
        )
        for i in range(3)
    ]
    for _ in range(420):
        a = r.uniform(0, TAU)
        d = 1.0 + abs(r.normal(0, 1)) * 0.75
        link(
            pet[r.integers(3)],
            (d * math.cos(a), d * math.sin(a), 0.008),
            (r.uniform(-0.5, 0.5), r.uniform(-0.5, 0.5), r.uniform(0, TAU)),
            r.uniform(0.022, 0.042),
        )
    world((0.02, 0.017, 0.014), 1)
    mate(spot((-2.6, 2.4, 4.6), (0, 0, 0.2), 1500, 0.75, 0.8, (1, 0.86, 0.66), 0.15))
    mate(area((3.2, -2.6, 2.2), (0, 0, 0.4), (1.2, 2.2), 130, (1, 0.72, 0.46)))
    mate(area((-3.2, -2.8, 1.2), (0, 0, 0.5), (1, 2), 26, (0.72, 0.82, 1)))
    camera((0.42, -0.40, 6.4), (0.42, -0.39, 0), 50)
    return 0.75


def cubiertos(k, x, y):
    def pl(cx, prof, z=0.7555, cup=0):
        yy = np.array([p[0] for p in prof])
        ww = np.array([p[1] for p in prof])
        u = np.linspace(-1, 1, 13)
        t = np.linspace(yy[0], yy[-1], 60)
        w = PchipInterpolator(yy, ww)(t)
        P = np.stack(
            [
                cx + w[:, None] * u,
                np.broadcast_to((y + t)[:, None], (60, 13)),
                z
                + 0.0022 * np.sqrt(np.clip(1 - u**2, 0, 1))
                + cup * np.exp(-(((t - 0.085) / 0.022) ** 2))[:, None] * (u**2 - 0.7) * np.ones(13),
            ],
            -1,
        )
        grid_mesh('cub', P, closed_u=False, mat=k.oro)

    pl(
        x + 0.178,
        [
            (-0.115, 0.0042),
            (-0.06, 0.0050),
            (-0.01, 0.0036),
            (0.0, 0.0046),
            (0.03, 0.0085),
            (0.09, 0.0098),
            (0.115, 0.0010),
        ],
    )
    pl(
        x + 0.205,
        [
            (-0.105, 0.0045),
            (-0.04, 0.0028),
            (0.03, 0.0022),
            (0.055, 0.007),
            (0.085, 0.0165),
            (0.105, 0.0125),
            (0.114, 0.0008),
        ],
        cup=0.004,
    )
    for q in (-0.183, -0.208):
        s = 1 if q > -0.2 else 0.9
        pl(
            x + q,
            [(-0.105 * s, 0.0045), (-0.04, 0.0026), (0.02, 0.0022), (0.045, 0.0085), (0.062, 0.0105), (0.064, 0.0103)],
        )
        for j in range(4):
            tube(
                'p',
                np.array(
                    [
                        (x + q - 0.0085 + 0.0057 * j, y + 0.060, 0.7568),
                        (x + q - 0.0085 + 0.0057 * j, y + 0.085, 0.7566),
                        (x + q - 0.0085 + 0.0057 * j, y + 0.108 * s, 0.7580),
                    ]
                ),
                [0.0014, 0.0013, 0.0006],
                False,
                k.oro,
                6,
            )


def e_mesa(w, h):
    k = Kit(6, ('#f7ebda', '#e8c9b0', '#fffaf2'))
    cl = k.blanco
    r = np.random.default_rng(2)
    P = np.array(
        [
            [[x, y, 0.75 + 0.0012 * math.sin(x * 9 + y * 5)] for x in np.linspace(-4, 4, 100)]
            for y in np.linspace(-1.0, 1.25, 40)
        ]
    )
    grid_mesh('m', P, closed_u=False, mat=cl)
    grid_mesh(
        'caida',
        np.array(
            [
                [[x, 1.25 + 0.012 * math.sin(x * 21) * (1 - q), 0.75 * q] for x in np.linspace(-4, 4, 160)]
                for q in (1, 0.5, 0)
            ]
        ),
        closed_u=False,
        mat=cl,
    )
    for i, x in enumerate((-1.05, -0.35, 0.35, 1.05)):
        k.plato((x, -0.42, 0.752), 0.135)
        k.copa((x + 0.20, -0.18, 0.752), 0.225, 0.036)
        k.copa((x + 0.115, -0.13, 0.752), 0.20, 0.024)
        s = mats.satin('serv', '#b79a77' if False else '#d9c3a0', 0.6, 0.4, bump=0.2)
        u = np.linspace(-1, 1, 40)
        v = np.linspace(0, 1, 50)
        U, V = np.meshgrid(u, v)
        W = 0.018 + 0.040 * np.abs(V - 0.5) ** 1.2 * 2
        grid_mesh(
            'serv',
            np.stack(
                [
                    x + U * W + 0.004 * np.sin(V * 6),
                    -0.42 - 0.13 + 0.26 * V,
                    0.784 + 0.006 * np.cos(U * 7) * (0.3 + np.abs(V - 0.5)) + 0.006 * (1 - U**2),
                ],
                -1,
            ),
            closed_u=False,
            mat=s,
        )
        a = np.linspace(0, TAU, 40, endpoint=False)
        tube(
            'anillo',
            np.stack([x + 0.021 * np.cos(a), np.full(40, -0.42), 0.789 + 0.014 * np.sin(a)], -1),
            0.0022,
            True,
            k.oro,
            8,
        )
        cubiertos(k, x, -0.42)
    for x in np.arange(-2.2, 2.3, 0.24):
        k.ramo((x + r.normal(0, 0.03), 0.32 + r.normal(0, 0.05), 0.775), 0.13, 20, 0.62, 18, 0.044, 0.1)
    for x in (-1.5, -0.72, 0.02, 0.70, 1.45):
        k.vela((x, 0.10 + r.normal(0, 0.03), 0.752), r.uniform(0.22, 0.34), 0.0105)
    for x in (-1.2, -0.5, 0.25, 0.9):
        k.velon((x, -0.03 + r.normal(0, 0.03), 0.752), 0.028, 0.08)
    # Al fondo, desenfocados, el resto del salón: piso oscuro, mesas vestidas y muchas velas.
    suelo(madera(rough=0.30))
    for x, y, i in (
        (-2.3, 3.6, 1),
        (0.9, 4.3, 2),
        (3.6, 3.7, 3),
        (-4.6, 5.6, 4),
        (-0.8, 6.6, 5),
        (2.6, 6.9, 6),
        (5.8, 6.2, 7),
    ):
        k.mesa(x, y, 0.80, 8, 'bajo' if i % 2 else 'alto', True, i)
    r = np.random.default_rng(37)
    for i, (c, f) in enumerate((('#ffcf8a', 30), ('#ffb765', 20), ('#ffe3b8', 42))):
        perlas(
            [(r.uniform(-7, 7), r.uniform(3.2, 9.5), r.uniform(0.78, 1.5)) for _ in range(46)],
            0.011,
            mats.emit(f'fondo{i}', c, f),
            r,
            f'fondo{i}',
        )
    world((0.03, 0.024, 0.02), 1)
    area((-1.8, -1.2, 2.1), (0, 0.1, 0.8), (1.2, 1.2), 46, (1, 0.82, 0.60))
    area((1.6, 2.2, 2.2), (0, 0, 0.8), (1.4, 0.8), 70, (1, 0.74, 0.46))
    camera((-0.62, -1.55, 1.28), (0.10, 0.02, 0.82), 50, 2.4, (-0.30, -0.40, 0.78))
    return 0.5


def e_corona(w, h):
    oro = mats.metal('oro', '#d9b471', 0.16)
    k = Kit(2)
    cr = k.cristal()
    P = []
    R = 0.072
    a = np.linspace(-2.45, 2.45, 160)
    y = lambda t: np.stack([R * np.sin(t), -R * np.cos(t) * 1.0, 0 * t], -1)

    def pt(t, z, lean=0.10):
        return np.array([(R + z * lean) * math.sin(t), -(R + z * lean) * math.cos(t), z])

    for z, r in ((0, 0.0016), (0.007, 0.0010)):
        tube('aro', [pt(t, z) for t in a], r, False, oro, 10)
    grid_mesh(
        'pared',
        np.stack([np.stack([pt(t, z) * np.array([0.988, 0.988, 1]) for t in a]) for z in (0, 0.0035, 0.007)]),
        closed_u=False,
        mat=oro,
    )
    for t in np.linspace(-2.4, 2.4, 74):
        P.append(pt(t, 0.0035) * np.array([1.006, 1.006, 1]))
    H = lambda t: 0.012 + 0.046 * math.exp(-((t / 0.62) ** 2)) + 0.012 * math.exp(-(((abs(t) - 1.25) / 0.35) ** 2))
    big = []
    for i, t0 in enumerate(np.linspace(-1.9, 1.9, 15)):
        hh = H(t0)
        dt = 0.125
        for sg in (-1, 1):
            q = np.linspace(0, 1, 40)
            tube(
                'hoja',
                [pt(t0 + sg * dt * math.sin(math.pi * s) ** 0.8 * (1 - 0.25 * s), 0.007 + hh * s) for s in q],
                0.0009,
                False,
                oro,
                8,
            )
            for s in np.linspace(0.08, 0.9, 9):
                P.append(
                    pt(t0 + sg * dt * math.sin(math.pi * s) ** 0.8 * (1 - 0.25 * s), 0.007 + hh * s)
                    + np.array([0, -0.0012, 0])
                )
            tube(
                'vol',
                [
                    pt(
                        t0 + sg * (dt * 0.5 + dt * 0.42 * math.cos(4.6 * s) * (1 - s * 0.55)),
                        0.007 + hh * 0.30 + dt * R * 0.42 * math.sin(4.6 * s) * (1 - s * 0.55),
                    )
                    for s in q
                ],
                0.0007,
                False,
                oro,
                8,
            )
        rg = 0.0038 if abs(t0) < 0.5 else 0.0028
        big.append((pt(t0, 0.007 + hh + rg * 0.8), rg))
        big.append((pt(t0, 0.007 + hh * 0.52), 0.0030))
        tube('tallo', [pt(t0, 0.006 + hh * 0.52 * s) for s in np.linspace(0, 1, 6)], 0.0006, False, oro, 8)
    perlas(P, 0.00140, mats.metal('strass', '#fff6e8', 0.30), None, 'br', seg=20)
    gem = D.materials.new('gema')
    gem.use_nodes = True
    p = gem.node_tree.nodes['Principled BSDF']
    p.inputs['Roughness'].default_value = 0.0
    p.inputs['Transmission Weight'].default_value = 1
    p.inputs['IOR'].default_value = 2.2
    for c, r in big:
        perlas([c], r, gem if r > 0.003 else mats.satin('per', '#fbf3e6', 0.12, 0.2, spec=0.8), None, 'g', seg=48)
    e = D.objects.new('eje', None)
    bpy.context.scene.collection.objects.link(e)
    [setattr(o, 'parent', e) for o in list(D.objects) if o.type == 'MESH']
    e.location = (0, 0, 0.0445)
    e.rotation_euler = (math.radians(-13), 0, math.radians(-16))
    vel = mats.satin('vel', '#e9d6b6', 0.42, 0.35, bump=0.02)
    n = 150
    u = np.linspace(-1, 1, n)
    U, V = np.meshgrid(u, u)
    d = np.clip(1 - np.abs(U) ** 3.2, 0, 1) ** 0.5 * np.clip(1 - np.abs(V) ** 3.2, 0, 1) ** 0.5
    dent = 0.018 * np.exp(-(((np.hypot(U * 1.02, V * 1.02) - 0.62) / 0.16) ** 2))
    Z = 0.046 * d - dent * 0.5 + 0.003 * np.sin(U * 9 + V * 4) * d
    grid_mesh('coj', np.stack([U * 0.125, V * 0.125, Z], -1), closed_u=False, mat=vel)
    grid_mesh('coj2', np.stack([U * 0.125, V * 0.125, -Z * 0.4], -1), closed_u=False, mat=vel)
    ed = np.concatenate(
        [
            np.stack([u * 0.124, 0 * u - 0.124], -1),
            np.stack([0 * u + 0.124, u * 0.124], -1),
            np.stack([-u * 0.124, 0 * u + 0.124], -1),
            np.stack([0 * u - 0.124, -u * 0.124], -1),
        ]
    )
    tube('cord', np.concatenate([ed, np.zeros((len(ed), 1))], 1), 0.0024, True, oro, 8)
    s = suelo(mats.satin('mesa', '#1a1411', 0.28, 0), 4)
    s.location.z = -0.020
    r = np.random.default_rng(3)
    for i in range(190):
        perlas(
            [(r.uniform(-1.2, 1.2), r.uniform(0.7, 1.9), r.uniform(0.0, 0.75))],
            0.0045,
            mats.emit(f'e{i%3}', ('#ffcf8a', '#ffb765', '#ffe3b8')[i % 3], 38),
        )
    for x, yy in ((-0.23, 0.10), (0.25, 0.16), (0.17, -0.02)):
        k.ramo((x, yy, 0.0), 0.05, 9, 0.6, 10, 0.026)
    world((0.02, 0.016, 0.013), 1)
    area((-0.35, -0.30, 0.55), (0, 0, 0.06), (0.25, 0.35), 3.2, (1, 0.88, 0.72))
    area((0.40, 0.15, 0.34), (0, 0, 0.06), (0.10, 0.35), 4.2, (1, 0.78, 0.52))
    area((0, 0.45, 0.5), (0, 0, 0.05), (0.5, 0.1), 4, (1, 0.84, 0.62))
    area((-0.10, -0.62, 0.02), (0, 0, 0.045), (0.5, 0.10), 1.5, (1, 0.90, 0.76))
    camera((-0.04, -0.56, 0.175), (0, -0.02, 0.062), 85, 3.2, (0, -0.07, 0.075))
    return 0.7


def naranjo(k, x, y, h=1.9, R=0.62, n=1100, frutos=34):
    terr = mats.plaster('terracota', '#9c5b3a', 0.8, 0.1, 8)
    k.torno(
        [(0, 0), (0.20, 0), (0.28, 0.40), (0.31, 0.41), (0.31, 0.46), (0.26, 0.46), (0.25, 0.42), (0, 0.40)],
        (x, y, 0),
        terr,
        40,
    )
    tr = mats.plaster('tronco', '#5a4330', 0.9, 0.4, 20)
    tube(
        'tr',
        [(x, y, 0.4), (x + 0.02, y, 0.9), (x - 0.02, y + 0.02, h - 0.3), (x, y, h)],
        [0.035, 0.03, 0.026, 0.02],
        False,
        tr,
        10,
    )
    nar = mats.satin('naranja', '#e07a1c', 0.42, 0.1)
    f = []
    for i in range(n):
        d = k.r.normal(0, 1, 3)
        d /= np.linalg.norm(d)
        q = k.r.uniform(0.70, 0.98)
        k.rama(
            np.array([x, y, h + 0.18]) + d * R * q * [1, 1, 0.92],
            d * 0.45 + k.r.normal(0, 0.62, 3) + [0, 0, -0.12],
            R * k.r.uniform(0.24, 0.42),
        )
    for i in range(frutos):
        d = k.r.normal(0, 1, 3)
        d /= np.linalg.norm(d)
        f.append(np.array([x, y, h + 0.12]) + d * R * k.r.uniform(0.85, 1.0))
    a, b = np.meshgrid(np.linspace(0, TAU, 30), np.linspace(0.02, math.pi - 0.02, 18))
    q = R * 0.74
    grid_mesh(
        'copa',
        np.stack([x + q * np.sin(b) * np.cos(a), y + q * np.sin(b) * np.sin(a), h + 0.18 + q * 0.92 * np.cos(b)], -1),
        closed_u=False,
        mat=mats.satin('copaV', '#1f2b17', 0.95, 0),
    )
    perlas(f, 0.036, nar, k.r, 'frutos', 0.15)


def bombillas(k, a, b, sag, n, r=0.022):
    a, b = np.array(a, float), np.array(b, float)
    t = np.linspace(0, 1, 40)[:, None]
    C = a + (b - a) * t
    C[:, 2] -= (sag * 4 * t * (1 - t))[:, 0]
    tube('cable', C, 0.005, False, mats.satin('cable', '#15110e', 0.6, 0), 6)
    t = np.linspace(0.03, 0.97, n)[:, None]
    C = a + (b - a) * t
    C[:, 2] -= (sag * 4 * t * (1 - t))[:, 0] + 0.05
    return C


def contorno(x0, x1, y0, y1, rc, n):
    """Rectángulo de esquinas suaves: n puntos a distancias iguales, su normal hacia fuera y el perímetro."""
    q = [
        (cx + rc * math.cos(a + t), cy + rc * math.sin(a + t))
        for cx, cy, a in (
            (x1 - rc, y1 - rc, 0),
            (x0 + rc, y1 - rc, math.pi / 2),
            (x0 + rc, y0 + rc, math.pi),
            (x1 - rc, y0 + rc, 1.5 * math.pi),
        )
        for t in np.linspace(0, math.pi / 2, 12)
    ]
    q = np.array(q + [q[0]])
    s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(q, axis=0).T))])
    d = np.linspace(0, s[-1], n, endpoint=False)
    p = np.stack([np.interp(d, s, q[:, 0]), np.interp(d, s, q[:, 1])], 1)
    g = np.roll(p, -1, 0) - np.roll(p, 1, 0)
    g /= np.linalg.norm(g, axis=1, keepdims=True)
    return p, np.stack([g[:, 1], -g[:, 0]], 1), s[-1]


def mesa_larga(k, x, y0, y1, w=1.0, mat=None, sillas=True, flores_=True):
    m = mat or k.blanco
    L = y1 - y0
    p, no, per = contorno(x - w / 2 - 0.004, x + w / 2 + 0.004, y0 - 0.004, y1 + 0.004, 0.03, 1500)
    # Un solo mantel alrededor de la mesa: la tela cae más abierta en cada esquina.
    esq = np.array([(a, b) for a in (x - w / 2, x + w / 2) for b in (y0, y1)])
    e = np.exp(-((np.linalg.norm(p[:, None] - esq[None], axis=2).min(1) / 0.13) ** 2))
    t = np.linspace(0, 1, 26)
    T = t[:, None]
    F = fold_field(np.linspace(0, TAU, 1500, endpoint=False), t, k.r, int(per * 9), 0.42, 0.0, 0.5, 1.0, 0.1)
    f = 0.03 * T + 0.018 * F * T**0.5 + 0.055 * e[None] * T
    grid_mesh(
        'mantel', np.stack([p[:, 0] + no[:, 0] * f, p[:, 1] + no[:, 1] * f, 0.752 * (1 - T) + 0.004 + 0 * F], -1), mat=m
    )
    box('t', (x, (y0 + y1) / 2, 0.752), (w, L, 0.006), m)
    for i, y in enumerate(np.arange(y0 + 0.25, y1 - 0.1, 0.62)):
        for sx in (-1, 1):
            k.plato((x + sx * (w / 2 - 0.17), y, 0.756), 0.13)
            k.copa((x + sx * (w / 2 - 0.34), y + 0.13, 0.756), 0.20, 0.032)
            if sillas:
                link(k.silla(), (x + sx * (w / 2 + 0.26), y, 0), (0, 0, -math.pi / 2 if sx > 0 else math.pi / 2))
    if flores_:
        for y in np.arange(y0 + 0.1, y1, 0.26):
            k.ramo((x + k.r.normal(0, 0.02), y, 0.775), 0.12, 15, 0.62, 16, 0.044, 0.1)
    for y in np.arange(y0 + 0.2, y1, 0.42):
        k.vela((x + k.r.choice([-0.15, 0.15]), y, 0.756), k.r.uniform(0.2, 0.34))
        k.velon((x + k.r.uniform(-0.16, 0.16), y + 0.2, 0.756), 0.026, 0.075)


def e_patio(w, h):
    k = Kit(9)
    cal = mats.plaster('cal', '#e2cfb2', 0.92, 0.25, 3)
    suelo(losas())
    H = 4.6
    for sx in (-1, 1):
        muro_arcos(sx * 5.2, [-1.6, 1.4, 4.4, 7.4, 10.4], 2.1, 2.15, H, cal, 0.5, -6, 13, 'y')
    muro_arcos(12.8, [-3.2, 0, 3.2], 2.2, 2.2, H, cal, 0.5, -5.2, 5.2)
    for sx in (-1, 1):
        grid_mesh('g', np.array([[[sx * 7.6, y, z] for y in (-8, 15)] for z in (0, H)], float), closed_u=False, mat=cal)
        for y in (-0.1, 2.9, 5.9, 8.9):
            naranjo(k, sx * 4.1, y)
        for y in (-1.6, 1.4, 4.4, 7.4, 10.4):
            area((sx * 6.6, y, 2.9), (sx * 6.6, y, 0), (0.5, 0.5), 26, (1, 0.66, 0.36))
    grid_mesh('g', np.array([[[x, 15, z] for x in (-7, 7)] for z in (0, H)], float), closed_u=False, mat=cal)
    area((0, 13.9, 3), (0, 13.9, 0), (6, 0.6), 60, (1, 0.66, 0.36))
    mesa_larga(k, -1.35, 0.6, 8.2, 1.0)
    mesa_larga(k, 1.35, 0.6, 8.2, 1.0)
    B = []
    for y in np.arange(-0.6, 12, 1.5):
        B.append(bombillas(k, (-5.0, y, 4.35), (5.0, y + 0.7, 4.35), 0.62, 17))
        B.append(bombillas(k, (-5.0, y + 0.7, 4.35), (5.0, y, 4.35), 0.80, 17))
    perlas(np.concatenate(B), 0.026, mats.emit('bomb', '#ffc680', 26), None, 'b')
    crepusculo((0.040, 0.052, 0.090), 1.0)
    area((0, -4, 3.8), (0, 3, 0.8), (4, 2), 60, (1, 0.80, 0.58))
    camera((0, -4.9, 1.75), (0, 4.5, 1.62), 30, 5.6, (0, 2.5, 1))
    return 0.75


def e_jardin(w, h):
    k = Kit(12, ('#fbf1e2', '#efd9c6', '#ffffff'))
    suelo(marmol('m', '#d9cbb4', 0.16))
    fe = mats.satin('hierro', '#e9e2d4', 0.4, 0)
    V = []
    W = 5.0
    spring = 2.6
    for y in np.arange(-5, 15.1, 2.0):
        a = np.linspace(math.pi, 0, 44)
        tube(
            'n',
            np.concatenate(
                [
                    [(-W, y, 0)],
                    np.stack([W * np.cos(a), np.full(44, y), spring + W * 0.72 * np.sin(a)], -1),
                    [(W, y, 0)],
                ]
            ),
            0.055,
            False,
            fe,
            8,
        )
    for a in np.linspace(math.pi, 0, 13):
        tube(
            'l',
            [
                (W * math.cos(a), -5, spring + W * 0.72 * math.sin(a)),
                (W * math.cos(a), 15, spring + W * 0.72 * math.sin(a)),
            ],
            0.022,
            False,
            fe,
            6,
        )
    for z in (0.9, 1.75):
        for sx in (-1, 1):
            tube('l', [(sx * W, -5, z), (sx * W, 15, z)], 0.022, False, fe, 6)
    for y in np.arange(-5, 15, 0.5):
        for sx in (-1, 1):
            tube('l', [(sx * W, y, 0), (sx * W, y, spring)], 0.014, False, fe, 5)
    for x in np.linspace(-W, W, 11):
        tube('l', [(x, 15, 0), (x, 15, spring + W * 0.72 * math.sqrt(max(0, 1 - (x / W) ** 2)))], 0.022, False, fe, 6)
    for z in np.arange(0.9, 6, 0.85):
        q = 1 - ((z - spring) / (W * 0.72)) ** 2 if z > spring else 1
        if q > 0:
            tube('l', [(-W * math.sqrt(q), 15, z), (W * math.sqrt(q), 15, z)], 0.018, False, fe, 6)
    r = k.r
    for sx in (-1, 1):
        for y in np.arange(-3.2, 14.5, 0.75):
            hh = r.uniform(0.8, 2.3)
            c = np.array([sx * (W - 0.55 + r.uniform(-0.1, 0.2)), y + r.uniform(-0.2, 0.2), 0])
            for i in range(44):
                d = np.array([r.normal(0, 0.6) - sx * 0.25, r.normal(0, 0.6), r.uniform(-0.2, 1)])
                k.rama(c + [0, 0, hh * r.uniform(0.15, 1)], d, r.uniform(0.28, 0.62))
            for i in range(5):
                d = np.array([-sx * r.uniform(0.4, 1), r.normal(0, 0.7), r.uniform(0, 0.8)])
                k.rosa(c + [-sx * 0.22, r.normal(0, 0.2), hh * r.uniform(0.3, 1)], d, r.uniform(0.045, 0.075))
        for y in (0, 3.4, 6.8, 10.2):
            area((sx * (W - 0.7), y, 0.1), (sx * (W - 0.4), y, 3), (0.3, 0.3), 20, (1, 0.74, 0.44))
    mesa_larga(k, -1.55, 0.4, 7.8, 1.0)
    mesa_larga(k, 1.55, 0.4, 7.8, 1.0)
    for y in (2.2, 6.4, 10.6):
        k.candelabro((0, y, 3.0), 0.72, 3, 12, 2.6, 120)
    ar = np.random.default_rng(7)
    arbolado(
        k,
        [
            (x + ar.uniform(-0.4, 0.4), 18 + ar.uniform(0, 5), ar.uniform(2.6, 5.6), ar.uniform(0.7, 1.3))
            for x in np.arange(-13, 13.1, 1.5)
        ]
        + [
            (sx * (7.4 + ar.uniform(0, 4)), y + ar.uniform(-0.4, 0.4), ar.uniform(2.4, 5.2), ar.uniform(0.7, 1.2))
            for sx in (-1, 1)
            for y in np.arange(-5, 19, 1.7)
        ],
    )
    crepusculo((0.050, 0.062, 0.095), 0.9)
    area((0, -3, 4), (0, 3, 0.6), (4, 2), 110, (1, 0.86, 0.70))
    camera((0, -5.6, 1.6), (0, 5, 1.95), 27, 5.6, (0, 3, 1.2))
    return 0.7


def e_negro(w, h):
    k = Kit(15, ('#f3e3c9', '#d9b48c', '#fff4e2'))
    k.blanco = mats.satin('mantelN', '#14100e', 0.42, 0.5)
    suelo(marmol('neg', '#0f0c0b', 0.07))
    nt = bpy.data.materials['neg'].node_tree
    for n in nt.nodes:
        if n.type == 'VALTORGB':
            n.color_ramp.elements[1].color = mats.srgb('#1d1713')
    ter = mats.satin('terciopelo', '#120d0b', 0.85, 0.35)
    for sx in (-1, 1):
        for y in np.arange(-4, 13, 2.6):
            k.cortina(y, y + 2.3, sx * 6.0, 0, 5.6, ter, 14, 0.07, 'y')
            area((sx * 5.6, y + 2.45, 0.1), (sx * 5.95, y + 2.45, 4), (0.12, 0.12), 22, (1, 0.62, 0.30))
    # Los paños se solapan y hay muro detrás: así no asoma el exterior entre ellos.
    for i, x in enumerate(np.arange(-6, 6, 2.4)):
        k.cortina(x - 0.1, x + 2.5, 13 + 0.05 * (i % 2), 0, 5.6, ter, 14, 0.07)
    box('fondo', (0, 13.4, 2.8), (13.4, 0.1, 5.8), ter)
    for sx in (-1, 1):
        box('costado', (sx * 6.35, 4, 2.8), (0.1, 20, 5.8), ter)
    for x, y, i in ((-3.1, 1.4, 1), (3.1, 1.4, 2), (-3.1, 4.8, 3), (3.1, 4.8, 4), (-3.1, 8.2, 5), (3.1, 8.2, 6)):
        k.mesa(x, y, 0.80, 8, 'alto', True, i)
    box('techo', (0, 4, 5.7), (13, 20, 0.1), ter)
    for x, y in ((-3.1, 1.4), (3.1, 1.4), (-3.1, 4.8), (3.1, 4.8), (-3.1, 8.2), (3.1, 8.2)):
        spot((x * 0.8, y - 0.6, 5.2), (x, y, 0.9), 70, 0.42, 0.6, (1, 0.80, 0.54), 0.1)
    for x, y, z in (
        (0, 1.8, 3.0),
        (0, 5.6, 3.0),
        (0, 9.4, 3.0),
        (-3.3, 3.4, 3.5),
        (3.3, 3.4, 3.5),
        (-3.3, 7.4, 3.5),
        (3.3, 7.4, 3.5),
    ):
        k.candelabro((x, y, z), 0.85 if x == 0 else 0.6, 3, 16 if x == 0 else 11, 2.4, 90 if x == 0 else 40)
    r = k.r
    for sx in (-1, 1):
        for y in np.arange(-2.2, 11, 0.55):
            k.velon((sx * 1.45, y, 0), 0.05, 0.16 + 0.10 * r.random())
    world((0.015, 0.012, 0.010), 1)
    area((0, -4, 3.2), (0, 3, 1), (4, 2), 40, (1, 0.80, 0.56))
    camera((0, -5.9, 1.45), (0, 5, 1.65), 29, 5.6, (0, 2.5, 1.2))
    return 0.9


def e_entrada(w, h):
    k = Kit(21, ('#fbf0df', '#f0d8c4', '#fffaf2'))
    suelo(marmol('m', '#e2d3ba', 0.13))
    yeso = mats.plaster('yeso', '#e4d3b8', 0.9, 0.05, 4)
    r = k.r
    box('muro', (0, 3.6, 3.4), (16, 0.3, 6.8), yeso)
    for i, x in enumerate(np.arange(-6.3, 6.4, 2.1)):
        tube(
            'marco',
            [(x - 0.85, 3.43, 0.5), (x - 0.85, 3.43, 5.2), (x + 0.85, 3.43, 5.2), (x + 0.85, 3.43, 0.5)],
            0.022,
            True,
            yeso,
            8,
        )
    gasa = mats.tulle('gasa', '#fff3df', 0.62, shade=0.4)
    for sx in (-1, 1):
        k.cortina(sx * 0.95, sx * 3.1, 2.75, 0, 5.6, gasa, 16, 0.09, recogida=2.0)
        k.cortina(sx * 1.35, sx * 3.7, 2.95, 0, 5.6, gasa, 16, 0.09)
    R = 1.42
    C = np.array([0, 1.9, 1.52])
    a = np.linspace(0, TAU, 140, endpoint=False)
    tube('aro', np.stack([C[0] + R * np.cos(a), np.full(140, C[1]), C[2] + R * np.sin(a)], -1), 0.028, True, k.oro, 10)
    for i in range(560):
        t = r.uniform(-0.62 * math.pi, 1.12 * math.pi) if r.random() < 0.86 else r.uniform(0, TAU)
        den = math.cos((t - 0.10 * math.pi) * 0.62) ** 2 * 0.8 + 0.35
        d = np.array([math.cos(t), 0, math.sin(t)])
        off = r.normal(0, 1, 3) * [0.13, 0.11, 0.13] * den
        p = C + d * R + off
        n = off / (np.linalg.norm(off) + 1e-6) + [0, -0.7, 0]
        if i % 5 < 2:
            k.rama(p, n + r.normal(0, 0.4, 3), r.uniform(0.22, 0.44))
        else:
            k.rosa(p, n, r.uniform(0.045, 0.088))
    for sx in (-1, 1):
        k.ramo((sx * 1.55, 1.55, 0.22), 0.34, 60, 0.9, 50, 0.075, 0.3)
    for sx in (-1, 1):
        for j in range(16):
            k.velon(
                (sx * (1.05 + r.uniform(0, 0.75)), 0.95 - j * 0.36 + r.uniform(-0.1, 0.1), 0),
                r.uniform(0.035, 0.05),
                r.uniform(0.10, 0.30),
            )
    n0 = set(D.objects)
    q = np.random.default_rng(734)
    zl = waist_line('basque')
    c = '#fbecd3'
    base('#d8cbb8')
    _, P = falda_tul(c, q, zl, R=0.70, layers=4, alpha=0.25, glit=0.14, glit_color='#ffe6b4', hq=0.9)
    _, B = corpino(c, 'sweetheart', zl, 0.9)
    L = '#fff0d6'
    encaje_corpino(B, tex('bodice'), L, trans=0.04)
    cenefa(P, tex('hem'), L, W=1.2, H=0.66)
    drapeado(c, q, 0.9)
    capa(c, q, P, alpha=0.17, hq=0.8, train=0.9, lace_img=tex('hem'), lace_color=L)
    e = D.objects.new('eje', None)
    bpy.context.scene.collection.objects.link(e)
    for o in D.objects:
        if o.type == 'MESH' and o not in n0:
            o.parent = e
    e.location = (0, 1.15, 0)
    e.rotation_euler = (0, 0, math.radians(20))
    k.candelabro((0, 0.3, 3.55), 0.75, 3, 14, 2.2, 80)
    world((0.05, 0.042, 0.034), 1)
    area((-3.2, -2.0, 3.0), (0, 1.2, 1.2), (1.6, 2), 150, (1, 0.86, 0.68))
    area((3.2, -0.6, 2.6), (0, 1.3, 1), (1, 1.8), 80, (1, 0.76, 0.50))
    for sx in (-1, 1):
        area((sx * 2.4, 3.1, 0.15), (sx * 2.4, 3.3, 4), (1, 0.2), 36, (1, 0.70, 0.42))
    camera((0, -6.2, 1.35), (0, 1.6, 1.50), 45, 3.5, (0, 1.0, 1.2))
    return 0.55


def e_pastel(w, h):
    k = Kit(31, ('#fdf5e8', '#f0d5c0', '#fffdf8'))
    r = k.r
    cr = mats.satin('crema', '#f6ead6', 0.55, 0.1, trans=0.12, bump=0.05)
    suelo(k.blanco, 3)
    box('pared', (0, 2.4, 1), (9, 0.2, 5), mats.plaster('p', '#2a1f18', 0.9, 0.1, 3))
    k.torno(
        [
            (0, 0),
            (0.09, 0),
            (0.095, 0.012),
            (0.03, 0.03),
            (0.022, 0.08),
            (0.03, 0.11),
            (0.24, 0.125),
            (0.245, 0.14),
            (0, 0.14),
        ],
        (0, 0, 0),
        k.oro,
        64,
    )
    z = 0.14
    tiers = ((0.200, 0.135), (0.155, 0.125), (0.112, 0.115), (0.072, 0.105))
    th = np.linspace(0, TAU, 360, endpoint=False)
    for i, (R, hh) in enumerate(tiers):
        rib = 0.0032 * np.abs(np.sin(th * (34 - 6 * i) / 2)) if i % 2 == 0 else 0 * th
        pr = [
            (R * 0.0, hh),
            (R * 0.90, hh),
            (R * 0.97, hh - 0.004),
            (R, hh - 0.012),
            (R, 0.010),
            (R * 0.995, 0.0),
            (0, 0),
        ]
        P = np.stack(
            [
                np.stack(
                    [
                        (q + (rib if 0 < j < 6 else 0)) * np.cos(th),
                        (q + (rib if 0 < j < 6 else 0)) * np.sin(th),
                        np.full(360, z + zz),
                    ],
                    -1,
                )
                for j, (q, zz) in enumerate(pr)
            ]
        )
        grid_mesh('piso', P, mat=cr)
        n = int(TAU * R / 0.0135)
        a = np.linspace(0, TAU, n, endpoint=False)
        perlas(np.stack([(R + 0.003) * np.cos(a), (R + 0.003) * np.sin(a), np.full(n, z + 0.006)], -1), 0.0068, cr)
        if i % 2:
            for s in range(9):
                t = np.linspace(0, 1, 30)
                b = TAU * (s + t) / 9
                dz = 0.055 * 4 * t * (1 - t) * 0.5
                perlas(
                    np.stack([(R + 0.003) * np.cos(b), (R + 0.003) * np.sin(b), z + hh * 0.80 - dz], -1),
                    0.0032,
                    k.oro if False else cr,
                )
                perlas(
                    [[(R + 0.004) * math.cos(TAU * s / 9), (R + 0.004) * math.sin(TAU * s / 9), z + hh * 0.80]],
                    0.0055,
                    k.oro,
                )
        tube(
            'filo',
            np.stack([(R + 0.0035) * np.cos(th), (R + 0.0035) * np.sin(th), np.full(360, z + 0.0165)], -1),
            0.0011,
            True,
            k.oro,
            6,
        )
        z += hh

    def racimo(c, d, R, n):
        d = np.array(d, float)
        d /= np.linalg.norm(d)
        for i in range(n):
            q = d * 0.55 + r.normal(0, 0.62, 3)
            q /= np.linalg.norm(q)
            q = q if q @ d > -0.1 else -q
            (k.rosa if i % 4 else k.rama)(
                np.array(c) + q * R * r.uniform(0.55, 1), q, r.uniform(0.020, 0.036) if i % 4 else r.uniform(0.05, 0.10)
            )

    racimo((-0.02, -0.02, z + 0.012), (0, -0.3, 1), 0.052, 30)
    racimo((0.12, -0.10, 0.14 + 0.135 + 0.02), (0.6, -0.8, 0.5), 0.062, 34)
    racimo((-0.09, -0.085, 0.14 + 0.26 + 0.02), (-0.6, -0.7, 0.5), 0.050, 26)
    racimo((-0.17, -0.13, 0.155), (-0.6, -0.8, 0.2), 0.050, 22)
    for x, y, hh in (
        (-0.46, 0.12, 0.30),
        (-0.38, 0.28, 0.22),
        (0.44, 0.18, 0.34),
        (0.52, 0.02, 0.20),
        (0.35, 0.34, 0.26),
    ):
        k.vela((x, y, 0), hh, 0.011)
    for x, y in ((-0.33, -0.10), (0.34, -0.12), (0.60, -0.18), (-0.58, -0.06)):
        k.velon((x, y, 0), 0.030, 0.075)
    hilos = [
        [
            (x + r.normal(0, 0.010), 1.8 + r.normal(0, 0.05), z + r.normal(0, 0.014))
            for z in np.arange(0.03 + r.uniform(0, 0.05), 2.0, 0.098)
        ]
        for x in np.linspace(-1.7, 1.7, 24)
    ]
    for i, (c, f) in enumerate((('#ffcf8a', 13), ('#ffb765', 9), ('#ffe3b8', 17))):
        perlas([p for q in hilos for p in q[i::3]], 0.0062, mats.emit(f'cortina{i}', c, f), r, f'cortina{i}')
    world((0.03, 0.024, 0.02), 1)
    area((-1.0, -1.1, 1.2), (0, 0, 0.35), (0.6, 0.9), 22, (1, 0.87, 0.70))
    area((1.2, 0.5, 0.9), (0, 0, 0.4), (0.3, 0.9), 22, (1, 0.74, 0.46))
    area((-0.8, 0.9, 1.0), (0, 0, 0.45), (0.3, 0.6), 9, (1, 0.80, 0.56))
    camera((-0.15, -2.35, 0.62), (0, 0, 0.355), 85, 2.5, (0, -0.18, 0.38))
    return 0.6


S = dict(
    arcos=e_arcos,
    vals=e_vals,
    mesa=e_mesa,
    corona=e_corona,
    patio=e_patio,
    jardin=e_jardin,
    negro=e_negro,
    entrada=e_entrada,
    pastel=e_pastel,
)
if __name__ == '__main__':
    n = sys.argv[1]
    w, h, spp = map(int, sys.argv[2:5])
    reset()
    IMG.clear()
    t = time.time()
    ex = S[n](w, h)
    setup(w, h, spp, exposure=ex, trans=16, vidrio=True)
    print('BUILD', round(time.time() - t, 1), flush=True)
    shoot(sys.argv[5])
