# Non è una presentazione

Il difetto numero uno dei video fatti con l'AI: sembrano diapositive che si muovono. Questi sono i segnali, e il rimedio. Nello stile
pulito tre righe si capovolgono: sono scritte in [`pulito.md`](pulito.md).

| Se vedi questo | Fai così |
|---|---|
| Titoletto, titolo, spiegazione e bollini nella stessa scena | una frase sotto le 6 parole e **un** oggetto |
| Tre schede in fila con le icone | un modo dal menu «Mostrare» in [`scelte.md`](scelte.md) |
| Ogni cosa entra sfumando dal basso | la porta d'ingresso la decide il senso: cade, si incolla, si scrive, si gira |
| Tutto si ferma dopo essere entrato | il fondo vive: luce che gira, materia che respira, soggetto che si muove |
| Ogni taglio ha lo stesso effetto | 3-4 passaggi diversi, ognuno con la sua causa |
| Titoli tutti maiuscoli, al centro, enormi | cambia misura e posto; il maiuscolo una volta sola |
| Fondo scuro con particelle, riflessi e bagliori viola | è il vestito di tutti: scegline un altro da [`aspetto.md`](aspetto.md) |
| Schermata ferma che si ingrandisce piano | ricostruisci l'interfaccia e **usala** |
| Le cose veloci sono nitide in ogni fotogramma | manca la scia: `data-motion-blur="on"` sul root, `Pulito.scia` per i canvas |
| Rimbalzi su bottoni e schede | arrivo deciso e fermo; il rimbalzo solo agli oggetti buffi |
| La parola importante arriva per ultima | prima la frase, poi l'oggetto, poi i dettagli |
| Scene separate senza niente in comune | un oggetto, un luogo o una frase che attraversa tutto |

## Quattro domande su ogni fotogramma

1. Potrebbe stare in una presentazione aziendale così com'è? **Allora rifallo.**
2. In un quinto di secondo so dove guardare?
3. Se tolgo le parole, resta qualcosa da guardare?
4. Se tolgo l'audio, si capisce lo stesso?

## Tempi

- Primo movimento entro **mezzo secondo**, primo colpo di scena entro **2 secondi**.
- Una scena dura **1,5-3 secondi**. Una frase resta mezzo secondo più 0,3 secondi a parola.
- Entrate lente e decise (0,3-0,7 s, `expo.out`), uscite veloci (metà del tempo, `power3.in`).
- Una scritta arrivata sta **ferma**: si muove il mondo intorno, non lei.
- Mai due scene di fila con la stessa misura, lo stesso posto e la stessa entrata del testo.

Controllo automatico: `ciak.py controlla CARTELLA` misura fotogramma iniziale, tratti fermi, ritmo, lampeggi e volume. Il resto
va guardato. Tabella completa: [`originali/anti-ppt.md`](originali/anti-ppt.md).
