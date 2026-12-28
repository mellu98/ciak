"""La stanza di revisione: una pagina su questo computer dove si guarda il video, si clicca sul punto da cambiare e si lascia una nota.

Il comando resta in attesa finché la persona preme il bottone, poi stampa le note: chi lo lancia (Claude) le riceve come risposta.
Risponde solo a questo computer (127.0.0.1): niente esce di qui.

L'idea viene dalla review room di Take One (Tal Siach, MIT, licenze/take-one-MIT.txt). Qui è riscritta in Python e in italiano per i video
verticali: la foto di ogni nota ha le proporzioni vere e il segno cade dove si è cliccato.
"""
import base64
import json
import re
import shutil
import subprocess
import threading
import time
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlparse

QUI = Path(__file__).resolve().parent
FONT = QUI.parents[1] / 'officina' / 'fonts'
TIPI = {'.mp4': 'video/mp4', '.m4v': 'video/mp4', '.mov': 'video/quicktime', '.webm': 'video/webm'}
MASSIMO = 8_000_000                                                   # byte accettati per una nota con la sua foto


def _video_in(cartella):
    return sorted((f for f in cartella.glob('*') if f.suffix.lower() in TIPI and f.is_file()), key=lambda f: -f.stat().st_mtime) if cartella.is_dir() else []


def trova(percorso):
    """(cartella dove tenere le note, video da mostrare): gli esportati, poi le versioni vecchie; se non ce ne sono, la bozza o i video sciolti"""
    if percorso.is_file():
        c = percorso.parent
        return c.parent.parent if c.name == 'precedenti' else c.parent if c.name in ('consegna', 'provini') else c, [percorso]
    v = _video_in(percorso / 'consegna') + _video_in(percorso / 'consegna' / 'precedenti')
    return percorso, v or _video_in(percorso / 'provini') or _video_in(percorso)


def _misure(f):
    r = subprocess.run([shutil.which('ffprobe') or 'ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=avg_frame_rate:format=duration',
                        '-of', 'json', str(f)], capture_output=True, text=True, encoding='utf-8', errors='replace')
    try:
        j = json.loads(r.stdout)
        a, b = (float(x) for x in j['streams'][0]['avg_frame_rate'].split('/'))
        return round(a / b, 3), float(j['format']['duration'])
    except (ValueError, KeyError, IndexError, ZeroDivisionError):
        return 30.0, 0.0


class Quaderno:
    """le note di un progetto: revisione/note.json e una foto per nota"""

    def __init__(self, base):
        self.dir = base / 'revisione'
        self.file = self.dir / 'note.json'
        self.foto = self.dir / 'foto'
        self.blocco = threading.Lock()

    def _tutto(self):
        try:
            d = json.loads(self.file.read_text(encoding='utf-8'))
            return {'ultima': d.get('ultima', 0), 'note': d['note']}
        except (OSError, ValueError, KeyError):
            return {'ultima': 0, 'note': []}

    def leggi(self):
        return self._tutto()['note']

    def scrivi(self, note):
        """«ultima» ricorda il numero più alto già usato: una nota eliminata non lascia il suo nome a un'altra"""
        ultima = max([self._tutto()['ultima']] + [int(n['id'][1:]) for n in note])
        self.foto.mkdir(parents=True, exist_ok=True)
        t = self.file.with_suffix('.tmp')
        t.write_text(json.dumps({'ultima': ultima, 'note': note}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
        t.replace(self.file)

    def cambia(self, fa):
        with self.blocco:
            note = self.leggi()
            esito = fa(note)
            self.scrivi(note)
            return esito

    def aggiungi(self, d):
        def fra(k, basso, alto):
            x = d.get(k)
            return round(min(alto, max(basso, float(x))), 4) if isinstance(x, (int, float)) and not isinstance(x, bool) else None

        def fa(note):
            n = {'id': f"n{self._tutto()['ultima'] + 1}", 'video': str(d.get('video', ''))[:300], 'secondo': fra('secondo', 0, 1e5),
                 'fotogramma': int(f) if (f := fra('fotogramma', 0, 1e7)) is not None else None, 'x': fra('x', 0, 1), 'y': fra('y', 0, 1),
                 'testo': str(d.get('testo', '')).strip()[:4000], 'fatta': False, 'quando': time.strftime('%Y-%m-%d %H:%M')}
            if n['x'] is None or n['y'] is None:
                n['x'] = n['y'] = None
            if n['fotogramma'] is None or n['secondo'] is None:
                n['fotogramma'] = n['secondo'] = None
            foto = base64.b64decode(str(d.get('foto') or '').partition('data:image/jpeg;base64,')[2])
            if foto.startswith(b'\xff\xd8'):                           # è davvero una foto
                self.foto.mkdir(parents=True, exist_ok=True)
                (self.foto / f"{n['id']}.jpg").write_bytes(foto)
                n['foto'] = f"foto/{n['id']}.jpg"
            note.append(n)
            return n
        return self.cambia(fa)

    def segna(self, ident, fatta):
        def fa(note):
            for n in note:
                if n['id'] == ident:
                    n['fatta'] = bool(fatta)
                    return n
        return self.cambia(fa)

    def togli(self, ident):
        def fa(note):
            tolte = [n for n in note if n['id'] == ident]
            note[:] = [n for n in note if n['id'] != ident]
            return bool(tolte)
        (self.foto / f'{ident}.jpg').unlink(missing_ok=True)
        return self.cambia(fa)

    def aperte(self):
        return sorted((n for n in self.leggi() if not n['fatta']), key=lambda n: (n['video'], -1 if n['secondo'] is None else n['secondo']))

    def racconta(self, percorso):
        """il testo che riceve Claude"""
        note = self.aperte()
        if not note:
            return 'Nessuna nota aperta: il video va bene così.'
        righe = [f"{len(note)} {'nota' if len(note) == 1 else 'note'} da applicare:", '']
        for n in note:
            dove = 'tutto il video' if n['secondo'] is None else f"a {n['secondo']:.2f} s (fotogramma {n['fotogramma']})".replace('.', ',')
            if n['x'] is not None:
                dove += f", nel punto {n['x'] * 100:.0f}% da sinistra e {n['y'] * 100:.0f}% dall'alto"
            righe += [f"[{n['id']}] {n['video']}, {dove}", '    ' + n['testo'].replace('\n', '\n    ')] + ([f"    foto: {self.dir / n['foto']}"] if n.get('foto') else []) + ['']
        return '\n'.join(righe + ['Guarda ogni foto: il cerchio segna il punto. Cambia solo quello che chiedono le note. Se una nota si può leggere in due modi, prima chiedi.',
                                  f'Poi esporta di nuovo e riapri:  ciak.py revisione "{percorso}" --fatte ' + ','.join(n['id'] for n in note)])


def _gestore(video, base, quaderno, inviato):
    schede = []
    for i, f in enumerate(video):
        fps, secondi = _misure(f)
        schede.append({'i': i, 'nome': f.relative_to(base).as_posix(), 'titolo': f.stem, 'fps': fps, 'secondi': secondi})

    class Gestore(BaseHTTPRequestHandler):
        protocol_version = 'HTTP/1.1'

        def log_message(self, *_):
            pass

        def rispondi(self, codice, corpo, tipo='application/json; charset=utf-8'):
            corpo = corpo if isinstance(corpo, bytes) else json.dumps(corpo, ensure_ascii=False).encode()
            self.send_response(codice)
            self.send_header('Content-Type', tipo)
            self.send_header('Content-Length', str(len(corpo)))
            self.send_header('Cache-Control', 'no-store')
            self.end_headers()
            self.wfile.write(corpo)

        def pezzi(self, f):
            """un video a pezzi, come lo chiede il browser per saltare avanti e indietro"""
            n = f.stat().st_size
            m = re.fullmatch(r'bytes=(\d*)-(\d*)', self.headers.get('Range', ''))
            a, b = 0, n - 1
            if m and (m[1] or m[2]):
                a, b = (int(m[1]), min(int(m[2] or n - 1), n - 1)) if m[1] else (max(0, n - int(m[2])), n - 1)
                if a > b:
                    self.send_response(416)
                    self.send_header('Content-Range', f'bytes */{n}')
                    self.send_header('Content-Length', '0')
                    return self.end_headers()
                self.send_response(206)
                self.send_header('Content-Range', f'bytes {a}-{b}/{n}')
            else:
                self.send_response(200)
            self.send_header('Content-Type', TIPI[f.suffix.lower()])
            self.send_header('Accept-Ranges', 'bytes')
            self.send_header('Cache-Control', 'no-store')
            self.send_header('Content-Length', str(b - a + 1))
            self.end_headers()
            with f.open('rb') as h:
                h.seek(a)
                restano = b - a + 1
                while restano > 0 and (p := h.read(min(262_144, restano))):
                    self.wfile.write(p)
                    restano -= len(p)

        def lecito(self):
            """solo la pagina di questa stanza: un altro sito aperto nello stesso browser non può leggere né scrivere note"""
            host = self.headers.get('Host', '')
            ok = host in (f'127.0.0.1:{self.server.server_port}', f'localhost:{self.server.server_port}') and self.headers.get('Origin') in (None, f'http://{host}')
            if not ok:
                self.rispondi(403, {'errore': 'vietato'})
            return ok

        def do_GET(self):
            if not self.lecito():
                return
            via = unquote(urlparse(self.path).path)
            if via == '/':
                return self.rispondi(200, (QUI / 'stanza.html').read_bytes(), 'text/html; charset=utf-8')
            if via == '/api/stato':
                return self.rispondi(200, {'video': schede, 'note': quaderno.leggi()})
            if (m := re.fullmatch(r'/video/(\d+)', via)) and int(m[1]) < len(video) and video[int(m[1])].is_file():
                return self.pezzi(video[int(m[1])])
            for modello, cartella, tipo in ((r'/foto/(n\d+\.jpg)', quaderno.foto, 'image/jpeg'), (r'/font/(geist(?:-mono)?\.woff2)', FONT, 'font/woff2')):
                if (m := re.fullmatch(modello, via)) and (cartella / m[1]).is_file():
                    return self.rispondi(200, (cartella / m[1]).read_bytes(), tipo)
            self.rispondi(404, {'errore': 'non trovato'})

        def corpo(self):
            n = int(self.headers.get('Content-Length') or 0)
            if n > MASSIMO:
                self.close_connection = True
                raise ValueError('nota troppo grande')
            d = json.loads(self.rfile.read(n) or b'{}')
            if not isinstance(d, dict):
                raise ValueError('nota non valida')
            return d

        def do_POST(self):
            if not self.lecito():
                return
            try:
                d = self.corpo()
                if self.path == '/api/note':
                    return self.rispondi(200, quaderno.aggiungi(d)) if str(d.get('testo', '')).strip() else self.rispondi(400, {'errore': 'nota vuota'})
                if m := re.fullmatch(r'/api/note/(n\d+)', self.path):
                    n = quaderno.segna(m[1], d.get('fatta'))
                    return self.rispondi(200 if n else 404, n or {'errore': 'non trovata'})
                if self.path == '/api/invia':
                    self.rispondi(200, {'aperte': len(quaderno.aperte())})
                    return inviato.set()
            except ValueError as e:
                return self.rispondi(400, {'errore': str(e)})
            self.rispondi(404, {'errore': 'non trovato'})

        def do_DELETE(self):
            if self.lecito():
                m = re.fullmatch(r'/api/note/(n\d+)', self.path)
                self.rispondi(200 if m and quaderno.togli(m[1]) else 404, {})

        def handle_one_request(self):
            try:
                super().handle_one_request()
            except (ConnectionError, TimeoutError):                    # il browser lascia a metà i pezzi di video che non gli servono più
                self.close_connection = True

    return Gestore


def apri(percorso, fatte='', leggi=False, porta=0, mostra=True, ore=4):
    """apre la stanza e aspetta; torna 0 quando la persona manda le note, 3 se non arriva niente"""
    percorso = Path(percorso).expanduser().resolve()
    if not percorso.exists():
        raise SystemExit(f'✗ Non trovo {percorso}')
    base, video = trova(percorso)
    q = Quaderno(base)
    if fatte:
        chieste = {n['id'] for n in q.aperte()} if fatte == 'tutte' else {x.strip() for x in fatte.split(',') if x.strip()}
        for i in sorted(chieste):
            print(f'✓ {i} segnata come fatta' if q.segna(i, True) else f'✗ La nota {i} non esiste')
    if leggi:
        print(q.racconta(percorso))
        return 0
    if not video:
        raise SystemExit(f'✗ In {percorso} non ci sono video da rivedere. Prima esporta:  ciak.py esporta "{percorso}"')
    inviato = threading.Event()
    s = ThreadingHTTPServer(('127.0.0.1', porta), _gestore(video, base, q, inviato))
    s.daemon_threads = True
    threading.Thread(target=s.serve_forever, daemon=True).start()
    via = f'http://127.0.0.1:{s.server_port}'
    print(f'La stanza di revisione è aperta: {via}\nAspetto le note: il comando finisce da solo quando la persona preme il bottone in basso a destra.\n', flush=True)
    if mostra:
        webbrowser.open(via)
    try:
        arrivate = inviato.wait(ore * 3600)
    except KeyboardInterrupt:
        arrivate = False
    time.sleep(.4)                                                     # il tempo di far arrivare la risposta alla pagina
    s.shutdown()
    s.server_close()
    if not arrivate:
        print(f'Non è arrivato niente. Le note già salvate restano: ciak.py revisione "{percorso}" --leggi')
        return 3
    print(q.racconta(percorso))
    return 0
