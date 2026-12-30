#!/usr/bin/env python3
"""Ciak: un comando solo per tutti i passaggi di un video.

  controllo                      che cosa manca su questo computer
  nuovo CARTELLA [--titolo T] [--formato verticale|quadrato|orizzontale] [--secondi 15]
  stili [PAROLE...]              cerca fra gli 83 stili dipinti
  stile MODULO CARTELLA          copia nel progetto un quadro da modificare, con la sua libreria
  motore pulito|spazio|quadri-vivi|serranda CARTELLA    copia nel progetto uno dei motori di movimento (spazio = oggetti in tre dimensioni)
  suoni CARTELLA | suoni --elenco    crea assets/suoni.wav da suoni.json
  musica CARTELLA [--si]         sottofondo fatto da Suno, da musica.json: senza --si dice solo quanto costa, con --si lo genera
  musica CARTELLA --usa 1|BRANO.mp3    mette sotto un brano generato, o uno tuo: crea assets/musica.wav, gratis
  provini CARTELLA --secondi 0,1.2,3 [--zona]    un foglio con i fotogrammi, da guardare; --zona scurisce dove le app mettono i loro bottoni
  foglio USCITA IMMAGINI...      affianca immagini qualsiasi
  controlla CARTELLA [--veloce]  tutti i controlli prima di consegnare
  esporta CARTELLA [--varianti FILE] [--fps 60]    MP4 finale e copertina, e scrive l'impronta nel registro
  revisione CARTELLA|VIDEO [--fatte ID,ID]    una pagina dove la persona clicca sul video e lascia le note; finisce quando le manda
  registro [CARTELLA]            i video già fatti, o il confronto di uno nuovo
  aggiorna                       scarica l'ultima versione di Ciak da GitHub e dice che cosa c'è di nuovo

Funziona su Mac, Windows e Linux. Usa internet solo per aggiornarsi, per Hyperframes se non è già installato e per la musica di kie.ai, l'unica cosa a pagamento.
"""
import argparse
import glob
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

QUI = Path(__file__).resolve().parent
CIAK = QUI.parent
sys.path.insert(0, str(QUI / 'interni'))
sys.dont_write_bytecode = True
HF_VERSIONE, HF_MINIMA = '0.10.69', [0, 9, 20]                # dalla 0.9.20 la scia di movimento funziona da sola
FORMATI = {'verticale': (1080, 1920), 'quadrato': (1080, 1080), 'orizzontale': (1920, 1080)}

SUONI = {  # nome italiano -> nome dentro sfx.py
    'fruscio': 'whoosh', 'fruscio-corto': 'whoosh-pendek', 'bagliore': 'bakar', 'pop': 'pop', 'tonfo': 'hantam', 'tic': 'tik', 'campanella': 'ding',
    'bip': 'bip', 'linea-piatta': 'flatline', 'disturbo': 'glitch', 'onda': 'swell', 'salita': 'naik', 'goccia-gonfia': 'plop', 'fischio': 'siul',
    'molla': 'pegas', 'gomma': 'karet', 'soffio': 'desir', 'atterraggio': 'mendarat', 'passo': 'langkah', 'presa': 'genggam', 'legno': 'kayu',
    'vetro': 'kaca', 'tocco': 'ketuk', 'inspiro': 'hirup', 'spruzzo': 'semprot', 'sospiro': 'lega', 'morso': 'kunyah', 'sorso': 'teguk', 'goccia': 'tetes',
    'sibilo': 'desis', 'bollitore': 'cerek', 'scossa': 'setrum', 'sirena': 'sirene', 'bolle': 'gelembung', 'acqua': 'air', 'vento': 'angin',
    'uccelli': 'burung', 'grilli': 'jangkrik', 'tratto': 'goresan', 'rimbalzo': 'pantul'}
REGISTRATI = {  # nome italiano -> (file che arriva con Hyperframes, che cosa deve cadere sul secondo, suono del codice se il file non c'è, che cos'è)
    'pop-vero': ('pop', 'picco', 'pop', 'uno schiocco tondo: rimbalzi, cose che compaiono'), 'clic-vero': ('click', 'picco', 'tic', 'il clic di un bottone'),
    'tasto-vero': ('key-press', 'picco', 'tic', 'un tasto premuto'), 'tastiera': ('typing', 'attacco', 'tic', 'un secondo di battitura: una parola che si scrive'),
    'fruscio-vero': ('whoosh', 'picco', 'fruscio-corto', 'una cosa che passa veloce'), 'fruscio-grande': ('whoosh-cinematic', 'cresta', 'fruscio', 'arriva da lontano e copre tutto'),
    'avviso': ('notification', 'attacco', 'campanella', 'è arrivato un messaggio'), 'rintocco': ('chime', 'picco', 'campanella', 'dolce, per il marchio alla fine'),
    'ping': ('ping', 'picco', 'bip', 'secco e brillante, per una cosa sola'), 'scintilla': ('sparkle', 'picco', 'campanella', 'un luccichio'),
    'botta': ('impact-bass-1', 'attacco', 'tonfo', 'un colpo basso che resta'), 'botta-lunga': ('impact-bass-2', 'cresta', 'tonfo', 'sale e poi colpisce'),
    'tensione': ('riser', 'cresta', 'salita', 'cresce per tre secondi: finisce sul cambio grande'), 'errore': ('error', 'attacco', 'bip', 'qualcosa che non va'),
    'guasto': ('glitch-1', 'attacco', 'disturbo', 'disturbo digitale, secco'), 'guasto-forte': ('glitch-2', 'attacco', 'disturbo', 'disturbo digitale, lungo e aspro')}
CAMPI = {'t': 't', 'suono': 'suara', 'db': 'db', 'tono': 'nada', 'verso': 'arah', 'lato': 'pan', 'volte': 'ulang', 'ogni': 'jarak', 'dura': 'dur',
         'eco': 'gema', 'file': 'berkas', 'attacco': 'jangkar', 'da': 'dari'}


def muori(frase):
    sys.exit('✗ ' + frase)


def progetto(c):
    p = Path(c).expanduser().resolve()
    if not (p / 'index.html').exists():
        muori(f'In {p} non c\'è un progetto (manca index.html). Crealo con: ciak.py nuovo "{c}"')
    return p


# ------------------------------------------------------------------ Hyperframes
PLUGIN = Path.home() / '.claude' / 'plugins' / 'cache' / 'hyperframes' / 'hyperframes'


def hyperframes():
    """il comando di Hyperframes: prima il plugin già installato, poi npx. Un plugin troppo vecchio non sa fare la scia: si usa npx"""
    node, npx = shutil.which('node'), shutil.which('npx')
    versione = lambda p: [int(x) for x in re.findall(r'\d+', p.relative_to(PLUGIN).parts[0])]
    trovati = [p for p in PLUGIN.glob('*/hyperframes/scripts/plugin-cli.mjs') if versione(p) >= HF_MINIMA or not npx] if node else []
    if trovati:
        return [node, str(max(trovati, key=versione))]
    return [npx, '--yes', f'hyperframes@{HF_VERSIONE}'] if npx else None


def registrazioni():
    """dove stanno i suoni registrati che arrivano con Hyperframes. Non si copiano nella skill: la licenza li vuole dentro un video, non da soli"""
    casa = Path.home()
    npm = Path(os.environ.get('npm_config_cache') or (Path(os.environ.get('LOCALAPPDATA') or casa) / 'npm-cache' if os.name == 'nt' else casa / '.npm'))
    for base, modello in ((PLUGIN, '*/media-use/audio/assets/sfx'), (PLUGIN, '*/skills/media-use/audio/assets/sfx'),
                          (npm, '_npx/*/node_modules/hyperframes/dist/skills/media-use/audio/assets/sfx'), (casa / '.claude' / 'skills', 'media-use/audio/assets/sfx')):
        for p in sorted(base.glob(modello), reverse=True):
            if (p / 'pop.mp3').exists():
                return p
    return None


def hf(argomenti, cartella, **k):
    cmd = hyperframes()
    if not cmd:
        muori('Manca Node.js (versione 22 o più nuova): scaricalo da nodejs.org, poi riprova.')
    ambiente = dict(os.environ)
    ambiente.setdefault('HYPERFRAMES_NO_TELEMETRY', '1')
    ambiente.setdefault('HYPERFRAMES_NO_WARM_CHECK', '1')              # se no lascia un Chrome nascosto acceso per cinque minuti
    return subprocess.run(cmd + argomenti, cwd=str(cartella), env=ambiente, capture_output=True, text=True, encoding='utf-8', errors='replace', **k)


def perche(r):
    """che cosa è andato storto: Hyperframes scrive l'avanzamento da una parte e il motivo dall'altra, a volte dentro un JSON"""
    for t in (r.stdout, r.stderr):
        try:
            e = json.loads(t[t.index('{'):t.rindex('}') + 1]).get('error')
            if e:
                return str(e.get('message') or e) if isinstance(e, dict) else str(e)
        except (ValueError, AttributeError):
            pass
    return '\n'.join(x.strip()[-900:] for x in (r.stdout, r.stderr) if x.strip()) or f'nessun messaggio, uscita {r.returncode}'


# ------------------------------------------------------------------ comandi
def controllo(_):
    mac, win = sys.platform == 'darwin', os.name == 'nt'
    esito = True

    def di(ok, nome, rimedio):
        nonlocal esito
        esito &= bool(ok)
        print(('✓ ' if ok else '✗ ') + nome + ('' if ok else '  →  ' + rimedio))

    di(sys.version_info >= (3, 9), f'Python {sys.version.split()[0]}', 'serve Python 3.9 o più nuovo: python.org')
    try:
        import numpy
        import PIL
        di(True, f'numpy {numpy.__version__} e Pillow {PIL.__version__}', '')
    except ImportError as e:
        di(False, f'Manca la libreria «{e.name}»', f'"{sys.executable}" -m pip install numpy pillow')
    node = shutil.which('node')
    v = subprocess.run([node, '-v'], capture_output=True, text=True).stdout.strip() if node else ''
    di(v and int(re.search(r'\d+', v).group()) >= 22, f'Node.js {v}'.strip(), 'serve la versione 22 o più nuova: nodejs.org')
    for x in ('ffmpeg', 'ffprobe'):
        di(shutil.which(x), x, 'brew install ffmpeg' if mac else 'winget install Gyan.FFmpeg' if win else 'sudo apt install ffmpeg')
    cmd = hyperframes()
    di(cmd, 'Hyperframes ' + (f'{Path(cmd[-1]).relative_to(PLUGIN).parts[0]} (plugin di Claude)' if cmd and cmd[-1].endswith('.mjs') else f'{HF_VERSIONE} (lo scarica npx al primo uso)' if cmd else ''), 'installa prima Node.js')
    di(True, f'{len(REGISTRATI)} suoni registrati' if registrazioni() else 'Suoni registrati: arrivano con Hyperframes al primo video', '')
    print('\nTutto pronto.' if esito else '\nSistema le righe con ✗ e rilancia il controllo.')
    return 0 if esito else 1


def nuovo(a):
    p = Path(a.cartella).expanduser().resolve()
    if p.exists() and any(p.iterdir()):
        muori(f'{p} esiste già e non è vuota: scegli un altro nome.')
    w, h = FORMATI[a.formato]
    nome = re.sub(r'[^a-z0-9]+', '-', p.name.lower()).strip('-') or 'video'
    titolo = a.titolo or p.name
    (p / 'assets' / 'fonts').mkdir(parents=True)
    for f in ('geist', 'geist-mono', 'bricolage'):
        shutil.copy(CIAK / 'officina' / 'fonts' / f'{f}.woff2', p / 'assets' / 'fonts')
    metti = {'{{TITOLO}}': titolo.replace('&', '&amp;').replace('<', '&lt;'), '{{L}}': str(w), '{{A}}': str(h), '{{SECONDI}}': f'{a.secondi:g}', '{{NOME}}': nome}
    for f in ('index.html', 'idea.json', 'suoni.json', 'musica.json', 'package.json', 'hyperframes.json', 'meta.json'):
        t = (CIAK / 'strumenti' / 'modello' / f).read_text(encoding='utf-8')
        for k, v in metti.items():
            t = t.replace(k, json.dumps(v, ensure_ascii=False)[1:-1] if f.endswith('.json') and k == '{{TITOLO}}' else v)
        (p / f).write_text(t, encoding='utf-8')
    print(f'✓ {p}\n  Prossimo passo: riempi idea.json (tre idee, poi una), poi  ciak.py registro "{p}"')


def stili(a):
    from registro import _parole
    tutti = json.loads((CIAK / 'stili' / 'indice.json').read_text(encoding='utf-8'))
    q = _parole(a.parole)
    voti = []
    for s in tutti:
        peso = 3 * len(q & _parole([s['nome'], s['modulo']])) + 2 * len(q & _parole(s['usalo_per'])) + len(q & _parole([s['si_vede'], s['inglese'], s['famiglia']]))
        if peso or not q:
            voti.append((-peso, s['modulo'], s))
    if not voti:
        muori('Nessuno stile con queste parole. Prova con: notte, carta, anni, cucina, spiegare, prezzi… oppure apri stili/INDICE.md')
    for _, _, s in sorted(voti, key=lambda x: x[:2])[:None if a.tutti or not q else 8]:
        print(f"{s['nome']}  [{s['modulo']}]\n   si vede: {s['si_vede']}\n   usalo per: {s['usalo_per']}\n   anteprima: {CIAK / 'stili' / 'anteprime' / (s['esempi'][0] + '.jpg')}")


def stile(a):
    p = progetto(a.cartella)
    s = next((x for x in json.loads((CIAK / 'stili' / 'indice.json').read_text(encoding='utf-8')) if x['modulo'] == a.modulo), None)
    if not s:
        muori(f'Non esiste lo stile «{a.modulo}». Cercalo con: ciak.py stili PAROLA')
    d = p / 'quadri'
    (d / 'lib').mkdir(parents=True, exist_ok=True)
    for m in ('core', s['modulo']):
        shutil.copy(CIAK / 'motori' / 'disegno' / 'lib' / f'{m}.py', d / 'lib')
    dest = d / f"{s['modulo']}.py"
    if dest.exists():
        muori(f'{dest} c\'è già: non lo sovrascrivo.')
    t = (CIAK / 'motori' / 'disegno' / 'esempi' / f"{s['esempi'][0]}.py").read_text(encoding='utf-8')
    dest.write_text(t.replace("'..', 'lib'))", "'lib'))"), encoding='utf-8')
    print(f"✓ {dest}\n  Leggi {CIAK / 'stili' / 'schede' / (s['modulo'] + '.md')} e ricomponi la scena per il tuo soggetto e formato.\n"
          f"  Prova: {Path(sys.executable).name} \"{dest}\" \"{d / (s['modulo'] + '.png')}\"")


def motore(a):
    p = progetto(a.cartella)
    d = CIAK / 'motori' / a.nome
    (p / 'assets').mkdir(exist_ok=True)
    shutil.copy(d / f'{a.nome}.js', p / 'assets')
    print(f'✓ {p / "assets" / (a.nome + ".js")}')
    if (d / 'sagoma.py').exists():
        (p / 'quadri').mkdir(exist_ok=True)
        shutil.copy(d / 'sagoma.py', p / 'quadri')
        print(f'✓ {p / "quadri" / "sagoma.py"}')
    if (d / 'three').is_dir():
        shutil.copytree(d / 'three', p / 'assets' / 'three', dirs_exist_ok=True)
        print(f'✓ {p / "assets" / "three"}: la libreria 3D, con la sua licenza\n  Nella pagina va dentro <script type="module">. Per il fondo e le parole aggiungi anche il motore pulito.')
    print(f'  Come si usa: {CIAK / "motori" / "LEGGIMI.md"}')


def suoni(a):
    if a.elenco or not a.cartella:
        print('Registrati, arrivano con Hyperframes (liberi dentro un video, anche in un annuncio):\n' + '\n'.join(f'  {n:<15}{v[3]}' for n, v in REGISTRATI.items()))
        print('\nFatti dal codice (liberi, niente licenze):\n  ' + ', '.join(sorted(SUONI)))
        return
    p = progetto(a.cartella)
    j = json.loads((p / 'suoni.json').read_text(encoding='utf-8'))
    righe, mancano, veri = [], set(), None
    if any(r.get('suono') in REGISTRATI for r in j['suoni']):
        veri = registrazioni() or (hf(['--version'], p) and registrazioni())      # la prima volta con npx vanno scaricati insieme a Hyperframes
    for r in j['suoni']:
        ignoti = [k for k in r if k not in CAMPI]
        if ignoti:
            muori(f'suoni.json, secondo {r.get("t")}: non conosco {", ".join(ignoti)}. Voci valide: {", ".join(CAMPI)}')
        if 'suono' in r and r['suono'] not in SUONI and r['suono'] not in REGISTRATI:
            muori(f'Il suono «{r["suono"]}» non esiste. Elenco: ciak.py suoni --elenco')
        if r.get('suono') in REGISTRATI:
            nome, quando, ripiego, _ = REGISTRATI[r['suono']]
            if veri and (veri / f'{nome}.mp3').exists():
                r = {'attacco': quando, **{k: v for k, v in r.items() if k != 'suono'}, 'file': str(veri / f'{nome}.mp3')}
            else:
                mancano.add(r['suono'])
                r = {**{k: v for k, v in r.items() if k not in ('da', 'dura')}, 'suono': ripiego}
        x = {CAMPI[k]: v for k, v in r.items()}
        if 'suara' in x:
            x['suara'] = SUONI[x['suara']]
        righe.append(x)
    if not righe:
        muori('suoni.json è vuoto: aggiungi almeno un suono sulle azioni che si vedono.')
    tmp = p / 'assets' / '.suoni-tmp.json'
    tmp.write_text(json.dumps({'durasi': j['durata'], 'master': j.get('volume', 0), 'cue': righe, 'silenzi': j.get('silenzi', [])}), encoding='utf-8')
    r = subprocess.run([sys.executable, '-B', str(QUI / 'interni' / 'sfx.py'), 'campur', str(tmp), str(p / 'assets' / 'suoni.wav')],
                       capture_output=True, text=True, encoding='utf-8', errors='replace', cwd=str(p), env={**os.environ, 'PYTHONUTF8': '1', 'PYTHONIOENCODING': 'utf-8'})
    tmp.unlink()
    if r.returncode:
        muori(r.stderr.strip().splitlines()[-1] if r.stderr.strip() else 'Suoni non creati.')
    wav = p / 'assets' / 'suoni.wav'
    print(f'✓ {wav}: {len(righe)} righe in {j["durata"]:g} s' + (f', {_volume(wav, j["lufs"]):.1f} LUFS' if 'lufs' in j else ''))
    if mancano:
        print(f'  nota: su questo computer i suoni registrati non ci sono, ho usato quelli fatti dal codice per: {", ".join(sorted(mancano))}.')


def musica(a):
    import musica as m
    p = progetto(a.cartella)
    f, cart = p / 'musica.json', p / 'assets' / 'musica'
    j = json.loads(f.read_text(encoding='utf-8')) if f.exists() else {}
    ignoti = [k for k in j if k not in ('stile', 'senza', 'bpm', 'voce', 'sotto', 'risale', 'colpi', 'modello')]
    if ignoti:
        muori(f'musica.json: non conosco {", ".join(ignoti)}. Voci valide: stile, senza, bpm, voce, sotto, risale, colpi, modello')
    durata = float(re.search(r'data-duration="([\d.]+)"', (p / 'index.html').read_text(encoding='utf-8'))[1])
    try:
        if a.usa:
            brano = cart / f'{a.usa}.mp3' if a.usa.isdigit() else Path(a.usa).expanduser()
            voce = p / j['voce'] if j.get('voce') else None
            for x in filter(None, (brano, voce)):
                if not x.exists():
                    muori(f'Non trovo {x}.')
            e = m.prepara(brano, p / 'assets' / 'musica.wav', durata, voce, j.get('sotto', 15), j.get('risale', 6), j.get('colpi') or [])
            print(f"✓ {p / 'assets' / 'musica.wav'}: dal secondo {e['da']:.2f} del brano, circa {e['bpm']:.0f} battiti al minuto"
                  + (f", {e['sotto']:.0f} dB sotto la voce" if 'sotto' in e else '') + (f", {e['centrati']} tagli su {len(j['colpi'])} a tempo" if 'centrati' in e else ''))
            print(f'  Nella pagina: <audio id="musica" class="clip" src="assets/musica.wav" data-start="0" data-duration="{durata:g}" data-track-index="10" data-volume="1"></audio>')
            return
        if not str(j.get('stile', '')).strip():
            muori('Scrivi prima «stile» in musica.json, in inglese: genere, strumenti, atmosfera. Come si fa: regia/musica.md')
        bpm, corpo = m.richiesta(j, p.name, durata)
        sospesa = (cart / 'in-attesa.json').exists()
        if not a.si and not sospesa:
            print(f'Suno, modello {corpo["input"]["model"]}, {bpm} battiti al minuto, {corpo["input"]["duration"]} secondi, due brani a richiesta.\n'
                  f'Costa {m.CREDITI} crediti di kie.ai, circa {m.DOLLARI:.2f} dollari (può cambiare: kie.ai/music-api). Di solito un minuto o due.\n'
                  f'Non ho speso niente. Per farlo davvero: ciak.py musica "{p}" --si')
            return
        fatti = m.genera(cart, corpo)
        print('\n'.join(f'✓ {x}' for x in fatti) + '\n'
              f'  Ascoltali e scegli: ciak.py musica "{p}" --usa {fatti[0].stem}\n'
              '  Prima di usarli in un annuncio leggi «I diritti» in regia/musica.md.')
    except m.Guaio as e:
        muori(str(e))


def _volume(wav, lufs):
    """porta la pista al volume chiesto (lufs in suoni.json), senza superare -1 dB"""
    import giudice
    for _ in range(3):                                                          # il limitatore toglie un po': due o tre giri bastano
        ora, _picco = giudice.volume(wav)
        if ora is None or ora < -60 or abs(ora - lufs) < .4:
            break
        altro = wav.with_name('.suoni-forte.wav')
        subprocess.run([shutil.which('ffmpeg'), '-v', 'error', '-y', '-i', str(wav), '-af', f'volume={lufs - ora:.2f}dB,alimiter=limit=0.87:level=false', '-ar', '48000', '-c:a', 'pcm_s16le', str(altro)], check=True)
        altro.replace(wav)
    return giudice.volume(wav)[0] or -99


LIBERA = [(288, 840, 120, 888), (840, 1248, 120, 780)]             # verticale 1080×1920, da, a, sinistra, destra: quello che TikTok, Reels e Shorts lasciano scoperto


def _zona(i):
    """scurisce tutto quello che le app coprono con nome, didascalia e bottoni"""
    from PIL import Image
    if abs(i.width / i.height - 9 / 16) > .01:
        return i
    k = i.width / 1080
    fuori = Image.blend(i, Image.new('RGB', i.size, (255, 0, 60)), .45)
    for su, giu, sx, dx in LIBERA:
        b = tuple(round(v * k) for v in (sx, su, dx, giu))
        fuori.paste(i.crop(b), b)
    return fuori


def _foglio(uscita, immagini, colonne=0, largo=300, zona=False):
    from PIL import Image, ImageDraw
    im = [Image.open(x).convert('RGB') for x in immagini]
    if zona:
        im = [_zona(i) for i in im]
    colonne = colonne or min(len(im), 6 if im[0].height > im[0].width else 4)
    alto = max(round(largo * i.height / i.width) for i in im)
    righe = -(-len(im) // colonne)
    f = Image.new('RGB', (colonne * (largo + 8) + 8, righe * (alto + 26) + 8), (24, 24, 24))
    d = ImageDraw.Draw(f)
    for n, (i, nome) in enumerate(zip(im, immagini)):
        x, y = 8 + (n % colonne) * (largo + 8), 8 + (n // colonne) * (alto + 26)
        f.paste(i.resize((largo, round(largo * i.height / i.width)), Image.LANCZOS), (x, y))
        d.text((x + 2, y + alto + 5), Path(nome).stem[:44], fill=(230, 230, 230))
    f.save(uscita, quality=88)
    return uscita


def foglio(a):
    print('✓', _foglio(a.uscita, a.immagini, a.colonne, a.largo))


def provini(a):
    p = progetto(a.cartella)
    d = p / 'provini'
    r = hf(['snapshot', '--no-end', '--at', a.secondi, '--json'], p)
    try:
        cart = next(Path(x).parent for x in re.findall(r'"([^"]+frame-00[^"]*\.png)"', r.stdout.replace('\\\\', '/')))
    except StopIteration:
        muori('Hyperframes non è riuscito a fotografare la pagina:\n' + perche(r))
    cart = cart if cart.is_absolute() else p / cart
    d.mkdir(exist_ok=True)
    out = _foglio(d / f'provini-{len(list(d.glob("provini-*.jpg"))) + 1:02d}.jpg', sorted(cart.glob('frame-*.png')), zona=a.zona)
    print(f'✓ {out}\n  Fotogrammi interi: {cart}')


# ------------------------------------------------------------------ controlli
FRASI_AI = [r'rivoluzion', r'livello successivo', r'next level', r'soluzion[ei] innovativ', r'sblocca il', r'nell.era digitale', r'game.?changer',
            r'porta il tuo business', r'a 360 ?(gradi|°)', r'su misura per te', r'il futuro (è|e\') (qui|adesso|ora)', r'non è solo .{3,40}, è']
VIETATE = [(r'garanti(t|a|r|s|am)', 'mai promettere o garantire risultati'), (r'(raddoppi|triplic|decuplic)', 'mai promettere aumenti'),
           (r'\+ ?\d+ ?%', 'niente percentuali di crescita senza una fonte'), (r'(clienti|vendite|fatturato) (sicur|assicurat)', 'mai promettere clienti o vendite'),
           (r'(\+39 ?)?\b3\d{2}[ .\-/]?\d{3}[ .\-/]?\d{3,4}\b', 'niente numeri di telefono'), (r'whats ?app', 'il contatto è il sito, non WhatsApp'),
           (r'(migliore|numero uno|n\. ?1|leader) ', 'niente superlativi che non si possono dimostrare')]
FONT_PIGRI = ('inter', 'roboto', 'poppins', 'montserrat', 'open sans', 'lato', 'arial', 'helvetica')


def _testi(html):
    html = re.sub(r'<(script|style|svg)\b.*?</\1>', ' ', html, flags=re.S | re.I)
    corpo = html[html.lower().find('<body'):]
    return [t for t in (re.sub(r'\s+', ' ', x).strip() for x in re.split(r'<[^>]+>', corpo)) if t]


PEZZI = re.compile(r'''//[^\n]*|/\*.*?\*/|"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`''', re.S)


def _disegnati(p, html):
    """le parole che non stanno nella pagina ma le scrive il codice: in un canvas, nelle variabili, nelle varianti. Nello stile pulito sono quasi tutte"""
    codice = re.findall(r'<script\b[^>]*>(.*?)</script>', html, re.S | re.I)
    motori = {f.name for f in (CIAK / 'motori').glob('*/*.js')}
    codice += [f.read_text(encoding='utf-8', errors='replace') for f in sorted((p / 'assets').glob('*.js')) if f.name not in motori and not f.name.endswith('.min.js')]
    voci = [next((g for g in m.groups() if g), '') for c in codice for m in PEZZI.finditer(c)]
    voci += re.findall(r'"default"\s*:\s*"((?:[^"\\]|\\.)*)"', ' '.join(re.findall(r"data-composition-variables='([^']*)'", html)))
    for f in sorted(p.glob('varianti*.json')):
        try:
            voci += [v for riga in json.loads(f.read_text(encoding='utf-8')) for v in riga.values() if isinstance(v, str)]
        except (ValueError, AttributeError, TypeError):
            pass
    voci = [re.sub(r'\s+', ' ', re.sub(r'\$\{[^}]*\}|\\n', ' ', re.sub(r'\\u([0-9a-fA-F]{4})', lambda m: chr(int(m[1], 16)), v))).strip() for v in voci]
    lettere, cifre = (lambda v: len(re.findall(r'[^\W\d_]', v))), (lambda v: len(re.findall(r'\d', v)))
    return [v for v in voci if not re.search(r'[{};=<>]|\dpx|^(#|\.|url|rgba?\()|^[\w./-]+\.(js|png|jpe?g|svg|wav|mp[34]|woff2)$', v)
            and (lettere(v) > cifre(v) and lettere(v) > 1 or re.fullmatch(r'[+\d .\-/()]{9,}', v))]


def controlla_idea(idea):
    out = []
    vuoti = [k for k in ('messaggio', 'concetto', 'perche', 'scene', 'oggetti', 'apertura', 'finale', 'stile', 'sfondo', 'gesto', 'colori', 'momento') if not idea.get(k)]
    out.append((not vuoti, 'idea.json è completa.' if not vuoti else 'idea.json: mancano ' + ', '.join(vuoti) + '.'))
    n = len([c for c in idea.get('candidati', []) if str(c).strip()])
    out.append((n >= 3, 'Tre idee messe a confronto.' if n >= 3 else f'Ci sono {n} idee su 3: la prima che viene in mente è quella che viene in mente a tutti.'))
    return out


def controlla_testi(html, idea, disegnati=()):
    out, testi = [], _testi(html) + list(disegnati)
    tutto = ' · '.join(testi)
    ai = sorted({m.group(0) for r in FRASI_AI for m in [re.search(r, tutto, re.I)] if m})
    out.append((not ai, 'Nessuna frase fatta.' if not ai else 'Frasi da intelligenza artificiale, riscrivile: ' + ', '.join(ai) + '.'))
    if str(idea.get('marchio', 'officina')).lower() == 'officina':
        no = [f'«{m.group(0).strip()}» ({motivo})' for r, motivo in VIETATE for m in [re.search(r, tutto + ' ', re.I)] if m]
        out.append((not no, 'Nessuna promessa vietata.' if not no else 'Da togliere: ' + '; '.join(no) + '.'))
    emoji = re.findall('[\U0001F300-\U0001FAFF\u2600-\u27BF]', tutto)
    out.append((not emoji, 'Niente emoji.' if not emoji else 'Emoji nel testo: ' + ' '.join(sorted(set(emoji))) + '. Disegna un\'icona o togli.'))
    lunghe = [t for t in testi if len(re.findall(r'[^\W\d_]{2,}', t)) > 9]
    out.append((not lunghe, 'Frasi corte.' if not lunghe else 'Troppe parole insieme: «' + lunghe[0][:70] + '…». Spezzala o falla vedere.'))
    titolo = [f.strip(' "\'').lower() for f in re.findall(r'font-family:\s*([^;,}]+)', html)] + [f.lower() for f in re.findall(r'font:[^;}]*?"([^"]+)"', html)]
    pigri = sorted({f for f in titolo if f in FONT_PIGRI})
    out.append((not pigri, 'Caratteri scelti.' if not pigri else 'Caratteri che usano tutti: ' + ', '.join(pigri) + '.'))
    viola = re.search(r'gradient\([^)]*#(6366f1|8b5cf6|a855f7|7c3aed|764ba2|667eea)', html, re.I)
    out.append((not viola, 'Niente sfumatura viola.' if not viola else 'C\'è la sfumatura viola di ogni sito fatto con l\'AI: cambiala.'))
    svanisce = len(re.findall(r'opacity:\s*0[^}]*\by:\s*\d|\by:\s*\d+[^}]*opacity:\s*0\b', html))
    entrate = len(re.findall(r'\.(?:from|fromTo)\(', html))
    pigro = svanisce >= 4 and svanisce > entrate * .4
    out.append((not pigro, 'Le entrate sono diverse fra loro.' if not pigro else f'{svanisce} elementi su {entrate} entrano sfumando dal basso: è il movimento delle presentazioni.'))
    return out


def controlla(a, muto=False):
    p = progetto(a.cartella)
    import registro
    html, idea = (p / 'index.html').read_text(encoding='utf-8'), {}
    esiti = {}
    if (p / 'idea.json').exists():
        idea = json.loads((p / 'idea.json').read_text(encoding='utf-8'))
        esiti['Idea'] = controlla_idea(idea)
        guai = registro.confronta(idea)
        esiti['Registro'] = [(not guai, 'Non somiglia a nessun video già fatto.')] if not guai else \
            [(False, registro.frase(g)) for g in guai]
    else:
        esiti['Idea'] = [(False, 'Manca idea.json: senza idea scritta esce un video qualsiasi.')]
    esiti['Testi'] = controlla_testi(html, idea, _disegnati(p, html))
    r = hf(['check', '--json'], p)
    try:
        d = json.loads(r.stdout[r.stdout.index('{'):])
        righe = []

        def giro(o):
            if isinstance(o, dict):
                if o.get('severity') == 'error':
                    righe.append((False, f"{o.get('code')}: {str(o.get('message'))[:150]} ({o.get('selector') or ''})"))
                else:
                    [giro(v) for v in o.values()]
            elif isinstance(o, list):
                [giro(v) for v in o]
        giro(d)
        fuori = r.stdout.count('"outside_safe_zone"')
        esiti['Hyperframes'] = righe or [(d.get('ok'), 'Il montaggio è valido.')]
        if fuori:
            print(f'  nota: {fuori} testi cadono dove le app mettono i loro bottoni. Va bene per scritte di contorno, non per quelle importanti.')
    except ValueError:
        esiti['Hyperframes'] = [(False, 'Il controllo non è partito: ' + perche(r))]
    if re.search(r'\.(to|from|fromTo)\("[#.]', html) and 'data-motion-blur="on"' not in html:
        print('  nota: la scia è spenta. Va bene solo per carta a scatti, stop motion e VHS; se no metti data-motion-blur="on" sul root.')
    if not a.veloce:
        import giudice
        b = p / 'provini' / 'bozza.mp4'
        b.parent.mkdir(exist_ok=True)
        r = hf(['render', '--quality', 'draft', '--fps', '30', '--output', str(b)], p)
        if r.returncode or not b.exists():
            esiti['Movimento'] = [(False, 'La bozza non si è esportata: ' + perche(r))]
        else:
            esiti['Movimento'] = giudice.giudica(b, pulito='pulit' in str(idea.get('stile', '')).lower())[0]
    male = 0
    for nome, righe in esiti.items():
        print(nome)
        for ok, frase in righe:
            male += not ok
            print(('  ✓ ' if ok else '  ✗ ') + frase)
    print('\nPronto da consegnare: guarda comunque i provini, il giudice non sa se è bello.' if not male else f'\nDa sistemare: {male}.')
    return 0 if not male else 2


def _conserva(d, nome):
    """la versione di prima non si perde: serve per il confronto nella stanza di revisione"""
    vecchi = sorted(d.glob(glob.escape(nome) + '*.mp4'))
    if not vecchi:
        return []
    q = d / 'precedenti'
    q.mkdir(exist_ok=True)
    n = 1 + max([int(m[1]) for f in q.glob('*.mp4') for m in [re.search(r' - versione (\d+)\.mp4$', f.name)] if m], default=0)
    spostati = []
    try:
        for f in vecchi:
            spostati.append((f, f.replace(q / f'{f.stem} - versione {n}.mp4')))
    except PermissionError:                                            # su Windows succede se il video è aperto in un altro programma
        _rimetti(spostati)
        muori(f'«{f.name}» è aperto in un altro programma: chiudilo (anche la pagina di revisione) e riprova.')
    return spostati


def _rimetti(spostati):
    for prima, ora in spostati:
        ora.replace(prima)


def esporta(a):
    p = progetto(a.cartella)
    import registro
    d = p / 'consegna'
    d.mkdir(exist_ok=True)
    nome = p.name
    vecchi = _conserva(d, nome)
    comuni = ['render', '--quality', 'delivery', '--fps', str(a.fps), '--max-bitrate', '14M', '--buffer-size', '20M']
    if a.varianti:
        v = Path(a.varianti).expanduser().resolve()
        r = hf(comuni + ['--batch', str(v), '--output', str(d / (nome + '-{index}.mp4'))], p)
    else:
        r = hf(comuni + ['--output', str(d / f'{nome}.mp4')], p)
    fatti = sorted(d.glob(glob.escape(nome) + '*.mp4'))
    if r.returncode or not fatti:
        _rimetti(vecchi)
        muori('Esportazione non riuscita:\n' + perche(r))
    idea = json.loads((p / 'idea.json').read_text(encoding='utf-8')) if (p / 'idea.json').exists() else {'titolo': nome}
    subprocess.run([shutil.which('ffmpeg'), '-v', 'error', '-y', '-ss', str(idea.get('copertina', 0)), '-i', str(fatti[0]), '-frames:v', '1', '-q:v', '2',
                    str(d / 'copertina.jpg')], check=True)
    idea['titolo'] = idea.get('titolo') or nome
    print('✓ ' + '\n✓ '.join(f'{f}  ({f.stat().st_size / 1e6:.0f} MB)' for f in fatti) + f'\n✓ {d / "copertina.jpg"}\n✓ impronta nel registro: {registro.aggiungi(idea)}')


def revisione(a):
    import stanza
    return stanza.apri(a.percorso, fatte=a.fatte, leggi=a.leggi, porta=a.porta, mostra=not a.senza_aprire, ore=a.ore)


def mostra_registro(a):
    import registro
    if a.cartella:
        idea = json.loads((progetto(a.cartella) / 'idea.json').read_text(encoding='utf-8'))
        righe = controlla_idea(idea)
        guai = registro.confronta(idea)
        righe += [(False, registro.frase(g)) for g in guai] or \
                 [(True, 'Non somiglia a nessun video già fatto: puoi partire.')]
        for ok, frase in righe:
            print(('✓ ' if ok else '✗ ') + frase)
        return 0 if all(ok for ok, _ in righe) else 2
    for v in registro.leggi():
        print(f"{v.get('titolo')}{'  (esempio)' if v.get('esempio') else ''}\n   {v.get('concetto')} · {v.get('scene')} scene · {', '.join(v.get('oggetti') or [])}\n   "
              f"stile: {v.get('stile')} · apertura: {v.get('apertura')}")


def aggiorna(_):
    git = shutil.which('git')
    if not git or not (CIAK / '.git').exists():
        muori('Questa copia non è collegata a GitHub, quindi non si può aggiornare. In LEGGIMI.md c\'è scritto come installarla dalla repo.')

    def g(*voci):
        return subprocess.run([git, '-C', str(CIAK), *voci], capture_output=True, text=True, encoding='utf-8', errors='replace',
                              env={**os.environ, 'GIT_TERMINAL_PROMPT': '0'})         # se qualcosa non va deve dirlo, non restare in attesa
    prima = g('rev-parse', 'HEAD').stdout.strip()
    r = g('pull', '--ff-only')
    if r.returncode:
        muori('Aggiornamento non riuscito: controlla la connessione. Se qui sotto parla di file modificati, qualcuno ha cambiato la skill su questo computer.\n' + r.stderr.strip()[-600:])
    novita = g('log', '--format=  · %s', f'{prima}..HEAD').stdout.rstrip()
    print('✓ Ciak aggiornata. Novità:\n' + novita + '\n  Chiudi e riapri Claude Code.' if novita else '✓ Hai già l\'ultima versione di Ciak.')


def main():
    for f in (sys.stdout, sys.stderr):
        if hasattr(f, 'reconfigure'):
            f.reconfigure(encoding='utf-8', errors='replace')            # il terminale di Windows non parla UTF-8 da solo
    q = argparse.ArgumentParser(prog='ciak.py', description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    s = q.add_subparsers(dest='comando', required=True, metavar='comando')

    def c(nome, fa, *voci):
        x = s.add_parser(nome)
        for v, k in voci:
            x.add_argument(*([v] if isinstance(v, str) else v), **k)
        x.set_defaults(fa=fa)
    cart = ('cartella', {})
    c('controllo', controllo)
    c('nuovo', nuovo, cart, ('--titolo', {}), ('--formato', dict(choices=FORMATI, default='verticale')), ('--secondi', dict(type=float, default=15)))
    c('stili', stili, ('parole', dict(nargs='*')), ('--tutti', dict(action='store_true')))
    c('stile', stile, ('modulo', {}), cart)
    c('motore', motore, ('nome', dict(choices=('pulito', 'spazio', 'quadri-vivi', 'serranda'))), cart)
    c('suoni', suoni, ('cartella', dict(nargs='?')), ('--elenco', dict(action='store_true')))
    c('musica', musica, cart, ('--si', dict(action='store_true', help='genera davvero: spende crediti di kie.ai')), ('--usa', dict(help='il numero di un brano generato, oppure un file tuo')))
    c('provini', provini, cart, ('--secondi', dict(default='0,0.5,1,2,3,5,7,9')), ('--zona', dict(action='store_true', help='mette in rosso dove TikTok, Reels e Shorts coprono il video')))
    c('foglio', foglio, ('uscita', {}), ('immagini', dict(nargs='+')), ('--colonne', dict(type=int, default=0)), ('--largo', dict(type=int, default=300)))
    c('controlla', controlla, cart, ('--veloce', dict(action='store_true')))
    c('esporta', esporta, cart, ('--varianti', {}), ('--fps', dict(type=int, choices=(24, 25, 30, 50, 60), default=60, help='fotogrammi al secondo: 60 è il massimo che accettano i social')))
    c('revisione', revisione, ('percorso', {}), ('--fatte', dict(default='', help='le note già sistemate: n1,n2 oppure tutte')),
      ('--leggi', dict(action='store_true', help='stampa le note aperte senza aprire la pagina')), ('--porta', dict(type=int, default=0)),
      ('--senza-aprire', dict(action='store_true', help='non apre il browser da solo')), ('--ore', dict(type=float, default=4)))
    c('registro', mostra_registro, ('cartella', dict(nargs='?')))
    c('aggiorna', aggiorna)
    a = q.parse_args()
    sys.exit(a.fa(a) or 0)


if __name__ == '__main__':
    main()
