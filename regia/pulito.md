# Pulito: un oggetto solo che fa tutto

Un fondo pieno, un oggetto, una parola alla volta, movimento perfetto. È l'opposto dei quadri dipinti: qui lo spettacolo è **come si
muove** quella cosa sola. Il motore è [`motori/pulito`](../motori/LEGGIMI.md); se l'oggetto deve girare davvero, con spessore e luce, ci si aggiunge
`motori/spazio`.

**Quando sceglierlo:** il messaggio è una frase, un servizio o un marchio. Se è una storia, un mondo o un'epoca, meglio un dipinto.

## I due tagli

| | Solo l'oggetto | L'oggetto e il prodotto |
|---|---|---|
| Per | organico, marchio, una frase forte | **annunci**: siti, negozi online, gestionali, app |
| Che cosa si vede | parole e l'oggetto | l'oggetto porta in scena una finestra, il cursore **la usa**, il risultato si accumula |
| Filo | frase · che cosa facciamo · marchio | il fastidio in una frase · la cosa che funziona · il risultato · che cosa fare |
| Durata | 9-14 secondi | 12-18 secondi |
| Esempio finito | «Il punto», `esempi/il-punto/` | «Il cartellino», `esempi/il-cartellino/` |

Nel secondo taglio non bastano le icone: qualcuno tocca un bottone, il bottone risponde, arriva l'ordine. Numeri e nomi sono «di esempio».

## La ricetta

1. **Un protagonista dal primo all'ultimo fotogramma**, del colore del marchio. Alla fine diventa un pezzo del marchio: il punto dopo il
   nome, il punto del logo, il bottone da premere.
2. **Parte enorme**, quasi tutto lo schermo, e cade lontano da chi guarda fino alla sua misura. Così il primo fotogramma è già pieno.
3. **La prima parola nasce dove lui atterra.** Una parola, al massimo tre, per ogni colpo. Le vecchie spariscono di colpo, oppure
   salgono e diventano grigie.
4. **Il fondo cambia tutto insieme**, sul colpo: chiaro, scuro, colore. Mai una sfumatura fra due colori. Va bene una luce sola, morbida
   (`Pulito.luce`).
5. **La parola fa quello che dice.** «Vedi» si scopre da sotto, «scrivi» si batte da sola con il cursore, «disegni» ha intorno il riquadro
   con le maniglie, «si ferma» ferma davvero quello che scorre, «ordini» si mette in fila.
6. **Nessun taglio:** il cambio lo porta l'oggetto. Cresce e diventa lo sfondo, tira la camera, risucchia tutto, colpisce e fa cadere le
   lettere.
7. **Una pausa.** A metà del video un momento in cui si legge e basta: mezzo secondo più 0,3 a parola. L'oggetto intanto tiene il tempo.
8. **Alla fine tutto si stringe nel marchio** e resta fermo almeno 2 secondi.

## Le misure

| Cosa | Quanto |
|---|---|
| Schermo occupato da particolari | meno del 10% (`controlla` lo misura) |
| Colori | 2 o 3 in tutto, quelli del marchio |
| Oggetto | palla di raggio 24 px, cubo di lato 170-200 px, su 1080 |
| Parole | 200-240 px, peso 750; etichette 100 px; niente sotto i 70 px. Dentro una finestra ricostruita da 32 px in su, e quello che conta almeno 60 |
| Spazio fra le lettere | -0,036. Sotto si toccano («volta», «niente»). Per «Officina» in grande -0,024 |
| Lampeggi | al massimo 3 al secondo (un lampo è un'andata e ritorno fra chiaro e scuro): vedi sotto |
| Salto | alto 250 px, dura un colpo, **in cima rallenta** |
| Schiacciata | 36% quando tocca, 40% quando si carica prima di un salto grande |
| Scia | tutto il fotogramma (1/60 s), più 30 millesimi di strada piena dietro alla palla |
| Lettere | da 0,3 a 1 con una molla, partono dal punto toccato e corrono verso i bordi |
| Camera | si sposta in 0,46 s, parte e arriva piano |
| Esportazione | 60 fotogrammi al secondo |

## Il tempo: una griglia sola

Decidi il passo **prima** di scrivere i tempi. Il più comodo è **120 battiti al minuto: un colpo ogni 0,5 secondi**. Parole, clic, cambi di
fondo e atterraggi cadono tutti sulla griglia (0,5 · 1 · 1,5 …) o a metà (0,25). Così la musica arriva dopo ([`musica.md`](musica.md)), e
qualsiasi brano a 120 ci sta sotto senza rifare niente. Per un ritmo più nervoso: 150, un colpo ogni 0,4.

**Attento ai lampeggi.** Il limite è 3 al secondo, per chi soffre di epilessia. Il fondo che si ribalta ogni mezzo secondo ne fa 1, ogni
quarto di secondo 2. Se intanto un oggetto grande gira su se stesso e cambia colore diventano 3 e 6. Quindi quando acceleri: **fondo fermo**,
oggetto dello stesso colore davanti e dietro, e più piccolo di un quarto dello schermo. `controlla` lo misura, ma a video montato: decidilo
prima.

**Il vuoto prima del pieno:** subito prima di un cambio grande, un decimo di secondo di silenzio totale. In `suoni.json`:
`"silenzi": [[10.14, 10.22]]`.

## Il suono

| Si vede | Suono | Trucco |
|---|---|---|
| un rimbalzo | `pop-vero` più `rimbalzo` | il tono sale a ogni colpo: -5, -2, 0, 3, 7 |
| una cosa che passa | `fruscio-vero` | `lato` dalla parte da cui arriva |
| una linea che si disegna | `tratto` con `dura` uguale al gesto | |
| il cambio grande | `fruscio-grande` e `botta` | la botta piano: -13 |
| un clic | `clic-vero` | |
| un ordine, un messaggio | `avviso`, `pop-vero` | uno per ogni cosa che arriva |
| il marchio | `rintocco` | una volta sola in tutto il video |

## Protagonisti (non sempre un punto)

`palla` e `cubo` sono già nel motore. Altri che si disegnano in poche righe: il cursore del mouse · un bottone tondo · un foglio che si
piega · una chiave · un fumetto · uno scontrino che si allunga · un pacco · la barretta che lampeggia mentre scrivi. Piatti vanno bene così.
Se invece devono **girare davvero nello spazio**, con spessore e luce, c'è il motore `spazio`: cartellino, telefono e mano sono già pronti, e un
prodotto nasce da un profilo di punti.
Scegli quello che **appartiene al servizio**: lo scontrino per un negozio online, il fumetto per le automazioni, il cassetto per un
gestionale. Il punto che disegna icone è già di «Il punto», il cartellino che diventa telefono è di «Il cartellino»: il registro lo sa e ti
ferma.

**Il trucco più forte è la forma in comune.** Cerca un oggetto che abbia la stessa sagoma di quello che vendi: un cartellino del prezzo e un
telefono sono tutti e due un rettangolo con un foro in alto. Lo giri, ed è diventato il prodotto, senza tagli e senza spiegazioni: è così che
funziona «Il cartellino».

In `idea.json` scrivi lo stile come `"pulito: …"` con dentro il protagonista, e in `gesto` il suo modo di muoversi. Sono le due cose che
devono cambiare da un video all'altro, visto che fondo e colori restano quelli.

## Come si monta

- **Solo l'oggetto:** un canvas solo, tutto con il motore.
- **L'oggetto e il prodotto:** tre strati. Sotto il fondo; in mezzo la finestra in HTML, mossa da GSAP, che prende la scia da
  `data-motion-blur="on"`; sopra un secondo canvas trasparente (`Pulito.scia(…, { trasparente: true })`) con oggetto, cursore e
  schizzi. La finestra è ricostruita e usata, mai una schermata ferma. Gli stessi secondi comandano tutti e tre.
- **Un oggetto in 3D:** due canvas. Sotto il fondo e le parole, con `Pulito.scia`; sopra lo `Studio` di `spazio`. Il telefono con la pagina
  dentro è già un oggetto, quindi la finestra in HTML non serve. Il fondo si cambia nell'istante in cui l'oggetto è **di taglio**: nessuno vede
  il cambio, e la faccia nuova arriva già sul colore giusto.
- **Freccia o mano?** La freccia dice «computer», una mano dice «una persona che compra». Con la mano gli schizzi del clic partono da dietro la
  finestra, se no le sporcano il dito.
- **Il logo** non si ridisegna: in un canvas c'è `Pulito.marchio`, nella pagina `officina/logo.svg`.
- Un sito vero al posto della finestra ricostruita va benissimo: officina-ai.com è libero, quelli dei clienti solo con il loro permesso
  scritto.

## Qui non valgono

Tre regole di [`non-e-una-presentazione.md`](non-e-una-presentazione.md) in questo stile si capovolgono: il fondo può stare fermo, le scritte
possono essere enormi e al centro, il protagonista può rimbalzare. Tutto il resto vale, e in più:

| Se vedi questo | Fai così |
|---|---|
| L'oggetto passa sopra le lettere | alza il salto, oppure fallo cadere dritto (`corre: [0, 0.78]`) |
| Si muovono due cose insieme | una aspetta l'altra |
| Rimbalza tutto | rimbalza lui; le parole tremano, le finestre arrivano e stanno ferme |
| Ombre, grana, sfumature, cornici | via, tutte tranne un'ombra per terra |
| L'oggetto sparisce per due secondi | è lui che tiene insieme il video: trovagli un posto |
| Sembra lento | non accelerare i movimenti: togli le attese fra uno e l'altro |
| Sembra finto | manca la scia, oppure in cima al salto non rallenta |

## Da guardare prima di cominciare

Cinque reel misurati il 29/12/2026. Servono a capire il livello e il ritmo: si impara il metodo, non si copia la scena.

| Reel | Guarda |
|---|---|
| [Maxterz](https://www.instagram.com/p/DTADSdQDVQV/) | il punto che si allunga quando corre, un suono per ogni colpo, nessun taglio |
| [WebWork](https://www.instagram.com/reel/DhXzY_HuZZE/) | tutto a mezzo secondo esatto, chiaro e scuro che si alternano, la parola che fa quello che dice |
| [Muhammad Unse](https://www.instagram.com/p/Dhe_9XRgaVa/) | il cubo che porta in scena siti e negozi, il clic su «compra» e gli ordini che si accumulano |
| [Areeba](https://www.instagram.com/reel/Dhfk4wizy8n/) | testi piccoli e tanto vuoto, la scheda usata davvero |
| [HarMedia](https://www.instagram.com/p/DXY8bE0EXaw/) | il loro sito vero ripreso dal vivo, la camera che si allontana |
