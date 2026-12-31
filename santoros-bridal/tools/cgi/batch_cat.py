"""Lote del catálogo: vistas y variantes de color. Reanudable."""

import sys

sys.path.insert(0, '.')
from gowns import *
from studio import *
from sheet import VIEWS

TUL = dict(
    marfil='#fffcf4',
    champan='#f7e8cf',
    rosa='#f4d3cb',
    fucsia='#dc4f92',
    vino='#9a2238',
    rojo='#d02a3c',
    lavanda='#cfc0ea',
    cielo='#c3d9e8',
    noche='#1f3163',
    esmeralda='#14735a',
    dorado='#dcb878',
    negro='#1c1a1f',
)
SAT = dict(
    marfil='#f3eadb',
    champan='#ecd6b2',
    rosa='#edc4bb',
    vino='#7d1427',
    rojo='#a81226',
    noche='#16244a',
    esmeralda='#0f5a45',
    negro='#141216',
)
VAR = dict(
    azahar=['marfil', 'champan', 'rosa'],
    candela=['champan', 'marfil', 'rosa', 'cielo'],
    nacar=['marfil', 'champan', 'negro'],
    castilla=['rosa', 'marfil', 'lavanda'],
    bugambilia=['fucsia', 'rojo', 'esmeralda'],
    granada=['vino', 'noche', 'esmeralda'],
    jacaranda=['lavanda', 'rosa', 'cielo'],
    rocio=['cielo', 'marfil', 'lavanda'],
    medianoche=['noche', 'vino', 'negro'],
    laurel=['esmeralda', 'vino', 'noche'],
    trigo=['dorado', 'champan', 'rosa'],
    obsidiana=['negro', 'rojo', 'marfil'],
)
SATIN = {'nacar', 'granada', 'obsidiana'}
# Los tres detalles que la portada muestra a gran tamaño
AMPLIADAS = {('azahar', 'bod'), ('granada', 'hem'), ('obsidiana', 'hem')}
os.makedirs('fin/cat', exist_ok=True)


def go(n, view, color, w, spp):
    fn = f'fin/cat/{n}-{color}-{view}.png'
    if os.path.exists(fn):
        return
    reset()
    IMG.clear()
    build(n, 1.0, (SAT if n in SATIN else TUL)[color])
    a, cl, lk, ln = VIEWS[view]
    turn(a)
    atelier()
    camera(cl, lk, ln)
    setup(w, w * 4 // 3, spp)
    shoot(fn)


if __name__ == '__main__':
    mode = sys.argv[1]
    names = sys.argv[2].split(',') if len(sys.argv) > 2 and sys.argv[2] else ALL
    if mode == 'test':
        go(names[0], sys.argv[3], VAR[names[0]][0], 1080, 16)
    if mode == 'front':
        for n in names:
            go(n, 'front', VAR[n][0], 1080, 16)
    if mode == 'views':
        for n in names:
            for v in ('back', 'bod', 'hem', 'side'):
                go(n, v, VAR[n][0], 1620 if (n, v) in AMPLIADAS else 1080, 16)
    if mode == 'var':
        for n in names:
            for c in VAR[n][1:]:
                go(n, 'front', c, 810, 14)
