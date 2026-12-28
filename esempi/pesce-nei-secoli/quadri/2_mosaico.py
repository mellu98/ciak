"""Quadro 2: mosaico romano. L'insegna di una pescheria: PISCES RECENTES, pesci freschi.
python3 2_mosaico.py uscita.png [--stages cartella]"""
import sys

import numpy as np

from pesce import W, H, L, HH, BOCCA, BRANCHIA, OCCHIO, parti, punto, squame, tf
from core import blob_pts, blur, spline
from mosaic import Mosaic

out = sys.argv[1]
fasi = sys.argv[sys.argv.index('--stages') + 1] if '--stages' in sys.argv else None
FONDO = '--fondo' in sys.argv          # solo lo sfondo: serve a far nuotare il pesce sopra
m = Mosaic(W, H, seed=11, tile=15)
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
B = 12.0
P = B + m.gap
F0 = 8 * P
mare = m.rect(F0, F0, W - F0, H - F0)

# il cartone: i colori che le tessere copieranno
m.paint(np.ones((H, W), np.float32), 'white')
m.shade(mare, 'pale', 'blue', (0, 260), (0, 1700), gamma=0.9)
bordo = np.minimum(np.minimum(XX + 0.5, W - XX - 0.5), np.minimum(YY + 0.5, H - YY - 0.5))
m.paint((bordo >= 2 * P) & (bordo < 4 * P), 'black')
m.paint((bordo >= 5 * P) & (bordo < 6 * P), 'red')

p = {k: m.poly_mask(v) for k, v in parti().items()}
corpo = p['corpo']
pinne = np.clip(p['coda'] + p['dorsale'] + p['ventrale'], 0, 1)
pesce = np.clip(corpo + pinne, 0, 1)
if not FONDO:
    m.shade(pinne, 'red', 'ochre', punto(0, -0.7 * HH), punto(0, 0.6 * HH))
    m.shade(corpo, 'gold', 'white', punto(0, -0.42 * HH), punto(0, 0.40 * HH), gamma=0.8)
    m.shade(p['pettorale'], 'scarlet', 'ochre', punto(0.18 * L, 0), punto(0, 0.2 * HH))
    for t in (corpo, pinne, p['pettorale']):
        m.sinopia(t, width=4)
TX0, TY0, TX1, TY1 = 236, 1424, 844, 1640
m.sinopia(pts=[(TX0, TY0), (TX1, TY0), (TX1, TY1), (TX0, TY1), (TX0, TY0)], width=3.4, strength=0.6)
m.stage('disegno')

if not FONDO:
    # il pesce, con tessere più piccole che girano intorno all'occhio
    ox, oy = punto(*OCCHIO)
    m.point(ox, oy, 'black', 21, 'round')
    m.halo(m.ellipse(ox, oy, 34, 34), rows=2, size=9, colour='white', around=m.ellipse(ox, oy, 12, 12))
    m.line(tf(BRANCHIA), 'umber', 10, across=9)
    m.line(tf(BOCCA), 'umber', 9, across=8)
    m.outline(p['pettorale'], 'umber', 1, 9)
    m.fill(p['pettorale'], 9.5)
    for a in squame(0.080):
        m.line(tf(a), 'ochre', 9, across=7, keep=0.5)
    m.outline(corpo, 'black', 1, 11)
    m.outline(np.clip(pinne - corpo, 0, 1), 'black', 1, 10)
    m.stage('contorni')
    m.fill(corpo, 10)
    m.fill(np.clip(pinne - corpo, 0, 1), 10)
    m.stage('pesce')

m.frame(0, 0, W, H, F0, size=B, stones=['white', 'bone', 'black', 'red'])
m.stage('cornice')

m.tabula(TX0, TY0, TX1, TY1, [('PISCES', 82, 'black'), ('RECENTES', 52, 'red')], ear=66, size=10)
m.stage('scritta')

# il mare: onde scure, creste chiare, poi file ondulate intorno al pesce
m.halo(mare, rows=2, size=12, stones=['pale', 'sky', 'white'])
rng = m.rng
for y in range(280, 1800, 92):
    for k in range(4):
        x = F0 + 40 + k * 240 + (y * 7) % 130 + rng.uniform(-30, 30)
        if x + 140 > W - F0:
            continue
        m.line([(x + t, y + 8 * np.sin(t / 22.0)) for t in np.linspace(0, 120, 10)], 'navy' if k % 2 else 'white', 10,
               across=8, keep=0.6)
m.rows(mare, size=13, field=YY - 9 * np.sin(XX / 46.0 + YY / 70.0), stones=['pale', 'sky', 'blue', 'teal'])
m.stage('mare')

m.lacuna(m.poly_mask(blob_pts(126, 1760, 96, 60, rough=0.3, seed=4)))
m.lacuna(m.poly_mask(blob_pts(1010, 250, 62, 84, rough=0.3, seed=8)))
m.crack([(1080, 1180), (1010, 1210), (952, 1262), (930, 1330), (880, 1372)])
m.patina(0.9)
m.save(out, stages_dir=fasi)
