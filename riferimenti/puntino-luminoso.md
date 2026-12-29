# Il puntino luminoso

[Originale](https://www.instagram.com/reel/Df2QgJXqwOx/) di motion.by.ana · 11,3 s · verticale

**In una riga:** quasi niente sullo schermo, e un solo punto di luce che scrive, si trasforma e porta da una scena all'altra.

## Che cosa succede

| Secondi | Scena |
|---|---|
| 0-2 | fondo sfumato con un alone in un angolo. Il punto fa da cursore e scrive una domanda piccolissima al centro; la spazza via con una sfocatura e scrive la risposta |
| 2-4 | il punto si allarga, diventa anello, gira dentro un cerchio di luce, lo stira e schizza fuori dall'alto |
| 4,2-6 | schermo diviso da una curva morbida che regge una sfera. Sopra, una pillola con un servizio: il testo scorre e cambia quattro volte, sfocandosi |
| 6,2-7,6 | la camera cade nel bianco. Una frase minuscola arriva parola per parola |
| 7,6-8 | le lettere si stringono, quattro linee sottili disegnano la gabbia di costruzione attorno a parole più grandi |
| 8,1-10 | il fondo si inverte di colpo, due volte |
| 10,1-11,3 | la luce scrive la firma |

## Che cosa non si tocca
- Vuoto: il testo occupa meno di un terzo della larghezza nelle scene piccole. Il salto di grandezza arriva una volta sola.
- **Un oggetto solo** fa tutti i passaggi. Niente dissolvenze, niente tagli senza il punto.
- Accelerazioni forti: parte piano, schizza, si ferma morbido. Sfocatura solo mentre corre.

## Con i nostri colori
Fondo crema con alone lime in un angolo, punto lime con bordo blu, scritte blu. L'inversione è crema ↔ lime pieno. Linee di costruzione blu sottili.

## Per che cosa
Una promessa sola, studi e professionisti, «da sito fai da te a sito professionale», elenco di massimo quattro servizi.
**No:** storie lunghe, sconti, elenchi di problemi, tono arrabbiato.

**Esempio.** «Hai uno studio e il sito non ti somiglia?» → via → «Lo rifacciamo noi.» → pillola: testi, foto, prenotazioni, Google → «da un sito
qualunque» → la gabbia costruisce «al **tuo** studio» → invito finale scritto dal punto.

## Come si costruisce
Una pagina sola, un elemento `punto` con una linea del tempo unica. Scrittura: maschera che segue la x del punto. Anello: cerchio SVG con
`stroke-dashoffset`. Onda: tracciato SVG. Scritte piccole sì, ma mai sotto 44 px su 1080: l'originale è più piccolo, sul telefono non si legge.

Il motore [`pulito`](../motori/LEGGIMI.md) ha già scia, `penna`, `luce` e curve. Non deve diventare la palla che rimbalza di `esempi/il-punto`: qui il punto
**scivola e scrive**, non salta.

**Suono:** un soffio quando il punto corre, un tic quando scrive.
