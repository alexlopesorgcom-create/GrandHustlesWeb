"""Núcleo: utilidades de malla, torso de maniquí, falda, corpiño."""

import bpy, math, numpy as np
from scipy.interpolate import PchipInterpolator

TAU = math.tau


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    return s


def grid_mesh(name, P, closed_u=True, uv=None, mat=None, smooth=True, attrs=None):
    """P: (nv, nu, 3). Une u si closed_u."""
    nv, nu, _ = P.shape
    me = bpy.data.meshes.new(name)
    verts = P.reshape(-1, 3).astype(np.float32)
    uu = nu if closed_u else nu - 1
    i = np.arange(uu)
    j = np.arange(nv - 1)
    J, I = np.meshgrid(j, i, indexing='ij')
    a = J * nu + I
    b = J * nu + (I + 1) % nu
    c = (J + 1) * nu + (I + 1) % nu
    d = (J + 1) * nu + I
    faces = np.stack([a, b, c, d], -1).reshape(-1, 4)
    nf = len(faces)
    me.vertices.add(len(verts))
    me.vertices.foreach_set('co', verts.ravel())
    me.loops.add(nf * 4)
    me.loops.foreach_set('vertex_index', faces.ravel().astype(np.int32))
    me.polygons.add(nf)
    me.polygons.foreach_set('loop_start', np.arange(0, nf * 4, 4, dtype=np.int32))
    me.polygons.foreach_set('loop_total', np.full(nf, 4, dtype=np.int32))
    if smooth:
        me.polygons.foreach_set('use_smooth', np.ones(nf, dtype=bool))
    if uv is None:
        U = I / uu
        V = J / (nv - 1)
        U2 = (I + 1) / uu
        V2 = (J + 1) / (nv - 1)
        uvl = np.stack(
            [np.stack([U, V], -1), np.stack([U2, V], -1), np.stack([U2, V2], -1), np.stack([U, V2], -1)], 2
        ).reshape(-1, 2)
    else:
        # uv (nv, nu[+1], 2)
        ue = uv
        I2 = I + 1
        uvl = np.stack([ue[J, I], ue[J, I2], ue[J + 1, I2], ue[J + 1, I]], 2).reshape(-1, 2)
    layer = me.uv_layers.new(name='UVMap')
    layer.data.foreach_set('uv', uvl.astype(np.float32).ravel())
    if attrs:
        for k, v in attrs.items():
            at = me.attributes.new(k, 'FLOAT', 'POINT')
            at.data.foreach_set('value', v.astype(np.float32).ravel())
    me.update(calc_edges=True)
    me.validate()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    if mat:
        me.materials.append(mat)
    return ob


def tube(name, pts, radius, closed=True, mat=None, seg=10):
    """Cordón a lo largo de una polilínea."""
    pts = np.asarray(pts, float)
    n = len(pts)
    if closed:
        T = np.roll(pts, -1, 0) - np.roll(pts, 1, 0)
    else:
        T = np.gradient(pts, axis=0)
    T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-9
    up = np.array([0, 0, 1.0])
    N = np.cross(T, up)
    bad = np.linalg.norm(N, axis=1) < 1e-4
    N[bad] = np.cross(T[bad], np.array([1.0, 0, 0]))
    N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
    B = np.cross(T, N)
    a = np.linspace(0, TAU, seg, endpoint=False)
    r = np.broadcast_to(np.asarray(radius, float), (n,))[:, None, None]
    P = pts[:, None] + r * (np.cos(a)[None, :, None] * N[:, None] + np.sin(a)[None, :, None] * B[:, None])
    if closed:
        P = np.concatenate([P, P[:1]], 0)
    return grid_mesh(name, P, True, mat=mat)


# ---------------------------------------------------------------- torso
_Z = [0.60, 0.80, 0.90, 0.98, 1.05, 1.12, 1.19, 1.26, 1.33, 1.385, 1.42, 1.455, 1.485, 1.52, 1.575]
_HW = [0.150, 0.168, 0.166, 0.142, 0.120, 0.124, 0.137, 0.152, 0.162, 0.172, 0.166, 0.124, 0.068, 0.054, 0.052]
_DF = [0.105, 0.112, 0.112, 0.100, 0.088, 0.092, 0.100, 0.106, 0.098, 0.080, 0.066, 0.056, 0.052, 0.050, 0.050]
_DB = [0.125, 0.130, 0.122, 0.098, 0.080, 0.080, 0.085, 0.090, 0.092, 0.090, 0.082, 0.068, 0.056, 0.052, 0.050]
hw = PchipInterpolator(_Z, _HW)
df = PchipInterpolator(_Z, _DF)
db = PchipInterpolator(_Z, _DB)


def torso(th, z, off=0.0, bust=1.0):
    """Punto del torso para ángulo th (frente = -pi/2) y altura z."""
    c, s = np.cos(th), np.sin(th)
    n = 2.25
    ex = 2 / n
    x = (hw(z) + off) * np.sign(c) * np.abs(c) ** ex
    dep = np.where(s < 0, df(z), db(z)) + off
    y = dep * np.sign(s) * np.abs(s) ** ex
    front = np.clip(-s, 0, 1) ** 0.6
    b = np.exp(-(((np.abs(x) - 0.058) / 0.050) ** 2)) * np.exp(-(((z - 1.255) / 0.050) ** 2))
    b2 = np.exp(-((x / 0.085) ** 2)) * np.exp(-(((z - 1.25) / 0.055) ** 2))
    y = y - bust * front * (0.022 * b + 0.010 * b2)
    # hundimiento suave de la espalda
    y = y - 0.008 * np.clip(s, 0, 1) * np.exp(-((x / 0.03) ** 2)) * np.exp(-(((z - 1.2) / 0.15) ** 2))
    return np.stack([x, y, np.broadcast_to(z, x.shape)], -1)


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def noise1d(th, rng, kmin, kmax, p=1.0):
    out = np.zeros_like(th)
    for k in range(kmin, kmax + 1):
        out += rng.normal() * np.cos(k * th + rng.uniform(0, TAU)) / k**p
    return out / (np.std(out) + 1e-9)


# ---------------------------------------------------------------- falda
def fold_field(th, t, rng, n=60, width=0.5, grow=1.0, wander=0.25, sharp=1.0, late=0.35):
    """Pliegues: crestas con separación irregular que nacen en la cintura o más abajo."""
    F = np.zeros((len(t), len(th)))
    base = np.linspace(0, TAU, n, endpoint=False) + rng.normal(0, 0.28, n) * TAU / n
    sp = TAU / n
    for c0 in base:
        a = rng.lognormal(0, 0.35)
        w = sp * width * rng.uniform(0.7, 1.45)
        start = 0 if rng.random() > late else rng.uniform(0.05, 0.5)
        drift = rng.normal(0, wander) * sp
        drift2 = rng.normal(0, wander) * sp
        c = c0 + drift * t + drift2 * np.sin(math.pi * t * rng.uniform(0.6, 1.6))
        amp = a * smoothstep(start - 0.02, start + 0.35, t) if start else a * np.ones_like(t)
        ww = w * (0.75 + 0.45 * t)
        d = (th[None] - c[:, None] + math.pi) % TAU - math.pi
        m = np.abs(d) < 5 * w
        g = np.exp(-np.abs(d / ww[:, None]) ** (2.0 / sharp**0.3))
        F += np.where(m, amp[:, None] * g, 0)
    F -= F.mean(1, keepdims=True)
    F /= F.std(1, keepdims=True) + 1e-6
    return F * (t[:, None] ** grow)


def bez(p0, p1, p2, p3, t):
    m = 1 - t
    return m**3 * p0 + 3 * m * m * t * p1 + 3 * m * t * t * p2 + t**3 * p3


def waist_line(kind='basque'):
    def z(th):
        x = np.cos(th)
        fr = np.clip(-np.sin(th), 0, 1)
        bk = np.clip(np.sin(th), 0, 1)
        if kind == 'basque':
            return 1.035 - 0.095 * np.exp(-((x / 0.30) ** 2)) * (fr > 0) * fr - 0.03 * np.exp(-((x / 0.5) ** 2)) * bk
        if kind == 'natural':
            return 1.045 + 0 * x
        return 1.03 - 0.03 * fr

    return z


def skirt_surface(
    nu,
    nv,
    rng,
    R=0.92,
    off=0.0,
    zline=None,
    amp=0.03,
    folds=60,
    width=0.5,
    grow=0.8,
    hip=0.34,
    train=0.0,
    tmax=1.0,
    tmin=0.0,
    hem=0.008,
    belly=0.92,
    midz=0.42,
    sharp=1.0,
    big=0.02,
    wander=0.25,
    late=0.35,
    squash=0.94,
    drop=0.03,
    gather=0.0,
    gn=130,
):
    th = np.linspace(0, TAU, nu, endpoint=False)
    s = np.linspace(0, 1, nv) ** 1.15
    t = tmin + (tmax - tmin) * s
    z0 = zline(th) + 0.004
    p0 = torso(th, z0, 0.010 + off * 0.15)
    r0 = np.hypot(p0[:, 0], p0[:, 1])
    ang = np.arctan2(p0[:, 1], p0[:, 0])
    back = np.clip(np.sin(th), 0, 1)
    Rt = R * (1 + train * back**2.2) + off
    lob = big * noise1d(th, rng, 2, 7, 0.6)
    F = fold_field(th, t, rng, folds, width, grow, wander, sharp, late)
    T = t[:, None]
    r = bez(r0[None], r0[None] + hip + off * 0.8, Rt[None] * belly, Rt[None], T)
    z = bez(z0[None], z0[None] - drop + off * 0.35, midz + off * 0.3, hem, T)
    # normal aproximada en el perfil
    dr = np.gradient(r, axis=0)
    dz = np.gradient(z, axis=0)
    L = np.hypot(dr, dz) + 1e-9
    nr, nz = -dz / L, dr / L
    circ = np.clip(r / R, 0.12, 1.3)
    d = amp * F * circ**0.55 + lob[None] * T**1.5
    if gather:
        d = d + gather * fold_field(th, t, rng, gn, 0.42, 0.0, 0.5, 1.0, 0.0) * np.exp(
            -((T / 0.22) ** 1.3)
        ) * smoothstep(0, 0.03, T)
    r2 = r + nr * d
    z2 = np.maximum(z + nz * d * 0.6 * (1 - T**3), hem)
    A = ang[None] * (1 - smoothstep(0, 0.25, T)) + th[None] * smoothstep(0, 0.25, T)
    # evita salto de ángulo
    dA = (ang - th + math.pi) % TAU - math.pi
    A = th[None] + dA[None] * (1 - smoothstep(0, 0.3, T))
    P = np.stack([r2 * np.cos(A), r2 * np.sin(A) * squash, z2], -1)
    return th, t, P, F


# ---------------------------------------------------------------- corpiño
def neckline(kind):
    def z(th):
        x = np.cos(th) * 0.15
        s = np.sin(th)
        fr = s < 0
        ax = np.abs(x)
        side = 1.292
        if kind == 'sweetheart':
            f = 1.300 + 0.030 * np.exp(-(((ax - 0.068) / 0.034) ** 2)) - 0.034 * np.exp(-((x / 0.022) ** 2))
        elif kind == 'straight':
            f = 1.318 + 0.004 * np.cos(ax * 30)
        elif kind == 'vneck':
            f = 1.335 - 0.105 * np.exp(-((ax / 0.034) ** 1.35)) + 0.0 * ax
        elif kind == 'scoop':
            f = 1.335 - 0.035 * np.exp(-((ax / 0.075) ** 2))
        else:
            f = 1.30 + 0 * x
        b = 1.285 - 0.060 * np.exp(-((x / 0.045) ** 2))
        k = smoothstep(0.0, 0.35, np.abs(s))
        return np.where(fr, side * (1 - k) + f * k, side * (1 - k) + b * k)

    return z


def bodice_surface(nu, nv, neck, zline, off=0.006, lift=0.0, cut=0.0):
    th = np.linspace(0, TAU, nu, endpoint=False)
    zt = neckline(neck)(th) if isinstance(neck, str) else neck(th)
    zb = zline(th)
    v = np.linspace(0, 1, nv)[:, None]
    Z = zb[None] + (zt - zb)[None] * v + lift
    P = torso(np.broadcast_to(th, Z.shape), Z, off, bust=0.95)
    return th, v[:, 0], P
