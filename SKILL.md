---
name: ciak
description: Inventa, dirige, monta ed esporta video che non sembrano fatti con l'AI, per i social e per la pubblicità di Officina AI e dei suoi clienti. Usala quando qualcuno chiede un video, un reel, uno spot, un annuncio, un video per le ads, un contenuto organico, un'animazione, un motion graphic, un trailer o un «video wow», quando vuole varianti di un video, quando un video sembra una presentazione o è uguale agli altri, quando vuole lasciare note o correzioni su un video, quando vuole un video pulito (un oggetto solo, pochi colori, movimento perfetto), un oggetto in 3D che gira (un prodotto, un telefono, un cartellino) o uno stile dipinto (mosaico, VHS, acquerello, plastilina e altri 79). Lavora sopra Hyperframes, gratis e senza generatori di immagini.
---

# Ciak

Un video si fa in quest'ordine: **idea, aspetto, provini, montaggio, suono, controlli, consegna, note.** Chi salta i primi tre passi fa il
video che fanno tutti.

`CIAK` qui sotto è la cartella di questo file. Il comando è uno solo: `python "CIAK/strumenti/ciak.py" …` (su Mac `python3`).
La prima volta su un computer: `ciak.py controllo`. Se chiedono di aggiornare Ciak: `ciak.py aggiorna`.

## Tre regole che non si trattano

1. **Mai due video uguali.** L'ossatura e l'aspetto cambiano ogni volta. Il registro confronta e blocca: se dice «troppo simile» si
   cambia idea, non colore.
2. **Mai consegnare senza aver guardato.** «Il codice gira» non vuol dire niente: guarda i fotogrammi, anche quelli dentro ai passaggi.
3. **Mai spendere senza dirlo.** Qui è tutto gratis, tranne la musica di Suno. Se serve una cosa a pagamento (musica, voce, immagini, clip AI), prima si dice la cifra in
   euro e il tempo, poi si aspetta il sì.

## Il giro

### 1. Capire
Leggi [`officina/marchio.md`](officina/marchio.md) se il video è per Officina; per un cliente cerca prima sito, logo e colori veri. Ti bastano
servizio, dove esce, a chi parla. Se manca una cosa sola e senza non si può partire, fai **una** domanda. Altrimenti decidi e dillo.

### 2. L'idea
Leggi [`regia/idee.md`](regia/idee.md); per un annuncio anche [`regia/annunci.md`](regia/annunci.md).

- `ciak.py nuovo CARTELLA --titolo "…" --secondi 14`
- Vieta le tre idee ovvie, scrivine tre vere, scegline una. Compila `idea.json`.
- `ciak.py registro CARTELLA`: deve dire «puoi partire».
- Mostra le tre idee in tre righe, di' quale faresti e perché. Se la persona ha già detto «fai tu», vai avanti.

### 3. L'aspetto e i provini
Leggi [`regia/aspetto.md`](regia/aspetto.md) e [`regia/scelte.md`](regia/scelte.md).

- Prima decidi: **pulito** (una frase, un servizio, un marchio: leggi [`regia/pulito.md`](regia/pulito.md)) o **pieno** (una storia, un mondo).
- Per un video pieno cerca una materia: `ciak.py stili PAROLA`, oppure sfoglia [`stili/INDICE.md`](stili/INDICE.md) e le anteprime.
- Prepara da 4 a 6 fotogrammi fermi del video, o lo stesso fotogramma in 3-4 aspetti lontani. Uniscili con `ciak.py foglio` e
  **mandali**. Si costruisce sull'aspetto scelto. Salta l'attesa solo se ti hanno chiesto di fare tutto da solo.

### 4. Il montaggio
Apri la skill `hyperframes`: comanda lei su **come si scrive la pagina**. Di suo chiede anche nota d'uso, anteprima accesa, `SPEC.md` e
`REVIEW.md`: qui si saltano, al loro posto ci sono `idea.json`, i provini e la stanza di revisione. Ciak aggiunge:

- [`motori/LEGGIMI.md`](motori/LEGGIMI.md): stile pulito, oggetti in 3D, quadri che si muovono, serranda di metallo, 83 stili dipinti. Se
  l'idea chiede una materia che non c'è, scrivi il motore.
- **La scia, sempre.** Il modello parte con `data-motion-blur="on"`: quello che corre si sfoca come in una ripresa. Se il movimento lo dà una
  tua funzione e non GSAP aggiungi `data-motion-blur-events="on"`. Dentro un canvas la fa `Pulito.scia`, agli oggetti in 3D lo
  `Studio` di `spazio`. Spenta solo per carta a scatti, stop motion e VHS.
- **Una griglia sola:** 120 battiti al minuto, un colpo ogni mezzo secondo, così la musica scelta dopo ci sta sotto da sola.
- [`regia/non-e-una-presentazione.md`](regia/non-e-una-presentazione.md): tienilo aperto mentre monti.
- Parole che la persona vorrà cambiare: `data-var-text`; se le disegna un canvas, `window.__hyperframes.getVariables()` (esempio in
  [`motori/LEGGIMI.md`](motori/LEGGIMI.md)). Interfacce: ricostruite e **usate**, mai schermate ferme.
- Costruisci una scena, fotografala, guardala, poi la prossima: `ciak.py provini CARTELLA --secondi 0,0.4,1.1`. Con `--zona` vedi in rosso
  quello che TikTok, Reels e Shorts coprono con i loro bottoni.

### 5. Il suono
Ogni azione che si vede ha il suo rumore, sullo stesso fotogramma, e basta. Scrivi `suoni.json`, poi `ciak.py suoni CARTELLA`.

```json
{"durata": 14, "lufs": -16, "silenzi": [[6.4, 6.5]], "suoni": [
  {"t": 0.5, "suono": "pop-vero", "db": -4, "tono": -5},
  {"t": 1.72, "suono": "tic", "db": -14, "volte": 22, "ogni": 0.028, "tono": -2}
]}
```

- I nomi con il significato: `ciak.py suoni --elenco`. Prima i **registrati** (`pop-vero`, `fruscio-vero`, `clic-vero`, `botta`…), poi quelli
  fatti dal codice.
- `t` è il secondo in cui l'azione **si vede**: il punto giusto del suono lo trova lui. `db` volume, `tono` semitoni, `volte` e `ogni` per le
  raffiche, `lato` da -1 a 1, `da` e `dura` per usarne un pezzo, `verso`, `eco`, `file` per un suono tuo.
- `lufs` è il volume finale: -16 senza musica, -14 con. `silenzi` svuota la pista prima di un cambio grande.
- **La musica:** scrivi `musica.json`, poi `ciak.py musica CARTELLA` dice quanto costa farla con Suno (kie.ai). Dopo il sì, `--si` genera due
  brani e `--usa 1` ne mette uno sotto, più basso della voce e allineato al meglio ai tagli. Con `--usa brano.mp3` vale per un brano già pronto, gratis.
  Leggi [`regia/musica.md`](regia/musica.md), anche per **i diritti**: prima di un annuncio dillo alla persona. Senza musica, consegna e dillo.

### 6. I controlli
`ciak.py controlla CARTELLA` guarda idea, registro, testi, montaggio e movimento. Correggi tutte le ✗. Poi guarda tu i provini a metà di
ogni passaggio e fai le quattro domande di `non-e-una-presentazione.md`. Al terzo giro di correzioni fermati e mostra.

### 7. La consegna
`ciak.py esporta CARTELLA` crea MP4 a 60 fotogrammi al secondo, copertina e impronta nel registro. Manda **il file**, con tre righe: l'idea, che cosa manca
(la musica, o i suoi diritti), quanto è costato. Per un annuncio proponi altre due aperture (`--varianti`). Chiudi dicendo che per le correzioni basta
scrivere «apri la revisione».

### 8. Le note
`ciak.py revisione CARTELLA` apre nel browser una pagina col video: la persona clicca sul punto, scrive che cosa cambiare e preme «Manda».
Al posto della cartella va bene anche un MP4 qualsiasi.

- Lancialo **in background** (`run_in_background`), di' in una riga che la pagina è aperta e fermati. Il comando finisce da solo quando
  la persona preme il bottone, e ti consegna le note.
- Leggi tutte le note **e apri tutte le foto**: il cerchio lime segna il punto. Cambia solo quello che chiedono. Se una nota si può
  leggere in due modi, prima fai una domanda.
- Correggi, `controlla`, `esporta`, poi riapri con `--fatte n1,n2`: le note sistemate compaiono barrate e il video nuovo si confronta con
  quello di prima, che resta in `consegna/precedenti/`.
- Se dice di aver finito ma il comando è ancora in attesa: `ciak.py revisione CARTELLA --leggi`.
- «Va bene così» vuol dire approvato: non toccare altro.

## Quale strumento usare

| Vogliono | Usa |
|---|---|
| Un video nuovo con un'idea forte | Ciak, dall'inizio |
| Uno stile preciso di Lemo-Opuscar, o un cartone diretto con le sue regole | la skill `lemo-opuscar`; idea, registro e controlli restano di Ciak |
| Rifare il ritmo di un video visto in giro | `reverse-any-video` di Hyperframes per misurarlo. Si copia il ritmo, mai l'aspetto |
| Sottotitoli o grafica sopra una persona che parla | la skill `moviola` se è installata, se no `hyperframes`; di Ciak usa `regia/` e i controlli |
| Lasciare note su un video già pronto, anche fatto altrove | `ciak.py revisione VIDEO` |
| Tagliare un video già girato | non è lavoro di Ciak |

## Dove si trova che cosa

```
officina/     marchio, caratteri, logo: che cosa si dice e che cosa no
regia/        idee, scelte, aspetto, pulito, musica, annunci, errori da presentazione (originali/ = testi completi)
stili/        indice italiano, anteprime e una scheda per stile: apri solo quella che serve
motori/       pulito, spazio (3D), disegno, quadri-vivi, serranda
strumenti/    ciak.py
esempi/       quattro video finiti, con il loro codice: guardali per il livello, non per copiarli
```
