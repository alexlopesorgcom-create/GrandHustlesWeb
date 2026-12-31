"""Exporta los renders a los formatos y anchos que usa la web.

    python exportar.py <carpeta de renders> <carpeta public/img> [vestidos|eventos|vuelta|atelier|encaje ...]

Solo reescribe lo que cambió. Pillow con soporte AVIF y WebP.
"""
import os
import sys
from concurrent.futures import ProcessPoolExecutor
from glob import glob

import numpy as np
from PIL import Image

LUMA = np.array([.2126, .7152, .0722], np.float32)


# --- Color ---------------------------------------------------------------
def leer(fn):
    im = Image.open(fn)
    if im.mode.startswith('I') or im.mode == 'RGB;16':
        raise SystemExit(f'Formato no previsto: {fn}')
    return im


def flot(im):
    return np.asarray(im).astype(np.float32) / 255


def curva(x, k):
    return x + k * (x - .5) * (1 - (2 * x - 1) ** 2)


def dia(x):
    """Luz de estudio: medios más abiertos, contraste suave y altas luces cálidas."""
    x = curva(np.clip(x ** .83 * 1.012, 0, 1), .27)
    y = (x * LUMA).sum(-1, keepdims=True)
    x = y + (x - y) * 1.07
    return np.clip(x * (1 + y ** 2 * np.array([.013, .003, -.017], np.float32)), 0, 1)


def noche(x):
    """Interior a la luz de las velas: negros limpios y color un punto más denso."""
    x = curva(np.clip(x ** .90 * 1.02, 0, 1), .22)
    y = (x * LUMA).sum(-1, keepdims=True)
    return np.clip(y + (x - y) * 1.08, 0, 1)


def grano(x, semilla, k=.0045):
    """Una pizca de grano evita bandas en los degradados del fondo."""
    r = np.random.default_rng(semilla).normal(0, k, x.shape[:2] + (1,)).astype(np.float32)
    return np.clip(x + r, 0, 1)


def img(x, modo='RGB'):
    return Image.fromarray((np.clip(x, 0, 1) * 255 + .5).astype(np.uint8), modo)


def viejo(src, dst):
    return not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src)


# --- Fotografías ----------------------------------------------------------
def foto(a):
    src, base, anchos, tono, q = a
    pend = [w for w in anchos if viejo(src, f'{base}-{w}.avif')]
    webp = anchos[min(1, len(anchos) - 1)]
    if not pend and not viejo(src, f'{base}-{webp}.webp'):
        return 0
    im = leer(src).convert('RGB')
    x = {'dia': dia, 'noche': noche}[tono](flot(im))
    g = img(grano(x, len(base)))
    for w in anchos:
        r = g if w == im.width else g.resize((w, round(w * im.height / im.width)), Image.LANCZOS)
        r.save(f'{base}-{w}.avif', quality=q, speed=5)
        if w == webp:
            r.save(f'{base}-{w}.webp', quality=80, method=5)
    return 1


# --- Alfa -----------------------------------------------------------------
def dilata(rgb, al, pasos=(3, 7, 15, 31)):
    """Extiende el color más allá del borde para que no aparezcan halos al recortar."""
    import cv2
    m = (al > .35).astype(np.float32)
    acc, w = rgb * m[..., None], m.copy()
    out, lleno = rgb.copy(), m > 0
    for k in pasos:
        b = cv2.GaussianBlur(acc, (0, 0), k)
        bw = cv2.GaussianBlur(w, (0, 0), k)
        nuevo = (~lleno) & (bw > 1e-3)
        out[nuevo] = (b / np.maximum(bw, 1e-4)[..., None])[nuevo]
        lleno |= nuevo
    if (~lleno).any() and m.any():
        out[~lleno] = rgb[m > 0].mean(0)
    return out


def lee_alfa(fn):
    import cv2
    a = cv2.imread(fn, cv2.IMREAD_UNCHANGED)
    k = 65535 if a.dtype == np.uint16 else 255
    a = a.astype(np.float32) / k
    return a[..., [2, 1, 0, 3]]


def giro(a):
    src, dst, ancho, recorte, q = a
    if not viejo(src, dst):
        return 0
    x = lee_alfa(src)
    c, al = noche(dilata(x[..., :3], x[..., 3], (2, 5))), np.clip((x[..., 3] - .012) / .976, 0, 1)
    im = img(np.dstack([c, al]), 'RGBA')
    if recorte:
        w = im.width
        im = im.crop((round(w * recorte[0]), 0, round(w * recorte[1]), im.height))
    if im.width != ancho:
        im = im.resize((ancho, round(ancho * im.height / im.width)), Image.LANCZOS)
    if dst.endswith('.avif'):
        im.save(dst, quality=q, speed=4)
    else:
        im.save(dst, quality=q, alpha_quality=88, method=5)
    return 1


# Claridad a la que va la mediana de cada pieza sobre tela blanca. Faldas y capas piden más: dejan ver el fondo.
CLARO = {
    'falda': .82, 'capa': .82, 'flores': .82, 'corpino': .77, 'mangas': .76, 'mono': .78, 'lazada': .78,
    'bajo': .76, 'ribete': .78, 'encaje': .78,
}


def aclara(d, dentro, tipo):
    """Abre la luz de una pieza para que los tonos claros no salgan grises al teñirla."""
    y = (d * LUMA).sum(-1, keepdims=True)
    alto = np.percentile(y[dentro], 90)
    meta = CLARO.get(tipo.split('-')[0])
    if meta is None or alto < .02:
        return d
    n = y * .955 / alto
    g = np.clip(np.log(meta) / np.log(min(float(np.median(n[dentro])), .985)), .35, 1)
    n = np.clip(n, 1e-4, 1.15) ** g
    n = np.where(n < .86, n, .86 + .14 * (1 - np.exp((.86 - n) / .14)))  # hombro suave en las altas luces
    return d / np.maximum(y, 1e-4) * n


SATEN = ('falda-saten', 'corpino', 'mangas-caidas', 'mono', 'lazada')


def sin_velo(g, dentro, tipo):
    """El satén devuelve un velo claro parejo. Sin él, los tonos oscuros guardan su fondo y quedan solo los brillos."""
    if not tipo.startswith(SATEN):
        return g
    m = .75 * float(np.median((g * LUMA).sum(-1)[dentro]))
    return (g - m) / (1 - m)


def capa(a):
    src, dst_dir = a
    n = os.path.basename(src)[:-4]
    if n.endswith('-g'):
        return 0
    if n.endswith('-d'):
        base = n[:-2]
        tipo = base[2:]
        d1, g1 = f'{dst_dir}/{base}-d.webp', f'{dst_dir}/{base}-g.webp'
        if not viejo(src, g1):
            return 0
        D, G = lee_alfa(src), lee_alfa(src[:-5] + 'g.png')
        al = np.clip((D[..., 3] - .012) / .976, 0, 1)
        if tipo.startswith('brillo'):
            # Los destellos solo suman luz: opacos y sobre negro pesan ocho veces menos que con transparencia.
            img(np.clip(G[..., :3], 0, 1) * al[..., None]).save(g1, quality=80, method=6)
            return 1
        dentro = al > .5
        if dentro.sum() < 40:
            dentro = al > .05
        d, g = dilata(D[..., :3], al), np.clip(G[..., :3], 0, 1)
        if dentro.any():
            d, g = aclara(d, dentro, tipo), sin_velo(g, dentro, tipo)
        # La capa de luz va opaca; el recorte lo pone el alfa de la capa de brillo.
        # Los calados admiten más compresión que el tul, donde la transparencia es gradual.
        calado = tipo.startswith(('bajo', 'encaje', 'flores', 'ribete'))
        img(d).save(d1, quality=78 if calado else 86, method=6)
        img(np.dstack([g, al]), 'RGBA').save(g1, quality=72 if calado else 82, alpha_quality=70 if calado else 88, method=6)
        return 1
    dst = f'{dst_dir}/{n}.webp'
    if not viejo(src, dst):
        return 0
    if '-form' in n:
        x = lee_alfa(src)
        img(np.dstack([dia(dilata(x[..., :3], x[..., 3], (2, 5))), x[..., 3]]), 'RGBA').save(dst, quality=88, alpha_quality=92, method=5)
    else:
        img(grano(dia(flot(leer(src).convert('RGB'))), 3)).save(dst, quality=86, method=5)
    return 1


# --- Tareas ---------------------------------------------------------------
def principal():
    ren, pub = sys.argv[1], sys.argv[2]
    que = set(sys.argv[3:]) or {'vestidos', 'eventos', 'vuelta', 'atelier', 'encaje'}
    for d in ('vestidos', 'eventos', 'vuelta', 'atelier'):
        os.makedirs(f'{pub}/{d}', exist_ok=True)
    fotos, giros, capas_ = [], [], []
    if 'vestidos' in que:
        for f in sorted(glob(f'{ren}/cat/*.png')):
            w = Image.open(f).width
            fotos.append((f, f'{pub}/vestidos/{os.path.basename(f)[:-4]}', [x for x in (480, 810, 1080, 1620) if x <= w], 'dia', 60))
    if 'eventos' in que:
        for f in sorted(glob(f'{ren}/ev/*.png')):
            w, h = Image.open(f).size
            anchos = (540, 810, 1080) if h > w * 1.5 else (640, 1000, 1500, 1920, 2560)
            fotos.append((f, f'{pub}/eventos/{os.path.basename(f)[:-4]}', [x for x in anchos if x <= w] or [w], 'noche', 58))
    if 'vuelta' in que:
        for f, b, a in ((f'{ren}/plate.png', 'salon', (1280, 1920, 2400)), (f'{ren}/plate-m.png', 'salon-m', (720, 1080))):
            if os.path.exists(f):
                w = Image.open(f).width
                fotos.append((f, f'{pub}/vuelta/{b}', [x for x in a if x <= w] or [w], 'noche', 52))
        for f in sorted(glob(f'{ren}/spin/*.png')):
            i = os.path.basename(f)[:-4]
            giros.append((f, f'{pub}/vuelta/{i}.webp', min(1600, Image.open(f).width), None, 74))
            giros.append((f, f'{pub}/vuelta/m{i}.webp', 760, (.20, .80), 70))
        if os.path.exists(f'{ren}/hero.png'):
            # La primera imagen: AVIF a resolución completa y WebP de respaldo, un poco menor.
            giros.append((f'{ren}/hero.png', f'{pub}/vuelta/frente.avif', 2400, None, 68))
            giros.append((f'{ren}/hero.png', f'{pub}/vuelta/frente.webp', 2000, None, 82))
            giros.append((f'{ren}/hero.png', f'{pub}/vuelta/frente-m.avif', 1440, (.20, .80), 68))
            giros.append((f'{ren}/hero.png', f'{pub}/vuelta/frente-m.webp', 1200, (.20, .80), 80))
    if 'atelier' in que:
        capas_ = [(f, f'{pub}/atelier') for f in sorted(glob(f'{ren}/lay/*.png'))]
    if 'encaje' in que and os.path.exists(f'{ren}/hem.png'):
        encaje(f'{ren}/hem.png', pub)
    with ProcessPoolExecutor(int(os.environ.get('HILOS', 2))) as ex:
        n = sum(ex.map(foto, fotos)) + sum(ex.map(giro, giros)) + sum(ex.map(capa, capas_))
    print(f'{n} archivos actualizados de {len(fotos) + len(giros) + len(capas_)}')


def encaje(src, pub):
    """El encaje como máscara: solo importa el alfa y la web le pone el color del tema.

    Por debajo del festón queda macizo, para que se funda con la sección siguiente.
    """
    al = Image.open(src).convert('RGBA').getchannel('A')
    a = np.asarray(al).copy()
    borde = np.argmax(a[::-1] > 127, 0)
    for x in range(a.shape[1]):
        a[a.shape[0] - borde[x] - 2:, x] = 255
    al = Image.fromarray(a).resize((1600, 900), Image.LANCZOS).point(lambda v: round(v / 51) * 51)
    z = Image.new('L', al.size, 0)
    Image.merge('RGBA', (z, z, z, al)).save(f'{pub}/encaje.webp', lossless=True, quality=100, method=6)


if __name__ == '__main__':
    principal()
