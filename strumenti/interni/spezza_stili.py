"""Divide il manuale unico della skill di disegno (740 KB, in cinese) in una scheda per stile, più un indice in italiano.

  python3 spezza_stili.py <cartella di claude-drawing-skill>

Serve solo quando esce una versione nuova della skill originale. Il contenuto tecnico delle schede resta nella lingua
originale: Claude la legge, e una traduzione rischierebbe di cambiare un parametro.
"""
import ast
import json
import re
import sys
from pathlib import Path

from nomi_stili import FAMIGLIE, STILI

CIAK = Path(__file__).resolve().parents[2]


def blocchi(righe, vale=lambda titolo: True):
    """{titolo in grassetto a inizio riga: testo fino al titolo dopo}. «vale» scarta i grassetti che non sono titoli"""
    out, nome = {}, None
    for r in righe:
        m = re.match(r'^\*\*([^*]+)\*\*[：:]?\s*(.*)$', r)
        if m and vale(m.group(1)):
            nome = m.group(1).strip()
            out[nome] = [m.group(2)] if m.group(2) else []
        elif nome and not r.startswith('## '):
            out[nome].append(r)
    return {k: '\n'.join(v).strip() for k, v in out.items()}


def costruttore(sorgente, classe):
    for n in ast.parse(sorgente).body:
        if isinstance(n, ast.ClassDef) and n.name == classe:
            for m in n.body:
                if isinstance(m, ast.FunctionDef) and m.name == '__init__':
                    nomi = [x.arg for x in m.args.args][1:]
                    dif = [None] * (len(nomi) - len(m.args.defaults)) + [ast.unparse(x) for x in m.args.defaults]
                    return classe + '(' + ', '.join(a if v is None else f'{a}={v}' for a, v in zip(nomi, dif)) + ')'
    return classe + '(...)'


def main():
    orig = Path(sys.argv[1])
    md = (orig / 'SKILL.md').read_text(encoding='utf-8').split('\n')
    inizio = {t: next(i for i, r in enumerate(md) if r.startswith('## ' + t)) for t in ('画风', '一、', '二、', '三、', '四、', '五、')}
    api = blocchi(md[inizio['二、']:inizio['三、']], lambda titolo: '`' in titolo)
    guai = blocchi(md[inizio['三、']:inizio['四、']])
    comune = '\n'.join(md[inizio['二、'] + 1:next(i for i in range(inizio['二、'], inizio['三、']) if md[i].startswith('**'))]).strip()

    inglese = {}
    for r in (orig / 'docs' / 'STYLES.md').read_text(encoding='utf-8').split('\n'):
        if r.startswith('| **'):
            c = [x.strip() for x in r.strip().strip('|').split('|')]
            m = re.search(r'`lib/(\w+)\.py`', c[1])
            if m:
                inglese[m.group(1)] = (c[0].replace('*', ''), c[2])

    schede = CIAK / 'stili' / 'schede'
    schede.mkdir(parents=True, exist_ok=True)
    indice, mancanti = [], []
    for r in md[inizio['画风']:inizio['一、']]:
        m = re.search(r'`lib/(\w+)\.py`\s*·\s*`(\w+)`', r)
        if not (r.startswith('|') and m):
            continue
        mod, classe = m.groups()
        cel = [x.strip() for x in r.strip().strip('|').split('|')]
        zh, esempi = cel[0], re.findall(r'examples/(\w+)\.py', cel[2])
        sec = re.search(r'\d+', cel[3]) if len(cel) > 3 else None
        fam, nome, effetto, uso = STILI[mod]
        a = next((v for k, v in api.items() if f'`{classe}`' in k), None)
        g = guai.get(zh) or guai.get(max((k for k in guai if k in zh), key=len, default=''))
        if not a or not g:
            mancanti.append((mod, bool(a), bool(g)))
        firma = costruttore((orig / 'lib' / f'{mod}.py').read_text(encoding='utf-8'), classe)
        ing = inglese.get(mod, ('', ''))
        (schede / f'{mod}.md').write_text('\n'.join([
            f'# {nome} · `{mod}`', '',
            f'**Si vede:** {effetto}.  ', f'**Usalo per:** {uso}.  ',
            f'**Anteprima:** `stili/anteprime/{esempi[0]}.jpg`  ',
            '**Da copiare e modificare:** ' + ', '.join(f'`motori/disegno/esempi/{e}.py`' for e in esempi) + '  ',
            f'**Modulo:** `motori/disegno/lib/{mod}.py`, classe `{classe}`  ',
            f'**Formato:** `{firma}`', '',
            '## Che cosa lo rende credibile (dal testo originale)', '', ing[1], '',
            '## Comandi (dal manuale originale)', '', a or '_Non trovati: leggi la classe nel modulo e l\'esempio._', '',
            '## Difetti già capitati: controllali guardando l\'immagine', '', g or '_Nessun elenco: confronta con l\'anteprima._', '',
        ]), encoding='utf-8')
        indice.append(dict(modulo=mod, nome=nome, famiglia=fam, si_vede=effetto, usalo_per=uso, classe=classe, formato=firma,
                           esempi=esempi, secondi=int(sec.group()) if sec else None, inglese=ing[0], originale=zh))

    (schede / '_comune.md').write_text('# Funzioni comuni a tutti gli stili (`core.py`)\n\n' + comune + '\n', encoding='utf-8')
    (schede / '_animare.md').write_text('# Far disegnare un quadro da solo, fase per fase (dal manuale originale)\n\n'
                                        + '\n'.join(md[inizio['四、'] + 1:inizio['五、']]).strip() + '\n', encoding='utf-8')
    (CIAK / 'stili' / 'indice.json').write_text(json.dumps(indice, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    t = ['# Gli 83 stili dipinti', '',
         'Ogni stile è codice: niente generatori di immagini, niente crediti, stesso risultato ogni volta. Tutti accettano il',
         'formato verticale (1080×1920). Scegli guardando `stili/anteprime/`, poi apri **solo** la scheda che ti serve.', '',
         'Per cercare: `python strumenti/ciak.py stili notte` · Per copiare un esempio: vedi la scheda.', '']
    for k, titolo in FAMIGLIE.items():
        t += [f'## {titolo}', '', '| Stile | Si vede | Usalo per | Scheda |', '|---|---|---|---|']
        t += [f"| **{s['nome']}** | {s['si_vede']} | {s['usalo_per']} | [`{s['modulo']}`](schede/{s['modulo']}.md) |"
              for s in indice if s['famiglia'] == k] + ['']
    (CIAK / 'stili' / 'INDICE.md').write_text('\n'.join(t), encoding='utf-8')
    assert len(indice) == len(STILI) == 83, (len(indice), len(STILI))
    print('schede', len(indice), '· senza comandi o senza difetti:', mancanti or 'nessuna')


main()
