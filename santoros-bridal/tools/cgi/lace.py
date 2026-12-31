"""Genera texturas de encaje bordado (altura en RGB, cobertura en alfa) con motivos originales."""

import skia, math, numpy as np, sys


def P(g, a=1.0):
    v = int(255 * g)
    return skia.Color(v, v, v, int(255 * a))


class Lace:
    def __init__(s, W, H, seed, wrap=True, ss=1):
        s.W, s.H, s.wrap = W, H, wrap
        s.rng = np.random.default_rng(seed)
        s.surf = skia.Surface(W, H)
        s.c = s.surf.getCanvas()
        s.c.clear(0)

    def each(s, x, rad):
        yield 0
        if s.wrap:
            if x - rad < 0:
                yield s.W
            if x + rad > s.W:
                yield -s.W

    def fill(s, path, g0, g1=None, c=None, r=None):
        p = skia.Paint(AntiAlias=True)
        if g1 is None:
            p.setColor(P(g0))
        else:
            p.setShader(skia.GradientShader.MakeRadial(center=c, radius=r, colors=[P(g0), P(g1)]))
        s.c.drawPath(path, p)

    def stroke(s, path, w, g=1.0):
        s.c.drawPath(
            path,
            skia.Paint(
                AntiAlias=True,
                Style=skia.Paint.kStroke_Style,
                StrokeWidth=w,
                Color=P(g),
                StrokeCap=skia.Paint.kRound_Cap,
                StrokeJoin=skia.Paint.kRound_Join,
            ),
        )

    def cut(s, path, w):
        s.c.drawPath(
            path,
            skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=w, BlendMode=skia.BlendMode.kClear),
        )

    def dot(s, x, y, r, g=1.0):
        s.c.drawCircle(x, y, r, skia.Paint(AntiAlias=True, Color=P(g)))

    def petal(s, R, w, notch=0.12):
        p = skia.Path()
        p.moveTo(0, 0)
        p.cubicTo(-w * 0.55, -R * 0.25, -w * 1.05, -R * 0.72, -w * 0.42, -R * 0.98)
        p.quadTo(-w * 0.12, -R * 1.05, 0, -R * (1 - notch))
        p.quadTo(w * 0.12, -R * 1.05, w * 0.42, -R * 0.98)
        p.cubicTo(w * 1.05, -R * 0.72, w * 0.55, -R * 0.25, 0, 0)
        p.close()
        return p

    def flower(s, x, y, R, rot=0, rings=3, n=7, cord=3.2):
        rng = s.rng
        for dx in s.each(x, R * 1.2):
            s.c.save()
            s.c.translate(x + dx, y)
            s.c.rotate(rot)
            st = np.random.default_rng(int(x * 7 + y * 3) & 0xFFFF)
            for k in range(rings):
                rr = R * (1 - 0.30 * k)
                m = max(5, n - k)
                for i in range(m):
                    s.c.save()
                    s.c.rotate(360 / m * i + (180 / m if k % 2 else 0) + st.normal(0, 3))
                    pr = rr * st.uniform(0.93, 1.05)
                    w = rr * 1.9 / m * 1.25
                    pt = s.petal(pr, w, 0.10)
                    s.cut(pt, cord * 3.4)
                    s.fill(pt, 0.10 + 0.08 * k, 0.80, (0, 0), pr * 1.02)
                    s.stroke(pt, cord, 1.0)
                    for v in (-0.34, -0.12, 0.12, 0.34):
                        q = skia.Path()
                        q.moveTo(v * w * 0.2, -pr * 0.30)
                        q.quadTo(v * w * 0.8, -pr * 0.55, v * w * 1.05, -pr * 0.84)
                        s.stroke(q, cord * 0.42, 0.95)
                    s.c.restore()
            for i in range(9):
                a = i * 2.4
                r = R * 0.028 * math.sqrt(i) * 2.1
                s.dot(r * math.cos(a), r * math.sin(a), R * 0.036, 1.0)
            s.c.restore()

    def leaf(s, x, y, L, ang, w=0.30, cord=2.6, bend=0.12):
        for dx in s.each(x, L * 1.2):
            s.c.save()
            s.c.translate(x + dx, y)
            s.c.rotate(ang)
            W = L * w
            p = skia.Path()
            p.moveTo(0, 0)
            p.cubicTo(W * 0.9, -L * 0.25, W * 0.75 + L * bend, -L * 0.7, L * bend, -L)
            p.cubicTo(-W * 0.75 + L * bend, -L * 0.7, -W * 0.9, -L * 0.25, 0, 0)
            p.close()
            s.cut(p, cord * 3.0)
            s.fill(p, 0.16, 0.62, (0, -L * 0.5), L * 0.55)
            s.c.save()
            s.c.clipPath(p, True)
            m = skia.Path()
            m.moveTo(0, 0)
            m.quadTo(L * bend * 0.2, -L * 0.5, L * bend, -L * 0.95)
            s.stroke(m, cord * 0.9, 1.0)
            for t in np.linspace(0.18, 0.82, 7):
                cx = L * bend * t * t
                cy = -L * t
                ww = W * math.sin(math.pi * min(t * 1.02, 1)) ** 0.8 * 0.82
                for sg in (-1, 1):
                    q = skia.Path()
                    q.moveTo(cx, cy)
                    q.quadTo(cx + sg * ww * 0.5, cy - L * 0.03, cx + sg * ww, cy - L * 0.09)
                    s.stroke(q, cord * 0.45, 0.92)
            s.c.restore()
            s.stroke(p, cord, 1.0)
            s.c.restore()

    def vine(s, pts, w=4.0, leaves=True, L=60, buds=True, curls=True):
        """pts: control cúbico (4 puntos). Tallo con hojas alternas y zarcillos."""
        p = np.array(pts, float)
        T = np.linspace(0, 1, 40)[:, None]
        B = (1 - T) ** 3 * p[0] + 3 * (1 - T) ** 2 * T * p[1] + 3 * (1 - T) * T * T * p[2] + T**3 * p[3]
        lo, hi = B[:, 0].min() - L, B[:, 0].max() + L
        off = [0]
        if s.wrap:
            off = [o for o in (-s.W, 0, s.W) if hi + o > 0 and lo + o < s.W]
        for o in off:
            q = skia.Path()
            q.moveTo(*(B[0] + [o, 0]))
            for b in B[1:]:
                q.lineTo(float(b[0] + o), float(b[1]))
            s.stroke(q, w, 0.95)
        D = np.gradient(B, axis=0)
        for k, i in enumerate(range(5, 38, 5)):
            a = math.degrees(math.atan2(D[i, 0], -D[i, 1]))
            sc = 1 - 0.45 * i / 40
            sg = 1 if k % 2 else -1
            if leaves:
                s.leaf(
                    float(B[i, 0]) % s.W if s.wrap else float(B[i, 0]),
                    float(B[i, 1]),
                    L * sc,
                    a + sg * 48,
                    0.30,
                    2.4,
                    sg * 0.10,
                )
            if curls and k % 2 == 0:
                s.curl(B[i], a - sg * 60, L * 0.55 * sc, -sg)
        return B[-1], math.degrees(math.atan2(D[-1, 0], -D[-1, 1]))

    def curl(s, pt, ang, L, sg, w=2.6):
        x = float(pt[0]) % s.W if s.wrap else float(pt[0])
        y = float(pt[1])
        for dx in s.each(x, L * 1.4):
            s.c.save()
            s.c.translate(x + dx, y)
            s.c.rotate(ang)
            q = skia.Path()
            q.moveTo(0, 0)
            for t in np.linspace(0, 1, 30):
                a = t * 4.6
                r = L * 0.42 * (1 - t) ** 0.8
                q.lineTo(sg * (L * 0.42 - r * math.cos(a)), -L * 0.35 * min(t * 3, 1) - r * math.sin(a) * 0.95)
            s.stroke(q, w, 0.95)
            s.c.restore()

    def sprig(s, x, y, ang, L, n=7):
        """Ramo de cuentas."""
        a = math.radians(ang)
        for i in range(n):
            t = (i + 1) / n
            xx = x + math.sin(a) * L * t
            yy = y - math.cos(a) * L * t
            r = 6.5 * (1 - 0.6 * t)
            for dx in s.each(xx % s.W, 10):
                s.dot((xx % s.W if s.wrap else xx) + dx, yy, r)

    def save(s, fn):
        im = s.surf.makeImageSnapshot()
        im.save(fn, skia.kPNG)


def hem(fn, seed=1, W=4096, H=2304, dens=1.0):
    """Cenefa: densa abajo (y=H), se disuelve hacia arriba. 1 px = 0.305 mm."""
    l = Lace(W, H, seed)
    r = l.rng
    n = 5
    st = W / n
    cx = [st * (i + 0.5) + r.normal(0, 70) for i in range(n)]
    cy = [H - 500 + r.normal(0, 70) for i in range(n)]
    R0 = [r.uniform(165, 235) for i in range(n)]
    tops = []
    for i in range(n):
        for k in range(4):
            hh = r.uniform(900, 1950) if k < 3 else r.uniform(500, 900)
            sp = r.uniform(-0.75, 0.75)
            bow = r.uniform(-0.5, 0.5)
            e, a = l.vine(
                [
                    (cx[i], cy[i]),
                    (cx[i] + st * bow * 0.7, cy[i] - hh * 0.3),
                    (cx[i] + st * (sp - bow * 0.6), cy[i] - hh * 0.6),
                    (cx[i] + st * sp, max(cy[i] - hh, 90)),
                ],
                5,
                L=r.uniform(130, 185),
            )
            tops.append((e, a))
        for sg in (-1, 1):
            l.vine(
                [
                    (cx[i], cy[i]),
                    (cx[i] + sg * st * 0.25, cy[i] - r.uniform(20, 160)),
                    (cx[i] + sg * st * 0.4, cy[i] + 230),
                    (cx[i] + sg * st * 0.52, H - 150),
                ],
                5,
                L=165,
            )
        for a in np.arange(0, 360, 36):
            l.leaf(cx[i], cy[i], R0[i] * r.uniform(1.15, 1.65), a + r.normal(0, 9), 0.30, 3, r.normal(0, 0.14))
    for e, a in tops:
        l.sprig(float(e[0]), float(e[1]), a + 18, 130)
        l.sprig(float(e[0]), float(e[1]), a - 22, 100)
        l.flower(float(e[0]) % W, float(e[1]), r.uniform(52, 96), r.uniform(0, 90), 2, int(r.integers(5, 7)), 2.6)
    # relleno
    for _ in range(int(46 * dens)):
        x = r.uniform(0, W)
        y = H - 150 - abs(r.normal(0, 1)) * 430
        s0 = r.uniform(38, 86)
        for a in np.arange(0, 360, 120) + r.uniform(0, 120):
            l.leaf(x, y, s0 * 2, a, 0.32, 2.6, r.normal(0, 0.15))
        l.flower(x, y, s0, r.uniform(0, 90), 2, int(r.integers(5, 8)), 2.6)
    for i in range(n):
        l.flower(cx[i] % W, cy[i], R0[i], r.uniform(0, 90), 3, 8, 4)
        l.flower(
            (cx[i] + st * r.uniform(0.4, 0.6)) % W,
            H - 280 + r.normal(0, 40),
            r.uniform(110, 150),
            r.uniform(0, 90),
            3,
            7,
            3.4,
        )
        l.flower(
            (cx[i] + st * r.uniform(0.2, 0.4)) % W,
            H - 860 + r.normal(0, 120),
            r.uniform(90, 125),
            r.uniform(0, 90),
            2,
            6,
            3,
        )
        l.flower(
            (cx[i] - st * r.uniform(0.15, 0.35)) % W,
            H - 1120 + r.normal(0, 140),
            r.uniform(70, 95),
            r.uniform(0, 90),
            2,
            5,
            2.8,
        )
    for _ in range(220):
        x, y = r.uniform(0, W), H - abs(r.normal(0, 1)) * 900
        l.dot(x, max(y, 20), r.uniform(4, 7.5))
    k = 20
    for i in range(k):
        x0 = W / k * i
        for yy, dip, w in ((62, 34, 12), (98, 20, 5)):
            q = skia.Path()
            q.moveTo(x0, H - yy)
            q.quadTo(x0 + W / k / 2, H + (34 if w == 12 else -20), x0 + W / k, H - yy)
            l.stroke(q, w, 0.95)
        for t in np.linspace(0.12, 0.88, 6):
            l.dot(x0 + W / k * t, H - 80 + 4 * t * (1 - t) * 46, 8)
        for a in (-38, 0, 38):
            l.leaf(x0 + W / k * 0.5, H - 46, 96, a, 0.36, 2.6)
    l.save(fn)


def bodice(fn, seed=2, W=2048, H=2048):
    """Medio corpiño (se refleja): u=0 centro frente, v=0 abajo. Denso."""
    l = Lace(W, H, seed, wrap=False)
    r = l.rng
    for x0, y0, x1, y1, b in (
        (0, H - 60, 520, 240, 0.5),
        (60, H - 120, 1050, 330, 0.35),
        (140, H - 60, 1560, 520, 0.2),
        (500, H, 1980, 820, 0.1),
        (0, 1300, 330, 90, -0.3),
        (900, H, 2040, 1400, 0),
        (1200, 900, 1900, 150, 0.3),
    ):
        dx, dy = x1 - x0, y1 - y0
        e, a = l.vine(
            [
                (x0, y0),
                (x0 + dx * 0.1 - dy * b * 0.3, y0 + dy * 0.35),
                (x0 + dx * 0.55 - dy * b * 0.3, y0 + dy * 0.75),
                (x1, y1),
            ],
            6,
            L=235,
        )
        l.sprig(float(e[0]), float(e[1]), a, 150, 8)
    pts = []
    for _ in range(4000):
        x, y = r.uniform(0, W), r.uniform(20, H)
        if all((x - a) ** 2 + (y - b) ** 2 > 330**2 for a, b in pts):
            pts.append((x, y))
    big = [(x, y, r.uniform(95, 170)) for x, y in pts]
    for x, y, R in big:
        for a in np.arange(0, 360, 72):
            l.leaf(x, y, R * 1.7 * r.uniform(0.75, 1.15), a + r.normal(0, 14), 0.32, 3.4, r.normal(0, 0.14))
    for x, y, R in sorted(big, key=lambda q: q[2]):
        l.flower(x, y, R, r.uniform(0, 90), 3 if R > 125 else 2, int(r.integers(6, 9)), 4)
    for _ in range(160):
        l.dot(r.uniform(0, W), r.uniform(0, H), r.uniform(5, 9))
    l.save(fn)


def charro(fn, seed=5, W=4096, H=2048):
    """Greca de roleos: inspiración de bordado charro."""
    l = Lace(W, H, seed)
    r = l.rng
    n = 6
    st = W / n

    def volute(x, y, S, a0, sg, w, turns=1.55, tail=1.1):
        """Voluta logarítmica con cola que nace en (x,y) con dirección a0 (grados, 0=arriba)."""
        for dx in l.each(x, S * 2.2):
            l.c.save()
            l.c.translate(x + dx, y)
            l.c.rotate(a0)
            q = skia.Path()
            q.moveTo(0, 0)
            q.cubicTo(0, -S * tail * 0.5, sg * S * 0.02, -S * tail * 0.8, sg * S * 0.0, -S * tail)
            cx = sg * S * 0.5
            cy = -S * tail
            for t in np.linspace(0, 1, 80):
                a = t * turns * math.tau
                rad = S * 0.5 * math.exp(-1.35 * t * turns * 0.8)
                q.lineTo(cx - sg * rad * math.cos(a), cy - rad * math.sin(a))
            l.stroke(q, w, 0.70)
            l.stroke(q, w * 0.42, 1.0)
            rad = S * 0.5 * math.exp(-1.35 * turns * 0.8)
            aa = turns * math.tau
            l.dot(cx - sg * rad * math.cos(aa), cy - rad * math.sin(aa), w * 0.95)
            l.c.restore()

    for i in range(n):
        x = st * (i + 0.5)
        xb = st * i
        for sg in (-1, 1):
            volute(x + sg * 20, H - 130, 250, sg * 24, sg, 30)
            volute(x + sg * 14, H - 300, 235, -sg * 4, -sg, 26, 1.5, 1.5)
            volute(x + sg * 12, H - 640, 190, sg * 20, sg, 22)
            volute(x + sg * 8, H - 930, 140, sg * 6, sg, 17)
            volute(xb + sg * 12, H - 130, 150, sg * 10, sg, 20)
            l.leaf(x + sg * 60, H - 560, 230, sg * 58, 0.26, 5, sg * 0.25)
            l.leaf(x + sg * 40, H - 820, 180, sg * 48, 0.26, 4, sg * 0.25)
            l.leaf(xb + sg * 20, H - 420, 190, sg * 34, 0.26, 4, sg * 0.2)
        l.leaf(x, H - 1060, 330, 0, 0.24, 5, 0)
        l.leaf(x, H - 560, 250, 0, 0.28, 5, 0)
        l.flower(x, H - 480, 110, 0, 3, 8, 4)
        l.flower(xb, H - 420, 84, 22, 2, 7, 4)
        l.flower(x, H - 1010, 70, 0, 2, 6, 3)
        l.leaf(xb, H - 490, 300, 0, 0.24, 4, 0)
        l.sprig(xb, H - 800, 0, 300, 10)
        l.sprig(x, H - 1400, 0, 340, 11)
    for yy, w in ((H - 40, 16), (H - 88, 6)):
        q = skia.Path()
        q.moveTo(0, yy)
        q.lineTo(W, yy)
        l.stroke(q, w, 0.95)
    for i in range(128):
        l.dot(W / 128 * (i + 0.5), H - 64, 7)
    l.save(fn)


if __name__ == '__main__':
    import os

    os.makedirs('tex', exist_ok=True)
    hem('tex/hem.png')
    bodice('tex/bodice.png')
    charro('tex/charro.png')
