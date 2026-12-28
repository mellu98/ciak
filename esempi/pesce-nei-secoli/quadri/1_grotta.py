"""Quadro 1: pittura rupestre. Il pesce in ocra rossa sulla roccia, le mani intorno, il fuoco in basso.
python3 1_grotta.py uscita.png [--stages cartella]"""
import sys

import numpy as np

from pesce import W, H, CX, CY, L, HH, BOCCA, BRANCHIA, LOCALI, OCCHIO, parti, punto, squame, tf
from cave import CavePainting

out = sys.argv[1]
fasi = sys.argv[sys.argv.index('--stages') + 1] if '--stages' in sys.argv else None
FONDO = '--fondo' in sys.argv          # solo lo sfondo: serve a far nuotare il pesce sopra
cv = CavePainting(W, H, seed=7)

# la parete: roccia calcarea, una gobba proprio sotto il pesce, il pavimento e il fuoco
cv.wall()
cv.boss(CX + 40, CY, 400, 235, 42)
cv.fold([(-20, 1330), (240, 1290), (520, 1350), (800, 1420), (1100, 1370)], height=11, soft=26, side=-1)
cv.flowstone(985, 1090, top=0, length=430)
cv.crack([(1090, 520), (1040, 560), (1022, 612)], width=2.2, depth=7, branches=0)
cv.floor(1706, tilt=1.3)
cv.fire(300, 1836, 330, power=2.5, reach=1750)
cv.lamp(880, 1822, 150, power=0.9, reach=900)
rng = np.random.default_rng(5)
for x in rng.uniform(20, 1060, 22):
    y, r = 1716 + rng.uniform(0, 30), rng.uniform(5, 13)
    cv.stone([(x + np.cos(t) * r * rng.uniform(0.8, 1.2), y + np.sin(t) * r * 0.6)
              for t in np.linspace(0, 6.28, 8, endpoint=False)], colour='#7a6a5a', height=r * 0.6, rough=1.2)
cv.stage('parete')

# il pesce: le parti sono già in pixel, quindi le riporto all'unità della figura
p = parti()
u = lambda pts: [((x - CX) / L, (y - CY) / L) for x, y in pts]
pancia = u(tf([(-0.34 * L, 0.10 * HH), (-0.05 * L, 0.18 * HH), (0.30 * L, 0.14 * HH), (0.52 * L, 0.10 * HH),
               (0.50 * L, 0.70 * HH), (-0.34 * L, 0.70 * HH)]))
schiena = u(tf([(-0.40 * L, -0.80 * HH), (0.52 * L, -0.80 * HH), (0.50 * L, -0.10 * HH), (0.10 * L, -0.20 * HH),
                (-0.36 * L, -0.04 * HH)]))
f = cv.shape(CX, CY, L, polys=[('body', u(p['corpo'])), ('tail', u(p['coda'])), ('mane', u(p['dorsale'])),
                               ('legs', u(p['ventrale']))], regions=[('belly', pancia), ('back', schiena)])
if not FONDO:
    cv.sketch(f, passes=3)
    cv.stage('carbone')

    cv.blow(f.sel('body'), 'red', density=0.98, rim=0.22, gradient=0.18, relief=0.2, exclude=f.sel('belly'))
    cv.blow(f.sel('belly'), 'yellow', density=0.62, edge=6, halo=8, speckle=0.3, clip=f)
    cv.blow(f.sel('tail', 'mane', 'legs'), 'darkred', density=0.95, edge=2, halo=14)
    cv.stage('ocra')

    cv.blow(f.sel('back'), 'black', density=0.62, edge=12, halo=14, relief=0.25, clip=f)
    cv.outline(f, 'black', width=11, top=0.8, gaps=0.08)
    for a in squame(0.074):
        cv.line([tuple(q) for q in tf(a)], 5, 'black', kind='charcoal', strength=0.8)
    cv.line([tuple(q) for q in tf(BRANCHIA)], 12, 'black', kind='finger')
    cv.line([tuple(q) for q in tf(BOCCA)], 9, 'black', kind='finger')
    ox, oy = punto(*OCCHIO)
    cv.dots([(ox, oy)], r=31, pigment='white', strength=1.0)
    cv.dots([(ox + 3, oy)], r=14, pigment='black', strength=1.0)
    cv.stage('nero')

# le mani dei pittori tutte intorno, come una folla che indica
mani = [(150, 560, 190, 14, 'left', 'red', ()), (392, 470, 176, -6, 'right', 'black', ()), (650, 520, 186, 8, 'left', 'red', ()),
        (900, 610, 176, 20, 'right', 'yellow', ()), (170, 1420, 180, -10, 'right', 'black', (3, 4)),
        (430, 1470, 192, 6, 'left', 'red', ()), (700, 1420, 178, -8, 'right', 'red', ()), (948, 1480, 184, 12, 'left', 'black', ())]
for x, y, s, r, lato, pig, dita in mani:
    cv.stencil(cv.hand(x, y, s, rot=r, side=lato, fold=dita), pig, density=0.95, spread=36)
cv.dots([(250 + i * 74, 1262 + 8 * np.sin(i * 0.9)) for i in range(9)], r=17, pigment='red')
cv.stage('mani')

cv.calcite(860, 1190, 120, 70, amount=0.36)
cv.flake(34, size=(1.5, 4.0), min_load=0.6)
cv.soot(300, 1560, amount=0.2, drift=0.3, spread=0.22)
cv.save(out, fasi)
