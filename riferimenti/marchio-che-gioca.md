# Il marchio che gioca

[Originale](https://www.instagram.com/reel/DfDSGbLgV4r/) di luca_radez · 29,9 s · verticale

**In una riga:** una presentazione solo tipografica che sembra un programma di grafica vivo: cursore, guide, icone, una ruota di servizi, il biglietto in 3D.

## Che cosa succede

| Secondi | Scena |
|---|---|
| 0-1,5 | nel buio si disegnano le linee guida; il fondo diventa chiaro e il cursore scrive «ciao» dentro le guide |
| 1,5-4 | «sono» sale e lascia posto a nome e cognome, sottile più pesante |
| 4-5,5 | dal basso sale una **sagoma piena** di persona; sopra il cursore cancella e riscrive |
| 6-7,5 | due mestieri, ognuno con il suo fondo a tutto schermo, taglio netto |
| 7,5-9 | tutto si svuota, resta il nome minuscolo al centro |
| 9-14,5 | fondo pieno, cerchi sottili dietro. Una frase arriva a pezzi, una parola selezionata come in un programma; fra le parole scorrono **file di icone** di strumenti |
| 14,9-21 | l'ultima parola resta ferma a sinistra, accanto gira una **ruota di servizi** curva come un tamburo; quella al centro è piena, le altre sfumano. Si ferma e l'ultima si accende |
| 21,7-26 | il nome resta fermo al centro mentre il mondo cambia ogni 0,75 s: griglia di costruzione, biglietto 3D su un fondo, cerchi del logo, biglietto 3D in un altro colore, di nuovo griglia |
| 26-29,9 | fondo pieno, nome e qualifica, guide che si richiudono |

## Che cosa non si tocca
- Una sola famiglia di caratteri, contrasto fra sottile e pesante nella stessa riga.
- Colori piatti a tutto schermo, uno per capitolo.
- **Il nome fermo mentre cambia tutto il resto**: è il momento forte, si usa una volta.
- La ruota: una parola ferma a sinistra che si completa con ognuna di quelle che girano.
- Piccole scritte tecniche agli angoli, linee sottilissime.

## Con i nostri colori
Capitoli crema, lime pieno, grigio azzurro, bianco. Cursore e selezione lime. Le parti nere dell'originale diventano crema con guide blu. Biglietto blu con cerchi lime
su fondo chiaro, poi lime con cerchi blu. Font Geist, 300 e 750.

## Per che cosa
Chi siamo, il team, il metodo, tutti i servizi in modo ordinato, presentazione di un marchio. Regge una voce che racconta per 30-45 s.
**No:** un problema urgente, una demo passo passo, video sotto i 15 s.

**Esempio.** «Ciao» → «siamo Officina AI» → tre sagome piene del team → «un solo team» → «per il tuo e-commerce facciamo» fermo a sinistra e la ruota: sito, schede prodotto,
Facebook Ads, email, assistenza clienti, gestionale → il logo fermo mentre cambiano telefono, pacco, biglietto, schermata → invito finale.

## Come si costruisce
Scene CSS con una linea del tempo sola. Ruota: ogni voce su `rotateX(i·18deg) translateZ(R)`, opacità legata all'angolo, si ferma con un piccolo scatto.
Biglietto: CSS 3D o Three.js con ombra vera. Sagome: tracciati propri, senza volti. Le scritte agli angoli sono decorazione: niente informazioni che servono, e dentro l'area sicura.

**Suono:** tasti per il cursore, scatti della ruota (`volte` e `ogni`), un colpo a ogni cambio di mondo.
