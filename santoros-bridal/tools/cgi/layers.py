"""Capas del simulador. python layers.py ancho spp hq dir [filtro]"""

import sys

sys.path.insert(0, '.')
from gowns import *
from studio import *
import comp

W = '#e6e6e6'


def skirt(kind, q, rng, zl):
    if kind == 'tul':
        return falda_tul(W, rng, zl, R=0.70, layers=4, alpha=0.25, glit=0, hq=q)
    if kind == 'volantes':
        return falda_volantes(W, rng, zl, R=0.70, tiers=6, hq=q, amp=0.060, kf=30)
    if kind == 'saten':
        return falda_saten(W, rng, zl, R=0.70, hq=q, rough=0.46, folds=22, amp=0.042, sheen=0.3)
    if kind == 'linea':
        return falda_linea(W, rng, zl, R=0.50, hq=q, alpha=0.30, layers=3, train=0.35)


SEED = dict(tul=11, volantes=12, saten=13, linea=14)
NECK = dict(corazon='sweetheart', recto='straight', v='vneck')


def jobs():
    J = [(f'form-{k}', {}) for k in NECK]
    for k in SEED:
        J.append((f'falda-{k}', {}))
        J.append((f'sombra-{k}', {}))
    for k in NECK:
        J.append((f'corpino-{k}', {}))
    J += [
        ('mangas-caidas', {}),
        ('mangas-globo', {}),
        ('capa', {}),
        ('encaje-corpino', {}),
        ('brillo-corpino', {}),
        ('mono', {}),
        ('cinturon', {}),
        ('lazada', {}),
    ]
    for k in ('tul', 'saten', 'linea'):
        J += [(f'bajo-floral-{k}', {}), (f'bajo-roleos-{k}', {}), (f'flores-{k}', {}), (f'brillo-{k}', {})]
    J.append(('ribete-volantes', {}))
    J.append(('fondo', {}))
    return [j[0] for j in J]


def make(job, view, w, spp, q, d):
    fn = f'{d}/{view}-{job}'
    if os.path.exists(fn + '-d.png') or os.path.exists(fn + '.png'):
        return
    if job == 'lazada' and view == 'f':
        return
    reset()
    IMG.clear()
    zl = waist_line('basque')
    tag = job.split('-')[-1]
    k = tag if tag in SEED else 'tul'
    show = []
    hold = []
    f = base('#efe6d8')
    so, P = skirt(k, q, np.random.default_rng(SEED[k]), zl)
    bo, B = corpino(W, NECK.get(tag, 'sweetheart'), zl, q, rough=0.44)
    rng = np.random.default_rng(99)
    # Un maniquí por escote: cada corpiño deja en él su propia sombra de contacto.
    if job.startswith('form'):
        show = f
    elif job.startswith('falda'):
        show = so
        hold = []
    elif job.startswith('corpino'):
        show = bo
        hold = []
        if tag == 'v':
            show = show + tirantes_ilusion(W, B, alpha=0.16)
        hold = f
        # El cuerpo, un poco más estrecho: tapa el interior de la espalda sin comerse el tul de ilusión.
        if tag == 'v':
            [setattr(o, 'scale', (o.scale[0] * 0.975, o.scale[1] * 0.975, o.scale[2])) for o in f]
    elif job == 'mangas-caidas':
        show = drapeado(W, rng, q)
        hold = f + bo
    elif job == 'mangas-globo':
        show = globos(W, rng, q, alpha=0.50)
        hold = f + bo
    elif job == 'capa':
        show = capa(W, rng, P, alpha=0.17, hq=q, train=0.55, lace_img=tex('hem'), lace_color=W)
        hold = []
        # Por detrás la capa va encima de todo; su banda no debe quedar en la sombra del cuerpo.
        if view == 'b':
            [setattr(o, 'hide_render', True) for o in f + bo]
    elif job == 'encaje-corpino':
        _, B2 = corpino(W, 'straight', zl, q)
        show = encaje_corpino(B2, tex('bodice'), W, trans=0.0, metal_=0.0)
        [setattr(o, 'hide_render', True) for o in _]
        hold = f + bo
    elif job == 'brillo-corpino':
        _, B2 = corpino(W, 'straight', zl, q)
        [setattr(o, 'hide_render', True) for o in _]
        show = [grid_mesh('gl', B2 + normals(B2) * 0.003, mat=only_glitter(0.16))]
        hold = f + bo
    # El lazo y la corsetería se dibujan sobre la falda: sin ella en la escena, no les hace sombra desde dentro.
    elif job == 'mono':
        show = mono(W, [0, 0.098, 1.02], [0, 1, 0.10], 1.2, 0.8, rng, q)
        hold = []
        [setattr(o, 'hide_render', True) for o in so]
    elif job == 'cinturon':
        show = cinturon(zl, mats.metal('m', W, 0.28), 0.0034, 3, 0.0125)
        hold = bo
    elif job == 'lazada':
        show = lazada(W, zl, tails=False)
        hold = []
        [setattr(o, 'hide_render', True) for o in so]
    elif job.startswith('bajo-floral'):
        show = cenefa(P, tex('hem'), W, W=1.15, H=0.64, trans=0, lift=0.007)
        hold = so
    elif job.startswith('bajo-roleos'):
        show = cenefa(P, tex('charro'), W, W=0.95, H=0.52, trans=0, lift=0.007)
        hold = so
    elif job.startswith('brillo'):
        show = [grid_mesh('gl', P + normals(P) * 0.006, mat=only_glitter(0.10))]
        hold = so
    elif job.startswith('flores'):
        a = lambda th, t: (
            np.exp(-(((((th + math.pi / 2 + 0.9 * (t - 0.1) + math.pi) % TAU) - math.pi) / (0.34 + 0.75 * t)) ** 2))
            + 0.14 * (t > 0.5)
        )
        show = flores(
            P,
            normals(P),
            scatter(P, rng, 200, 0.03, 0.97, a, 0.8, 0.036),
            rng,
            mats.satin('pet', W, 0.45, 0.3, trans=0.2),
            mats.metal('ce', '#d9b25f', 0.35),
            R=0.034,
            petals=5,
            rings=2,
            slim=0.45,
            cup=0.42,
        )
        hold = so
    elif job == 'ribete-volantes':
        show = [o for o in so if o.name.startswith('rib')]
        hold = [o for o in so if o not in show]
    turn(10 if view == 'f' else 188)
    A = set(o.name for o in bpy.data.objects)
    atelier()
    cam = camera((0, -6.3, 1.22), (0, 0, 0.795), 85)
    setup(w, w * 4 // 3, spp, exposure=-0.28)
    s = bpy.context.scene
    s.view_settings.view_transform = 'Standard'
    s.view_settings.look = 'None'
    if job == 'fondo' or job.startswith('sombra'):
        for o in bpy.data.objects:
            if o.name in A and o.type == 'MESH':
                if job == 'fondo':
                    o.hide_render = True
                else:
                    o.visible_camera = False
        s.view_settings.view_transform = 'AgX'
        s.view_settings.look = 'AgX - Medium High Contrast'
        s.view_settings.exposure = 0.62
        shoot(fn + '.png')
        return
    S = set(o.name for o in show)
    H = set(o.name for o in hold)
    for o in bpy.data.objects:
        if o.type != 'MESH':
            continue
        if o.name in H:
            o.is_holdout = True
        elif o.name not in S:
            o.visible_camera = False
    if job.startswith('form'):
        s.view_settings.view_transform = 'AgX'
        s.view_settings.look = 'AgX - Medium High Contrast'
        s.view_settings.exposure = 0.62
        comp.alpha_out(fn + '.png')
        return
    comp.light_passes(fn + '-d', fn + '-g')


def only_glitter(dens):
    m, nt, out = mats._nt('solo')
    mask, n = mats.glitter(nt, 380, dens)
    g = nt.nodes.new('ShaderNodeBsdfGlossy')
    g.inputs[0].default_value = (1, 1, 1, 1)
    g.inputs['Roughness'].default_value = 0.22
    nt.links.new(n, g.inputs['Normal'])
    t = nt.nodes.new('ShaderNodeBsdfTransparent')
    x = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(mask, x.inputs[0])
    nt.links.new(t.outputs[0], x.inputs[1])
    nt.links.new(g.outputs[0], x.inputs[2])
    nt.links.new(x.outputs[0], out.inputs[0])
    return m


if __name__ == '__main__':
    w, spp = int(sys.argv[1]), int(sys.argv[2])
    q = float(sys.argv[3])
    d = sys.argv[4]
    flt = sys.argv[5].split(',') if len(sys.argv) > 5 else None
    os.makedirs(d, exist_ok=True)
    for v in ('f', 'b'):
        for j in jobs():
            if flt and not any(j.startswith(f) for f in flt):
                continue
            make(j, v, w, spp, q, d)
