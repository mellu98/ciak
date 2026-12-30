"""La musica di sottofondo: la fa Suno passando da kie.ai, oppure si usa un brano che hai già.

Due passi separati. «genera» spende e lascia i brani in assets/musica/. «prepara» è gratis: sceglie il pezzo di brano che
cade meglio sui tagli, lo abbassa quando qualcuno parla e scrive assets/musica.wav, lungo quanto il video.
La chiave di kie.ai non sta mai nella skill né nel progetto: variabile KIE_API_KEY, oppure il file Ciak/chiavi.env nella cartella utente.
"""
import json
import os
import re
import shutil
import subprocess
import time
import urllib.error
import urllib.request
import wave
from pathlib import Path

import numpy as np

API, MODELLO, CREDITI, DOLLARI = 'https://api.kie.ai/api/v1/', 'V6_1', 12, .06      # prezzo letto su kie.ai/music-api il 30/12/2026: due brani a richiesta
CHIAVI = Path.home() / 'Ciak' / 'chiavi.env'
SR, PASSO = 48000, 480                                                             # 480 campioni = un centesimo di secondo
SENZA = 'vocals, choir, vocal chops, spoken word, lead melody, risers, big drops, long intro, fade in'


class Guaio(Exception):
    pass


def chiave():
    k = os.environ.get('KIE_API_KEY', '').strip()
    if not k and CHIAVI.exists():
        m = re.search(r'^\s*KIE_API_KEY\s*=\s*["\']?([^"\'\s]+)', CHIAVI.read_text(encoding='utf-8-sig'), re.M)
        k = m[1] if m else ''
    if not k:
        raise Guaio(f'Manca la chiave di kie.ai. Creala su kie.ai/api-key e scrivila tu, non in chat, nel file {CHIAVI} con questa riga:\n  KIE_API_KEY=la-tua-chiave\n'
                    '  Senza chiave puoi usare un brano tuo: ciak.py musica CARTELLA --usa brano.mp3')
    return k


def _chiama(percorso, corpo=None):
    r = urllib.request.Request(API + percorso, data=json.dumps(corpo).encode() if corpo is not None else None,
                               headers={'Authorization': 'Bearer ' + chiave(), 'Content-Type': 'application/json', 'User-Agent': 'ciak'})
    try:
        with urllib.request.urlopen(r, timeout=90) as f:
            d = json.loads(f.read())
    except urllib.error.HTTPError as e:
        raise Guaio(f'kie.ai risponde {e.code}: riprova fra poco.')
    except (urllib.error.URLError, TimeoutError) as e:
        raise Guaio(f'kie.ai non si raggiunge ({e}). Controlla la connessione. ' + ('Prima di rilanciare guarda su kie.ai/logs se la richiesta è partita: in quel caso è già pagata.' if corpo is not None else 'Poi rilancia lo stesso comando: se il brano era già stato chiesto riprende da lì, senza pagare di nuovo.'))
    if d.get('code') != 200:                                                       # gli errori arrivano con HTTP 200: conta «code»
        raise Guaio({401: 'La chiave di kie.ai non è valida.', 402: 'Crediti finiti su kie.ai: ricarica il conto.'}.get(d.get('code'), f"kie.ai: {d.get('code')} {d.get('msg')}"))
    return d.get('data')


def saldo():
    return float(_chiama('chat/credit'))


def battito(colpi, da=88, a=128):
    """i battiti al minuto che fanno cadere più tagli possibile sul tempo o a metà"""
    c = np.array(colpi, float)
    return max(range(da, a + 1), key=lambda b: abs(np.exp(2j * np.pi * c * b / 30).mean()) if len(c) > 1 else -abs(b - 120))


def richiesta(m, titolo, durata):
    bpm = int(m.get('bpm') or battito(m.get('colpi') or []))
    stile = m['stile'].strip().rstrip('.') + f'. {bpm} BPM, steady groove from the very first second, instrumental background music under a speaking voice, leaves room for speech.'
    if len(stile) > 1000:
        raise Guaio(f'«stile» in musica.json è troppo lungo: {len(stile)} caratteri su 1000.')
    return bpm, {'model': 'ai-music-api/generate', 'input': {
        'custom_mode': True, 'instrumental': True, 'model': m.get('modello', MODELLO), 'title': titolo[:80], 'style': stile, 'negative_tags': m.get('senza') or SENZA,
        'duration': int(min(360, max(30, round(durata * 2)))), 'style_weight': .75, 'weirdness_constraint': .25, 'variety': 1}}      # lungo il doppio: così c'è da scegliere il pezzo


def _brani(o):
    if isinstance(o, dict):
        u = o.get('audio_url') or o.get('audioUrl')
        return [u] if u else [x for v in o.values() for x in _brani(v)]
    return [x for v in o for x in _brani(v)] if isinstance(o, list) else []


def genera(cart, corpo, dillo=print, attesa=600):
    """Il numero della richiesta si scrive subito: se cade la linea, rilanciando si riprende quella già pagata"""
    cart.mkdir(parents=True, exist_ok=True)
    sospesa = cart / 'in-attesa.json'
    if sospesa.exists():
        compito = json.loads(sospesa.read_text(encoding='utf-8'))['taskId']
        dillo(f'  riprendo la richiesta già pagata {compito}')
    else:
        compito = _chiama('jobs/createTask', corpo)['taskId']
        sospesa.write_text(json.dumps({'taskId': compito, **corpo}, ensure_ascii=False, indent=1), encoding='utf-8')
    fine = time.time() + attesa
    while True:
        d = _chiama('jobs/recordInfo?taskId=' + compito)
        if d.get('state') == 'success':
            break
        if d.get('state') == 'fail':
            sospesa.unlink()
            raise Guaio(f"Suno non ha fatto il brano: {d.get('failMsg') or d.get('failCode')}. Cambia «stile» e riprova.")
        if time.time() > fine:
            raise Guaio('Il brano non è ancora pronto. Rilancia lo stesso comando fra qualche minuto: riprende da qui senza pagare di nuovo.')
        time.sleep(6)
    esito = d.get('response') or json.loads(d.get('resultJson') or '{}')
    indirizzi = list(dict.fromkeys(_brani(esito) or esito.get('resultUrls') or []))
    if not indirizzi:
        raise Guaio(f'kie.ai dice che ha finito ma non trovo i brani (richiesta {compito}).')
    n, fatti = 1 + max([int(f.stem) for f in cart.glob('*.mp3') if f.stem.isdigit()], default=0), []
    for i, u in enumerate(indirizzi):
        f = cart / f'{n + i}.mp3'
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=180) as r:
                f.write_bytes(r.read())
        except (urllib.error.URLError, TimeoutError) as e:
            [x.unlink() for x in fatti]
            raise Guaio(f'Il brano è pronto ma non si scarica ({e}). Rilancia lo stesso comando: non paghi di nuovo.')
        fatti.append(f)
    sospesa.replace(cart / f'{n}.richiesta.json')
    return fatti


# ------------------------------------------------------------------ ascoltare e mettere sotto
def leggi(f, canali=1, filtri='anull'):
    r = subprocess.run([shutil.which('ffmpeg') or 'ffmpeg', '-v', 'error', '-i', str(f), '-af', filtri, '-ar', str(SR), '-ac', str(canali), '-f', 'f32le', '-'], capture_output=True)
    if r.returncode or not r.stdout:
        raise Guaio(f'Non riesco a leggere {f}: ' + r.stderr.decode(errors='replace').strip()[-200:])
    return np.frombuffer(r.stdout, np.float32).reshape(-1, canali)


def forza(x):
    """quanto è forte, ogni centesimo di secondo"""
    m = x.mean(1) if x.ndim > 1 else x
    n = len(m) // PASSO
    return np.sqrt((m[:n * PASSO].reshape(n, PASSO) ** 2).mean(1) + 1e-12)


def attacchi(x):
    """dove comincia ogni colpo, ogni centesimo di secondo: di quanto cresce il suono, nota per nota"""
    m = x.mean(1)
    n = (len(m) - 2048) // PASSO
    q = np.lib.stride_tricks.sliding_window_view(m, 2048)[::PASSO][:n] * np.hanning(2048)
    s = np.log1p(200 * np.abs(np.fft.rfft(q, axis=1))[:, :400])
    a = np.concatenate([[0], np.maximum(0, np.diff(s, axis=0)).mean(1)])
    a = np.roll(a, 2)                                                              # la finestra vede il colpo un po' prima che cominci
    a = np.maximum(0, a - np.convolve(a, np.ones(40) / 40, 'same'))
    return a / (a.max() or 1)


def tempo(a):
    """battiti al minuto, dall'eco che gli attacchi fanno con se stessi"""
    v = a - a.mean()
    e = np.correlate(v, v, 'full')[len(v) - 1:]
    voti = {b: sum(np.interp(k * 6000 / b, np.arange(len(e)), e) / k for k in (1, 2, 4)) * np.exp(-.5 * (np.log2(b / 110) / .6) ** 2) for b in np.arange(70, 160, .5)}
    return float(max(voti, key=voti.get))


def taglio(a, f, durata, colpi):
    """da che secondo del brano partire: sui tagli del video ci devono essere attacchi, e il brano deve essere già pieno"""
    n, dopo = int(durata * 100), len(a) - int(durata * 100)
    if dopo <= 0:
        return 0.0
    largo = np.maximum(np.maximum(np.roll(a, -1), a), np.roll(a, 1))
    punti = [0] + [int(c * 100) for c in colpi if c < durata]
    medio, voti = np.median(f), []
    for s in range(dopo):
        pieno = min(1, np.sqrt((f[s:s + 100] ** 2).mean()) / medio) + min(1, f[s:s + n].reshape(-1)[:n].min() / (medio * .1))
        voti.append(np.mean([largo[min(s + p, len(a) - 1)] for p in punti]) + .15 * pieno)
    return int(np.argmax(voti)) / 100


def prepara(brano, uscita, durata, voce=None, sotto=15, risale=6, colpi=()):
    """sotto = quanti dB la musica sta sotto la voce mentre si parla; risale = quanti ne riprende nelle pause"""
    db = lambda v: 20 * np.log10(np.sqrt((v ** 2).mean()) + 1e-9)
    intero = leggi(brano, 2)
    a, f = attacchi(intero), forza(intero)
    if len(intero) / SR < durata:
        raise Guaio(f'Il brano dura {len(intero) / SR:.0f} secondi, il video {durata:g}: serve più lungo.')
    da, n = taglio(a, f, durata, colpi), int(durata * SR)
    x = leggi(brano, 2, 'highpass=f=45,equalizer=f=2600:t=q:w=0.9:g=-4' if voce else 'highpass=f=35')[int(da * SR):int(da * SR) + n].copy()
    if voce:
        v = forza(leggi(voce))
        v = np.pad(v, (0, max(0, n // PASSO + 1 - len(v))))[:n // PASSO + 1]
        parla = v > max(v.max() * .06, 1e-4)
        livello = db(v[parla]) - sotto
        k, g = np.zeros(len(v)), 0.0                                                # scende in un decimo, un attimo prima della voce; risale in mezzo secondo
        avanti = np.array([parla[i:i + 12].any() for i in range(len(v))])
        for i, p in enumerate(avanti):
            g += (1 - g) * .28 if p else (0 - g) * .035
            k[i] = g
        guadagno = np.interp(np.arange(n) / PASSO, np.arange(len(k)), risale * (1 - k))
    else:
        livello, guadagno = -20.0, np.zeros(n)
    x *= (10 ** ((livello - db(x) + guadagno) / 20))[:, None]
    ent, usc = int(.02 * SR), int(min(1.2, durata / 6) * SR)
    x[:ent] *= np.linspace(0, 1, ent)[:, None]
    x[-usc:] *= (np.cos(np.linspace(0, np.pi, usc)) / 2 + .5)[:, None]
    picco = np.abs(x).max()
    x *= min(1, .7 / picco)
    with wave.open(str(uscita), 'wb') as w:
        w.setnchannels(2), w.setsampwidth(2), w.setframerate(SR)
        w.writeframes((x * 32767).astype('<i2').tobytes())
    esito = {'da': da, 'bpm': tempo(a)}
    if voce:
        m = forza(x)
        q = parla[:len(m)]
        esito['sotto'] = db(v[:len(m)][q]) - db(m[q])
    if colpi:
        largo = np.array([a[max(0, int((da + c) * 100) - 4):int((da + c) * 100) + 5].max(initial=0) for c in colpi])
        esito['centrati'] = int((largo > .18).sum())
    return esito
