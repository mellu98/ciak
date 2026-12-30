# La musica di sottofondo

Un sottofondo fatto bene non si nota: tiene il passo, riempie le pause e lascia la voce davanti. Ciak lo chiede a Suno passando da
[kie.ai](https://kie.ai), oppure mette sotto un brano che hai già. La parte che costa è solo la generazione.

## In quattro passi

1. **La chiave, una volta sola.** La persona la crea su kie.ai/api-key e la scrive lei, mai in chat, nel file `Ciak/chiavi.env` della sua
   cartella utente: `KIE_API_KEY=...`. Non va mai in un progetto né in questa skill, che è pubblica.
2. **`musica.json`** nel progetto (sotto c'è come si scrive).
3. `ciak.py musica CARTELLA` dice quanto costa e non spende. Dopo il sì della persona: `ciak.py musica CARTELLA --si`. Arrivano due brani in
   `assets/musica/`. Se la linea cade mentre aspetti, rilancia: riprende la richiesta già pagata.
4. `ciak.py musica CARTELLA --usa 1` (oppure `2`, oppure `--usa brano.mp3`) crea `assets/musica.wav`, lungo quanto il video. È gratis:
   provali tutti e due. Poi metti nella pagina la riga `<audio>` che ti stampa ed esporta.

`--usa` cerca il pezzo di brano con più colpi sui tagli (ti dice quanti ne ha centrati: di rado sono tutti), toglie un po' di medi dove sta la voce, abbassa la musica quando
qualcuno parla, la rialza nelle pause e chiude in dissolvenza.

## musica.json

```json
{"stile": "Premium minimal underscore: warm muted electric piano chords, soft plucked synth pulse, deep round sub bass, dry finger snaps. Confident, friendly, clean and spacious mix, no lead melody",
 "senza": "vocals, choir, ukulele, whistling, corporate claps, big drops, risers, long intro",
 "voce": "assets/voce.wav", "sotto": 15, "colpi": [0.86, 2.42, 7.14, 9.12]}
```

| Voce | Che cosa vuol dire |
|---|---|
| `stile` | in inglese: genere, tre o quattro strumenti, atmosfera, tipo di mix. Mai nomi di artisti o di canzoni |
| `senza` | che cosa non vuoi. Vuoto: niente voci, melodia in primo piano, salite, introduzioni lunghe |
| `colpi` | i secondi dei tagli importanti. Da qui vengono i battiti al minuto e il punto di partenza |
| `bpm` | solo se vuoi deciderli tu. Con la griglia di `pulito.md`: 120 |
| `voce` | la pista di chi parla, se c'è |
| `sotto` | quanti decibel la musica sta sotto la voce: 15 va bene quasi sempre, 18 se la voce è debole |
| `risale` | quanti decibel riprende nelle pause: 6 |

## Che cosa chiedere

- **Pochi strumenti e suoni corti.** Archi lunghi e pad pieni impastano la voce.
- **Niente melodia in primo piano:** litiga con chi parla.
- **Deve partire subito.** Un video di quindici secondi non ha tempo per un'introduzione.
- **Lo stile segue l'idea del video,** non «musica da pubblicità»: ukulele, fischi e battiti di mani sono il suono di tutti gli altri.

## Prima di consegnare

- Ascolta con il telefono, a volume basso: se perdi una parola, alza `sotto` e rilancia `--usa`.
- Togli gli effetti lunghi (`botta`, `rintocco`) da sotto le parole importanti, soprattutto l'indirizzo del sito.
- Claude non sente la musica: misura volume e tempo. Se è bella lo decide una persona.

## I diritti

Letti il 30 dicembre 2026. Possono cambiare, e questo non è un parere legale.

- I [termini di Suno](https://suno.com/terms) ammettono l'uso commerciale solo per i brani **scaricati da un canale approvato da Suno**,
  entro i limiti del piano.
- [kie.ai](https://kie.ai/terms-of-use) scrive di non essere affiliata ai produttori dei modelli, e nei suoi termini non dice chi ha i
  diritti sui brani. Quindi **non possiamo garantire** che un brano fatto da qui sia in regola per un annuncio a pagamento.
- Per provini e bozze va bene. Prima di pubblicare un annuncio: chiedi conferma scritta a kie.ai, oppure rifai il brano con lo stesso `stile`
  da un piano a pagamento di Suno, o prendine uno da una libreria con licenza commerciale. Poi `--usa brano.mp3`: il resto non cambia.
- Il brano può somigliare a quello di qualcun altro, e Suno non garantisce che sia protetto dal diritto d'autore.
