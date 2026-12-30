# Da dove viene Ciak

| Pezzo | Autore | Licenza | Che cosa abbiamo preso |
|---|---|---|---|
| [bang-motion](https://github.com/bangtutorial/bang-motion) 1.53.1 (`2383b22`) | Bang Tutorial | MIT, [testo](licenze/bang-motion-MIT.txt) | il metodo di regia, riscritto in italiano in `regia/`; i quattro testi originali in `regia/originali/`; il sintetizzatore di effetti sonori `strumenti/interni/sfx.py`, a cui abbiamo aggiunto due suoni, i silenzi e le registrazioni che cadono da sole sul secondo giusto |
| [claude-drawing-skill](https://github.com/cloveric/claude-drawing-skill) (`6af36dc`) | cloveric | MIT, [testo](licenze/claude-drawing-skill-MIT.txt) | gli 83 stili in `motori/disegno/`; il manuale, diviso in schede in `stili/`; le anteprime |
| [vox-ai-motion-graphics-generator](https://github.com/Anil-matcha/vox-ai-motion-graphics-generator) (`8e9d16f`) | Anil Matcha | MIT, dichiarata nel README (manca il file) | **nessun file**. Solo due idee di metodo, riscritte: scegliere un filo del racconto e confrontare più aspetti sullo stesso fotogramma |
| [Take One](https://github.com/talsiach/take-one) (`501b38e`) | Tal Siach | MIT, [testo](licenze/take-one-MIT.txt) | **nessun file**. L'idea della stanza di revisione, riscritta da capo in `strumenti/interni/stanza.py` e `stanza.html` perché funzioni con i video verticali |
| [Hyperframes](https://hyperframes.heygen.com) | HeyGen | Apache 2.0 | non è incluso: Ciak lo usa per esportare e per la scia di movimento |
| I suoni registrati (`pop-vero`, `fruscio-vero`…) | autori di [Pixabay](https://pixabay.com/service/license-summary/) | Pixabay Content License | **nessun file**: arrivano con Hyperframes e Ciak li prende da lì. Dentro un video si possono usare, anche in un annuncio; da soli non si possono ridistribuire |
| [Suno](https://suno.com) tramite [kie.ai](https://kie.ai) | Suno Inc., NEXUSAI SERVICES LLC | termini dei due servizi | **nessun file**: `ciak.py musica` li chiama con la chiave di chi lo usa. Per gli annunci leggi [regia/musica.md](regia/musica.md#i-diritti) |
| [three.js](https://threejs.org) r185 | Three.js Authors | MIT, [testo](licenze/three-MIT.txt) | la libreria 3D su cui gira il motore `spazio`: due file identici a quelli che arrivano con Hyperframes, in `motori/spazio/three/` |
| Geist, Geist Mono, Bricolage Grotesque | The Geist Project Authors, Mathieu Triay e altri | OFL 1.1, [testo](licenze/font-OFL.txt) | i caratteri in `officina/fonts/` |

Scritti per Officina: i motori `pulito`, `spazio`, `quadri-vivi` e `serranda`, la guida allo stile pulito, il comando `ciak.py`, la stanza di revisione, il giudice del
movimento, il registro, l'indice italiano degli stili, i quattro video di esempio.

GSAP si carica dal suo indirizzo ufficiale e non è incluso. Lemo-Opuscar non è incluso e si installa a parte dal suo repo: i video che ci
fai sono tuoi, anche quelli commerciali, ma i testi dei suoi stili non si possono distribuire dentro un'altra skill.
