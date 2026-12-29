"""Il giudice del movimento: guarda il video finito e dice dove sembra una presentazione.

Non giudica se è bello. Misura le cose che fanno scorrere via la gente: primo fotogramma vuoto, partenza lenta,
tratti fermi, ritmo piatto, lampeggi fastidiosi, suono assente o troppo basso.
"""
import re
import shutil
import subprocess

import numpy as np

FF = shutil.which('ffmpeg') or 'ffmpeg'


def _dimensioni(video):
    r = subprocess.run([shutil.which('ffprobe') or 'ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
                        'stream=width,height:format=duration', '-of', 'csv=p=0', str(video)], capture_output=True, text=True, encoding='utf-8', errors='replace', check=True)
    righe = r.stdout.split()
    w, h = (int(x) for x in righe[0].split(',')[:2])
    return w, h, float(righe[-1])


def _fotogrammi(video, fps, lato, w, h):
    """lato = quanti pixel di larghezza; torna un cubo tempo × altezza × larghezza × 3"""
    lw, lh = lato, max(2, round(lato * h / w / 2) * 2)
    r = subprocess.run([FF, '-v', 'error', '-i', str(video), '-vf', f'fps={fps},scale={lw}:{lh}:flags=area', '-f', 'rawvideo',
                        '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.uint8).reshape(-1, lh, lw, 3)


def _tratti(vero, fps):
    """intervalli (inizio, fine) in secondi dove la condizione resta vera"""
    out, da = [], None
    for i, v in enumerate(list(vero) + [False]):
        if v and da is None:
            da = i
        elif not v and da is not None:
            out.append((da / fps, i / fps))
            da = None
    return out


def lampeggi(video, w, h):
    """quanti lampi al secondo, nel secondo peggiore, su almeno un quarto dello schermo (regola WCAG 2.3.1: al massimo 3)"""
    f = _fotogrammi(video, 30, 18, w, h).astype(np.float32) / 255
    lin = np.where(f <= .04045, f / 12.92, ((f + .055) / 1.055) ** 2.4)
    y = (lin @ np.array([.2126, .7152, .0722], np.float32)).reshape(len(f), -1)
    estremo, verso, colpi = y[0].copy(), np.zeros(y.shape[1]), []
    for r in y[1:]:
        su, giu = (r - estremo >= .1) & (estremo < .8), (estremo - r >= .1) & (r < .8)
        cambio = (su & (verso <= 0)) | (giu & (verso >= 0))
        verso = np.where(su, 1, np.where(giu, -1, verso))
        estremo = np.where(su | giu, r, np.where(verso > 0, np.maximum(estremo, r), np.where(verso < 0, np.minimum(estremo, r), estremo)))
        colpi.append(cambio)
    c = np.array(colpi, np.float32)
    if len(c) < 30:
        return 0.0
    finestra = np.cumsum(np.vstack([np.zeros((1, c.shape[1])), c]), 0)
    per_cella = (finestra[30:] - finestra[:-30]) / 2                 # due cambi opposti fanno un lampo
    return float(max(np.quantile(r, .75) for r in per_cella))         # valore raggiunto da almeno un quarto delle celle


def volume(video):
    r = subprocess.run([FF, '-hide_banner', '-nostats', '-i', str(video), '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                       capture_output=True, text=True, encoding='utf-8', errors='replace')
    i = re.findall(r'I:\s+(-?[\d.]+) LUFS', r.stderr)
    p = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r.stderr)
    return (float(i[-1]), float(p[-1])) if i and p else (None, None)


def dettagli(video, w, h):
    """quanta parte dello schermo è occupata da bordi e particolari, in percentuale: i video puliti che abbiamo misurato stanno fra 1 e 9, i dipinti sopra 14"""
    g = _fotogrammi(video, 10, 216 if w <= h else 384, w, h).astype(np.int16).mean(-1)
    bordi = np.abs(np.diff(g, axis=2))[:, :-1] + np.abs(np.diff(g, axis=1))[:, :, :-1]
    return float((bordi > 24).mean() * 100)


def giudica(video, fine_ferma=3.2, pulito=False):
    """torna (elenco di (va_bene, frase), misure)"""
    w, h, dur = _dimensioni(video)
    fps = 10
    f = _fotogrammi(video, fps, 96, w, h).astype(np.int16)
    grigio = f.mean(-1)
    mossi = np.concatenate([[0], (np.abs(np.diff(f, axis=0)).max(-1) > 14).mean((1, 2))])   # quanta parte del quadro cambia
    eventi, ultimo = [], -9.0
    for i, m in enumerate(mossi):
        if m > .30:
            if i / fps - ultimo > .45:
                eventi.append(i / fps)
            ultimo = i / fps
    fermi = [(a, b) for a, b in _tratti(mossi[1:] < .002, fps) if b - a > (fine_ferma if b >= dur - .35 else 1.6)]
    primo = next((i / fps for i, m in enumerate(mossi) if i and m > .02), None)
    lampi = lampeggi(video, w, h)
    lufs, picco = volume(video)
    ritmo = len(eventi) / dur * 10
    out = []

    def di(ok, frase):
        out.append((bool(ok), frase))

    pieno = float(grigio[0].std())
    di(pieno > 9, 'Il primo fotogramma ha qualcosa da guardare.' if pieno > 9 else
       'Il primo fotogramma è quasi vuoto: è la copertina, mettici subito il soggetto o la frase.')
    di(primo is not None and primo <= .7, f'Si muove subito (dopo {primo or 0:.1f} s).' if primo is not None and primo <= .7 else
       f'Parte lento: il primo movimento arriva a {primo or dur:.1f} s. Deve succedere qualcosa entro mezzo secondo.')
    di(eventi and eventi[0] <= 2.2, f'Il primo colpo di scena è a {eventi[0]:.1f} s.' if eventi and eventi[0] <= 2.2 else
       'Nei primi 2 secondi non cambia niente di grosso: manca il gancio.')
    di(not fermi, 'Nessun tratto fermo.' if not fermi else
       'Tratti fermi: ' + ', '.join(f'{a:.1f}-{b:.1f} s' for a, b in fermi) + '. Fai vivere il fondo o accorcia.')
    di(ritmo >= 2.4, f'Ritmo: {len(eventi)} cambi forti in {dur:.0f} s.' if ritmo >= 2.4 else
       f'Ritmo piatto: solo {len(eventi)} cambi forti in {dur:.0f} s. Per un annuncio ne servono almeno {max(3, round(dur * .24))}.')
    di(lampi <= 3, f'Lampeggi sotto controllo ({lampi:.1f} al secondo, il limite è 3).' if lampi <= 3 else
       f'Troppi lampeggi: {lampi:.1f} al secondo su un quarto dello schermo. Sopra 3 è un rischio per chi soffre di epilessia: rallenta o scurisci.')
    pieno_di = dettagli(video, w, h)
    if pulito:
        di(pieno_di <= 10, f'È pulito: i particolari occupano il {pieno_di:.0f}% dello schermo.' if pieno_di <= 10 else
           f'Per essere pulito è troppo pieno: i particolari occupano il {pieno_di:.0f}% dello schermo, deve stare sotto il 10. Una cosa alla volta, il resto fuori.')
    if lufs is None or lufs < -60:
        di(False, 'Manca il suono: aggiungi almeno gli effetti sulle azioni che si vedono.')
    else:
        di(-24 <= lufs <= -11 and picco <= -.5, f'Volume {lufs:.0f} LUFS, picco {picco:.1f} dB.' if -24 <= lufs <= -11 and picco <= -.5 else
           f'Volume da sistemare: {lufs:.0f} LUFS (con la musica stai tra -16 e -14, solo effetti tra -24 e -16), picco {picco:.1f} dB (massimo -0,5).')
    return out, dict(durata=round(dur, 2), formato=f'{w}x{h}', cambi_forti=[round(e, 1) for e in eventi], lampi_al_secondo=round(lampi, 1), lufs=lufs, dettagli=round(pieno_di, 1))
