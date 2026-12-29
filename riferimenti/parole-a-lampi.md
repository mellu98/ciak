# Parole a lampi

[Originale](https://www.instagram.com/reel/DbVHTDDxQNI/) di advibeup · 9,4 s · verticale

**In una riga:** solo parole, una per volta al centro, e a ogni parola fondo e scritta si scambiano il colore.

## Che cosa succede

| Secondi | Scena |
|---|---|
| 0-0,9 | «noi» piccolo, arriva sfocato e si mette a fuoco |
| 0,9-1,4 | fondo invertito: sotto si incastra «non» molto più grande, attaccato |
| 1,4-2,5 | «solo» entra sfocato da sinistra, poi si incastra la parola grande che riempie la larghezza |
| 2,6-3 | «noi» torna, grande, e cresce |
| 3,1-3,4 | uno scarabocchio d'inchiostro si distende e diventa «creiamo» |
| 3,5-8 | dodici parole, una ogni 0,35-0,45 s, sempre al centro. Ognuna arriva un po' più grande e si assesta |
| 8-9,4 | «ripeti» si scrive a sillabe mentre il fondo lampeggia, poi resta fermo |

## Che cosa non si tocca
- Solo parole: niente icone, niente foto, niente logo fino alla fine.
- Due colori in tutto, scambiati a ogni parola. Lettere minuscole, rotonde, strette e pesanti.
- Prima metà lenta con parole incastrate di grandezze diverse, seconda metà a raffica tutta della stessa misura.
- Granelli leggeri sul fondo, così non sembra un foglio vuoto.

## Con i nostri colori
Crema ↔ lime, scritte sempre blu. Il salto è meno forte dell'originale: compensa con un colpo di grandezza a ogni parola.

## Per che cosa
Una frase che ribalta un'idea: «non facciamo solo siti», «non ti serve un altro programma». Manifesto, lancio, video corto fra due più lunghi.
**No:** spiegare un servizio, più di un messaggio, frasi con subordinate.

**Esempio.** «noi» «non» «solo» «siti» → «noi» → scarabocchio → «togliamo» → «copia e incolla» «chiamate perse» «ordini a mano» «fogli sparsi» … →
«a chi ha un e-commerce» → invito finale fermo almeno 2 s.

## Come si costruisce
Un array di parole con tempo e misura, un solo elemento di testo, due stati di colore. Scarabocchio: tracciato SVG che si trasforma nella parola.
Il colore non deve lampeggiare più di **tre volte al secondo**: di più dà fastidio e può essere pericoloso per chi soffre di epilessia fotosensibile.
Con la voce: a ogni parola detta corrisponde una parola sullo schermo, tempi presi dalla trascrizione. Le parole che contano restano almeno 0,4 s.

Dal motore [`pulito`](../motori/LEGGIMI.md) usa `parola` e `scia`; la griglia dei tempi e il controllo dei lampeggi sono in [`regia/pulito.md`](../regia/pulito.md).

**Suono:** un colpo corto a ogni cambio, più grave su quelle grandi.
