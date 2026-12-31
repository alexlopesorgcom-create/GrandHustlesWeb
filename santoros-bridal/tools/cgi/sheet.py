import sys

sys.path.insert(0, '.')
from gowns import *
from studio import *

VIEWS = {
    'front': (8, (0, -6.3, 1.22), (0, 0, 0.795), 85),
    'back': (196, (0, -6.3, 1.22), (0, 0, 0.795), 85),
    'side': (62, (0, -6.3, 1.22), (0, 0, 0.795), 85),
    'bod': (10, (0, -2.7, 1.42), (0, 0, 1.19), 85),
    'bback': (180, (0, -2.7, 1.42), (0, 0, 1.12), 85),
    'hem': (24, (0, -3.0, 0.62), (0.12, 0, 0.34), 85),
}
if __name__ == '__main__':
    names = sys.argv[1].split(',')
    view = sys.argv[2]
    w = int(sys.argv[3])
    spp = int(sys.argv[4])
    q = float(sys.argv[5])
    for n in names:
        t = time.time()
        reset()
        IMG.clear()
        build(n, q)
        a, cl, lk, ln = VIEWS[view]
        turn(a)
        atelier()
        camera(cl, lk, ln)
        setup(w, w * 4 // 3, spp)
        print('BUILD', n, round(time.time() - t, 1), flush=True)
        shoot(f'out/s_{n}_{view}.png')
