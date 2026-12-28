# Annunci e video organici

## Che differenza c'è

| | Annuncio a pagamento | Organico |
|---|---|---|
| Chi guarda | uno che non ti conosce e sta scorrendo | uno che forse ti segue |
| Lunghezza | 9-15 secondi | 12-40 secondi |
| Il primo secondo | il **suo** problema o una cosa mai vista | una curiosità, una domanda, un pezzo di storia |
| Il prodotto | si vede subito, entro 3 secondi | può arrivare dopo |
| Alla fine | una frase, un'azione, l'indirizzo | un motivo per salvarlo o commentare |
| Quanti | una idea in 3 aperture diverse | uno, fatto bene |

## Il filo del racconto

| Filo | Tappe | Quando |
|---|---|---|
| **Gancio e premio** | gancio · contesto · sale · premio | organico, curiosità |
| **Problema, peggio, soluzione** | il fastidio · quanto costa davvero · come si risolve · che cosa fare | annunci su un guaio che la gente conosce |
| **Prima, dopo, il ponte** | com'è adesso · come potrebbe essere · che cosa sta in mezzo | siti rifatti, gestionali |
| **Come funziona** | gancio · i passaggi, uno per volta · che cosa cambia | automazioni, app |
| **La linea del tempo** | inizio · momenti chiave · oggi | mestieri, storia di un negozio |
| **Giù e poi su** | tutto bene · la caduta · il fondo · la risalita | casi veri, con il permesso del cliente |

Un filo dice **in che ordine** succedono le cose; l'ossatura di [`idee.md`](idee.md) dice **che cosa** si vede. Servono tutti e due.

## Ganci che funzionano per un negozio

- La scena di ogni giorno vista per la prima volta: la serranda, lo scontrino, il telefono che squilla mentre servi.
- La domanda che si fa da solo: «Chi risponde quando sei al banco?»
- L'oggetto fuori posto: un pesce in una grotta, un sito dentro una saracinesca.
- La frase che si contraddice: «Il negozio chiude. Il sito no.»
- Il numero vero, con la sua fonte. Se non hai la fonte, non hai il numero.

Mai: «Lo sapevi che», «Stai perdendo clienti», «Ecco 3 motivi», «Se hai un'attività guarda qui».

## Tre aperture, un video solo

Per le campagne si prova il **gancio**, non tutto il video. Le parole da provare sono variabili (`data-var-text`), quindi si
esportano insieme:

```json
[
  {"gancio": "Il negozio chiude."},
  {"gancio": "Sono le 23. Chi risponde?"},
  {"gancio": "Stanotte qualcuno ti cerca."}
]
```

`python strumenti/ciak.py esporta CARTELLA --varianti varianti.json`

Se cambia solo una parola non è una variante. Se vuoi sapere quale idea funziona, servono **due idee diverse**, cioè due video.

## Prima di pubblicare

- Leggibile **senza audio** e su uno schermo piccolo.
- Parole importanti nella zona libera: fra 288 e 1248 px in altezza, fra 120 e 888 px in larghezza.
- Un solo messaggio e una sola azione.
- Volti, voci o scene realistiche fatte con l'AI vanno dichiarati con l'etichetta della piattaforma. I video disegnati come
  questi di solito no, ma le regole cambiano: controlla quelle in vigore quando pubblichi.
- La musica la sceglie una persona, con i diritti giusti: per un annuncio serve la libreria commerciale, non la canzone del momento.
