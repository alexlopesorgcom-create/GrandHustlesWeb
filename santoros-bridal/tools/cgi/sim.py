import numpy as np, sys
from PIL import Image
import cv2


def rd(fn):
    a = cv2.imread(fn, cv2.IMREAD_UNCHANGED)
    a = a.astype(float) / (65535 if a.dtype == np.uint16 else 255)
    return a[..., [2, 1, 0, 3]] if a.shape[2] == 4 else np.dstack([a[..., ::-1], np.ones(a.shape[:2])])


def h(c):
    return np.array([int(c[i : i + 2], 16) / 255 for i in (1, 3, 5)])


def layer(base, D, G, c, g=1.0, gc=None, mask=None):
    a = D[..., 3:]
    if mask is not None:
        a = a * mask
    col = np.clip(D[..., :3] * h(c) * 1.06, 0, 1) + G[..., :3] * g * (h(gc) if gc else 1)
    return base * (1 - a) + np.clip(col, 0, 1) * a


def over(base, I):
    return base * (1 - I[..., 3:]) + I[..., :3] * I[..., 3:]


if __name__ == '__main__':
    d = 'out/lay/'
    out = []
    for v in 'fb':
        F = rd(d + f'{v}-fondo.png')[..., :3]
        sh = rd(d + f'{v}-sombra-saten.png')
        fo = rd(d + f'{v}-form.png')
        L = lambda n: (rd(d + f'{v}-{n}-d.png'), rd(d + f'{v}-{n}-g.png'))
        for cs, cb, ce, met in (
            ('#8a1830', '#8a1830', '#d8ac62', 1),
            ('#efd9b4', '#f3e6cf', '#ffffff', 0),
            ('#1a181c', '#1a181c', '#d8ac62', 1),
            ('#1f6d58', '#f3e6cf', '#cfd6e0', 1),
        ):
            b = over(over(F, sh), fo)
            b = layer(b, *L('falda-saten'), cs)
            e = L('bajo-floral-saten')
            b = layer(b, *e, ce, 1.0 if not met else 1.6, ce if met else None)
            co = L('corpino-corazon')
            b = layer(b, *co, cb)
            e = L('encaje-corpino')
            b = layer(b, *e, ce, 1.0 if not met else 1.6, ce if met else None, mask=(co[0][..., 3:] > 0.5) * 1.0)
            b = layer(b, *L('mangas-caidas'), cs)
            out.append(b)
    im = np.concatenate([np.concatenate(out[:4], 1), np.concatenate(out[4:], 1)], 0)
    Image.fromarray((np.clip(im, 0, 1) * 255).astype('uint8')).save('out/sim.png')
