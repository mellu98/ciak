"""Quadro 3: manifesto dell'Ottocento, caratteri di legno e xilografia, rosso e nero un po' fuori registro.
python3 3_manifesto.py uscita.png [--stages cartella]"""
import sys

import numpy as np

from pesce import W, H, L, HH, BOCCA, BRANCHIA, OCCHIO, parti, punto, squame, tf
from core import blur
from letterpress import BLACK, RED, Letterpress

out = sys.argv[1]
fasi = sys.argv[sys.argv.index('--stages') + 1] if '--stages' in sys.argv else None
FONDO = '--fondo' in sys.argv          # solo lo sfondo: serve a far nuotare il pesce sopra
lp = Letterpress(W, H, seed=11, misreg=4.2)
lp.register(BLACK, 0, 0, 0)
lp.register(RED, 5.0, -3.6, 0.10)
XX, YY = lp.XX, lp.YY
lp.paper(tone=0.55)
lp.stage('carta')

p = {k: lp.poly(v) for k, v in parti().items()}
corpo = p['corpo']
pinne = np.clip(p['coda'] + p['dorsale'] + p['ventrale'] - corpo, 0, 1)
pesce = np.clip(corpo + pinne, 0, 1)

# rosso: i raggi dietro al pesce, il titolo, le pinne
cx, cy = punto(0, 0)
ang = np.arctan2(YY - cy, XX - cx)
rag = np.hypot(XX - cx, (YY - cy) * 1.0)
raggi = (np.sin(ang * 22) > 0.05).astype(np.float32) * (rag < 470) * (rag > 120)
alone = np.clip(blur(pesce, 9) * 5, 0, 1)
lp.lock(np.clip(raggi - alone, 0, 1), RED)
lp.type_line('PESCE', 70, W - 70, 432, 262, face='clarendon', ink=RED, shade=(13, 11, BLACK, 4))
lp.press(RED)
lp.stage('rosso')
if not FONDO:
    lp.tint(pinne)
    lp.tint(p['pettorale'])
    lp.press(RED)
    lp.stage('pinne')

if not FONDO:
    # nero: la xilografia del pesce
    lp.clear(pesce)
    with lp.layer('key'):
        lp.key(pinne, 5, 10)
        lp.key(corpo, 7, 15)
    with lp.layer('hatch'):
        tono = np.clip(lp.form_tone(corpo, soft=60) * 0.95 + 0.42 * lp.ramp(punto(0, 0.05 * HH), punto(0, -0.46 * HH)), 0, 1)
        fianco = np.clip(corpo - p['pettorale'], 0, 1)
        lp.hatch(fianco, centre=punto(0, -2.6 * HH), spacing=12, tone=tono, lo=0.30)
        for nome, a in (('coda', -8), ('dorsale', 62), ('ventrale', 118)):
            lp.hatch(np.clip(p[nome] - corpo, 0, 1), angle=a, spacing=11, tone=0.62 * p[nome], lo=0.2)
    with lp.layer('key'):
        for a in squame(0.074):
            lp.line([tuple(q) for q in tf(a)], 6.5, taper=(0.3, 0.3))
        lp.clear(p['pettorale'])
        lp.key(p['pettorale'], 4, 8)
        lp.line([tuple(q) for q in tf(BRANCHIA)], 11, taper=(0.2, 0.2))
        lp.line([tuple(q) for q in tf(BOCCA)], 9, taper=(0.05, 0.4))
        ox, oy = punto(*OCCHIO)
        lp.clear(lp.ellipse(ox, oy, 36, 36))
        lp.key(lp.ellipse(ox, oy, 36, 36), 5, 8)
        lp.solid(np.clip(lp.ellipse(ox + 3, oy, 19, 19) - lp.ellipse(ox + 9, oy - 7, 6, 6), 0, 1))
    with lp.layer('hatch'):
        lp.hatch(p['pettorale'], angle=20, spacing=10, tone=0.55 * p['pettorale'], lo=0.25)
    lp.press(BLACK, only=['key'])
    lp.stage('contorno')
    lp.press(BLACK)
    lp.stage('tratteggio')

# nero: le scritte
lp.rule(70, W - 70, 120, kind='thick_thin', weight=5)
lp.type_line('FRESCO', 70, W - 70, 1640, 236, face='gothic', ink=BLACK)
lp.rule(70, W - 70, 1376, kind='double', weight=4)
lp.type_line('OGNI GIORNO IN PIAZZA', 130, W - 130, 1746, 56, face='antique', ink=BLACK)
lp.rule(70, W - 70, 1800, kind='thin_thick', weight=5)
lp.press(BLACK)
for x in (98, W - 98):
    lp.star(x, 1722, 20, RED)
lp.press(RED)
lp.stage('scritte')

lp.fold('h', 640, depth=0.9)
lp.fold('h', 1290, depth=0.8)
lp.fold('v', 540, depth=0.6)
lp.tone_edges()
lp.foxing(120)
for x, y in ((34, 34), (W - 34, 36), (36, H - 36), (W - 36, H - 34)):
    lp.tack(x, y, 6)
lp.nicks(7)
lp.save(out, stages_dir=fasi)
