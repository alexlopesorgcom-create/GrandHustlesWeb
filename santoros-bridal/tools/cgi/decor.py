"""Decoración: rosas, follaje, mesas, sillas, candelabros, cortinajes."""

from pieces import *
from studio import *
import mats

D = bpy.data


def link(me, loc, rot=(0, 0, 0), sc=1.0, name='i'):
    o = D.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = rot
    o.scale = (sc,) * 3 if np.isscalar(sc) else sc
    return o


def sin_disco(o):
    """La luz auxiliar de un candelabro da claridad al piso, pero no se refleja en él como un disco."""
    piso = D.objects.get('suelo')
    if not piso:
        return

    def solo(q, modo):
        c = D.collections.new('luz')
        c.objects.link(piso)
        c.collection_objects[0].light_linking.link_state = modo
        q.light_linking.receiver_collection = c

    p = o.copy()
    bpy.context.scene.collection.objects.link(p)
    p.visible_glossy = False
    solo(o, 'EXCLUDE')
    solo(p, 'INCLUDE')


class Kit:
    """Mallas compartidas para instanciar."""

    def __init__(s, seed=1, rosas=('#f6ead8', '#ecd2bd', '#fff8ee'), hoja='#47573b', hoja2='#7c8a68'):
        s.r = np.random.default_rng(seed)
        s.keep = []
        s.mr = [mats.satin(f'rosa{i}', c, 0.55, 0.35, trans=0.28) for i, c in enumerate(rosas)]
        s.mh = mats.satin('hoja', hoja, 0.45, 0.1, trans=0.2)
        s.mh2 = mats.satin('hoja2', hoja2, 0.55, 0.1, trans=0.2)
        s.oro = mats.metal('oro', '#c9a05c', 0.24)
        s.blanco = mats.satin('mantel', '#efe4d2', 0.6, 0.35, bump=0.1)
        s.cera = mats.satin('cera', '#f7edda', 0.5, 0, trans=0.35)
        s.llama = mats.emit('llama', '#ffb454', 34)
        s.porc = mats.satin('porcelana', '#f7f1e6', 0.18, 0, spec=0.6)
        s.filo = s.oro
        s.vidrio = s.vidrio_()
        s.rosas = [s._stash(s._rosa(k)) for k in range(6)]
        s.hojas = [s._stash(s._rama(k)) for k in range(4)]
        s.silla_ = None

    def _stash(s, o):
        me = o.data
        D.objects.remove(o)
        return me

    def _rosa(s, k):
        r = np.random.default_rng(100 + k)
        VV, FF = [], []
        n0 = 0
        nu, nv = 9, 7
        for i in range(24):
            q = i / 23
            R = 0.10 + 0.90 * q**0.8
            el = 1.45 - 1.15 * q**1.2
            a0 = i * 2.399 + r.normal(0, 0.12)
            u = np.linspace(-1, 1, nu)
            v = np.linspace(0, 1, nv)
            U, V = np.meshgrid(u, v)
            w = (0.34 + 0.62 * q) * np.sin(math.pi * np.clip(V * 0.82 + 0.10, 0, 1)) ** 0.7
            L = R * V * (0.62 + 0.38 * q)
            e = el + (-0.75 * q) * V**3 * (0.6 + 0.4 * q)
            x = 0.10 * q + L * np.cos(e)
            z = L * np.sin(e) * 1.1 + 0.30 * (1 - q) * V + 0.05 * np.sin(U * 4 + i) * V**2 * q
            ph = a0 + U * w / (R * 0.62 + 0.16)
            X = x * np.cos(ph) - 0.0
            Y = x * np.sin(ph)
            VV.append(np.stack([X, Y, z - 0.12 * q], -1).reshape(-1, 3))
            J, I = np.meshgrid(np.arange(nv - 1), np.arange(nu - 1), indexing='ij')
            FF.append(
                np.stack(
                    [n0 + J * nu + I, n0 + J * nu + I + 1, n0 + (J + 1) * nu + I + 1, n0 + (J + 1) * nu + I], -1
                ).reshape(-1, 4)
            )
            n0 += nu * nv
        return raw_mesh('rosa', np.concatenate(VV), np.concatenate(FF), s.mr[k % len(s.mr)])

    def _rama(s, k):
        r = np.random.default_rng(200 + k)
        VV, FF = [], []
        n0 = 0
        nu, nv = 5, 6
        long_ = k < 2
        for i in range(15):
            t = 0.12 + 0.88 * i / 14
            sg = 1 if i % 2 else -1
            Lh = (0.34 if long_ else 0.22) * (1 - 0.45 * t)
            W = Lh * (0.17 if long_ else 0.42)
            u = np.linspace(-1, 1, nu)
            v = np.linspace(0, 1, nv)
            U, V = np.meshgrid(u, v)
            w = W * np.sin(math.pi * V**0.8) ** 0.8
            a = sg * (0.9 + r.normal(0, 0.12))
            x = Lh * V
            y = w * U
            z = -0.10 * Lh * V**2 * 3 + 0.4 * w * U**2 + r.normal(0, 0.01)
            X = x * math.cos(a) - y * math.sin(a) + t
            Y = x * math.sin(a) + y * math.cos(a)
            Z = z - 0.32 * t * t
            VV.append(np.stack([X, Y, Z], -1).reshape(-1, 3))
            J, I = np.meshgrid(np.arange(nv - 1), np.arange(nu - 1), indexing='ij')
            FF.append(
                np.stack(
                    [n0 + J * nu + I, n0 + J * nu + I + 1, n0 + (J + 1) * nu + I + 1, n0 + (J + 1) * nu + I], -1
                ).reshape(-1, 4)
            )
            n0 += nu * nv
        return raw_mesh('rama', np.concatenate(VV), np.concatenate(FF), s.mh if k % 2 == 0 else s.mh2)

    def _ori(s, d):
        q = Vector(d).to_track_quat('Z', 'Y')
        from mathutils import Quaternion

        return (q @ Quaternion((0, 0, 1), s.r.uniform(0, TAU))).to_euler()

    def rosa(s, p, d, R):
        link(s.rosas[s.r.integers(6)], p, s._ori(d), R)

    def rama(s, p, d, L):
        q = Vector(d).to_track_quat('X', 'Z')
        link(s.hojas[s.r.integers(4)], p, q.to_euler(), L)

    def ramo(s, c, R=0.2, n=34, h=0.75, hojas=26, rr=0.045, colgante=0.0):
        """Domo de rosas con follaje."""
        c = np.array(c, float)
        g = math.pi * (3 - math.sqrt(5))
        for i in range(n):
            t = (i + 0.5) / n
            el = math.acos(1 - t * (1.0 + colgante * 0.4))
            a = i * g + s.r.normal(0, 0.12)
            d = np.array([math.sin(el) * math.cos(a), math.sin(el) * math.sin(a), math.cos(el) * h])
            k = s.r.uniform(0.84, 1.08)
            s.rosa(c + d * R * k, d + [0, 0, 0.2], rr * s.r.uniform(0.8, 1.3))
        for i in range(hojas):
            a = s.r.uniform(0, TAU)
            e = s.r.uniform(-0.25 - colgante, 0.8)
            d = np.array([math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e)])
            s.rama(c + d * R * 0.45, d, R * s.r.uniform(0.8, 1.35) * (1 + colgante * 0.5))

    def torno(s, prof, loc, mat, n=48, name='torno'):
        prof = np.array(prof, float)
        a = np.linspace(0, TAU, n, endpoint=False)
        P = np.stack(
            [prof[:, 0:1] * np.cos(a), prof[:, 0:1] * np.sin(a), np.broadcast_to(prof[:, 1:2], (len(prof), n))], -1
        ) + np.array(loc)
        return grid_mesh(name, P, mat=mat)

    def vela(s, loc, h=0.18, r=0.011, base=True):
        x, y, z = loc
        if base:
            s.torno(
                [
                    (0.0, 0),
                    (0.045, 0),
                    (0.047, 0.004),
                    (0.02, 0.010),
                    (0.008, 0.018),
                    (0.008, 0.05),
                    (0.016, 0.058),
                    (0.016, 0.07),
                    (0.010, 0.072),
                ],
                loc,
                s.oro,
                24,
            )
            z += 0.066
        s.torno([(r, 0), (r, h), (r * 0.7, h + 0.003), (0, h + 0.002)], (x, y, z), s.cera, 14)
        fl = [(0.0, 0), (0.0045, 0.006), (0.0062, 0.014), (0.004, 0.026), (0.0005, 0.042)]
        s.torno(fl, (x, y, z + h + 0.006), s.llama, 10)

    def velon(s, loc, r=0.035, h=0.10):
        x, y, z = loc
        s.torno([(r * 1.35, 0), (r * 1.38, h * 1.35), (r * 1.33, h * 1.35), (r * 1.30, 0.004)], loc, s.vidrio, 28)
        s.torno([(r, 0.003), (r, h * 0.8), (0, h * 0.78)], loc, s.cera, 20)
        s.torno(
            [(0.0, 0), (0.005, 0.006), (0.007, 0.016), (0.004, 0.030), (0.0005, 0.048)],
            (x, y, z + h * 0.8 + 0.004),
            s.llama,
            10,
        )

    def plato(s, loc, R=0.135):
        x, y, z = loc
        s.torno(
            [
                (0, 0.004),
                (R * 0.62, 0.004),
                (R * 0.72, 0.010),
                (R * 1.12, 0.017),
                (R * 1.12, 0.019),
                (R * 0.7, 0.013),
                (R * 0.6, 0.007),
                (0, 0.007),
            ],
            (x, y, z),
            s.oro,
            56,
        )
        s.torno(
            [
                (0, 0.012),
                (R * 0.60, 0.012),
                (R * 0.68, 0.018),
                (R * 0.97, 0.027),
                (R * 0.97, 0.029),
                (R * 0.66, 0.021),
                (R * 0.58, 0.015),
                (0, 0.015),
            ],
            (x, y, z),
            s.porc,
            56,
        )
        s.torno([(R * 0.955, 0.0285), (R * 0.975, 0.0295), (R * 0.98, 0.0275)], (x, y, z), s.oro, 56)

    def copa(s, loc, h=0.21, r=0.034, vino=False):
        x, y, z = loc
        p = [
            (0, 0.002),
            (0.034, 0.002),
            (0.034, 0.004),
            (0.006, 0.008),
            (0.0035, 0.02),
            (0.0035, h * 0.48),
            (0.010, h * 0.52),
            (r * 0.9, h * 0.66),
            (r, h * 0.80),
            (r * 0.86, h),
            (r * 0.83, h),
            (r * 0.965, h * 0.80),
            (r * 0.86, h * 0.665),
            (0.006, h * 0.535),
            (0, h * 0.53),
        ]
        s.torno(p, loc, s.vidrio, 32)

    def silla(s):
        if s.silla_ is None:
            obs = []
            r = 0.011

            def t(a, b, rr=r):
                obs.append(tube('t', np.linspace(a, b, 3), rr, False, s.oro, 8))

            for x in (-0.19, 0.19):
                t((x, -0.19, 0), (x * 0.95, -0.18, 0.44))
                t((x, 0.20, 0), (x * 0.92, 0.19, 0.46))
                t((x * 0.92, 0.19, 0.46), (x * 0.90, 0.26, 0.92))
            for z in (0.16, 0.26):
                t((-0.185, -0.185, z), (0.185, -0.185, z), 0.007)
                t((-0.185, 0.195, z), (0.185, 0.195, z), 0.007)
                t((-0.185, -0.185, z), (-0.185, 0.195, z), 0.007)
                t((0.185, -0.185, z), (0.185, 0.195, z), 0.007)
            for z, y in ((0.62, 0.213), (0.78, 0.238), (0.90, 0.257)):
                t((-0.172, y, z), (0.172, y, z), 0.009)
            for x in np.linspace(-0.12, 0.12, 6):
                t((x, 0.213, 0.62), (x, 0.255, 0.90), 0.006)
            obs.append(box('as', (0, 0, 0.455), (0.40, 0.40, 0.03), s.oro))
            obs.append(box('coj', (0, 0, 0.485), (0.38, 0.38, 0.035), s.blanco))
            V, F, M = [], [], []
            k = 0
            for o in obs:
                me = o.data
                v = np.empty(len(me.vertices) * 3)
                me.vertices.foreach_get('co', v)
                v = v.reshape(-1, 3)
                f = np.empty(len(me.loops), int)
                me.loops.foreach_get('vertex_index', f)
                f = f.reshape(-1, 4)
                V.append(v)
                F.append(f + k)
                M += [1 if o.name.startswith('coj') else 0] * len(f)
                k += len(v)
                D.objects.remove(o)
            o = raw_mesh('silla', np.concatenate(V), np.concatenate(F), s.oro)
            o.data.materials.append(s.blanco)
            o.data.polygons.foreach_set('material_index', np.array(M, np.int32))
            s.silla_ = o.data
            D.objects.remove(o)
        return s.silla_

    def mesa(s, x, y, R=0.78, sillas=8, centro='alto', servicio=True, seed=0):
        r = np.random.default_rng(seed + 50)
        th = np.linspace(0, TAU, 520, endpoint=False)
        t = np.linspace(0, 1, 40)
        F = fold_field(th, t, r, 26, 0.42, 0.7, 0.5, 1.0, 0.2)
        T = t[:, None]
        rad = R + 0.012 * np.sin(T * math.pi / 2) + 0.10 * T + 0.030 * F * T**0.6
        z = 0.75 * (1 - T) + 0.004
        P = np.stack([x + rad * np.cos(th), y + rad * np.sin(th), np.broadcast_to(z, rad.shape)], -1)
        top = np.stack(
            [
                np.stack([x + R * q * np.cos(th), y + R * q * np.sin(th), np.full_like(th, 0.754)], -1)
                for q in (0.001, 0.5, 0.96, 1.0)
            ]
        )
        top[-1, :, 2] = 0.7535
        P = np.concatenate([top, P[1:]], 0)
        grid_mesh('mantel', P, mat=s.blanco)
        if centro == 'alto':
            s.torno(
                [
                    (0, 0),
                    (0.09, 0),
                    (0.09, 0.008),
                    (0.015, 0.02),
                    (0.011, 0.30),
                    (0.011, 0.52),
                    (0.05, 0.545),
                    (0.05, 0.55),
                ],
                (x, y, 0.754),
                s.oro,
                28,
            )
            s.ramo((x, y, 1.33), 0.24, 44, 0.8, 34, 0.05, 0.5)
        elif centro == 'bajo':
            s.ramo((x, y, 0.80), 0.20, 36, 0.62, 26, 0.048, 0.1)
        for i in range(5):
            a = TAU * i / 5 + 0.4
            s.velon((x + 0.33 * math.cos(a), y + 0.33 * math.sin(a), 0.754), 0.026, 0.075)
        for i in range(sillas):
            a = TAU * i / sillas + 0.2
            ca, sa = math.cos(a), math.sin(a)
            if servicio:
                s.plato((x + (R - 0.17) * ca, y + (R - 0.17) * sa, 0.754), 0.118)
                s.copa((x + (R - 0.33) * math.cos(a + 0.18), y + (R - 0.33) * math.sin(a + 0.18), 0.754), 0.19, 0.03)
            link(s.silla(), (x + (R + 0.20) * ca, y + (R + 0.20) * sa, 0), (0, 0, a - math.pi / 2))

    def candelabro(s, loc, R=0.8, tiers=3, velas=14, cadena=2.0, luz=60, cristal=True):
        x, y, z = loc
        tube('cad', [(x, y, z + 0.7), (x, y, z + 0.7 + cadena)], 0.010, False, s.oro, 8)
        pts = []
        for k in range(tiers):
            rr = R * (1 - 0.34 * k)
            zz = z + 0.36 * k
            a = np.linspace(0, TAU, 90, endpoint=False)
            tube('aro', np.stack([x + rr * np.cos(a), y + rr * np.sin(a), np.full(90, zz)], -1), 0.013, True, s.oro, 10)
            n = max(5, int(velas * (1 - 0.3 * k)))
            for i in range(n):
                b = TAU * i / n
                px, py = x + rr * math.cos(b), y + rr * math.sin(b)
                s.torno([(0, 0), (0.020, 0.004), (0.024, 0.018), (0.010, 0.02)], (px, py, zz + 0.008), s.oro, 14)
                s.torno([(0.009, 0), (0.009, 0.085), (0, 0.086)], (px, py, zz + 0.026), s.cera, 10)
                s.torno(
                    [(0, 0), (0.007, 0.010), (0.010, 0.022), (0.006, 0.042), (0.0006, 0.066)],
                    (px, py, zz + 0.116),
                    s.llama,
                    10,
                )
                tube(
                    'br',
                    np.array(
                        [
                            (x + 0.02 * math.cos(b), y + 0.02 * math.sin(b), zz + 0.16),
                            (x + rr * 0.5 * math.cos(b), y + rr * 0.5 * math.sin(b), zz - 0.03),
                            (px, py, zz),
                        ]
                    ),
                    0.006,
                    False,
                    s.oro,
                    6,
                )
            m = int(80 * (1 - 0.3 * k))
            for i in range(m):
                b = TAU * i / m
                for q in range(5):
                    pts.append((x + rr * math.cos(b), y + rr * math.sin(b), zz - 0.028 - 0.030 * q))
            if k < tiers - 1:
                for i in range(28):
                    b = TAU * i / 28
                    r2 = R * (1 - 0.34 * (k + 1))
                    for q in np.linspace(0.06, 0.94, 16):
                        pts.append(
                            (
                                x + (rr * (1 - q) + r2 * q) * math.cos(b),
                                y + (rr * (1 - q) + r2 * q) * math.sin(b),
                                zz + 0.36 * q - 0.10 * math.sin(math.pi * q),
                            )
                        )
        if cristal:
            perlas(pts, 0.0092, s.cristal(), s.r, 'cristales', 0.25)
        l = D.lights.new('p', 'POINT')
        l.energy = luz
        l.color = (1, 0.76, 0.48)
        l.shadow_soft_size = 0.35
        o = D.objects.new('p', l)
        bpy.context.scene.collection.objects.link(o)
        o.location = (x, y, z - 0.25)
        sin_disco(o)

    def vidrio_(s):
        m, nt, out = mats._nt('vidrio')
        g = nt.nodes.new('ShaderNodeBsdfGlossy')
        g.inputs[0].default_value = (1, 0.98, 0.95, 1)
        g.inputs['Roughness'].default_value = 0.03
        t = nt.nodes.new('ShaderNodeBsdfTransparent')
        t.inputs[0].default_value = (0.97, 0.965, 0.95, 1)
        x = nt.nodes.new('ShaderNodeMixShader')
        f = nt.nodes.new('ShaderNodeLayerWeight')
        f.inputs[0].default_value = 0.42
        nt.links.new(mats.mth(nt, 'MULTIPLY_ADD', f.outputs['Fresnel'], 0.9, 0.02), x.inputs[0])
        nt.links.new(t.outputs[0], x.inputs[1])
        nt.links.new(g.outputs[0], x.inputs[2])
        nt.links.new(x.outputs[0], out.inputs[0])
        return m

    def cristal(s):
        if 'cristal' in D.materials:
            return D.materials['cristal']
        m, nt, out = mats._nt('cristal')
        g = nt.nodes.new('ShaderNodeBsdfGlossy')
        g.inputs[0].default_value = (1, 0.97, 0.92, 1)
        g.inputs['Roughness'].default_value = 0.05
        t = nt.nodes.new('ShaderNodeBsdfTransparent')
        x = nt.nodes.new('ShaderNodeMixShader')
        f = nt.nodes.new('ShaderNodeFresnel')
        f.inputs[0].default_value = 2.0
        nt.links.new(f.outputs[0], x.inputs[0])
        nt.links.new(t.outputs[0], x.inputs[1])
        nt.links.new(g.outputs[0], x.inputs[2])
        nt.links.new(x.outputs[0], out.inputs[0])
        return m

    def cortina(s, x0, x1, y, z0, z1, mat, n=16, amp=0.05, ax='x', recogida=None):
        """Cortinaje vertical con pliegues; recogida = altura del alzapaño."""
        nu = 420
        u = np.linspace(0, 1, nu)
        t = np.linspace(0, 1, 70)
        F = fold_field(u * TAU * 0.98, t, s.r, n, 0.42, 0.0, 0.35, 1.0, 0.1)
        T = t[:, None]
        A = u[None] * np.ones_like(T)
        if recogida:
            k = np.exp(-(((T - (z1 - recogida) / (z1 - z0)) / 0.22) ** 2))
            A = A * (1 - 0.62 * k)
        a = x0 + (x1 - x0) * A
        b = y + amp * (F / (np.abs(F).max() + 1e-6)) * 1.6
        z = np.broadcast_to(z1 + (z0 - z1) * T, a.shape)
        P = np.stack([a, b, z], -1) if ax == 'x' else np.stack([b, a, z], -1)
        return grid_mesh('cortina', P, closed_u=False, mat=mat)

    def guirnalda(s, a, b, w, sag, mat, n=10):
        """Tela suspendida entre dos puntos."""
        a, b = np.array(a, float), np.array(b, float)
        t = np.linspace(0, 1, 60)[:, None]
        u = np.linspace(-1, 1, 60)[None]
        d = b - a
        side = np.cross(d, [0, 0, 1.0])
        side /= np.linalg.norm(side)
        C = a + (b - a) * t[..., None] * 1.0
        C = np.broadcast_to(a + d * t[..., None], (60, 60, 3)).copy()
        C[..., 2] -= sag * 4 * t * (1 - t)
        wv = 0.022 * np.sin(u * n * 1.6 + s.r.uniform(0, 6)) + 0.012 * np.sin(u * n * 3.1 + 2 * t)
        C += side * (u * w * (0.55 + 0.45 * np.sin(math.pi * t)))[..., None]
        C[..., 2] += wv - 0.10 * w * (1 - u**2) * np.sin(math.pi * t)
        return grid_mesh('tela', C, closed_u=False, mat=mat)
