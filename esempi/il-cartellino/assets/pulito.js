/* PULITO: un fondo pieno, un oggetto solo, movimento perfetto. Canvas 2D, nessuna libreria, per Hyperframes.
   Tutto dipende solo dal secondo: stesso secondo, stesso fotogramma. Le regole e le misure sono in regia/pulito.md

   Uso:
     const { palla, goccia, parola } = Pulito, PAROLA = parola("Ciao", { tocca: 1 });          // dopo document.fonts.load
     const attore = palla([{ t: 0, x: 300, y: 500 }, { t: .4, ...PAROLA.tocco, alto: 250 }, { t: .9, x: 900, y: 936, alto: 255 }]);
     const film = Pulito.scia(canvas, { L: 1080, A: 1920 }, (c, t, fermo) => {
       c.fillStyle = fermo < .4 ? "#fcfaf8" : "#061d33"; c.fillRect(0, 0, 1080, 1920);         // prima il fondo, sempre pieno
       PAROLA.disegna(c, t, { da: .4, colore: "#fcfaf8" });
       goccia(c, t, attore, { r: 24, colore: fermo < .4 ? "#061d33" : "#adff00" });
     });
     window.addEventListener("hf-seek", (e) => film.al(e.detail.time));

   «t» è l'istante da disegnare, «fermo» è il secondo del fotogramma: i cambi di colore netti si decidono con «fermo», se no si
   sfocano. Le misure sono in pixel, pensate per un lato corto di 1080. */
(function () {
  /* ------------------------------------------------ il tempo: x va da 0 a 1, s sono secondi */
  const stringi = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const mix = (a, b, k) => a + (b - a) * k;
  const tra = (t, a, b) => stringi((t - a) / (b - a));                                                 // 0 al secondo a, 1 al secondo b
  const dolce = (x, p = 3) => (x < .5 ? .5 * Math.pow(2 * x, p) : 1 - .5 * Math.pow(2 - 2 * x, p));      // parte e arriva piano; con p 1 è costante
  const arriva = (x, p = 4) => 1 - Math.pow(1 - x, p);                                                 // parte forte e si posa
  const molla = (s, giri = 4.2, freno = 10) => (s <= 0 ? 0 : 1 - Math.exp(-freno * s) * Math.cos(2 * Math.PI * giri * s));   // da 0 a 1, lo supera e torna
  const trema = (s, giri = 4.2, freno = 8) => (s <= 0 ? 0 : Math.exp(-freno * s) * Math.sin(2 * Math.PI * giri * s));        // una botta che si spegne
  const cresce = (da, a, k) => da * Math.pow(a / da, k);                                               // per ingrandire: a occhio va sempre alla stessa velocità
  const velocita = (f, t) => Math.abs(f(t + .004) - f(t - .004)) / .008;
  const caso = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };  // sempre uguale: mai Math.random

  /* numeri che cambiano insieme (camera, misure): parte da «inizio», ogni tappa { t, dura, passo, …numeri } porta i suoi al valore nuovo
     const camera = chiavi({ x: 0, y: 0, z: 1.25 }, { t: 4.04, dura: .46, passo: 2.6, x: 760 }); */
  const chiavi = (inizio, ...tappe) => (t) => {
    const v = { ...inizio };
    for (const k of tappe) { const e = dolce(tra(t, k.t, k.t + k.dura), k.passo || 3); for (const n in k) if (n in inizio) v[n] = mix(v[n], k[n], e); }
    return v;
  };

  /* ------------------------------------------------ la scia: ogni fotogramma è la media di molti istanti vicini, come l'otturatore di una cinepresa
     istanti   quanti se ne disegnano (28; 12 se il disegno è pesante)      apertura  secondi in cui resta aperto (1/60 = tutto il fotogramma)
     ferma(t)  vero quando non si muove più niente: disegna una volta sola
     trasparente  true se il canvas sta sopra ad altri elementi della pagina (una finestra, una scheda) e disegna solo l'oggetto
     sorgente  per dare la scia agli altri motori: il loro canvas, nascosto */
  function scia(canvas, { L, A, istanti = 28, apertura = 1 / 60, ferma = () => false, sorgente, trasparente = false }, istante) {
    canvas.width = L; canvas.height = A;
    const v = canvas.getContext("2d", { colorType: "float16" }), k = document.createElement("canvas"); k.width = L; k.height = A;
    const c = k.getContext("2d");
    return { al(t) {
      const n = ferma(t) ? 1 : istanti;
      for (let i = 0; i < n; i++) {
        c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; if (trasparente) c.clearRect(0, 0, L, A);
        istante(c, n === 1 ? t : Math.max(0, t + ((i + .5) / n - .5) * apertura), t);
        v.globalAlpha = 1 / (i + 1);
        if (trasparente) { v.globalCompositeOperation = "destination-out"; v.fillRect(0, 0, L, A); v.globalCompositeOperation = "lighter"; }
        v.drawImage(sorgente || k, 0, 0); v.globalCompositeOperation = "source-over";
      }
      v.globalAlpha = 1;
    } };
  }

  /* ------------------------------------------------ l'attore: una palla che tocca ogni punto al secondo giusto
     tappe = [{ t, x, y }, { t, x, y, alto, colpo, corre, passo, carica }, …]
     alto    di quanti pixel sale sopra la linea dritta. In cima rallenta: è quello che la fa sembrare viva
     colpo   quanto si schiaccia quando tocca (.36; 0 niente)       carica  quanto si schiaccia prima di ripartire (.4)
     corre   [da, a] la parte del volo in cui va di lato, da 0 a 1. Per farla cadere dritta: [0, .78]      passo  con che dolcezza (1.5)
     quarti  quanti quarti di giro fa in volo (1): serve al cubo, che così atterra sempre in piano */
  function palla(tappe) {
    const ultima = tappe[tappe.length - 1];
    function dove(t) {
      const i = tappe.findIndex((k) => t < k.t), a = tappe[i - 1], b = tappe[i];
      if (i < 1) { const f = i ? ultima : tappe[0]; return { x: f.x, y: f.y }; }
      const p = tra(t, a.t, b.t), appesa = p - .42 / (2 * Math.PI) * Math.sin(2 * Math.PI * (p - .5));
      return { x: mix(a.x, b.x, b.corre ? dolce(tra(p, ...b.corre), b.passo || 1.5) : appesa), y: mix(a.y, b.y, p) - 4 * (b.alto || 0) * p * (1 - p) };
    }
    function schiaccia(t) {
      let q = 0;
      tappe.forEach((k, i) => {
        if (i) q = Math.max(q, (k.colpo ?? .36) * Math.exp(-Math.pow((t - k.t) / .024, 2)));
        if (k.carica) q = Math.max(q, k.carica * Math.sin(Math.PI * tra(t, k.t - .16, k.t + .02)));
      });
      return q;
    }
    const giro = (t) => tappe.reduce((g, k, i) => g + (i ? 90 * (k.quarti ?? 1) * dolce(tra(t, tappe[i - 1].t, k.t), 1.6) : 0), 0);
    return { dove, schiaccia, giro };
  }
  /* una striscia piena che passa per dei punti */
  function striscia(c, punti, r, colore) {
    const a = punti[0], z = punti[punti.length - 1];
    c.strokeStyle = colore; c.lineWidth = 2 * r; c.lineCap = c.lineJoin = "round"; c.beginPath();
    punti.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); if (Math.hypot(a.x - z.x, a.y - z.y) < .5) c.arc(z.x, z.y, .01, 0, 7);
    c.stroke();
  }
  /* la palla con dietro la strada che ha appena fatto (coda, in secondi): così la scia si vede anche in un fotogramma fermo */
  function goccia(c, t, attore, { r = 24, colore, coda = .030 }) {
    const q = attore.schiaccia(t), qui = attore.dove(t), via = [];
    if (q > .02) { c.fillStyle = colore; c.beginPath(); c.ellipse(qui.x, qui.y + r * q * .95, r * (1 + q * .75), r * (1 - q), 0, 0, 7); c.fill(); }
    if (q <= .30) { for (let e = 8; e >= 0; e--) via.push(attore.dove(Math.max(t - coda * e / 8, 0))); striscia(c, via, r * (1 - q * .5), colore); }
  }

  /* ------------------------------------------------ le parole
     parola: nasce dal punto dove la palla la tocca, e trema a ogni urto
       tocca     quale lettera viene colpita (0 = la prima)       spazio   pixel da lasciare a destra, per esempio per il punto finale
       stretta   -.036: sotto, «ta» e «ff» si toccano. Per scrivere «Officina» in grande usa -.024
       .tocco    dove sta il centro della palla quando la tocca   .fine    dove finisce la parola, per appoggiarci qualcosa
       .disegna  da = secondo in cui nasce; urti = [{ t, x, forza, largo, freno, giri }], se non li scrivi c'è solo quello della nascita;
                 via = secondo in cui le lettere cadono giù, una dopo l'altra */
  const FONT = (peso, corpo, font) => `${peso} ${corpo}px "${font}"`, metro = document.createElement("canvas").getContext("2d");
  function parola(testo, { x = 540, y = 960, corpo = 236, peso = 750, font = "Geist", stretta = -.036, tocca = 0, spazio = 0, sposta = 0, r = 24 } = {}) {
    const carattere = (c) => { c.font = FONT(peso, corpo, font); c.letterSpacing = stretta * corpo + "px"; }; carattere(metro);
    const largo = metro.measureText(testo).width, x0 = x - (largo + spazio) / 2 + sposta;
    const lettere = [...testo].map((ch, i, tutte) => ({ ch, x: x0 + metro.measureText(tutte.slice(0, i).join("")).width, w: metro.measureText(ch).width }));
    const k = lettere[tocca], tocco = { x: k.x + k.w / 2, y: y - metro.measureText("x").actualBoundingBoxAscent - r };
    return { testo, tocco, fine: x0 + largo, disegna(c, t, { da, colore, via = 1e9, urti = [{ t: da, x: tocco.x }] }) {
      carattere(c); c.fillStyle = colore;
      for (const [i, l] of lettere.entries()) {
        const cx = l.x + l.w / 2, nata = t - da - Math.abs(cx - tocco.x) / 5200, g = .30 + .70 * molla(nata, 3.9, 14); if (l.ch === " " || nata <= 0) continue;
        const giu = urti.reduce((s, u) => { const d = Math.abs(cx - u.x); return s + (u.forza || 74) * Math.exp(-Math.pow(d / (u.largo || 250), 2)) * trema(t - u.t - d / 3000, u.giri, u.freno); }, 0);
        const giu2 = Math.max(0, t - via - i * .028), cade = 5200 * giu2 * giu2 - 420 * giu2;                 // prima un saltino, poi giù
        c.save(); c.translate(cx, y + giu + cade); c.rotate((caso(i + 5) - .5) * 5 * giu2); c.scale(g, g); c.globalAlpha = stringi(nata / .03); c.fillText(l.ch, -l.w / 2, 0); c.restore();
      }
    } };
  }
  /* scrivi: un'etichetta centrata su x, con le lettere che saltano fuori sparse. da = quando arriva, via = quando se ne va */
  function scrivi(c, t, testo, x, y, { corpo = 100, peso = 720, font = "Geist", stretta = -.036, colore, da, via = 1e9, passo = .022 }) {
    c.font = FONT(peso, corpo, font); c.letterSpacing = stretta * corpo + "px"; c.fillStyle = colore; const largo = c.measureText(testo).width, resta = 1 - tra(t, via, via + .16);
    [...testo].forEach((ch, i, tutte) => {
      const s = t - da - Math.floor(caso(i + tutte.length * 3) * tutte.length) * passo, g = (.2 + .8 * molla(s, 3.4, 13)) * resta; if (s <= 0 || g <= .01 || ch === " ") return;
      const w = c.measureText(ch).width, px = x - largo / 2 + c.measureText(tutte.slice(0, i).join("")).width + w / 2;
      c.save(); c.translate(px, y - corpo * .3); c.scale(g, g); c.globalAlpha = stringi(s / .04); c.fillText(ch, -w / 2, corpo * .3); c.restore();
    });
  }

  /* ------------------------------------------------ un altro protagonista e le comparse */
  const tinta = (h, k) => "rgb(" + [1, 3, 5].map((i, n) => Math.round(mix(parseInt(h.slice(i, i + 2), 16), k > 0 ? 255 : [6, 29, 51][n], Math.abs(k)))).join(",") + ")";   // k > 0 schiarisce, k < 0 va verso il blu notte

  /* cubo: morbido, con la luce dall'alto a sinistra. x, y = centro; giro in gradi (attore.giro(t)): a multipli di 90 poggia in piano */
  function cubo(c, { x, y, lato, colore, giro = 0, schiaccia = 0, fianco = 32, sopra = -20 }) {
    const ang = (g) => [Math.cos(g * Math.PI / 180), Math.sin(g * Math.PI / 180)], [a, b] = ang(giro), [d, e] = ang(fianco), [f, g] = ang(sopra), tondo = lato * .085, h = lato / 2 - tondo;
    const gira = (p) => { const u = p[0] * a - p[1] * b, v = p[0] * b + p[1] * a, w = p[2] * d - u * e; return [u * d + p[2] * e, v * f - w * g, v * g + w * f]; };
    const facce = [0, 1, 2].flatMap((k) => [1, -1].map((s) => { const n = [0, 0, 0]; n[k] = s; return { k, s, n: gira(n) }; })).filter((q) => q.n[2] > .02).sort((p, q) => p.n[2] - q.n[2]);
    c.save(); c.translate(x, y + lato * .5 * schiaccia); c.scale(1 + schiaccia * .5, 1 - schiaccia); c.lineJoin = "round"; c.lineWidth = 2 * tondo;
    for (const { k, s, n } of facce) {
      const v = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => { const p = [0, 0, 0]; p[k] = s * h; p[(k + 1) % 3] = i * h; p[(k + 2) % 3] = j * h; return gira(p); });
      const luce = mix(-.42, .20, stringi((n[0] * -.36 + n[1] * -.80 + n[2] * .48 + .35) / 1.35)), su = v.reduce((p, q) => (q[1] < p[1] ? q : p)), giu = v.reduce((p, q) => (q[1] > p[1] ? q : p));
      const sfuma = c.createLinearGradient(su[0], su[1], giu[0], giu[1]); sfuma.addColorStop(0, tinta(colore, luce + .07)); sfuma.addColorStop(1, tinta(colore, luce - .08));
      c.fillStyle = c.strokeStyle = sfuma; c.beginPath(); v.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill(); c.stroke();
    }
    c.restore();
  }
  /* marchio: il logo di Officina con le misure del file ufficiale (officina/logo.svg). x, y = centro, lato = quanto è grande.
     Per farlo nascere un pezzo alla volta: riquadro, anello, centro e punto vanno da 0 a 1 */
  function marchio(c, { x, y, lato, riquadro = 1, anello = 1, centro = 1, punto = 1, fondo = "#061d33", segno = "#fefffa", vivo = "#adff00" }) {
    const G = Math.PI / 180, tondo = (px, py, r) => { if (r <= .01) return; c.fillStyle = vivo; c.beginPath(); c.arc(px, py, r, 0, 7); c.fill(); };
    c.save(); c.translate(x, y); c.scale(lato / 32, lato / 32);                                          // da qui in poi si misura come nel file: 32 per 32, con lo zero al centro
    if (riquadro > .01) { c.save(); c.scale(riquadro, riquadro); c.fillStyle = fondo; c.beginPath(); c.roundRect(-15.5, -15.5, 31, 31, 8.5); c.fill(); c.restore(); }
    if (anello > .002) { c.strokeStyle = segno; c.lineWidth = 2.6; c.lineCap = "round"; c.beginPath(); c.arc(0, 0, 8, -15 * G, (-15 + 300 * anello) * G); c.stroke(); }
    tondo(5.66, -5.66, 2 * punto); tondo(0, 0, 1.7 * centro); c.restore();
  }
  /* luce: un fondo pieno con una luce sola, morbida. Si prepara una volta e poi si disegna:
       const notte = luce({ base: "#061d33", chiaro: "#0d3657" });  …  c.drawImage(notte, 0, 0);
     Dentro ci sono puntini di uno o due gradini di colore: non si vedono, ma senza di loro la compressione del video lascia gli anelli */
  function luce({ L = 1080, A = 1920, base, chiaro, x = L / 2, y = A * .42, raggio = 900, grana = 1.6 }) {
    const k = document.createElement("canvas"); k.width = L; k.height = A; const g = k.getContext("2d"), foto = g.createImageData(L, A), q = foto.data, numeri = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const a = numeri(base), b = numeri(chiaro), W = (L >> 1) + 1, punti = new Float32Array(W * ((A >> 1) + 1) * 3); let n = 1;
    for (let i = 0; i < punti.length; i++) { n = n * 16807 % 2147483647; punti[i] = (n / 2147483647 - .5) * 2 * grana; }
    for (let v = 0, i = 0; v < A; v++) for (let u = 0; u < L; u++, i += 4) {
      const r = Math.hypot(u - x, v - y) / raggio, l = Math.exp(-1.7 * r * r), m = ((v >> 1) * W + (u >> 1)) * 3; for (let z = 0; z < 3; z++) q[i + z] = mix(a[z], b[z], l) + punti[m + z]; q[i + 3] = 255;
    }
    g.putImageData(foto, 0, 0); return k;
  }
  /* un'ombra morbida per terra, solo sui fondi chiari. forza da 0 a 1 */
  function ombra(c, x, y, largo, forza = 1) {
    c.save(); c.translate(x, y); c.scale(1, .22); const g = c.createRadialGradient(0, 0, 0, 0, 0, largo); g.addColorStop(0, `rgba(6,29,51,${.26 * forza})`); g.addColorStop(1, "rgba(6,29,51,0)"); c.fillStyle = g; c.fillRect(-largo, -largo, 2 * largo, 2 * largo); c.restore();
  }
  /* quanto manca a un colpo: 1 al secondo T, 0 poco prima e poco dopo */
  const batte = (t, T, largo = .05) => Math.exp(-Math.pow((t - T) / largo, 2));
  /* la freccia del mouse: x, y = la punta; premi da 0 a 1 (batte(t, secondoDelClic)) la rimpicciolisce come un dito che preme */
  function cursore(c, { x, y, alto = 112, premi = 0, colore = "#061d33", bordo = "#ffffff" }) {
    c.save(); c.translate(x, y); c.scale(alto / 20 * (1 - .18 * premi), alto / 20 * (1 - .18 * premi)); c.beginPath(); [[0, 0], [0, 16.6], [4.1, 12.9], [6.9, 19.3], [9.9, 18], [7.2, 11.8], [12.4, 11.8]].forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath();
    c.lineJoin = "round"; c.lineWidth = 3; c.strokeStyle = bordo; c.stroke(); c.fillStyle = colore; c.fill(); c.restore();
  }
  /* quello che schizza via da un clic o da un urto: un anello e dei puntini. Sta sopra a tutto, quindi va bene con la freccia; con una mano fai partire i pezzi da dietro la finestra */
  function scoppio(c, t, { x, y, da, colore, r = 150, quanti = 14 }) {
    const s = t - da; if (s <= 0 || s > .7) return; const p = arriva(tra(s, 0, .6), 3), q = 1 - tra(s, .15, .6); c.save(); c.translate(x, y); c.strokeStyle = c.fillStyle = colore;
    c.lineWidth = 15 * (1 - tra(s, 0, .42)); if (c.lineWidth > .2 && s < .42) { c.beginPath(); c.arc(0, 0, r * .75 * arriva(tra(s, 0, .42), 3), 0, 7); c.stroke(); }
    for (let i = 0; i < quanti; i++) { const g = (i + caso(i + 1) * .8) / quanti * 2 * Math.PI, d = r * (.7 + .7 * caso(i + 31)) * p, m = (7 + 13 * caso(i + 71)) * q; c.beginPath(); c.arc(d * Math.cos(g), d * Math.sin(g) + 160 * s * s, m, 0, 7); c.fill(); }
    c.restore();
  }

  /* ------------------------------------------------ la penna: un percorso solo, fatto di tratti che lasciano la linea e di voli che non la lasciano
       const k = penna(0, 0); k.vola(-90, 170, -430, 130, -400, -30); const a = k.lungo(); k.giro([[-200, 0], [200, 0], [200, 300], …], 58); const b = k.lungo();
     Nel film la testa è un numero che cresce lungo il percorso:  const testa = (t) => mix(a, b, dolce(tra(t, 3.5, 4.1), 1.75));
       k.linea(c, 0, testa(t), { colore, spesso });  k.punta(c, testa(t), velocita(testa, t), { r: 24, colore }); */
  function penna(x, y) {
    const P = [{ x, y, s: 0, i: 0 }], ultimo = () => P[P.length - 1];
    const pto = (x, y, i) => { const u = ultimo(), d = Math.hypot(x - u.x, y - u.y); if (d >= .01) P.push({ x, y, s: u.s + d, i }); };
    const bez = (i, x1, y1, x2, y2, x3, y3) => { const a = ultimo(); for (let k = 1; k <= 160; k++) { const u = k / 160, v = 1 - u; pto(v * v * v * a.x + 3 * v * v * u * x1 + 3 * v * u * u * x2 + u * u * u * x3, v * v * v * a.y + 3 * v * v * u * y1 + 3 * v * u * u * y2 + u * u * u * y3, i); } };
    const me = {
      lungo: () => ultimo().s,
      vola: (...p) => (bez(0, ...p), me),                                                              // curva di Bézier senza linea: x1, y1, x2, y2, arrivo x, y
      curva: (...p) => (bez(1, ...p), me),
      dritto(x, y) { const a = ultimo(), n = Math.max(1, Math.ceil(Math.hypot(x - a.x, y - a.y) / 4)); for (let k = 1; k <= n; k++) pto(mix(a.x, x, k / n), mix(a.y, y, k / n), 1); return me; },
      arco(cx, cy, r, g0, g1, linea = 1) { const n = Math.ceil(Math.abs(g1 - g0) * Math.PI / 180 * r / 4); for (let k = 0; k <= n; k++) { const g = mix(g0, g1, k / n) * Math.PI / 180; pto(cx + r * Math.cos(g), cy + r * Math.sin(g), linea); } return me; },
      /* una spezzata con gli angoli tondi: r è uno per tutti, o un elenco con un raggio per ogni angolo */
      giro(punti, r) {
        for (let k = 1; k < punti.length - 1; k++) {
          const [a, b, c] = [punti[k - 1], punti[k], punti[k + 1]], q = Array.isArray(r) ? r[k - 1] : r, da = Math.hypot(a[0] - b[0], a[1] - b[1]), dc = Math.hypot(c[0] - b[0], c[1] - b[1]), o = .5523;
          const p = [b[0] + (a[0] - b[0]) / da * q, b[1] + (a[1] - b[1]) / da * q], e = [b[0] + (c[0] - b[0]) / dc * q, b[1] + (c[1] - b[1]) / dc * q];
          me.dritto(...p); bez(1, mix(p[0], b[0], o), mix(p[1], b[1], o), mix(e[0], b[0], o), mix(e[1], b[1], o), e[0], e[1]);
        }
        return me.dritto(...punti[punti.length - 1]);
      },
      dove(s) { s = stringi(s, 0, ultimo().s); let a = 0, b = P.length - 1; while (b - a > 1) { const m = (a + b) >> 1; P[m].s <= s ? (a = m) : (b = m); } const k = (s - P[a].s) / (P[b].s - P[a].s || 1); return { x: mix(P[a].x, P[b].x, k), y: mix(P[a].y, P[b].y, k), n: a }; },
      /* la linea che resta fra il punto «da» e il punto «a» del percorso: alzando «da» la linea si riavvolge */
      linea(c, da, a, { colore, spesso = 31 }) {
        const i0 = me.dove(da).n, i1 = me.dove(a); let su = false; c.lineWidth = spesso; c.lineCap = c.lineJoin = "round"; c.strokeStyle = colore; c.beginPath();
        for (let k = i0; k <= i1.n + 1 && k < P.length; k++) {
          const p = P[k]; if (p.s < da) continue; if (p.s > a) { if (su) c.lineTo(i1.x, i1.y); break; } if (!p.i) { su = false; continue; }
          if (!su) { const q = k && P[k - 1].s >= da ? P[k - 1] : p; c.moveTo(q.x, q.y); su = true; } c.lineTo(p.x, p.y);
        }
        c.stroke();
      },
      /* nei voli resta solo una coda che si assottiglia; v = velocità in pixel al secondo */
      cometa(c, s, v, { colore, spesso = 31 }) {
        const lunga = Math.min(v * .052, 250); if (lunga < 6) return; c.fillStyle = colore;
        for (let k = 1; k <= 40; k++) { const q = s - lunga * k / 40, p = me.dove(q); if (q < 0 || P[Math.min(p.n + 1, P.length - 1)].i) break; c.beginPath(); c.arc(p.x, p.y, spesso / 2 * Math.pow(1 - k / 40, .8), 0, 7); c.fill(); }
      },
      punta(c, s, v, { r = 24, colore, coda = .030 }) { const dietro = Math.min(v * coda * .62, 90), via = []; for (let e = 6; e >= 0; e--) via.push(me.dove(s - dietro * e / 6)); striscia(c, via, r, colore); },
    };
    return me;
  }

  window.Pulito = { stringi, mix, tra, dolce, arriva, molla, trema, batte, cresce, velocita, caso, chiavi, scia, palla, striscia, goccia, parola, scrivi, tinta, cubo, marchio, luce, ombra, cursore, scoppio, penna };
})();
