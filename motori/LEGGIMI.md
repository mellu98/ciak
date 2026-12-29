# I motori

Cinque pezzi di codice che Hyperframes da solo non ha. Si copiano nel progetto (`ciak.py motore NOME CARTELLA`) e si pilotano con il
secondo del video: stesso secondo, stesso fotogramma.

## `pulito/`: un oggetto solo, movimento perfetto

Le regole, le misure e i suoni sono in [`regia/pulito.md`](../regia/pulito.md): leggile prima. Qui c'è come si scrive.

```js
const { scia, palla, goccia, parola, cresce, dolce, tra } = Pulito, B = 0.5;            // B = un colpo: 120 battiti al minuto
document.fonts.load('750 236px "Geist"').then(() => {
  const uno = parola("Vendi", { tocca: 2 }), due = parola("dormendo", { tocca: 3, corpo: 160, spazio: 66 });      // spazio: il posto per il punto
  const attore = palla([{ t: 0, x: 540, y: 800 }, { t: B, ...uno.tocco, alto: 250 }, { t: 2 * B, ...due.tocco, alto: 255 }, { t: 3 * B, x: due.fine + 38, y: 936, alto: 300, corre: [0, 0.78] }]);   // l'oggetto diventa il punto finale
  const film = scia(tela, { L: 1080, A: 1920 }, (c, t, fermo) => {
    const n = Math.min(2, Math.floor(fermo / B));                                       // «fermo», non «t»: i cambi netti non si sfocano
    c.fillStyle = ["#fcfaf8", "#061d33", "#adff00"][n]; c.fillRect(0, 0, 1080, 1920);
    if (n) [uno, due][n - 1].disegna(c, t, { da: n * B, colore: n === 1 ? "#fcfaf8" : "#061d33" });
    goccia(c, t, attore, { r: cresce(430, 24, dolce(tra(t, 0, 0.44), 1.3)), colore: n === 1 ? "#adff00" : "#061d33" });
  });
  window.addEventListener("hf-seek", (e) => film.al(e.detail.time)); film.al(0);        // poi registra la timeline
});
```

| Pezzo | Che cosa fa |
|---|---|
| `scia` | la media di 28 istanti per fotogramma: la sfocatura vera di una cinepresa |
| `palla` + `goccia` | l'attore che tocca ogni punto al secondo giusto, si schiaccia, resta appeso in cima |
| `cubo`, `ombra` | lo stesso attore, ma cubo: `cubo(c, { ...attore.dove(t), lato: 180, colore, giro: attore.giro(t), schiaccia: attore.schiaccia(t) })`. In `parola` metti `r` uguale a mezzo lato, così ci si appoggia sopra |
| `parola`, `scrivi` | la parola che nasce dal colpo e trema (`via` la fa cadere a pezzi) · l'etichetta con le lettere che saltano fuori |
| `penna` | una linea sola che disegna, vola, si riavvolge |
| `cursore`, `scoppio`, `batte` | la freccia che preme, lo schizzo del clic, l'impulso su un secondo preciso |
| `marchio` | il logo di Officina con le misure ufficiali: `marchio(c, { x: 540, y: 700, lato: 370, anello: tra(t, 10, 10.4) })`. Non ridisegnarlo |
| `luce` | il fondo con una luce morbida, senza gli anelli che lascia la compressione. Si prepara una volta sola, fuori dal disegno |
| `chiavi` | camera e misure che cambiano nel tempo |
| `molla`, `trema`, `dolce`, `arriva`, `cresce` | le curve: per ingrandire usa sempre `cresce` |

**Con una finestra vera in mezzo** (annunci): tre strati nella pagina, comandati dagli stessi secondi.

```html
<canvas id="sotto" …></canvas>                                    <!-- fondo e parole -->
<div id="finestra" class="clip" …>il sito, il bottone, gli ordini</div>      <!-- HTML vero, mosso da GSAP: la scia la mette data-motion-blur="on" -->
<canvas id="sopra" data-layout-allow-occlusion …></canvas>        <!-- oggetto, cursore, schizzi: trasparente. L'attributo dice al controllo che coprire i testi è voluto -->
```

```js
const sopra = Pulito.scia(tela2, { L, A, trasparente: true }, (c, t) => { cursore(c, { ...dito(t), premi: batte(t, 6.5) }); scoppio(c, t, { x, y, da: 6.5, colore }); });
```

**La scia anche agli altri motori:** falli disegnare su un canvas nascosto e passalo come `sorgente`, con 12 istanti invece di 28.

**Parole che cambiano fra una variante e l'altra:** dichiarale nella pagina come sempre, poi leggile prima di misurarle.

```js
const { gancio = "Vendi" } = window.__hyperframes?.getVariables?.() || {}, uno = parola(gancio, { tocca: 2 });
```

Trappole: le parole si misurano **dopo** `document.fonts.load`; dentro il canvas `data-motion-blur` non ha effetto; se una parola è lunga abbassa
`corpo`, non `stretta`; le parole di un canvas Hyperframes non le vede, quindi se finiscono sotto i bottoni delle app te lo dice solo
`provini --zona`.

Esempio completo: `esempi/il-punto/`.

## `spazio/`: oggetti veri, in tre dimensioni

Un cartellino, un telefono, il prodotto del cliente: hanno spessore, luce e peso, e girano davvero. Si usa **insieme a `pulito`**: lui fa il
fondo e le parole su un canvas, `spazio` gli oggetti su un secondo canvas trasparente, sopra. `ciak.py motore spazio CARTELLA` copia tutto
quello che serve, libreria 3D compresa.

```html
<canvas id="sotto" width="1080" height="1920" style="position:absolute"></canvas>      <!-- il fondo e le parole -->
<canvas id="mezzo" width="1080" height="1920" style="position:absolute" data-layout-allow-overflow></canvas>      <!-- gli oggetti. L'attributo dice al controllo che possono uscire dallo schermo -->
<script type="module">
  import { Studio, Appeso, scritta, inDue, mezzoGiro } from "./assets/spazio.js";
  const { scia, trema } = Pulito, B = 0.5, L = 1080, A = 1920; let film = null;
  window.addEventListener("hf-seek", (e) => film && film(e.detail.time));
  const pronto = document.fonts.load('750 186px "Geist"').then(() => {
    const s = Studio(document.getElementById("mezzo"), { L, A }), cartellino = Appeso(s.scena), G = 3 * B;       // G = quando gira: a 1,5 secondi
    cartellino.u.uSegnoA.value = scritta(inDue("Quanto costa?")); cartellino.u.uSegnoB.value = scritta(["34 €"], { max: 262 });      // davanti e dietro
    const posa = (t) => cartellino.posa({ y: -60, ry: Math.PI * mezzoGiro(t, G), pizzico: 10 * trema(t - G, 11, 6) });
    const sotto = scia(document.getElementById("sotto"), { L, A }, (c, t, fermo) => { c.fillStyle = fermo < G ? "#061d33" : "#fcfaf8"; c.fillRect(0, 0, L, A); });      // in G è di taglio: il fondo cambia lì
    film = (t) => { sotto.al(t); s.al(t, posa); }; film(0);
    const tl = gsap.timeline({ paused: true }); tl.to({}, { duration: 4 }, 0);                                  // 4 = quanto dura il video
    window.__timelines = window.__timelines || {}; window.__timelines["main"] = tl;
  });
  window.__hf = window.__hf || {}; (window.__hf.buildReady = window.__hf.buildReady || {})["film"] = pronto;
</script>
```

| Pezzo | Che cosa fa |
|---|---|
| `Studio` | scena, camera e scia. `s.al(t, posa)`: tu dici dove sta ogni cosa in quell'istante, quanti istanti servono lo misura lui |
| `Appeso` | il cartellino con spago, cappio e ombra. `posa` lo muove; `forma({ telefono: 0 })` → `1` lo trasforma in un telefono |
| `Telefono`, `schermo` | un telefono acceso con dentro la tua pagina, che può cambiare: vedi sotto |
| `Mano` | una mano che tocca. Lo zero è la punta dell'indice, quindi la metti dove deve premere |
| `Scoppio` | la festa di un acquisto: pezzetti che scappano da dietro all'oggetto |
| `tornito`, `sfaccettato`, `spesso` | i prodotti: un profilo di punti diventa una bottiglia, una caffettiera, un fumetto |
| `Lucido`, `Argilla` | di che cosa sono fatti: smalto, plastica e metallo, oppure carta, legno e pelle |
| `scritta`, `inDue`, `stampa` | quello che c'è stampato sopra |
| `scatto`, `quando`, `mezzoGiro` | come si muove una cosa che pesa: lo strappo, il rimbalzo, il giro che è di taglio al secondo giusto |
| `fotografa` | la foto di un oggetto fermo, da mettere dentro una pagina |

**Un telefono con la tua pagina, e un prodotto accanto:**

```js
import * as THREE from "./assets/three/three.module.min.js";      // così, non da un altro indirizzo: è la stessa copia che usa il motore
import { Studio, Telefono, Mano, schermo, tornito, spesso, Lucido, Argilla } from "./assets/spazio.js";

const pagina = schermo((c, s) => { c.fillStyle = "#fffdfa"; c.fillRect(0, 0, 700, 1400); c.fillStyle = "#061d33"; c.font = '780 112px "Geist"'; c.fillText(s.ordini + " ordini", 60, 400); });      // 700 × 1400
const telefono = Telefono(pagina), mano = Mano(), vasetto = new THREE.Mesh(tornito([[0, 0], [0, 84], [10, 94], [170, 94], [190, 74], [196, 74], [198, 86], [236, 86], [240, 78], [240, 0]]), Lucido({ colore: "#e8432e" }));
const fumetto = new THREE.Mesh(spesso([[-150, -70], [-60, -70, 0], [-90, -130, 8], [20, -70, 0], [150, -70], [150, 80], [-150, 80]], { raggio: 60, spessore: 40, smusso: 10 }), Argilla("#adff00"));      // [x, y, raggio dell'angolo]
s.scena.add(telefono.gruppo, mano.gruppo, vasetto, fumetto); pagina.disegna({ ordini: 3 });      // richiamala ogni volta che cambia qualcosa
```

Trappole: lo zero è **al centro dello schermo** e y va in su, al contrario del canvas; ogni oggetto parte lì, quindi dagli un posto con
`position.set(x, y, z)`. Se un oggetto resta fermo ma il disegno dentro corre, dillo tu: `s.al(t, posa, s.quanti(t, posa, { altro: 60 }))`,
in pixel per fotogramma. Un oggetto grande che gira e cambia colore lampeggia: leggi i limiti in [`regia/pulito.md`](../regia/pulito.md).

Tempi, misurati su un Mac M5: 15 secondi di video si esportano in **mezzo minuto** con la scheda grafica, in **10 minuti e mezzo** senza. Il
video esce uguale, ma su un computer così prova con `provini` ed esporta solo alla fine.

Esempio completo: `esempi/il-cartellino/` (`assets/bottega.js` è la vetrina: caffettiera, tazzina, sacchetto e pagina del negozio).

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
dipende solo dal secondo, `preserveDrawingBuffer: true` per WebGL. Mettila in `motori/NOME/` con un commento in testa come gli altri:
così la usa anche chi viene dopo.
