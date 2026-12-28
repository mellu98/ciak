"""Il pesce in comune: una sola sagoma, usata da tutti i quadri e dal sito nel telefono.

Il trucco del video è qui: stessa forma, stesso punto, stessa inclinazione. Quando un quadro
prende il posto dell'altro il pesce non si sposta di un pixel, cambia solo l'epoca.
"""
import os
import sys

import numpy as np

QUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(QUI, '..', '..', '..', 'motori', 'disegno', 'lib'))
from core import spline  # noqa: E402

W, H = 1080, 1920
CX, CY = 535.0, 930.0       # centro del pesce
L = 900.0                   # lunghezza dal muso alla coda
HH = L * 0.40               # altezza del corpo
ANG = 12.0                  # muso in su


def punto(x, y):
    """da coordinate del pesce (muso a destra, y verso il basso) a pixel del quadro"""
    a = np.radians(ANG)
    c, s = np.cos(a), np.sin(a)
    return CX + x * c + y * s, CY - x * s + y * c


def tf(punti):
    return np.array([punto(x, y) for x, y in punti], np.float32)


def _corpo():
    t = np.linspace(0, 1, 44)
    x = -0.32 * L + t * 0.82 * L
    h = HH / 2 * np.sin(np.pi * t ** 0.85) ** 0.7
    return list(zip(x, -h)) + list(zip(x[::-1], 0.92 * h[::-1]))


def _curva(punti, n=8):
    return [tuple(p) for p in spline(list(punti) + [punti[0]], n)]


LOCALI = {
    'corpo': _corpo(),
    'coda': _curva([(-0.27 * L, -0.09 * HH), (-0.39 * L, -0.30 * HH), (-0.52 * L, -0.66 * HH), (-0.505 * L, -0.30 * HH),
                    (-0.455 * L, 0.0), (-0.505 * L, 0.30 * HH), (-0.52 * L, 0.66 * HH), (-0.39 * L, 0.30 * HH),
                    (-0.27 * L, 0.09 * HH)]),
    'dorsale': _curva([(-0.16 * L, -0.36 * HH), (-0.10 * L, -0.60 * HH), (0.02 * L, -0.76 * HH), (0.13 * L, -0.74 * HH),
                       (0.20 * L, -0.60 * HH), (0.25 * L, -0.40 * HH), (0.05 * L, -0.42 * HH)]),
    'ventrale': _curva([(-0.17 * L, 0.28 * HH), (-0.13 * L, 0.56 * HH), (-0.05 * L, 0.62 * HH), (0.03 * L, 0.40 * HH),
                        (-0.06 * L, 0.36 * HH)]),
    'pettorale': _curva([(0.185 * L, 0.05 * HH), (0.10 * L, 0.00 * HH), (0.00 * L, 0.11 * HH), (-0.015 * L, 0.24 * HH),
                         (0.08 * L, 0.24 * HH), (0.16 * L, 0.17 * HH)]),
}
OCCHIO = (0.375 * L, -0.10 * HH)
BRANCHIA = [(0.285 * L, -0.36 * HH), (0.225 * L, -0.16 * HH), (0.215 * L, 0.06 * HH), (0.25 * L, 0.30 * HH)]
BOCCA = [(0.497 * L, 0.02 * HH), (0.455 * L, 0.055 * HH), (0.42 * L, 0.05 * HH)]


def parti():
    """le parti in pixel del quadro"""
    return {k: tf(v) for k, v in LOCALI.items()}


def squame(passo=0.062, da=-0.24, a=0.17):
    """archetti di squame sul fianco, a file sfalsate (coordinate del pesce)"""
    archi = []
    x, fila = da, 0
    while x < a:
        t = (x + 0.32) / 0.82
        h = HH / 2 * np.sin(np.pi * t ** 0.85) ** 0.7
        n = max(2, int(2 * h * 0.86 / (passo * L)))
        for k in range(n + 1):
            y = -h * 0.80 + (k + (0.5 if fila % 2 else 0)) * (2 * h * 0.80 / n)
            if abs(y) > h * 0.82:
                continue
            r = passo * L * 0.56
            archi.append([(x * L + r * np.cos(u), y + r * np.sin(u)) for u in np.radians([-72, -36, 0, 36, 72])])
        x += passo * 0.86
        fila += 1
    return archi


def svg():
    """la stessa sagoma come tracciati SVG, per la scena finale in HTML"""
    def d(p, chiuso=True):
        s = 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in p)
        return s + ('Z' if chiuso else '')
    out = {k: d(v) for k, v in parti().items()}
    out['branchia'] = d(tf(spline(BRANCHIA, 8)), False)
    out['bocca'] = d(tf(spline(BOCCA, 8)), False)
    out['squame'] = ' '.join(d(tf(a), False) for a in squame())
    out['occhio'] = [round(float(v), 1) for v in punto(*OCCHIO)]
    return out


if __name__ == '__main__':
    import json
    print(json.dumps(svg()))
