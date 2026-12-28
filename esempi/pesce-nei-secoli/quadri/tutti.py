"""Rifà tutte le immagini del video: cinque quadri interi, gli stessi senza pesce, e la sagoma.

  python3 -B tutti.py        (circa mezzo minuto; scrive in ../assets)
"""
import os
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image

import pesce

QUI = Path(__file__).resolve().parent
ASSETS = QUI.parent / 'assets'
sys.path.insert(0, str(QUI.parents[2] / 'motori' / 'quadri-vivi'))
from sagoma import sagoma  # noqa: E402


def quadro(voce):
    nome, fondo = voce
    esce = nome + ('_fondo' if fondo else '')
    with tempfile.TemporaryDirectory() as t:
        png = Path(t) / f'{esce}.png'
        subprocess.run([sys.executable, '-B', str(QUI / f'{nome}.py'), str(png)] + (['--fondo'] if fondo else []), check=True, cwd=QUI,
                       stdout=subprocess.DEVNULL)
        Image.open(png).convert('RGB').save(ASSETS / f'{esce}.jpg', quality=94 if nome == '5_sito' else 92, subsampling=0, optimize=True)
    return esce


if __name__ == '__main__':
    os.environ['PYTHONUTF8'] = '1'                          # su Windows i simboli e gli accenti bloccherebbero gli script
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    nomi = sorted(f.stem for f in QUI.glob('[0-9]_*.py'))
    with ThreadPoolExecutor(2) as ex:                       # due per volta: ogni quadro usa parecchia memoria
        for n in ex.map(quadro, [(n, f) for n in nomi for f in (False, True)]):
            print('✓', n)
    p = pesce.parti()
    sagoma([p[k] for k in ('coda', 'dorsale', 'ventrale', 'corpo')], ASSETS / 'soggetto.png')
    print('✓ soggetto')
