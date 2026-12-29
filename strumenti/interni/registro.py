"""Il registro: ogni video lascia la sua impronta, e uno nuovo che le somiglia troppo viene fermato.

Due confronti, perché ci sono due modi di fare un video fotocopia:
  ossatura  concetto, numero di scene, oggetti, apertura, finale   -> almeno 3 su 5 diversi, oppure concetto diverso
  aspetto   stile, sfondo, gesto, colori                           -> almeno 3 su 4 diversi (dagli ultimi 3 video)
"""
import json
import os
import re
import unicodedata
from pathlib import Path

QUI = Path(__file__).resolve().parents[2]
VUOTE = set('il lo la i gli le un uno una di a da in con su per tra fra e o che del della dei delle al alla ai alle dal dalla nel nella sul sulla si poi '
            'come sono sua suo suoi sue pulito pulita tinta unita piatta fondo sfondo pieno'.split())     # le ultime: nello stile pulito ci sono sempre, a contare è il resto
MARCHIO = ('#061d33', '#adff00', '#fcfaf8', '#eef3f7', '#475569', '#ffffff', '#000000')     # i colori di Officina ci sono sempre: non contano


def dove():
    p = Path(os.environ.get('CIAK_REGISTRO') or Path.home() / 'Ciak' / 'registro.json')
    return p


def leggi():
    p = dove()
    miei = json.loads(p.read_text(encoding='utf-8')) if p.exists() else []
    esempi = [json.loads(f.read_text(encoding='utf-8')) | {'esempio': True} for f in sorted((QUI / 'esempi').glob('*/idea.json'))]
    return esempi + miei


def _parole(x):
    if isinstance(x, (list, tuple)):
        x = ' '.join(map(str, x))
    x = unicodedata.normalize('NFKD', str(x or '').lower()).encode('ascii', 'ignore').decode()
    return {p[:6] for p in re.findall(r'[a-z0-9]{2,}', x) if p not in VUOTE}     # le prime 6 lettere: «serranda» = «serrande»


def _simili(a, b, soglia=.5):
    a, b = _parole(a), _parole(b)
    return bool(a and b) and len(a & b) / min(len(a), len(b)) >= soglia


def _rgb(h):
    h = h.lstrip('#')
    h = ''.join(c * 2 for c in h) if len(h) == 3 else h
    return [int(h[i:i + 2], 16) for i in (0, 2, 4)]


def _colori(a, b):
    """uguali se più di metà dei colori che non sono del marchio coincide"""
    a, b = ([c for c in x or [] if re.fullmatch(r'#?[0-9a-fA-F]{3}|#?[0-9a-fA-F]{6}', str(c)) and str(c).lower() not in MARCHIO] for x in (a, b))
    if not a or not b:
        return not a and not b
    vicini = sum(any(max(abs(p - q) for p, q in zip(_rgb(x), _rgb(y))) < 40 for y in b) for x in a)
    return vicini / len(a) > .5


def confronta(idea, contro=None):
    """torna l'elenco dei problemi: [(titolo del video simile, tipo, [cose uguali])]"""
    altri = [v for v in (leggi() if contro is None else contro) if v.get('titolo') != idea.get('titolo')]
    guai = []
    for k, v in enumerate(altri):
        uguali = [n for n, u in (
            ('concetto', _simili(idea.get('concetto'), v.get('concetto'))),
            ('numero di scene', idea.get('scene') == v.get('scene')),
            ('oggetti', _simili(idea.get('oggetti'), v.get('oggetti'))),
            ('apertura', _simili(idea.get('apertura'), v.get('apertura'))),
            ('finale', _simili(idea.get('finale'), v.get('finale'), .6))) if u]
        if 'concetto' in uguali and len(uguali) > 2:
            guai.append((v['titolo'], 'ossatura', uguali))
        if k >= len(altri) - 3:
            stessi = [n for n, u in (
                ('stile', _simili(idea.get('stile'), v.get('stile'))),
                ('sfondo', _simili(idea.get('sfondo'), v.get('sfondo'))),
                ('gesto', _simili(idea.get('gesto'), v.get('gesto'))),
                ('colori', _colori(idea.get('colori'), v.get('colori')))) if u]
            if len(stessi) > 1:
                guai.append((v['titolo'], 'aspetto', stessi))
    return guai


def frase(guaio):
    titolo, tipo, uguali = guaio
    prima = {'concetto': 'stesso', 'numero di scene': 'stesso', 'oggetti': 'stessi', 'apertura': 'stessa', 'finale': 'stesso', 'stile': 'stesso',
             'sfondo': 'stesso', 'gesto': 'stesso', 'colori': 'stessi'}
    return f"Troppo simile a «{titolo}» nell'{tipo}: " + ', '.join(f'{prima[u]} {u}' for u in uguali) + '. Cambia idea, non solo i colori.'


def aggiungi(idea):
    p = dove()
    p.parent.mkdir(parents=True, exist_ok=True)
    miei = json.loads(p.read_text(encoding='utf-8')) if p.exists() else []
    miei = [v for v in miei if v.get('titolo') != idea.get('titolo')] + [idea]
    p.write_text(json.dumps(miei, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    return p
