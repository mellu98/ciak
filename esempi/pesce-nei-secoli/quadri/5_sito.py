"""Quinto quadro: lo stesso pesce, piatto e pulito, come illustrazione del sito nel telefono.

  python3 -B 5_sito.py uscita.png [--fondo]
"""
import sys

import numpy as np
from PIL import Image, ImageDraw

import pesce
from core import spline  # la mette a disposizione pesce.py

K = 3                                  # disegna in grande e rimpicciolisce: bordi puliti
CARTA, ACQUA, ONDA = '#fcfaf8', '#d3edf3', '#b9e0ea'
BLU, SCURO, PANCIA, CORALLO, SQUAMA = '#2379ad', '#0b2f4c', '#eaf6f8', '#ff6a4a', '#5fabd2'


def g(p):
    return [(float(x) * K, float(y) * K) for x, y in p]


def tratto(d, p, colore, spesso):
    p = g(p)
    d.line(p, fill=colore, width=int(spesso * K), joint='curve')
    r = spesso * K / 2
    for x, y in (p[0], p[-1]):
        d.ellipse([x - r, y - r, x + r, y + r], fill=colore)


def main():
    fondo = '--fondo' in sys.argv
    im = Image.new('RGB', (pesce.W * K, pesce.H * K), CARTA)
    d = ImageDraw.Draw(im)
    # la vasca: un tondo d'acqua dietro al pesce, con due onde
    cx, cy, r = 500, 955, 400
    d.ellipse(g([(cx - r, cy - r), (cx + r, cy + r)])[0] + g([(cx - r, cy - r), (cx + r, cy + r)])[1], fill=ACQUA)
    for y0, x0, x1 in ((742, 200, 420), (1222, 520, 760), (1262, 440, 610)):
        x = np.linspace(x0, x1, 60)
        tratto(d, list(zip(x, y0 + 9 * np.sin((x - x0) / 26))), ONDA, 9)
    if not fondo:
        p = pesce.parti()
        for k in ('coda', 'dorsale', 'ventrale'):
            d.polygon(g(p[k]), fill=CORALLO)
        d.polygon(g(p['corpo']), fill=BLU)
        # pancia chiara: la metà bassa del corpo, tagliata da una curva
        m = Image.new('L', im.size, 0)
        ImageDraw.Draw(m).polygon(g(p['corpo']), fill=255)
        taglio = [(-0.33, 0.12), (-0.12, 0.17), (0.12, 0.20), (0.34, 0.13), (0.50, 0.05)]
        curva = [(x * pesce.L, y * pesce.HH) for x, y in taglio]
        sotto = [tuple(q) for q in spline(curva, 10)] + [(0.52 * pesce.L, 0.8 * pesce.HH), (-0.36 * pesce.L, 0.8 * pesce.HH)]
        n = Image.new('L', im.size, 0)
        ImageDraw.Draw(n).polygon(g(pesce.tf(sotto)), fill=255)
        from PIL import ImageChops
        im.paste(PANCIA, (0, 0), ImageChops.multiply(m, n))
        d = ImageDraw.Draw(im)
        for arco in pesce.squame():
            ys = [y for _, y in arco]
            if max(ys) < 0.13 * pesce.HH:
                tratto(d, pesce.tf(arco), SQUAMA, 5)
        tratto(d, pesce.tf(spline(pesce.BRANCHIA, 10)), SCURO, 7)
        tratto(d, pesce.tf(spline(pesce.BOCCA, 10)), SCURO, 6)
        d.polygon(g(p['pettorale']), fill=CORALLO)
        ox, oy = pesce.punto(*pesce.OCCHIO)
        for rr, c, dx, dy in ((27, '#ffffff', 0, 0), (16, SCURO, 3, 0), (5.5, '#ffffff', 8, -6)):
            d.ellipse([(ox + dx - rr) * K, (oy + dy - rr) * K, (ox + dx + rr) * K, (oy + dy + rr) * K], fill=c)
    im.resize((pesce.W, pesce.H), Image.LANCZOS).save(sys.argv[1])


main()
