"""Quadro 4: videocassetta del 1992. Il banco del pesce sotto l'insegna al neon, ripreso a mano.
python3 4_vhs.py uscita.png [--stages cartella]"""
import sys

import numpy as np

from pesce import W, H, L, HH, BOCCA, BRANCHIA, OCCHIO, parti, punto, squame, tf
from core import blur
from vhs import VHSCamcorder

out = sys.argv[1]
fasi = sys.argv[sys.argv.index('--stages') + 1] if '--stages' in sys.argv else None
FONDO = '--fondo' in sys.argv          # solo lo sfondo: serve a far nuotare il pesce sopra
v = VHSCamcorder(W, H, seed=16, keep_stages=fasi is not None, lines=853, samples=480)
v.ambient('#a9b8e0', 0.40)
v.light(540, 330, 520, '#ff5fa8', 0.30)       # il neon colora la parete
v.light(600, 860, 620, '#e8f4ff', 0.34)       # la lampada sopra il ghiaccio
rng = np.random.default_rng(3)


def esa(r, g, b):
    return '#%02x%02x%02x' % tuple(int(max(0, min(255, k))) for k in (r, g, b))


# parete di piastrelle bianche
v.paint(v.rect(0, 0, W, 1200), '#c9d4d6')
for y in range(0, 1200, 108):
    for x in range(-54 if (y // 108) % 2 else 0, W, 162):
        c = 0.93 + 0.07 * rng.random()
        v.paint(v.rect(x + 3, y + 3, x + 159, y + 105, 5), esa(226 * c, 234 * c, 232 * c), form=0.35, form_r=6)
v.stage('parete')

# insegna al neon: tubo acceso, alone sulla parete
tubo = v.text('PESCE', 540, 330, 270, style='rounded')
v.shadow(tubo, 0.35, 14, 8, 20)
v.glow(blur(v.ellipse(540, 330, 470, 190), 70), '#ff4f9c', 0.42)
v.emit(tubo, '#ff2f86', 0.80)
v.emit(blur(tubo, 16) * (1 - tubo), '#ff2f86', 0.30)
v.emit(v.line([(150, 500), (930, 500)], 13), '#2fd0f0', 0.85)
v.glow(blur(v.ellipse(540, 505, 470, 60), 40), '#43e0ff', 0.30)
v.stage('neon')

# il banco: ghiaccio tritato, bordo in acciaio
v.paint(v.poly([(0, 690), (W, 610), (W, 1500), (0, 1500)]), '#b9cfe0')
for _ in range(1500):
    x, y = rng.uniform(-20, W + 20), rng.uniform(640, 1490)
    r = rng.uniform(9, 30) * (0.7 + 0.5 * (y - 640) / 850)
    k = rng.integers(5, 8)
    a0 = rng.uniform(0, 6.28)
    pts = [(x + r * rng.uniform(0.7, 1.15) * np.cos(a0 + t), y + 0.78 * r * rng.uniform(0.7, 1.15) * np.sin(a0 + t))
           for t in np.linspace(0, 6.28, k, endpoint=False)]
    b = rng.uniform(0.78, 1.0)
    v.paint(v.poly(pts), esa(214 * b, 234 * b, 250 * b), alpha=0.82, form=0.55, form_r=5)
v.stage('ghiaccio')

# il pesce
p = parti()
corpo, coda, dors, vent, pett = (v.poly(p[k]) for k in ('corpo', 'coda', 'dorsale', 'ventrale', 'pettorale'))
tutto = np.clip(corpo + coda + dors + vent, 0, 1)
v.shadow(tutto, 0.62, 20, 10, 34)
if not FONDO:
    for q in (coda, dors, vent):
        v.paint(q, v.lin(punto(0, -0.7 * HH), '#e0703c', punto(0, 0.6 * HH), '#f0b46a'), form=0.5, form_r=16)
    v.paint(corpo, v.lin(punto(0, -0.46 * HH), '#3f6f8e', punto(0, 0.40 * HH), '#f4f7f4'), form=0.62, form_r=70)
    for a in squame(0.066):
        v.paint(v.line(tf(a), 4.5), '#2f566e', 0.42)
    v.paint(pett, '#e8935a', 0.92, form=0.5, form_r=14)
    v.paint(v.line(tf(BRANCHIA), 9), '#24435a', 0.75)
    v.paint(v.line(tf(BOCCA), 7), '#1c3140', 0.9)
    ox, oy = punto(*OCCHIO)
    v.paint(v.ellipse(ox, oy, 36, 36), '#f2e6b0', form=0.4, form_r=10)
    v.paint(v.ellipse(ox + 3, oy, 20, 20), '#0b0f14')
    v.emit(v.ellipse(ox + 11, oy - 10, 7, 7), '#ffffff', 0.9)
    v.rim(tutto, (540, 330), '#ff6fae', 0.5, 10)
    v.stage('pesce')

# cartellino, limoni, bordo del banco
v.shadow(v.poly([(640, 1250), (980, 1222), (992, 1400), (652, 1430)]), 0.5, 14, 6, 18)
v.paint(v.poly([(640, 1250), (980, 1222), (992, 1400), (652, 1430)]), '#fff3b8')
v.paint(v.text('FRESCO', 816, 1326, 78, style='hand', rot=4.7), '#c02a2a')
for x, y, r in ((170, 1330, 74), (300, 1392, 66)):
    v.shadow(v.ellipse(x, y, r, r * 0.8), 0.5, 12, 6, 16)
    v.paint(v.ellipse(x, y, r, r * 0.8, rot=16), '#f2cf32', form=0.7, form_r=24)
v.paint(v.rect(0, 1490, W, 1600), v.lin((0, 1490), '#dfe6ea', (0, 1600), '#6f7f88'), form=0.4, form_r=14)
v.paint(v.rect(0, 1600, W, H), '#26323c')
v.paint(v.text('MERCATO COPERTO', 540, 1748, 92, style='condensed'), '#e8edf0', 0.92)
v.stage('banco')

# telecamera, nastro, usura, scritte della videocamera
v.camera(tilt=-1.2, white_balance=(1.02, 0.98, 0.98), exposure=1.0, knee=0.74, bloom=0.32, smear=0.05, lag=(-24, 0, 0.3))
v.record(sharpen=1.0)
v.wear(tracking=(0.955, 0.03))
v.rec(80, 96, px=8)
v.battery(80, 186, px=8, level=2)
v.counter('0:07:41', 1000, 96, px=8)
v.osd_text('AGO.14.1992', 80, 1800, 8)
v.save(out, stages_dir=fasi)
