# Ciak: come si usa

Ciak insegna a Claude a fare video **che non sembrano fatti con l'AI**. Tu racconti che cosa ti serve, lui propone tre idee, ti fa vedere
i fotogrammi, e quando scegli monta il video e ti dà l'MP4. Non ci sono crediti da pagare, tranne se gli chiedi di
comporre la musica: pochi centesimi, e prima te lo dice.

## Installarlo (una volta sola)

1. Apri Claude Code e scrivi:

   > Installa la skill da github.com/mellu98/ciak nella mia cartella .claude/skills/ciak.

2. Chiudi e riapri Claude Code.
3. Scrivi: **«Usa ciak e controlla se il mio computer è pronto»**. Se manca qualcosa ti dice che cosa installare.

**Per aggiornarla**, quando c'è una versione nuova: «Usa ciak e aggiornati».

**Se invece hai ricevuto `ciak.zip`:** aprilo, metti la cartella `ciak` in uno di questi due posti e riparti dal punto 2. Una copia
installata così non si aggiorna.

- Mac: `~/.claude/skills/ciak`
- Windows: `C:\Users\IL-TUO-NOME\.claude\skills\ciak`

Hyperframes ti serve, e ce l'hai già. Lemo-Opuscar resta utile quando vuoi proprio uno dei suoi stili.

## Che cosa chiedere

Copia, incolla, cambia le parole:

> Usa ciak. Mi serve un annuncio di 12 secondi per i siti web. Parla a chi ha un negozio e pensa di non averne bisogno. Fammi vedere tre idee.

> Usa ciak. Un annuncio **pulito** per i negozi online: un oggetto solo che attraversa tutto il video, e si deve vedere qualcuno che compra.

> Usa ciak. Un annuncio pulito per i negozi online con un prodotto **in 3D**: una bottiglia d'olio che gira, e qualcuno che la compra dal telefono.

> Usa ciak. Un reel organico sulle automazioni: il messaggio che arriva mentre sei al bancone. Stile dipinto, scegli tu quale.

> Usa ciak. Prendi il video della serranda e fammi tre aperture diverse per le ads.

> Usa ciak. Questo video sembra una presentazione: dimmi perché e rifallo. (trascina il file)

> Usa ciak. Fammi vedere gli stili che vanno bene per un ristorante.

> Usa ciak. Fai una musica di sottofondo per questo video, che stia bassa sotto la voce.

> Usa ciak. Apri la revisione: voglio lasciarti le note sul video.

Il trucco è dirgli **a chi parla** e **che cosa deve pensare chi guarda**. Sullo stile basta una parola: **pulito** (fondo pieno, un oggetto,
pochi colori) oppure **dipinto**. Se non la dici sceglie lui.

## Che cosa succede dopo

| Passo | Che cosa vedi tu | Quanto ci mette |
|---|---|---|
| 1. Tre idee | tre righe, con quella consigliata | un paio di minuti |
| 2. Provini | un foglio con 4-6 fotogrammi | pochi minuti |
| 3. **Scegli tu** | dici quale ti piace e che cosa cambieresti | |
| 4. Video | l'MP4 con gli effetti sonori | di solito da 10 a 30 minuti; un'ora o poco più se c'è da costruire qualcosa da zero, come un prodotto in 3D |
| 5. **Le tue note** | clicchi sul video dove vuoi cambiare e scrivi che cosa | |
| 6. Musica | gliela fai comporre («fai una musica di sottofondo») e scegli fra due brani, oppure gli dai la tua: «metti questa sotto». I video puliti vanno a **120 battiti al minuto** | un paio di minuti |

## Correggere un video cliccandoci sopra

Scrivi **«Usa ciak. Apri la revisione»**. Si apre una pagina nel browser, che vedi solo tu dal tuo computer.

![La pagina di revisione](esempi/revisione.jpg)

1. Ferma il video e clicca sul punto da cambiare.
2. Scrivi che cosa cambieresti e premi Invio. Puoi lasciare quante note vuoi.
3. Premi il bottone verde: Claude riceve le note con il secondo esatto e la foto del punto.

Quando ha corretto riapre la pagina: le note sistemate sono barrate, e con «Confronta con» vedi la versione nuova accanto a quella di prima.
Se il video ti piace già, premi «Va bene così».

## La musica fatta da Suno

Serve un conto su [kie.ai](https://kie.ai) con qualche credito: due brani costano circa 6 centesimi di dollaro. Una volta sola:

1. Crea la chiave su kie.ai/api-key.
2. Nella tua cartella utente apri la cartella `Ciak` (se non c'è, creala) e dentro crea il file `chiavi.env` con questa riga:
   `KIE_API_KEY=la-tua-chiave`. Non incollarla in chat e non mandarla a nessuno.
3. Scrivi: **«Usa ciak. Fai una musica di sottofondo per questo video»**. Ti dice quanto costa e aspetta il tuo sì.

**Se il video è un annuncio a pagamento**, prima leggi «I diritti» in [`regia/musica.md`](regia/musica.md): non è garantito che un brano fatto
così si possa usare in pubblicità.

## Due cose che fa da solo

- **Il registro.** Si ricorda ogni video finito e blocca quelli troppo simili. Così il quinto non è il primo con un altro colore. Sta in
  `Ciak/registro.json`, nella tua cartella utente: non cancellarlo.
- **Il giudice.** Misura il video: parte subito? ci sono tratti fermi? lampeggia troppo? si sente? Quello che non può sapere è se è bello.
  Quello lo dici tu.

## Prima di pubblicare

- Guardalo **sul telefono e senza audio**. Se non si capisce, torna indietro.
- Per un annuncio usa musica con licenza commerciale. Quella fatta da Suno va verificata: [`regia/musica.md`](regia/musica.md).
- Leggi [`officina/marchio.md`](officina/marchio.md): c'è scritto che cosa Officina non promette mai.

## Gli esempi

In `esempi/video/` ci sono quattro video con idee lontanissime: **Il cartellino** (un annuncio, con oggetti in 3D), **Il punto** (pulito),
**La serranda** (metallo vero) e **Il pesce nei secoli** (dipinto). Servono a far capire il livello. Non copiarli: il registro li conosce già e
ti ferma.

## Se qualcosa non va

| Succede | Prova |
|---|---|
| Non trova la skill | la cartella deve chiamarsi `ciak` e dentro ci deve essere `SKILL.md`; poi riapri Claude Code |
| «Manca numpy» o «manca ffmpeg» | «Usa ciak, fai il controllo e installa quello che manca» |
| Il video è bello ma uguale a uno vecchio | «Lancia il registro e cambia idea, non i colori» |
| «Manca la chiave di kie.ai» | segui «La musica fatta da Suno» qui sopra |
| La musica copre la voce | «Abbassa la musica sotto la voce» |
| Troppe parole sullo schermo | «Togli metà delle parole e falle vedere» |
| Hai paura che i bottoni di Instagram coprano le scritte | «Fammi vedere i provini con la zona» |
| Sembra a scatti, o finto quando si muove | «Controlla che la scia sia accesa e che le cose rallentino in cima al salto» |
| Un video con oggetti in 3D ci mette tanto a esportare | è normale se il computer non ha la scheda grafica: lascialo finire. Il video esce uguale |
| Hai mandato le note e Claude non risponde | «Rileggi le note della revisione» |
