"""Piezas de confección. Cada función devuelve los objetos creados."""

from core import *
import mats


def normals(P, closed=True):
    if closed:
        du = np.roll(P, -1, 1) - np.roll(P, 1, 1)
    else:
        du = np.gradient(P, axis=1)
    dv = np.gradient(P, axis=0)
    n = np.cross(du, dv)
    n /= np.linalg.norm(n, axis=2, keepdims=True) + 1e-12
    c = P.mean((0, 1))
    s = np.sign(((P - c) * n)[..., :2].sum(-1).mean() or 1)
    return n * s


def maniqui(mat, brass, neck_h=0.0):
    th = np.linspace(0, TAU, 160, endpoint=False)
    z = np.linspace(0.75, 1.575, 150)
    T, Z = np.meshgrid(th, z)
    a = grid_mesh('form', torso(T, Z), mat=mat)
    zz = np.array([1.572, 1.577, 1.585, 1.592, 1.598, 1.603, 1.609, 1.617, 1.63, 1.642, 1.651, 1.656, 1.658])
    rr = np.array([0.0535, 0.056, 0.0565, 0.054, 0.045, 0.024, 0.012, 0.009, 0.0145, 0.0165, 0.0125, 0.006, 0.0004])
    b = grid_mesh(
        'cap',
        np.stack(
            [rr[:, None] * np.cos(th), rr[:, None] * np.sin(th), np.broadcast_to(zz[:, None], (len(zz), 160))], -1
        ),
        mat=brass,
    )
    # costuras del maniquí
    o = [a, b]
    for x0 in (0.0,):
        zz = np.linspace(1.0, 1.57, 80)
        o.append(tube('seam', torso(np.full(80, -math.pi / 2), zz, 0.0006), 0.0009, False, mat))
    return o


# ------------------------------------------------------------- faldas
def falda_tul(
    c,
    rng,
    zl,
    R=0.70,
    layers=4,
    alpha=0.24,
    glit=0.0,
    glit_color='#fff2d8',
    hq=1.0,
    train=0.0,
    lining=None,
    hip=0.225,
    folds=62,
    amp=0.017,
):
    o = []
    nu, nv = int(1300 * hq), int(130 * hq)
    _, _, P, _ = skirt_surface(
        int(800 * hq), 110, rng, R=R - 0.04, zline=zl, amp=0.018, folds=36, off=-0.02, hip=hip, train=train
    )
    o.append(grid_mesh('lining', P, mat=mats.satin('forro', lining or c, 0.55, 0.2, trans=0.08)))
    for i in range(layers):
        last = i == layers - 1
        m = mats.tulle(f'tul{i}', c, alpha=alpha, glit=glit * (1.0 if last else 0.5), glit_color=glit_color)
        _, t, P, _ = skirt_surface(
            nu,
            nv,
            rng,
            R=R + 0.016 * i,
            zline=zl,
            amp=amp + 0.002 * i,
            folds=folds + 8 * i,
            off=0.012 * i,
            width=0.42,
            hip=hip,
            train=train,
            big=0.026,
        )
        o.append(grid_mesh(f'tulle{i}', P, mat=m))
    return o, P


def falda_saten(
    c, rng, zl, R=0.70, train=0.0, hq=1.0, rough=0.36, folds=26, amp=0.036, hip=0.20, sheen=0.25, name='saten'
):
    m = mats.satin(name, c, rough, sheen, bump=0.12, crease=0.10)
    _, _, P, _ = skirt_surface(
        int(1500 * hq),
        int(170 * hq),
        rng,
        R=R,
        zline=zl,
        amp=amp,
        folds=folds,
        width=0.34,
        grow=0.42,
        hip=hip,
        train=train,
        sharp=0.9,
        late=0.3,
        wander=0.6,
        big=0.034,
        hem=0.002,
        gather=0.0055,
    )
    return [grid_mesh('satin', P, mat=m)], P


def falda_linea(c, rng, zl, R=0.56, hq=1.0, alpha=0.25, glit=0.0, layers=3, train=0.25, glit_color='#fff2d8'):
    return falda_tul(
        c,
        rng,
        zl,
        R=R,
        layers=layers,
        alpha=alpha,
        glit=glit,
        hq=hq,
        train=train,
        hip=0.115,
        folds=44,
        amp=0.015,
        glit_color=glit_color,
    )


def falda_volantes(c, rng, zl, R=0.70, tiers=7, hq=1.0, edge=None, opaque=0.80, amp=0.028, kf=62, train=0.0, gap=1.0):
    o = []
    nu, nv = int(2600 * hq), int(26 * hq)
    lin = mats.satin('forro', c, 0.5, 0.2, trans=0.05)
    th, tt, B, _ = skirt_surface(
        720, 200, rng, R=R - 0.05, zline=zl, amp=0.004, folds=30, hip=0.225, train=train, big=0.012
    )
    o.append(grid_mesh('under', B, mat=lin))
    th = np.linspace(0, TAU, nu, endpoint=False)
    m = mats.tulle('organza', c, alpha=opaque, sheen=0.3)
    em = mats.satin('ribete', edge or c, 0.3, 0.3)
    rows = np.linspace(0, 1, 200)
    thb = np.linspace(0, TAU, 721)
    Bw = np.concatenate([B, B[:, :1]], 1)
    N = normals(B)
    Nw = np.concatenate([N, N[:, :1]], 1)
    arc = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(B, axis=0), axis=2).mean(1))])
    arc /= arc[-1]

    def samp(A, th_, s_):
        j = np.interp(s_, arc, np.arange(200))
        j0 = np.clip(j.astype(int), 0, 198)
        fj = (j - j0)[..., None]
        i = (th_ % TAU) / TAU * 720
        i0 = np.clip(i.astype(int), 0, 719)
        fi = (i - i0)[..., None]
        return (A[j0, i0] * (1 - fi) + A[j0, i0 + 1] * fi) * (1 - fj) + (
            A[j0 + 1, i0] * (1 - fi) + A[j0 + 1, i0 + 1] * fi
        ) * fj

    st = np.linspace(0.02, 0.86, tiers)
    L = (st[1] - st[0]) * 1.75 * gap
    for i, s0 in enumerate(st):
        rr = 0.22 + 0.78 * s0
        k = int(kf * rr * rng.uniform(0.92, 1.08)) + 6
        phi = 1.6 * noise1d(th, rng, 2, 11, 0.4)
        am = 1 + 0.28 * noise1d(th, rng, 3, 22, 0.3)
        w = k * th + phi
        v = np.linspace(0, 1, nv)[:, None]
        tilt = 0.018 * noise1d(th, rng, 1, 5, 0.5)
        Li = min(L, 0.995 - s0)
        s = s0 + tilt * (s0 > 0.05) + Li * v
        thp = th[None] + (0.95 / k) * v**1.1 * np.sin(2 * w)[None]
        base = samp(Bw, thp, np.clip(s, 0, 1))
        nn = samp(Nw, thp, np.clip(s, 0, 1))
        a = amp * (0.55 + 0.6 * rr)
        wave = np.sin(w)[None] + 0.25 * np.sin(3 * w + phi)[None] * v
        d = 0.006 + (0.070 * rr + 0.012) * v**0.85 + a * am[None] * v**1.15 * wave
        P = base + nn * d[..., None]
        P[..., 2] = np.maximum(P[..., 2] + 0.030 * rr * v**1.4 * np.sin(w)[None], 0.004)
        o.append(grid_mesh(f'vol{i}', P, mat=m))
        o.append(tube(f'rib{i}', P[-1], 0.0017, True, em, 6))
    # pretina que tapa el arranque
    return o, B


# ------------------------------------------------------------- bordados
def arcs_from_hem(P):
    d = np.linalg.norm(np.diff(P, axis=0), axis=2).mean(1)
    s = np.concatenate([[0], np.cumsum(d)])
    return s[-1] - s


def cenefa(
    P,
    img,
    color,
    W=1.25,
    H=0.70,
    lift=0.007,
    repeats=None,
    flip=False,
    metal_=0.0,
    glit=0.0,
    rough=0.42,
    rot=0.0,
    trans=0.05,
):
    """Aplica la textura desde el bajo (o desde la cintura si flip) siguiendo los pliegues."""
    s = arcs_from_hem(P)
    s = s if not flip else s[0] - s
    keep = np.where(s <= H * 1.0)[0]
    Q = P[keep]
    N = normals(P)[keep]
    Q = Q + N * lift
    nu = P.shape[1]
    R = np.hypot(P[-1, :, 0], P[-1, :, 1]).mean()
    rep = repeats or max(1, round(TAU * R / W))
    u = np.linspace(0, rep, nu + 1) + rot
    v = np.clip(s[keep] / H, 0.001, 0.999)
    uv = np.stack(np.broadcast_arrays(u[None], v[:, None]), -1)
    return [
        grid_mesh(
            'cenefa', Q, uv=uv, mat=mats.lace('encajeF', img, color, metal_=metal_, glit=glit, rough=rough, trans=trans)
        )
    ]


def corpino(c, neck, zl, hq=1.0, rough=0.38, sheen=0.3, bones=True, mat=None):
    o = []
    m = mat or mats.satin('corp', c, rough, sheen, bump=0.12)
    th, v, P = bodice_surface(int(420 * hq), int(100 * hq), neck, zl, off=0.0065)
    x = np.cos(th)
    if bones:
        N = normals(P)
        d = np.zeros(P.shape[:2])
        for a in (
            -math.pi / 2,
            -math.pi / 2 - 0.52,
            -math.pi / 2 + 0.52,
            -math.pi / 2 - 1.02,
            -math.pi / 2 + 1.02,
            -0.05,
            math.pi + 0.05,
            0.62,
            math.pi - 0.62,
        ):
            dd = (th - a + math.pi) % TAU - math.pi
            dd = dd[None] * np.ones((len(v), 1))
            d -= 0.0016 * np.exp(-((dd / 0.018) ** 2))
            d += 0.0011 * (np.exp(-(((dd - 0.05) / 0.018) ** 2)) + np.exp(-(((dd + 0.05) / 0.018) ** 2)))
        P = P + N * d[..., None]
    o.append(grid_mesh('bodice', P, mat=m))
    o.append(tube('vivo', P[-1] + [0, 0, 0.0005], 0.0026, True, m, 8))
    return o, P


def encaje_corpino(P, img, color, W=0.42, H=0.36, lift=0.0022, metal_=0.0, glit=0.0, rough=0.42, trans=0.04, fade=None):
    nu = P.shape[1]
    th = np.linspace(0, TAU, nu + 1)
    a = np.abs((th + math.pi / 2 + math.pi) % TAU - math.pi) / math.pi
    z = P[..., 2]
    zw = np.concatenate([z, z[:, :1]], 1)
    v = (zw - 0.93) / H
    uv = np.stack([np.broadcast_to(a * 0.42 / W, v.shape), v], -1)
    return [
        grid_mesh(
            'encajeC',
            P + normals(P) * lift,
            uv=uv,
            mat=mats.lace('encajeC', img, color, metal_=metal_, glit=glit, rough=rough, trans=trans),
        )
    ]


def cinturon(zl, mat, r=0.0035, rows=2, off=0.011):
    th = np.linspace(0, TAU, 300, endpoint=False)
    o = []
    for i in range(rows):
        o.append(tube(f'cint{i}', torso(th, zl(th) + 0.006 + i * r * 2.1, off), r, True, mat, 10))
    return o


def perlas(pts, r, mat, rng=None, name='perlas', jitter=0.35, seg=10, liso=True):
    """Fusiona N esferas. `seg`: lados de cada una (más en primeros planos); `liso=False` las talla en facetas."""
    an = seg // 2 + 1
    pts = np.asarray(pts)
    n = len(pts)
    a = np.linspace(0, TAU, seg, endpoint=False)
    b = np.linspace(-math.pi / 2, math.pi / 2, an + 1)
    S = np.stack(
        [np.outer(np.cos(b), np.cos(a)), np.outer(np.cos(b), np.sin(a)), np.outer(np.sin(b), np.ones(seg))], -1
    )
    rr = r * (1 + (rng.uniform(-jitter, jitter, n) if rng is not None else 0))
    if np.isscalar(rr):
        rr = np.full(n, rr)
    V = (pts[:, None, None] + S[None] * rr[:, None, None, None]).reshape(-1, 3)
    I, J, K = np.meshgrid(np.arange(n), np.arange(an), np.arange(seg), indexing='ij')
    base = I * seg * (an + 1)
    F = np.stack(
        [
            base + J * seg + K,
            base + J * seg + (K + 1) % seg,
            base + (J + 1) * seg + (K + 1) % seg,
            base + (J + 1) * seg + K,
        ],
        -1,
    ).reshape(-1, 4)
    return [raw_mesh(name, V, F, mat, liso)]


def raw_mesh(name, V, F, mat, smooth=True, uv=None):
    me = bpy.data.meshes.new(name)
    nf = len(F)
    k = F.shape[1]
    me.vertices.add(len(V))
    me.vertices.foreach_set('co', V.astype(np.float32).ravel())
    me.loops.add(nf * k)
    me.loops.foreach_set('vertex_index', F.astype(np.int32).ravel())
    me.polygons.add(nf)
    me.polygons.foreach_set('loop_start', np.arange(0, nf * k, k, dtype=np.int32))
    me.polygons.foreach_set('loop_total', np.full(nf, k, dtype=np.int32))
    me.polygons.foreach_set('use_smooth', np.full(nf, smooth))
    me.update(calc_edges=True)
    me.validate()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    me.materials.append(mat)
    return ob


# ------------------------------------------------------------- flores 3D
def flor_mesh(rng, petals=5, rings=2, R=0.028, cup=0.5, slim=0.62, tip=0.0):
    """Malla (V,F) de una flor de pétalos curvados; eje +Z."""
    nu, nv = 7, 8
    VV, FF = [], []
    k = 0
    for r in range(rings):
        rr = R * (1 - 0.32 * r)
        cp = cup + 0.55 * r
        m = petals if r == 0 else max(3, petals - 1)
        for i in range(m):
            a0 = TAU / m * i + r * 0.6 + rng.normal(0, 0.08)
            u = np.linspace(-1, 1, nu)
            v = np.linspace(0.02, 1, nv)
            U, Vv = np.meshgrid(u, v)
            w = slim * rr * np.sin(math.pi * np.clip(Vv, 0, 1) ** 0.62 * 0.90) ** 0.75 * (1 - tip * Vv)
            L = rr * Vv
            el = cp * Vv**1.3 * (1 + rng.normal(0, 0.08))
            x = L * np.cos(el)
            z = L * np.sin(el) + 0.35 * w * U**2 + 0.10 * rr * np.sin(U * 3 + rng.uniform(0, 6)) * Vv**2
            y = w * U
            z += r * 0.0015 + rng.uniform(0, 0.0006)
            X = x * math.cos(a0) - y * math.sin(a0)
            Y = x * math.sin(a0) + y * math.cos(a0)
            VV.append(np.stack([X, Y, z], -1).reshape(-1, 3))
            J, I = np.meshgrid(np.arange(nv - 1), np.arange(nu - 1), indexing='ij')
            FF.append(
                np.stack(
                    [k + J * nu + I, k + J * nu + I + 1, k + (J + 1) * nu + I + 1, k + (J + 1) * nu + I], -1
                ).reshape(-1, 4)
            )
            k += nu * nv
    return np.concatenate(VV), np.concatenate(FF)


def flores(P, N, idx, rng, mat, center, R=0.028, name='flores', **kw):
    """Coloca flores en vértices (j,i) de la superficie P con normal N, fusionadas en una malla."""
    VV, FF, cen = [], [], []
    k = 0
    var = [flor_mesh(rng, R=1.0, **kw) for _ in range(5)]
    for j, i in idx:
        V, F = var[rng.integers(5)]
        n = N[j, i]
        t = np.cross(n, [0, 0, 1.0])
        t /= np.linalg.norm(t) + 1e-9
        b = np.cross(n, t)
        a = rng.uniform(0, TAU)
        t2 = t * math.cos(a) + b * math.sin(a)
        b2 = np.cross(n, t2)
        s = R * rng.uniform(0.6, 1.25)
        M = np.stack([t2, b2, n], 0)
        VV.append(V * s @ M + P[j, i] + n * 0.006)
        FF.append(F + k)
        k += len(V)
        for _ in range(6):
            cen.append(
                P[j, i]
                + n * (0.006 + s * 0.22)
                + (t2 * rng.normal() + b2 * rng.normal()) * s * 0.10
                + n * rng.uniform(0, s * 0.12)
            )
    o = [raw_mesh(name, np.concatenate(VV), np.concatenate(FF), mat)]
    o += perlas(cen, R * 0.062, center, rng, name + '_c')
    return o


# ------------------------------------------------------------- hombros, mangas, capa, moño
def drapeado(c, rng, hq=1.0, mat=None):
    """Escote caído: banda plisada que rodea hombros."""
    m = mat or mats.satin('drape', c, 0.36, 0.35, trans=0.05)
    nu, nv = int(700 * hq), int(70 * hq)
    f = np.linspace(0, TAU, nu, endpoint=False)
    v = np.linspace(0, 1, nv)[:, None]
    c_, s_ = np.cos(f), np.sin(f)
    fr = np.clip(-s_, 0, 1)
    bk = np.clip(s_, 0, 1)
    sd = np.abs(c_) ** 3
    X = 0.204 * np.sign(c_) * np.abs(c_) ** 0.80
    Y = np.where(s_ < 0, 0.146, 0.118) * np.sign(s_) * np.abs(s_) ** 0.80
    zc = 1.303 - 0.062 * sd - 0.026 * np.exp(-((X / 0.035) ** 2)) * fr - 0.035 * np.exp(-((X / 0.06) ** 2)) * bk
    h = 0.046 + 0.088 * sd - 0.018 * np.exp(-((X / 0.028) ** 2)) * fr
    r = np.hypot(X, Y)
    ux, uy = X / r, Y / r
    q1 = 4.4 * v + 0.16 * np.sin(3 * f + 1) + 0.09 * np.sin(7 * f) + 0.05 * np.sin(13 * f)
    pl = 0.0085 * (1 - np.abs(np.sin(math.pi * q1)) ** 0.7) + 0.0026 * np.sin(TAU * (9.3 * v + 0.3 * np.sin(5 * f)))
    pl = pl + 0.003 * np.sin(38 * f + 5 * np.sin(3 * f))[None] * np.exp(-((X / 0.03) ** 2))
    out = 0.015 * np.sin(math.pi * v) ** 0.7 + pl + 0.034 * v * sd - 0.012 * sd
    P = np.stack([X + ux * out, Y + uy * out, zc + h * (0.5 - v) - 0.006 * np.sin(6 * f)[None] * v * sd], -1)
    return [grid_mesh('drape', P, mat=m)]


def globos(c, rng, hq=1.0, alpha=None, glit=0.0):
    o = []
    m = (
        mats.tulle('globo', c, alpha=alpha, glit=glit, sheen=0.25)
        if alpha
        else mats.satin('globo', c, 0.38, 0.3, trans=0.12)
    )
    band = mats.satin('banda', c, 0.34, 0.3)
    for sg in (-1, 1):
        C = np.array([sg * 0.192, -0.004, 1.232])
        ax = np.array([sg * 0.30, -0.03, -0.95])
        ax /= np.linalg.norm(ax)
        e1 = np.cross(ax, [0, 1, 0])
        e1 /= np.linalg.norm(e1)
        e2 = np.cross(ax, e1)
        nu, nv = int(480 * hq), int(80 * hq)
        f = np.linspace(0, TAU, nu, endpoint=False)
        v = np.linspace(0, 1, nv)[:, None]
        for layer in range(2 if alpha else 1):
            ga = 24 + 5 * layer
            ph = 1.3 * noise1d(f, rng, 2, 9, 0.4)
            ed = 1 - np.sin(math.pi * v) ** 0.8
            vv_ = np.clip(v, 0, 1) ** 0.78
            rad = (
                0.050
                + (0.062 + 0.006 * layer) * np.sin(math.pi * vv_) ** 0.60 * (1 + 0.09 * noise1d(f, rng, 2, 6, 0.5))
                + (0.0085 + 0.003 * ed)
                * (1 - 2 * np.abs(np.sin((ga * f + ph) / 2)) ** 0.8)
                * (np.sin(math.pi * v) ** 0.45)
                + 0.003 * np.sin(2.3 * ga * f + 2 * ph) * np.sin(math.pi * v)
            )
            h = 0.200 * (v - 0.5) + 0.012 * np.sin(2 * f + 1) * np.sin(math.pi * v)
            P = C + rad[..., None] * (np.cos(f)[None, :, None] * e1 + np.sin(f)[None, :, None] * e2) + h[..., None] * ax
            o.append(grid_mesh('globo', P, mat=m))
        for vv in (0, -1):
            o.append(tube('banda', P[vv], 0.0055, True, band, 10))
    return o


def capa(
    c, rng, Pskirt, alpha=0.20, hq=1.0, train=0.75, glit=0.0, spread=1.32, top=1.395, lace_img=None, lace_color=None
):
    """Capa catedral de tul desde los hombros."""
    o = []
    nu, nv = int(1000 * hq), int(190 * hq)
    u = np.linspace(-1, 1, nu)
    t = np.linspace(0, 1, nv)[:, None]
    rs = np.hypot(Pskirt[..., 0], Pskirt[..., 1] / 0.94).max(1)
    zs = Pskirt[..., 2].mean(1)
    od = np.argsort(zs)
    for L in range(2):
        x0 = 0.152 * u
        y0 = 0.060 + 0.030 * (1 - u**2)
        z0 = top - 0.075 * (1 - np.abs(u) ** 1.5)
        ph = math.pi / 2 - u * spread
        Rb = 0.90 + train * np.exp(-((u / 0.55) ** 2)) + 0.03 * L
        r0 = np.hypot(x0, y0)
        p0 = np.arctan2(y0, x0)
        dph = p0 - ph
        r = bez(r0, r0 + 0.05, 0.55 * Rb, Rb, t**0.9)
        z = bez(z0, z0 - 0.18, 0.42, 0.006, t**0.9)
        rk = np.interp(z, zs[od], rs[od], left=0, right=0) + 0.030 + 0.012 * L
        rk = np.where(z < zs.max(), rk, 0)
        r = np.where(t < 0.02, r, np.log(np.exp(38 * r) + np.exp(38 * np.minimum(rk, r + 0.35))) / 38)
        A = ph[None] + dph[None] * (1 - smoothstep(0, 0.35, t))
        # pliegues
        F = fold_field((u + 1) / 2 * TAU * 0.98, t[:, 0], rng, 34 + 6 * L, 0.42, 0.55, 0.3, 1.0, 0.2)
        r = r + 0.017 * F * np.clip(r / 0.8, 0.10, 1.2)
        P = np.stack(
            [r * np.cos(A), r * np.sin(A) * 0.96, np.maximum(z + 0.004 * F * (t > 0.9), 0.004 + 0.002 * L)], -1
        )
        o.append(grid_mesh(f'capa{L}', P, closed_u=False, mat=mats.tulle(f'capa{L}', c, alpha=alpha, glit=glit)))
    if lace_img is not None:
        s = arcs_from_hem(P)
        keep = np.where(s <= 0.62)[0]
        n = normals(P, False)
        Q = P[keep] + n[keep] * 0.006
        uu = np.linspace(0, 3, nu)
        uv = np.stack(np.broadcast_arrays(uu[None], np.clip(s[keep] / 0.62, 0.001, 0.999)[:, None]), -1)
        o.append(grid_mesh('capaE', Q, closed_u=False, uv=uv, mat=mats.lace('encajeCapa', lace_img, lace_color)))
    o.append(tube('capab', P[0], 0.004, False, mats.satin('capab', c, 0.4, 0.3), 8))
    return o


def mono(c, pos, n, scale=1.0, tails=0.75, rng=None, hq=1.0, mat=None):
    """Moño: dos lazadas, nudo y cintas. n = dirección hacia fuera."""
    m = mat or mats.satin('mono', c, 0.30, 0.35, bump=0.1)
    n = np.array(n, float)
    n /= np.linalg.norm(n)
    x = np.cross([0, 0, 1.0], n)
    x /= np.linalg.norm(x)
    zc = np.array([0, 0, 1.0])
    o = []
    pos = np.array(pos, float)
    ns, nw = int(90 * hq), int(36 * hq)
    s = np.linspace(0, 1, ns)[:, None]
    w = np.linspace(-1, 1, nw)[None]
    for sg in (-1, 1):
        rch = np.sin(math.pi * s)
        X = sg * (0.012 + 0.172 * rch**0.85 * (1 - 0.06 * w**2))
        D = 0.012 + 0.046 * np.sin(TAU * s) * rch**0.5 + 0.010
        W = (0.018 + 0.078 * rch**0.75) * w
        Z = W - 0.018 * rch - 0.03 * rch * (w > 0) * 0
        D = D + 0.0065 * np.sin(5.5 * w * math.pi / 2 + 0.6) * (1 - rch) ** 0.7 + 0.010 * np.sin(2.5 * w) * rch
        P = pos + scale * (X[..., None] * x + (D[..., None]) * n + Z[..., None] * zc)
        o.append(grid_mesh('lazo', P, closed_u=False, mat=m))
    a = np.linspace(0, TAU, 40, endpoint=False)
    v = np.linspace(-1, 1, 16)[:, None]
    rad = 0.021 * (1 - 0.35 * v**2) * (1 + 0.05 * np.sin(9 * a))
    P = pos + scale * (
        (rad * np.cos(a))[..., None] * x
        + (rad * np.sin(a) * 0.9 + 0.022)[..., None] * n
        + (0.030 * v * np.ones_like(a))[..., None] * zc
    )
    o.append(grid_mesh('nudo', P, mat=m))
    if tails:
        for sg in (-1, 1):
            t = np.linspace(0, 1, 120)[:, None]
            wd = (0.020 + 0.045 * t**0.6) * w
            L = tails * t
            end = 0.05 * np.abs(w) * (t > 0.0) * t**6
            X = sg * (0.018 + 0.16 * t**1.1) + wd
            D = 0.02 + 0.50 * t**1.15 * tails * 0.62 + 0.014 * np.sin(7 * t + sg) * t + 0.012 * np.sin(w * 3 + sg) * t
            Z = -0.02 - L * 0.86 - end * 1.6
            P = pos + scale * (X[..., None] * x + D[..., None] * n + Z[..., None] * zc)
            o.append(grid_mesh('cinta', P, closed_u=False, mat=m))
    return o


def lazada(c, zl, P=None, dark=None, tails=True):
    """Corsetería de la espalda: ojales, cinta cruzada, panel."""
    m = mats.satin('cinta', c, 0.30, 0.35)
    o = []
    zb = float(zl(np.array([math.pi / 2]))[0])
    z = np.linspace(zb + 0.012, 1.212, 11)
    g = np.interp(z, [zb, 1.22], [0.016, 0.034])

    def pt(xx, zz, off):
        th = np.arccos(np.clip(np.sign(xx) * np.abs(xx / (hw(zz) + off)) ** (2.25 / 2), -1, 1))
        return torso(th, zz, off)

    pan = np.stack(
        [
            pt(np.linspace(-1, 1, 14) * (gg + 0.004), np.full(14, zz), 0.0085)
            for zz, gg in zip(
                np.linspace(zb, 1.222, 40), np.interp(np.linspace(zb, 1.222, 40), [zb, 1.22], [0.016, 0.034])
            )
        ]
    )
    o.append(grid_mesh('panel', pan, closed_u=False, mat=mats.satin('panel', dark or c, 0.5, 0.2)))
    for sg in (-1, 1):
        zz = np.linspace(zb, 1.226, 40)
        gg = np.interp(zz, [zb, 1.22], [0.016, 0.034])
        o.append(tube('borde', pt(sg * gg, zz, 0.010), 0.0030, False, m, 8))
        for i in range(10):
            s = np.linspace(0, 1, 14)
            xs = sg * g[i] * (1 - s) - sg * g[i + 1] * s
            zz = z[i] * (1 - s) + z[i + 1] * s
            q = pt(xs, zz, 0.0125 + 0.0016 * (sg > 0) * np.sin(math.pi * s))
            o.append(tube('x', q, 0.0023, False, m, 6))
        o.append(tube('oj', pt(sg * g, z, 0.0125), 0.0008, False, m, 6))
    o += mono(c, [0, 0.092, zb + 0.004], [0, 1, 0.08], 0.36, tails=1.35 if tails else 0, mat=m)
    return o


def tirantes_ilusion(c, P, img=None, color=None, alpha=0.10, neck_z=1.44):
    """Canesú de tul ilusión sobre el escote."""
    th = np.linspace(0, TAU, 300, endpoint=False)
    zb = 1.20 + 0 * th
    v = np.linspace(0, 1, 70)[:, None]
    zt = 1.482 - 0.014 * np.clip(-np.sin(th), 0, 1)
    Z = zb + (zt - zb) * v
    m = mats.tulle('ilusion', c, alpha=alpha)
    Q = torso(np.broadcast_to(th, Z.shape), Z, 0.0045)
    o = [
        grid_mesh('ilusion', Q, mat=m),
        tube('cuello', Q[-1], 0.0022, True, mats.satin('cuello', color or c, 0.4, 0.3), 8),
    ]
    if img is not None:
        o += encaje_corpino(Q, img, color or c, lift=0.0015)
    return o


def botones(c, zl, n=13):
    zb = float(zl(np.array([math.pi / 2]))[0])
    z = np.linspace(zb + 0.01, 1.215, n)
    return perlas(torso(np.full(n, math.pi / 2), z, 0.010), 0.0062, mats.satin('boton', c, 0.3, 0.3))


def cristales(P, rng, mat, n=160, r=0.0019, edge=0.94, spread=0.05):
    nv, nu, _ = P.shape
    j = np.clip(((edge + rng.normal(0, spread, n)) * (nv - 1)).astype(int), 0, nv - 1)
    i = rng.integers(0, nu, n)
    N = normals(P)
    return perlas(P[j, i] + N[j, i] * 0.003, r, mat, rng, 'cristal', 0.4)
