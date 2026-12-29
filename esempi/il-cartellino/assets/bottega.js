/* BOTTEGA: quello che si vende e la pagina che lo vende. Una caffettiera, una tazzina, un sacchetto di caffè, il negozio sul telefono.
   Tutto disegnato qui, niente immagini. Le forme e le materie arrivano dal motore: per un altro prodotto si cambia il profilo, non il motore. */
import * as THREE from "./three/three.module.min.js";
import { Lucido, Argilla, tornito, sfaccettato, spesso, piano, fotografa, schermo } from "./spazio.js";
const mix = (a, b, k) => a + (b - a) * k;

/* ---------------------------------------------------------------- la caffettiera: otto lati con gli spigoli smussati */
const manico = () => spesso((s) => { s.moveTo(70, 296); s.lineTo(150, 306); s.quadraticCurveTo(176, 308, 172, 282); s.lineTo(150, 158); s.quadraticCurveTo(146, 142, 132, 146); s.quadraticCurveTo(120, 150, 123, 164); s.lineTo(138, 262); s.quadraticCurveTo(140, 272, 128, 271); s.lineTo(70, 266); s.closePath(); }, { smusso: 7, gonfia: 6 });      // un sette spesso, con gli angoli tondi
const becco = (a = [-66, 226, 0], b = [-74, 300, 30], c = [-74, 300, -30], d = [-128, 304, 0]) => piano([[a, b, d], [a, d, c], [b, c, d]]);      // il beccuccio: un cuneo che sporge a sinistra
export function Moka(colore = "#e8432e", altro = "#2f6bff") {
  const g = new THREE.Group(), smalto = Lucido({ colore, colore2: altro }), allu = Lucido({ colore: "#dfe5ea", metallo: 1 }), nero = Lucido({ colore: "#12181f" }); smalto.side = nero.side = THREE.DoubleSide;
  const pezzo = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; g.add(m); return m; };
  pezzo(sfaccettato([[0, 84], [3, 92], [10, 96], [112, 78], [126, 68], [134, 64]]), smalto);
  pezzo(tornito([[128, 66], [131, 74], [135, 76], [148, 76], [152, 73], [154, 62]]), allu);
  pezzo(sfaccettato([[150, 60], [156, 62], [288, 84], [294, 90], [300, 90], [303, 86]]), smalto);
  const coperchio = new THREE.Group(); coperchio.position.set(0, 0, 0); g.add(coperchio);
  const lid = new THREE.Mesh(sfaccettato([[302, 87], [306, 86], [330, 24], [332, 12]]), smalto); coperchio.add(lid);
  const pomo = new THREE.Mesh(tornito([[326, 0], [328, 9], [336, 9], [342, 17], [352, 21], [362, 19], [369, 11], [371, 0]]), nero); coperchio.add(pomo);
  pezzo(manico(), nero); pezzo(becco(), smalto);
  const valvola = pezzo(tornito([[0, 0], [0, 9], [10, 9], [12, 6], [16, 6], [17, 0]], 24), allu); valvola.rotation.z = -Math.PI / 2; valvola.rotation.y = -1.25; valvola.position.set(27, 62, 79);
  g.traverse((o) => { o.frustumCulled = false; });
  return { gruppo: g, smalto, coperchio };
}

/* ---------------------------------------------------------------- gli altri prodotti in vetrina: una tazzina con il piattino e un sacchetto di caffè.
   Stanno fermi, quindi si fotografano una volta sola con la stessa luce della caffettiera e la foto va dentro la pagina */
function Tazzina() {
  const g = new THREE.Group(), bianco = Lucido({ colore: "#fbf7f1" }), caffe = Argilla("#4b2713"), crema = Argilla("#c08a4c"); bianco.side = THREE.DoubleSide;
  const metti = (geo, mat, y = 0) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; g.add(m); return m; };
  metti(tornito([[2, 0], [0, 40], [3, 46], [9, 84], [15, 106], [18, 108], [20, 105], [14, 82], [9, 46], [9, 0]], 96), bianco);
  metti(tornito([[8, 0], [8, 34], [14, 37], [22, 40], [40, 56], [66, 68], [94, 73], [97, 72], [97, 69], [92, 67], [66, 61], [44, 50]], 96), bianco);
  for (const [raggio, y, m] of [[66.5, 82, crema], [57, 82.6, caffe]]) metti(new THREE.CircleGeometry(raggio, 96), m, y).rotation.x = -Math.PI / 2;
  const ansa = metti(new THREE.TorusGeometry(24, 6.5, 24, 64, Math.PI * 1.32), bianco, 62); ansa.position.x = 74; ansa.rotation.z = -Math.PI * .66; ansa.scale.set(1, 1.05, 1.1);
  g.rotation.set(.56, -.52, 0, "XYZ"); g.position.y = -40; g.scale.setScalar(.95); return g;
}
function Sacchetto() {
  const g = new THREE.Group(), carta = Argilla("#a9683a"), scuro = Argilla("#061d33"), N = 48, S = 40, pos = [], ind = []; carta.side = THREE.DoubleSide;
  const molle = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  for (let j = 0; j <= S; j++) { const v = j / S, y = 212 * v, w = 70 - 3 * molle(.55, 1, v) - 5 * (1 - molle(0, .06, v)), d = mix(40 + 7 * Math.sin(Math.PI * Math.min(1, v * 1.4)), 4, molle(.52, .86, v)) - 6 * (1 - molle(0, .06, v)); for (let i = 0; i < N; i++) { const a = i / N * 2 * Math.PI, c = Math.cos(a), q = Math.sin(a), e = 2 / 7; pos.push(w * Math.sign(c) * Math.abs(c) ** e, y, d * Math.sign(q) * Math.abs(q) ** e); } }
  for (let j = 0; j < S; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N; ind.push(a, a + N, b, b, a + N, b + N); }
  const t = new THREE.BufferGeometry(); t.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); t.setIndex(ind); t.computeVertexNormals(); g.add(new THREE.Mesh(t, carta));
  const piega = new THREE.Mesh(spesso([[-71, -13], [71, -13], [71, 13], [-71, 13]], { raggio: 5, spessore: 12, smusso: 3 }), scuro); piega.position.set(0, 200, 2); g.add(piega);
  const k = document.createElement("canvas"); k.width = 400; k.height = 300; const x = k.getContext("2d"); x.fillStyle = "#fffdfa"; x.beginPath(); x.roundRect(0, 0, 400, 300, 34); x.fill(); x.fillStyle = "#061d33"; x.textAlign = "center"; x.font = '800 122px "Bricolage"'; x.letterSpacing = "-5px"; x.fillText("Caffè", 198, 150); x.font = '500 62px "Bricolage"'; x.letterSpacing = "-1px"; x.fillText("in grani", 199, 232);
  const foto = new THREE.CanvasTexture(k); foto.colorSpace = THREE.SRGBColorSpace; foto.anisotropy = 8; const targa = new THREE.Mesh(new THREE.PlaneGeometry(100, 75), new THREE.MeshBasicMaterial({ map: foto, transparent: true, toneMapped: false })); targa.position.set(0, 74, 50); g.add(targa);
  g.rotation.set(.14, -.34, 0); g.position.y = -96; return g;
}

/* ---------------------------------------------------------------- la pagina del negozio: 700 × 1400, dentro lo schermo del telefono.
   Tutto quello che cambia arriva da «s»: numeri fra 0 e 1, decisi dal secondo del film */
export const POSTI = { prezzo: [48, 704], blu: [170, 806], due: [48, 890], compra: [350, 1010], scheda: [36, 146, 628, 446] };
export function Pagina() {
  const [tazzina, sacchetto] = fotografa([Tazzina(), Sacchetto()]), BLU = "#061d33", LIME = "#adff00";
  return schermo((c, s) => {
    const macchia = (x, y, w, h, forza) => { const o = c.createRadialGradient(0, 0, 0, 0, 0, 1); o.addColorStop(0, `rgba(6,29,51,${forza})`); o.addColorStop(.5, `rgba(6,29,51,${forza * .55})`); o.addColorStop(1, "rgba(6,29,51,0)"); c.save(); c.translate(x, y); c.scale(w, h); c.fillStyle = o; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore(); };
    const testo = (frase, x, y, peso, corpo, { font = "Geist", colore = BLU, stretta = -.035, dove = "left" } = {}) => { c.font = `${peso} ${corpo}px "${font}"`; c.letterSpacing = stretta * corpo + "px"; c.textAlign = dove; c.fillStyle = colore; c.fillText(frase, x, y); return c.measureText(frase).width; };
    const piatto = (x, y, w, h, r, colore) => { c.fillStyle = colore; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
    const segno = (x, y, w, h, q) => { if (q <= .03) return; c.save(); c.translate(x, y); c.transform(1, 0, -.10, 1, 0, 0); piatto(0, -h, w * q, h, 8, LIME); c.restore(); };     // l'evidenziatore: la risposta alla domanda
    const spunta = (x, y, m, q, colore) => { c.strokeStyle = colore; c.lineWidth = m * .19; c.lineCap = c.lineJoin = "round"; const P = [[-.42, .02], [-.12, .32], [.44, -.30]], l1 = Math.hypot(.30, .30), l2 = Math.hypot(.56, .62), l = q * (l1 + l2); if (q <= 0) return; c.beginPath(); c.moveTo(x + P[0][0] * m, y + P[0][1] * m); const a = Math.min(1, l / l1); c.lineTo(x + mix(P[0][0], P[1][0], a) * m, y + mix(P[0][1], P[1][1], a) * m); if (l > l1) { const b = (l - l1) / l2; c.lineTo(x + mix(P[1][0], P[2][0], b) * m, y + mix(P[1][1], P[2][1], b) * m); } c.stroke(); };
    c.fillStyle = "#fffdfa"; c.fillRect(0, 0, 700, 1400);
    testo("Bottega", 48, 92, 800, 42, { font: "Bricolage", stretta: -.035 }); testo("di esempio", 48, 126, 460, 32, { font: "Bricolage", stretta: -.01 });
    c.strokeStyle = BLU; c.lineWidth = 5; c.lineJoin = c.lineCap = "round"; c.beginPath(); c.moveTo(611, 94); c.lineTo(649, 94); c.lineTo(654, 126); c.lineTo(606, 126); c.closePath(); c.stroke(); c.beginPath(); c.arc(630, 94, 10, Math.PI, 0); c.stroke();
    const [x, y, w, h] = POSTI.scheda; c.save(); c.beginPath(); c.roundRect(x, y, w, h, 42); c.clip(); c.fillStyle = "#ffd3c4"; c.fillRect(x, y, w, h);
    if (s.blu > 0) { c.fillStyle = "#c9dcff"; c.beginPath(); c.arc(180, 820, s.blu, 0, 7); c.fill(); }
    const o = c.createRadialGradient(0, 0, 0, 0, 0, 1); o.addColorStop(0, "rgba(6,29,51,.34)"); o.addColorStop(.45, "rgba(6,29,51,.20)"); o.addColorStop(1, "rgba(6,29,51,0)"); c.save(); c.translate(368 + (s.ombraX || 0), 556); c.scale(170 * s.ombra, 26 * s.ombra); c.globalAlpha = s.ombra; c.fillStyle = o; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore(); c.restore();
    if (s.preso > .02) { c.fillStyle = LIME; c.beginPath(); c.arc(350, 369, 122 * s.preso, 0, 7); c.fill(); spunta(348, 372, 136, s.presoSpunta, BLU); }      // la caffettiera è partita: al suo posto resta un «fatto»
    testo("Moka da tre tazze", 48, 644, 640, 42, { font: "Bricolage", stretta: -.02 });
    segno(44, 764, 262, 100, s.prezzo); testo("34 €", 48, 752, 780, 112, { stretta: -.05 });
    /* i colori */
    [["#e8432e", 78], ["#2f6bff", POSTI.blu[0]], ["#1c242d", 262]].forEach(([col, cx], i) => { const scelto = i === 0 ? 1 - s.scelto : i === 1 ? s.scelto : 0, r = 30 * (1 + (i === 1 ? .16 * (s.tocco || 0) : 0)); c.fillStyle = col; c.beginPath(); c.arc(cx, POSTI.blu[1], r, 0, 7); c.fill(); if (scelto > .02) { c.strokeStyle = BLU; c.lineWidth = 6 * scelto; c.beginPath(); c.arc(cx, POSTI.blu[1], 41, 0, 7); c.stroke(); } });
    const lb = s.scelto > .5; segno(332, 830, 100, 52, s.segnoBlu); testo(lb ? "Blu" : "Rosso", 340, 820, 660, 42);
    /* la spedizione */
    c.font = '560 42px "Geist"'; c.letterSpacing = "-1.47px"; c.textAlign = "left"; const prima = c.measureText("A casa ").width; segno(48 + prima - 6, 916, c.measureText("in 2 giorni").width + 16, 54, s.due); testo("A casa in 2 giorni", 48, 904, 560, 42);
    /* il bottone */
    const g = 1 - .055 * s.preme, bx = POSTI.compra[0], by = POSTI.compra[1]; c.save(); c.translate(bx, by); c.scale(g, g); piatto(-314, -60, 628, 120, 60, BLU);
    if (s.fatto > 0) { c.save(); c.beginPath(); c.roundRect(-314, -60, 628, 120, 60); c.clip(); c.fillStyle = LIME; c.beginPath(); c.arc(s.ditoX || 40, 0, 700 * s.fatto, 0, 7); c.fill(); c.restore(); }
    if (s.fatto < .35) testo("Compra", 0, 19, 700, 56, { colore: "#fcfaf8", dove: "center" }); else { testo("Ordine fatto", 34, 19, 720, 54, { dove: "center" }); spunta(-158, 2, 50, s.spunta, BLU); } c.restore();
    /* sotto, il resto del negozio: serve a far capire che la pagina continua */
    testo("Ci sta bene con", 48, 1150, 640, 38, { font: "Bricolage", stretta: -.02 });
    piatto(36, 1180, 302, 300, 38, "#e4ecd9"); piatto(362, 1180, 302, 300, 38, "#f6e3b8");
    macchia(198, 1344, 122, 30, .30); c.drawImage(tazzina, 184 - 160, 1289 - 160, 320, 320); macchia(524, 1424, 110, 26, .34); c.drawImage(sacchetto, 513 - 160, 1310 - 160, 320, 320);
  });
}
