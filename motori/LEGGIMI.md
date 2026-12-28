# I motori

Tre pezzi di codice che Hyperframes da solo non ha. Si copiano nel progetto (`ciak.py motore NOME CARTELLA`) e si pilotano con il
secondo del video: stesso secondo, stesso fotogramma.

## `disegno/`: 83 stili dipinti

Quadri fatti di pennellate vere, in Python. Niente generatori di immagini.

1. `ciak.py stili PAROLA`, guarda le anteprime, scegli.
2. `ciak.py stile MODULO CARTELLA` copia l'esempio e la libreria nel progetto.
3. Leggi `stili/schede/MODULO.md` e **ricomponi** la scena: soggetto tuo, formato tuo (`W, H = 1080, 1920`), testi in italiano. Non
   ritagliare l'esempio orizzontale.
4. Esegui, **guarda l'immagine**, correggi 2-3 volte confrontandola con l'elenco dei difetti della scheda.

Per far disegnare il quadro da solo, fase per fase: `stili/schede/_animare.md` (opzione `--stages CARTELLA`).

Trappola: passa i colori come `'#rrggbb'`. Le terne di numeri interi in certi stili vengono lette come valori enormi e il quadro
esce bianco.

## `quadri-vivi/`: il soggetto si muove dentro il quadro, e un quadro diventa il successivo

Servono, per ogni quadro, **due immagini**: l'opera intera e lo stesso quadro senza soggetto. Nello script metti un'opzione
`--fondo` che salta il soggetto e basta. Il soggetto deve avere **stessa forma e stesso posto** in tutti i quadri.

La sagoma si disegna **dagli stessi punti** usati nei quadri, così combacia sempre:

```python
from sagoma import sagoma
sagoma([corpo, coda, pinna], '../assets/soggetto.png')      # elenchi di punti (x, y) in pixel
```

```js
const q = QuadriVivi(canvas, {
  L: 1080, A: 1920,
  quadri: [{ opera: "assets/1.jpg", fondo: "assets/1_fondo.jpg", luce: "fuoco", punto: [300, 1836] }, /* … */],
  maschera: "assets/soggetto.png",                    // bianco = soggetto, una sola per tutti
  asse: { x: 535, y: 930, gradi: 12, lungo: 900 },    // centro, inclinazione e lunghezza del soggetto
});
q.copione({
  atti: [{ quadro: 0, da: 0 }, { quadro: 1, da: 1.75, dura: 0.46, passaggio: "tessere", origine: [858, 825] }],
  camera: [{ t: 0, zoom: 3.3, centro: [842, 830] }, { t: 0.95, zoom: 1, passo: "expo.out" }],
  scosse: [{ t: 3.37, forza: 20 }],
});
window.addEventListener("hf-seek", (e) => q.al(e.detail.time));   // e aspetta q.pronto prima di registrare la timeline
```

- **luce:** `niente` · `fuoco` · `riflesso` (scivola sulle tessere) · `stampa` (a scatti, colori fuori posto) · `nastro` (VHS)
- **passaggio:** `taglio` · `tessere` · `rullo` · `nastro` · `pennello`
- **onda:** 0 fermo, 1 nuoto, 2 forte. Va bene per pesci, bandiere, foglie, tende, fumo. Per una persona usa 0.

Esempio completo: `esempi/pesce-nei-secoli/` (`quadri/tutti.py` rifà tutte le immagini).

## `serranda/`: metallo vero, scritte che girano, uno sportello che si apre

```js
const s = Serranda(canvas, { L: 1080, A: 1920, passo: 96, vernice: "#0d3459", porta: { x: 190, y: 830, w: 700, h: 1244, r: 80 } });
s.scritta("chiuso", (c) => { c.fillStyle = "#fcfaf8"; c.font = '900 300px "Geist"'; c.fillText("CHIUSO", 90, 1000); });
s.disegna({ t, alza: 0, da: "chiuso", a: "dopo", giro: 0.4, porta: 0, traccia: 0, luce: 0, ora: 2, botto: 0.2 });
```

`alza` 0 chiusa e 1 su · `giro` passa da una scritta all'altra · `porta` apre lo sportello · `ora` 0 giorno, 1 tramonto, 2 notte, 3 alba ·
`botto` i secondi passati dal tonfo. Dove la serranda non c'è il canvas è trasparente, quindi sotto metti quello che vuoi. Per i numeri
nel tempo: `const alza = Serranda.chiavi([{ t: 0.34, v: 1 }, { t: 0.66, v: 0, passo: "power2.in" }])`.

Le scritte si disegnano **dopo** `document.fonts.load(...)`, altrimenti escono con il carattere sbagliato.

Esempio completo: `esempi/la-serranda/`.

## Scriverne uno nuovo

Se l'idea chiede una materia che non c'è (acqua, tessuto, neon, neve sul vetro), scrivila: un canvas, una funzione `disegna(t)` che
dipende solo dal secondo, `preserveDrawingBuffer: true` per WebGL. Mettila in `motori/NOME/` con un commento in testa come questi due:
così la usa anche chi viene dopo.
