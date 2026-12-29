# Il pendolo

[Originale](https://www.instagram.com/reel/DfFEMw3BPui/) di the.lazystudio · 16 s · verticale

**In una riga:** una pallina appesa a un filo oscilla e, passando, cancella ogni domanda e scrive sempre la stessa risposta.

## Che cosa succede

| Secondi | Scena |
|---|---|
| 0 | pallina a sinistra. Al centro la domanda, grigia, su due righe: «serve un logo?» |
| 0-1,2 | la pallina va a destra: dove passa, la domanda sparisce e compare la risposta, grande e piena. Alla fine **la pallina è il punto** della risposta |
| 1,2-2,4 | torna a sinistra: cancella la risposta e scopre la domanda nuova |
| 2,4-12 | si ripete ogni 2,4 s: cinque servizi, poi «serve tutto?» |
| 12-13,2 | l'ultima passata non scrive la solita risposta ma l'invito a scrivere |
| 13,6-16 | il filo sparisce, la pallina resta come punto, invito e firma crescono piano |

La firma piccola sta ferma sotto per tutto il video.

## Che cosa non si tocca
- **Un'inquadratura sola**, nessun taglio, nessun altro elemento.
- La risposta è sempre identica, corta, una parola o due. La ripetizione è la battuta.
- Il confine fra le due scritte è esattamente il filo, inclinato con lui.
- Oscillazione vera: veloce al centro, si ferma ai lati. Il ritmo non cambia mai, fino alla rottura finale.
- L'ultima domanda le riassume tutte e l'ultima risposta è diversa.

## Con i nostri colori
Fondo crema, domanda grigio testo `#475569`, risposta blu pesante, pallina lime con bordo blu, filo blu sottile. Logo fermo in basso.

## Per che cosa
Tutti i nostri servizi in un video, dubbi con risposta, «un solo team». È il più facile da rifare e il più chiaro senza audio.
**No:** spiegare come funziona una cosa, mostrare schermate, emozioni.

**Esempio.** «Hai un e-commerce e fai tutto da solo?» all'inizio, poi: «Il sito?» **Fatto.** «Le pubblicità?» **Fatto.** «Le email?» **Fatto.** «I messaggi dei
clienti?» **Fatto.** «Tutto insieme?» → «Un solo team.» → invito finale.

## Come si costruisce
Angolo `A·cos(2π·t/2,4)`, perno sopra il bordo alto. Due scritte sovrapposte, ciascuna con un `clip-path` a poligono che ha come lato la retta del filo.
Il testo della domanda cambia quando la pallina è a destra e la domanda è tutta coperta. Al finale la pallina rallenta e si ferma sul punto.
Con la voce: la domanda si dice mentre la pallina è a sinistra, la risposta all'arrivo a destra. Se non ci sta, il periodo diventa 2,8 s per **tutto** il video.

Dal motore [`pulito`](../motori/LEGGIMI.md) usa `scia` e `goccia`: la sfocatura vera è quello che rende bella l'oscillazione.

**Suono:** un soffio a ogni passata, un tocco quando la pallina diventa il punto.
