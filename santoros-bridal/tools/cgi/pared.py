"""La pared del atelier a los lados del lienzo.

El simulador ocupa más ancho que la fotografía del estudio. Para que la pared siga sin vetas, se mide
la columna de cada borde, se suaviza y se guarda como degradado vertical en components/atelier/pared.ts.

    python tools/cgi/pared.py
"""
from pathlib import Path
import numpy as np
from PIL import Image

RAIZ = Path(__file__).resolve().parents[2]
PARADAS = 49
SIGMA = 12  # px sobre 1200 de alto: borra el ruido de compresión, no la línea del suelo


def columna(rgb: np.ndarray) -> np.ndarray:
    c = rgb.mean(1)
    r = int(SIGMA * 3)
    k = np.exp(-0.5 * (np.arange(-r, r + 1) / SIGMA) ** 2)
    k /= k.sum()
    largo = np.pad(c, ((r, r), (0, 0)), 'reflect', reflect_type='odd')
    return np.stack([np.convolve(largo[:, i], k, 'valid') for i in range(3)], 1)


def paradas(c: np.ndarray) -> tuple[str, float]:
    y = np.linspace(0, len(c) - 1, PARADAS)
    v = np.stack([np.interp(y, np.arange(len(c)), c[:, i]) for i in range(3)], 1).round().clip(0, 255)
    vuelta = np.stack([np.interp(np.arange(len(c)), y, v[:, i]) for i in range(3)], 1)
    return ''.join('%02x%02x%02x' % tuple(int(n) for n in p) for p in v), float(np.abs(vuelta - c).max())


lineas = []
for lado in 'fb':
    for falda in ('tul', 'volantes', 'saten', 'linea'):
        im = np.asarray(Image.open(RAIZ / f'public/img/atelier/{lado}-sombra-{falda}.webp').convert('RGB')).astype(float)
        b = round(im.shape[1] * 0.03)
        (izq, e1), (der, e2) = paradas(columna(im[:, :b])), paradas(columna(im[:, -b:]))
        print(f'{lado}-{falda}: error máximo {max(e1, e2):.2f} de 255')
        lineas.append(f"  '{lado}-{falda}': ['{izq}', '{der}'],")

(RAIZ / 'components/atelier/pared.ts').write_text(
    "import type { Falda, Lado } from '@/lib/atelier';\n\n"
    '/** Generado por tools/cgi/pared.py: color de la pared en el borde izquierdo y derecho de cada fotografía, de arriba abajo. */\n'
    'const PARED: Record<`${Lado}-${Falda}`, readonly [string, string]> = {\n' + '\n'.join(lineas) + '\n};\n\n'
    'const degradado = (c: string) => `linear-gradient(${c.match(/.{6}/g)!.map((x) => `#${x}`).join()})`;\n\n'
    'export const pared = (lado: Lado, falda: Falda) => PARED[`${lado}-${falda}`].map(degradado) as [string, string];\n')
