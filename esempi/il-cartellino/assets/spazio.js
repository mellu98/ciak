/* SPAZIO: oggetti veri, con spessore, luce e scia, che girano davvero. WebGL per Hyperframes, sopra three.js (MIT, nella cartella three).
   Tutto dipende solo dal secondo: stesso secondo, stesso fotogramma.

   Le misure sono in pixel sul piano z = 0, con lo zero al centro dello schermo e y verso l'alto. Chi guarda dritto nella camera ha il
   colore esatto che gli hai dato: la luce cambia solo quando si gira. La scia è la media di molti istanti in luce vera (lineare), ognuno
   spostato di una frazione di pixel: la stessa media leva anche le scalette dai bordi.

   Uso, dentro <script type="module"> e dopo document.fonts.load:
     import { Studio, Appeso, scritta, mezzoGiro } from "./assets/spazio.js";
     const s = Studio(canvas, { L: 1080, A: 1920 }), c = Appeso(s.scena);
     c.u.uSegnoA.value = scritta(["Quanto", "costa?"]); c.u.uSegnoB.value = scritta(["34 €"], { max: 262 });      // davanti e dietro
     const posa = (t) => c.posa({ ry: Math.PI * mezzoGiro(t, 1.5) });                                             // dove sta tutto al secondo t
     window.addEventListener("hf-seek", (e) => s.al(e.detail.time, posa));

   Se ti serve anche three.js: import * as THREE from "./assets/three/three.module.min.js". È la stessa copia che usa il motore, e scritto così
   il controllo di Hyperframes lo riconosce.

   In ordine: il tempo · la luce e le materie · le forme · lo studio · le stampe · gli oggetti pronti. */
import * as THREE from "./three/three.module.min.js";

const lin = (hex) => new THREE.Color(hex);                                            // three converte da sRGB a lineare
const stringi = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;

/* ---------------------------------------------------------------- il tempo: come si muove una cosa che pesa
   scatto      un peso appeso che riceve uno strappo: va da 0 a 1, lo supera e torna. s = secondi passati, f = oscillazioni al secondo, z = freno (1 non rimbalza)
   quando      dopo quanti secondi «scatto» arriva a v
   mezzoGiro   mezzo giro su se stesso, di taglio esattamente al secondo T: è lì che si cambia il fondo. Va moltiplicato per Math.PI */
export const scatto = (s, f = 3, z = .6) => { if (s <= 0) return 0; z = Math.min(z, .999); const w = 2 * Math.PI * f, d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * s) * (Math.cos(d * s) + z * w / d * Math.sin(d * s)); };
export const quando = (f, z, v) => { z = Math.min(z, .999); let a = 0, b = .5 / (f * Math.sqrt(1 - z * z)); for (let i = 0; i < 40; i++) { const m = (a + b) / 2; scatto(m, f, z) < v ? (a = m) : (b = m); } return a; };
const GIRO = [2.9, .62], META = quando(...GIRO, .5);
export const mezzoGiro = (t, T) => scatto(t - T + META, ...GIRO);

/* ---------------------------------------------------------------- la luce: una sola, in alto a sinistra, più una lastra bianca che si riflette */
export const LUCE = /* glsl */ `
  const vec3 LAMPADA = normalize(vec3(-.46, .74, .92));
  float lastra(float x, float c, float m, float s) { return smoothstep(c - m - s, c - m, x) * (1. - smoothstep(c + m, c + m + s, x)); }
  vec3 illumina(vec3 base, vec3 n, vec3 v, float lucido, float piatto) {
    float d = dot(n, LAMPADA), fronte = LAMPADA.z;
    float k = d > fronte ? 1. + .22 * (d - fronte) / (1. - fronte) : mix(.26, 1., smoothstep(-.55, fronte, d));
    vec3 r = reflect(-v, n);
    float o = r.x + .42 * r.y, s = lastra(o, -.58, .055, .075) + .55 * lastra(o, -.80, .012, .03) + .30 * lastra(o, .72, .03, .08);
    vec3 c = base * mix(vec3(.80, .88, 1.06), vec3(1.), clamp(k, 0., 1.)) * k + lucido * s;
    return mix(c, base, piatto);
  }`;
const STUDIO = LUCE + /* glsl */ `
  vec3 studio(vec3 r) {                                                               // uno studio fotografico finto: quello che si riflette nelle cose lucide
    vec3 c = mix(vec3(.10, .11, .13), vec3(.62, .68, .76), smoothstep(-.45, .75, r.y));
    c += 1.75 * lastra(r.x, -.56, .17, .10) * lastra(r.y, .12, .62, .22);
    c += .95 * lastra(r.x, .66, .07, .07) * lastra(r.y, .05, .55, .25);
    c *= 1. - .62 * lastra(r.x, .20, .10, .16) * lastra(r.y, .0, .5, .3);
    return c;
  }`;
const VERTICE = /* glsl */ `varying vec3 vN, vW, vL; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vL = position; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;

/* le materie di cui sono fatti gli oggetti
   Lucido    smalto, plastica, vetro pieno; con metallo: 1 alluminio e acciaio. colore2 sale dal basso fino a uniforms.uOnda (y dell'oggetto): cambia colore sotto gli occhi
   Argilla   opaca e morbida: mani, carta, tasti, legno */
export function Lucido({ colore = "#cfd6dd", colore2 = null, metallo = 0, forza = 1 } = {}) {
  const u = { uC: { value: lin(colore) }, uD: { value: lin(colore2 || colore) }, uOnda: { value: -1e4 }, uMetallo: { value: metallo }, uForza: { value: forza } };
  return new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERTICE, fragmentShader: STUDIO + /* glsl */ `
    uniform vec3 uC, uD; uniform float uOnda, uMetallo, uForza; varying vec3 vN, vW, vL;
    void main() {
      vec3 n = normalize(vN), v = normalize(cameraPosition - vW), r = reflect(-v, n), base = mix(uC, uD, 1. - smoothstep(uOnda - 3., uOnda + 3., vL.y));
      float fres = pow(1. - max(dot(n, v), 0.), 4.), d = dot(n, LAMPADA), k = mix(.16, 1.06, smoothstep(-.55, .95, d));
      vec3 smalto = base * k + studio(r) * (.10 + .75 * fres) + .34 * lastra(r.x, -.56, .15, .07) * lastra(r.y, .16, .55, .18);
      vec3 metallo = base * studio(r) * 1.25 + base * .10;
      vec3 c = mix(smalto, metallo, uMetallo) * uForza;
      float bordo = uOnda - vL.y; c += uD * 1.6 * exp(-bordo * bordo / 60.) * step(-9000., uOnda);
      gl_FragColor = vec4(c, 1.);
    }` });
}
export function Argilla(colore) {
  const u = { uC: { value: lin(colore) } };
  return new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERTICE, fragmentShader: LUCE + /* glsl */ `
    uniform vec3 uC; varying vec3 vN, vW, vL;
    void main() {
      vec3 n = normalize(vN), v = normalize(cameraPosition - vW); float d = dot(n, LAMPADA), k = mix(.36, 1.03, smoothstep(-.55, 1.02, d)), f = pow(1. - max(dot(n, v), 0.), 2.6);
      vec3 c = uC * mix(vec3(.55, .70, .98), vec3(1.), smoothstep(-.6, .85, d)) * k; c *= 1. - .22 * f * smoothstep(.3, -.4, n.y - n.x * .4); gl_FragColor = vec4(c, 1.);
    }` });
}

/* ---------------------------------------------------------------- le forme: con queste quattro si costruisce quasi qualunque prodotto
   tornito       tutto quello che è tondo visto da sopra (bottiglie, tazze, barattoli, pomelli). profilo = [[y, raggio], …] dal basso
   sfaccettato   lo stesso profilo, ma a facce piane con gli spigoli smussati
   spesso        una sagoma piatta a cui si dà spessore (fumetti, chiavi, frecce, manici). Un elenco di punti [x, y] con gli angoli tondi di «raggio» pixel, uno
                 diverso con [x, y, raggio]; oppure una funzione che la disegna: (s) => { s.moveTo(…); s.lineTo(…); s.quadraticCurveTo(…); }
   scolpisci     forme morbide da una formula: negativa dentro, positiva fuori. Si fa con «osso» (una salsiccia fra due punti) e «fonde» (li unisce); vedi Mano */
export const tornito = (profilo, lati = 64) => new THREE.LatheGeometry(profilo.map(([y, r]) => new THREE.Vector2(r, y)), lati);
export function sfaccettato(profilo, lati = 8, smusso = .13, giro = Math.PI / 8) {
  const anello = (y, R) => { const p = []; for (let i = 0; i < lati; i++) for (const s of [-1, 1]) { const a = giro + (i + .5 * (1 + s * (1 - smusso))) / lati * 2 * Math.PI, m = giro + (i + .5) / lati * 2 * Math.PI, rr = R * Math.cos(Math.PI / lati) / Math.cos(a - m); p.push([rr * Math.cos(a), y, rr * Math.sin(a)]); } return p; };
  const facce = [], N = lati * 2;
  for (let k = 0; k < profilo.length - 1; k++) { const P = anello(...profilo[k]), Q = anello(...profilo[k + 1]); for (let i = 0; i < N; i++) { const j = (i + 1) % N; facce.push([P[i], Q[i], Q[j]], [P[i], Q[j], P[j]]); } }
  return piano(facce);
}
/* piano: triangoli messi uno per uno, ognuno con la sua luce. facce = [[a, b, c], …], i punti sono [x, y, z] */
export function piano(facce) {
  const pos = [], nor = [], A = new THREE.Vector3(), B = new THREE.Vector3(), n = new THREE.Vector3();
  for (const [a, b, c] of facce) { A.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); B.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]); n.crossVectors(A, B).normalize(); for (const p of [a, b, c]) { pos.push(...p); nor.push(n.x, n.y, n.z); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); return g;
}
export function spesso(sagoma, { spessore = 22, smusso = 6, gonfia = smusso, raggio = 0 } = {}) {     // gonfia = di quanto lo smusso allarga la sagoma
  const s = new THREE.Shape(), n = sagoma.length;
  if (typeof sagoma === "function") sagoma(s); else sagoma.forEach(([x, y, r = raggio], i) => {
    const verso = ([a, b]) => { const l = Math.hypot(a - x, b - y) || 1, q = Math.min(r, l / 2) / l; return [x + (a - x) * q, y + (b - y) * q]; }, da = verso(sagoma[(i + n - 1) % n]), a = verso(sagoma[(i + 1) % n]);
    i ? s.lineTo(...da) : s.moveTo(...da); if (r) s.quadraticCurveTo(x, y, ...a);
  });
  const g = new THREE.ExtrudeGeometry(s, { depth: spessore, bevelEnabled: smusso > 0, bevelThickness: smusso, bevelSize: gonfia, bevelSegments: 5, curveSegments: 16 }); g.translate(0, 0, -spessore / 2); return g;
}
export const fonde = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };      // k = quanto è morbida la giunzione, in pixel
export const osso = (p, a, b, r0, r1, sz = 1) => {                                       // da a (raggio r0) a b (raggio r1); sz < 1 lo schiaccia in profondità
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], x = p[0] - a[0], y = p[1] - a[1], z = p[2] - a[2], t = Math.min(1, Math.max(0, (x * bx + y * by + z * bz) / (bx * bx + by * by + bz * bz)));
  return Math.hypot(x - bx * t, y - by * t, (z - bz * t) / sz) - mix(r0, r1, t);
};
export function scolpisci(f, min, max, passo) {                                         // «surface nets»: un punto per ogni cubetto attraversato, poi spinto esattamente sulla superficie
  const N = [0, 1, 2].map((i) => Math.ceil((max[i] - min[i]) / passo) + 1), id = (i, j, k) => i + N[0] * (j + N[1] * k), V = new Float32Array(N[0] * N[1] * N[2]), at = (i, j, k) => [min[0] + i * passo, min[1] + j * passo, min[2] + k * passo];
  for (let k = 0; k < N[2]; k++) for (let j = 0; j < N[1]; j++) for (let i = 0; i < N[0]; i++) V[id(i, j, k)] = f(at(i, j, k));
  const dentro = new Int32Array(V.length).fill(-1), pos = [], nor = [], ind = [], grad = (p) => { const e = .6, g = [0, 1, 2].map((a) => { const q = [...p], r = [...p]; q[a] += e; r[a] -= e; return f(q) - f(r); }), n = Math.hypot(...g) || 1; return g.map((x) => x / n); };
  for (let k = 0; k < N[2] - 1; k++) for (let j = 0; j < N[1] - 1; j++) for (let i = 0; i < N[0] - 1; i++) {
    let s = [0, 0, 0], n = 0; const c = []; for (let q = 0; q < 8; q++) c.push(V[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]); if (Math.min(...c) >= 0 || Math.max(...c) < 0) continue;
    for (const [a, b] of [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]) if ((c[a] < 0) !== (c[b] < 0)) { const t = c[a] / (c[a] - c[b]); s[0] += mix(a & 1, b & 1, t); s[1] += mix(a >> 1 & 1, b >> 1 & 1, t); s[2] += mix(a >> 2, b >> 2, t); n++; }
    let p = [min[0] + (i + s[0] / n) * passo, min[1] + (j + s[1] / n) * passo, min[2] + (k + s[2] / n) * passo], g; for (let q = 0; q < 2; q++) { g = grad(p); const d = f(p); p = p.map((x, a) => x - g[a] * d); }
    dentro[id(i, j, k)] = pos.length / 3; pos.push(...p); nor.push(...grad(p));
  }
  const quad = (a, b, c, d, gira) => { if (Math.min(a, b, c, d) < 0) return; gira ? ind.push(a, b, c, a, c, d) : ind.push(a, c, b, a, d, c); };
  for (let k = 1; k < N[2] - 1; k++) for (let j = 1; j < N[1] - 1; j++) for (let i = 1; i < N[0] - 1; i++) {
    const a = V[id(i, j, k)] < 0;
    if (a !== V[id(i + 1, j, k)] < 0) quad(dentro[id(i, j - 1, k - 1)], dentro[id(i, j, k - 1)], dentro[id(i, j, k)], dentro[id(i, j - 1, k)], a);
    if (a !== V[id(i, j + 1, k)] < 0) quad(dentro[id(i - 1, j, k - 1)], dentro[id(i - 1, j, k)], dentro[id(i, j, k)], dentro[id(i, j, k - 1)], a);
    if (a !== V[id(i, j, k + 1)] < 0) quad(dentro[id(i - 1, j - 1, k)], dentro[id(i, j - 1, k)], dentro[id(i, j, k)], dentro[id(i - 1, j, k)], a);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(ind); return g;
}

/* ---------------------------------------------------------------- lo studio: la scena, la camera e la scia. Il canvas resta trasparente: il fondo e le parole stanno in quello sotto
   lontano   distanza della camera: più è piccola, più la prospettiva è forte       apertura   secondi in cui l'otturatore resta aperto (1/60 = tutto il fotogramma)
   .al(t, posa)       il fotogramma del secondo t. «posa(istante, t)» mette ogni cosa al suo posto; i cambi netti si decidono con il secondo argomento
   .quanti(t, posa)   quanti istanti servono: guarda di quanto si sposta la cosa più veloce, uno ogni due o tre pixel. Lo fa già «al» da solo; chiamalo tu se
                      dentro a un oggetto fermo corre un disegno (altro = quanti pixel fa in un fotogramma) o se ne vuoi di più (almeno, massimo) */
export function Studio(canvas, { L = 1080, A = 1920, lontano = 2300, apertura = 1 / 60 } = {}) {
  const R = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  R.setPixelRatio(1); R.setSize(L, A, false); R.setClearColor(0x000000, 0); R.autoClear = false; R.outputColorSpace = THREE.LinearSRGBColorSpace; R.toneMapping = THREE.NoToneMapping;
  const scena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(2 * Math.atan(A / 2 / lontano) * 180 / Math.PI, L / A, 60, 9000); camera.position.set(0, 0, lontano);
  const op = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, colorSpace: THREE.NoColorSpace, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  const uno = new THREE.WebGLRenderTarget(L, A, { ...op, depthBuffer: true, samples: 0 }), somma = new THREE.WebGLRenderTarget(L, A, { ...op, type: R.extensions.has("EXT_float_blend") ? THREE.FloatType : THREE.HalfFloatType, depthBuffer: false });
  const pieno = new THREE.PlaneGeometry(2, 2), dritta = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), V = "varying vec2 q; void main() { q = uv; gl_Position = vec4(position.xy, 0., 1.); }";
  const mSomma = new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: "varying vec2 q; uniform sampler2D foto; uniform float peso; void main() { gl_FragColor = texture2D(foto, q) * peso; }", uniforms: { foto: { value: uno.texture }, peso: { value: 1 } }, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, depthTest: false, depthWrite: false, transparent: true });
  const mFuori = new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: `varying vec2 q; uniform sampler2D foto;
    vec3 occhio(vec3 c) { c = clamp(c, 0., 1.); return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
    void main() { vec4 p = texture2D(foto, q); float a = clamp(p.a, 0., 1.); gl_FragColor = vec4(a > .0005 ? occhio(p.rgb / p.a) * a : vec3(0.), a); }`, uniforms: { foto: { value: somma.texture } }, blending: THREE.NoBlending, depthTest: false, depthWrite: false });
  const foglio = new THREE.Mesh(pieno, mSomma), sFoglio = new THREE.Scene(); foglio.frustumCulled = false; sFoglio.add(foglio);
  const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }, punto = new THREE.Vector3();

  function quanti(t, posa, { almeno = 12, massimo = 72, altro = 0 } = {}) {
    const pezzi = []; scena.traverse((o) => { if (o.isMesh && !o.userData.ferma) pezzi.push(o); });
    const foto = (q) => {
      posa(Math.max(0, q), q); scena.updateMatrixWorld(true); camera.updateMatrixWorld();
      return pezzi.map((o) => {
        for (let p = o; p; p = p.parent) if (!p.visible) return null;
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const { min, max } = o.geometry.boundingBox, P = [];
        for (let i = 0; i < 8; i++) { punto.set(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z).applyMatrix4(o.matrixWorld).project(camera); P.push([punto.x * L / 2, punto.y * A / 2]); }
        return [0, 1].some((k) => P.every((p) => p[k] < -(k ? A : L) / 2) || P.every((p) => p[k] > (k ? A : L) / 2)) ? null : P;      // tutto fuori dallo schermo: non conta
      });
    };
    const a = foto(t - apertura / 2), b = foto(t + apertura / 2); let m = altro;
    a.forEach((P, i) => { const Q = b[i]; if (P && Q) P.forEach((p, j) => { m = Math.max(m, Math.hypot(p[0] - Q[j][0], p[1] - Q[j][1])); }); else if (P || Q) m = Math.max(m, 140); });      // è appena comparso, o se n'è appena andato
    return Math.round(stringi(m / 2.5, almeno, massimo));
  }
  function al(t, posa, n = quanti(t, posa)) {
    R.setRenderTarget(somma); R.clear(true, false, false); mSomma.uniforms.peso.value = 1 / n;
    for (let i = 0; i < n; i++) {
      posa(Math.max(0, t + ((i + .5) / n - .5) * apertura), t);
      camera.setViewOffset(L, A, halton(i + 1, 2) - .5, halton(i + 1, 3) - .5, L, A);
      R.setRenderTarget(uno); R.clear(true, true, false); R.render(scena, camera);
      foglio.material = mSomma; R.setRenderTarget(somma); R.render(sFoglio, dritta);
    }
    R.setRenderTarget(null); R.clear(true, true, false); foglio.material = mFuori; R.render(sFoglio, dritta);
  }
  return { R, scena, camera, al, quanti, L, A, lontano };
}
/* fotografa: un oggetto che sta fermo si fotografa una volta sola, con la stessa luce, e la foto si usa dentro una pagina. Torna un canvas quadrato per ogni cosa */
export function fotografa(cose, { lato = 640, zoom = 2 } = {}) {
  const s = Studio(document.createElement("canvas"), { L: lato, A: lato });
  const foto = cose.map((g) => { const fuori = new THREE.Group(); fuori.add(g); fuori.scale.setScalar(zoom); fuori.traverse((o) => { o.frustumCulled = false; }); s.scena.add(fuori); s.al(0, () => {}, 40); s.scena.remove(fuori); const c = document.createElement("canvas"); c.width = c.height = lato; c.getContext("2d").drawImage(s.R.domElement, 0, 0); return c; });
  s.R.dispose(); return foto;
}

/* ---------------------------------------------------------------- le stampe: quello che c'è scritto sugli oggetti
   stampa    disegna(c, w, h) con il bianco su un canvas nero: è solo la maschera, il colore lo mette il cartellino (uInchA, uInchB)
   scritta   una o due righe centrate, grandi quanto basta per starci: scritta(["Quanto", "costa?"], { max: 186 })
   inDue     spezza una frase in due righe lunghe uguali: scritta(inDue("Quanto costa?"))
   schermo   una pagina a colori che cambia: disegna(c, stato) la disegna, .disegna(stato) la aggiorna, .texture si dà al telefono. 700 × 1400 come lui */
export function stampa(disegna, w = 700, h = 1400, k = 1.6) {
  const c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k);
  const x = c.getContext("2d"); x.fillStyle = "#000"; x.fillRect(0, 0, c.width, c.height); x.scale(k, k); x.fillStyle = "#fff"; x.strokeStyle = "#fff"; disegna(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 16; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}
export const inDue = (f) => { const p = f.split(" "); if (p.length < 2) return [f]; let k = 1, m = 1e9; for (let i = 1; i < p.length; i++) { const d = Math.abs(p.slice(0, i).join(" ").length - p.slice(i).join(" ").length); if (d < m) { m = d; k = i; } } return [p.slice(0, k).join(" "), p.slice(k).join(" ")]; };
export function scritta(righe, { max = 186, y = 770, passo = .98, peso = 750, font = "Geist", stretta = -.036, largo = 600 } = {}) {
  return stampa((x) => {
    const carattere = (corpo) => { x.font = `${peso} ${corpo}px "${font}"`; x.letterSpacing = stretta * corpo + "px"; }; carattere(max);
    const corpo = Math.min(max, ...righe.map((r) => max * largo / x.measureText(r).width)); carattere(corpo); x.textAlign = "center";
    righe.forEach((r, i) => x.fillText(r, 350 + stretta / 2 * corpo, y + (i - (righe.length - 1) / 2) * corpo * passo + corpo * .35));
  });
}
export function schermo(disegna, w = 700, h = 1400, k = 1.7) {
  const tela = document.createElement("canvas"); tela.width = Math.round(w * k); tela.height = Math.round(h * k); const c = tela.getContext("2d");
  const t = new THREE.CanvasTexture(tela); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return { tela, texture: t, disegna(stato) { c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, w, h); disegna(c, stato); t.needsUpdate = true; } };
}

/* ---------------------------------------------------------------- il cartellino: un rettangolo con un foro. Con gli angoli tagliati è un cartellino, tondi è un telefono, corto è il marchio di Officina */
export const MISURE = { w: 700, h: 1400, spesso: 30, angolo: 150, basso: 54, foro: 31, foroY: 700 - 118, bordo: 7 };
const PASSI = 26, FORO = 56, SMUSSI = 6;
function lastraForata(m) {
  const { w, h, spesso, angolo, tondo, basso, foro, foroY, bordo } = m;                // angolo = taglio degli angoli alti; tondo = 0 cartellino, >0 raggio pieno
  const P = [];
  const spigolo = (sx, sy, giro, tagliato) => {
    for (let i = 0; i < PASSI; i++) {
      const u = i / (PASSI - 1), a = u * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
      const R = tagliato ? tondo : basso, x1 = -R + R * ca, y1 = -R + R * sa;            // angolo tondo
      let x = x1, y = y1;
      if (tagliato && angolo > 0) {                                                    // angolo tagliato, con i due spigoli appena ammorbiditi
        const r = 40, q = r * Math.tan(Math.PI / 8), primo = u < .5;
        x = primo ? -r + r * ca : -angolo - q + r * ca; y = primo ? -angolo - q + r * sa : -r + r * sa;
        x = mix(x1, x, m.taglio); y = mix(y1, y, m.taglio);
      }
      const rot = giro * Math.PI / 2, c = Math.cos(rot), s = Math.sin(rot);
      P.push({ x: sx * w / 2 + x * c - y * s, y: sy * h / 2 + x * s + y * c, nx: ca * c - sa * s, ny: ca * s + sa * c });
    }
  };
  spigolo(1, -1, 3, false); spigolo(1, 1, 0, true); spigolo(-1, 1, 1, true); spigolo(-1, -1, 2, false);
  const F = []; for (let i = 0; i < FORO; i++) { const a = -i / FORO * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a); F.push({ x: foro * c, y: foroY + foro * s, nx: -c, ny: -s }); }
  const pos = [], nor = [], uv = [], fac = [], ind = [];
  const metti = (x, y, z, nx, ny, nz, f) => { pos.push(x, y, z); nor.push(nx, ny, nz); uv.push(x / w + .5, y / h + .5); fac.push(f); return pos.length / 3 - 1; };
  const Z = spesso / 2, b = Math.min(bordo, Z * .98);
  const giro = (Q) => {                                                                // il fianco: dal bordo davanti a quello dietro, con gli smussi tondi
    const righe = [];
    for (let l = 0; l < 2; l++) for (let j = 0; j <= SMUSSI; j++) {
      const be = (l ? 1 - j / SMUSSI : j / SMUSSI) * Math.PI / 2, dentro = b * (1 - Math.sin(be)), z = (Z - b * (1 - Math.cos(be))) * (l ? -1 : 1);
      const f = (l ? -1 : 1) * (be < .95 ? 1 : 0), riga = [];
      for (const p of Q) riga.push(metti(p.x - p.nx * dentro, p.y - p.ny * dentro, z, p.nx * Math.sin(be), p.ny * Math.sin(be), Math.cos(be) * (l ? -1 : 1), f));
      righe.push(riga);
    }
    for (let j = 0; j < righe.length - 1; j++) for (let i = 0; i < Q.length; i++) { const k = (i + 1) % Q.length, a = righe[j][i], c = righe[j][k], d = righe[j + 1][i], e = righe[j + 1][k]; ind.push(a, d, c, c, d, e); }
  };
  giro(P); giro(F);
  const v2 = (Q) => Q.map((p) => new THREE.Vector2(p.x - p.nx * b, p.y - p.ny * b));
  const fuori = v2(P), dentro = v2(F), tri = THREE.ShapeUtils.triangulateShape(fuori, [dentro]), tutti = [...fuori, ...dentro];
  for (const l of [1, -1]) { const i0 = pos.length / 3; tutti.forEach((p) => metti(p.x, p.y, l * Z, 0, 0, l, l)); tri.forEach(([a, c, d]) => (l > 0 ? ind.push(i0 + a, i0 + c, i0 + d) : ind.push(i0 + a, i0 + d, i0 + c))); }
  return { pos, nor, uv, fac, ind };
}
function versa(g, d) {
  g.setAttribute("position", new THREE.Float32BufferAttribute(d.pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(d.nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(d.uv, 2)); g.setAttribute("faccia", new THREE.Float32BufferAttribute(d.fac, 1)); g.setIndex(d.ind); g.boundingBox = null; return g;
}
const VERTICE_FACCE = /* glsl */ `
  attribute float faccia; varying vec3 vN, vW, vP; varying vec2 vUv; varying float vF;
  void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vP = position; vN = normalize(mat3(modelMatrix) * normal); vUv = uv; vF = faccia; gl_Position = projectionMatrix * viewMatrix * w; }`;
const vuota = (() => { const c = document.createElement("canvas"); c.width = c.height = 4; const x = c.getContext("2d"); x.fillStyle = "#000"; x.fillRect(0, 0, 4, 4); return () => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; return t; }; })();

/* Le manopole (c.u.NOME.value, i colori con .set("#rrggbb")). A = la faccia davanti, B = quella dietro
   uDavanti uDietro uBordo   i colori del cartone           uSegnoA uSegnoB   che cosa c'è stampato (stampa, scritta)     uInchA uInchB   il colore dell'inchiostro
   uSchermo uIride           la faccia dietro si accende: la pagina (schermo().texture) si apre a cerchio dal foro, uIride = raggio in pixel; 1750 = tutta
   uPiatto                   1 = niente luce, colori esatti (per il marchio)      uLucido   quanto brilla      uNebbia uFondo   da 0 a 1 sfuma verso il colore di fondo: chi sta lontano
   uDito uAlto               l'ombra della mano sullo schermo: x, y del dito, inclinazione, forza da 0 a 1; e quanto è alto sopra lo schermo */
export function Cartellino({ davanti = "#adff00", dietro = "#061d33", bordo = "#fcfaf8" } = {}) {
  const nero = vuota(), u = {
    uDavanti: { value: lin(davanti) }, uDietro: { value: lin(dietro) }, uBordo: { value: lin(bordo) }, uFianco: { value: lin("#0b2743") },
    uSegnoA: { value: nero }, uSegnoB: { value: nero }, uInchA: { value: lin("#061d33") }, uInchB: { value: lin("#fcfaf8") },
    uSchermo: { value: nero }, uIride: { value: 0 }, uForo: { value: new THREE.Vector2(0, MISURE.foroY) }, uMisura: { value: new THREE.Vector3(MISURE.w, MISURE.h, 80) },
    uTelefono: { value: 0 }, uPiatto: { value: 0 }, uLucido: { value: .16 }, uNebbia: { value: 0 }, uFondo: { value: lin("#061d33") }, uDito: { value: new THREE.Vector4(0, 0, 0, 0) }, uAlto: { value: 60 },
  };
  const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERTICE_FACCE, fragmentShader: LUCE + /* glsl */ `
    uniform vec4 uDito; uniform float uAlto;
    float ombraMano(vec2 p) {
      vec2 o = uDito.xy + vec2(.30, -.55) * uAlto, d = vec2(sin(uDito.z), -cos(uDito.z)), q = p - o; float s = 16. + .30 * uAlto;
      float t = clamp(dot(q, d), 0., 300.), a = length(q - d * t) - 38., b = length(q - d * 400. - vec2(d.y, -d.x) * -96.) - 128.; vec2 r = q - d * 820. - vec2(d.y, -d.x) * -110.; float c = max(abs(dot(r, vec2(d.y, -d.x))) - 120., abs(dot(r, d)) - 330.);
      return uDito.w * (1. - smoothstep(-s, s, min(min(a, b), c)));
    }
    uniform vec3 uDavanti, uDietro, uBordo, uFianco, uInchA, uInchB, uFondo, uMisura; uniform vec2 uForo; uniform sampler2D uSegnoA, uSegnoB, uSchermo;
    uniform float uIride, uTelefono, uPiatto, uLucido, uNebbia; varying vec3 vN, vW, vP; varying vec2 vUv; varying float vF;
    float tondo(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
    void main() {
      vec3 n = normalize(vN), v = normalize(cameraPosition - vW), base; float lucido = uLucido, piatto = uPiatto;
      if (vF > .5) { float s = texture2D(uSegnoA, vUv).r; base = mix(uDavanti, uInchA, s); lucido *= 1. - .8 * s; }
      else if (vF < -.5) { float s = texture2D(uSegnoB, vec2(1. - vUv.x, vUv.y)).r; base = mix(uDietro, uInchB, s); }
      else { base = mix(uBordo, uFianco, uTelefono); lucido = mix(.05, .5, uTelefono); }
      vec3 c = illumina(base, n, v, lucido, piatto);
      if (vF < -.5 && uIride > 0.) {                                                  // la faccia dietro si accende: lo schermo si apre a cerchio dal foro
        vec2 p = vec2(-vP.x, vP.y); float d = tondo(p, uMisura.xy * .5 - 17., uMisura.z - 15.), e = length(p - uForo) - uIride, a = 1. - smoothstep(-.8, .8, max(d, e));
        vec3 s = texture2D(uSchermo, vec2(1. - vUv.x, vUv.y)).rgb; float luce = 1. + .9 * exp(-pow(e / 46., 2.));
        vec3 r = reflect(-v, n); float vetro = .30 * lastra(r.x + .35 * r.y, -.52, .13, .05) + .12 * lastra(r.x + .35 * r.y, -.80, .05, .05);
        c = mix(c, s * luce * mix(.55, 1., smoothstep(.2, .98, abs(n.z))) * mix(vec3(1.), vec3(.60, .66, .76), ombraMano(p)) + vetro, a);
      }
      gl_FragColor = vec4(mix(c, uFondo, uNebbia), 1.);
    }` });
  const g = new THREE.BufferGeometry(), corpo = new THREE.Mesh(g, m), gruppo = new THREE.Group(); corpo.frustumCulled = false; gruppo.add(corpo);

  /* gli occhielli: un anello di cartone intorno al foro, uno per faccia. Quello dietro alla fine può diventare l'anello del marchio */
  const FRAM = LUCE + `uniform vec3 uColore, uFondo; uniform float uPiatto, uNebbia; varying vec3 vN, vW, vP; void main() { gl_FragColor = vec4(mix(illumina(uColore, normalize(vN), normalize(cameraPosition - vW), .10, uPiatto), uFondo, uNebbia), 1.); }`;
  function Anello(colore, verso) {
    const gA = new THREE.BufferGeometry(), uA = { uColore: { value: lin(colore) }, uPiatto: u.uPiatto, uNebbia: u.uNebbia, uFondo: u.uFondo };
    const mesh = new THREE.Mesh(gA, new THREE.ShaderMaterial({ uniforms: uA, vertexShader: VERTICE_FACCE, fragmentShader: FRAM, side: THREE.DoubleSide })); mesh.frustumCulled = false; gruppo.add(mesh); let prima = "";
    return { mesh, u: uA, fai({ raggio, grosso, apre = 0, z, alto = .42 }) {               // apre = gradi del varco: in alto a destra per chi guarda quella faccia
      const k = [raggio, grosso, apre, z, alto].map((x) => x.toFixed(2)).join(); if (k === prima) return; prima = k;
      const pos = [], nor = [], uv = [], fac = [], ind = [], N = 96, M = 14, da = ((verso > 0 ? 45 : 135) + apre / 2) * Math.PI / 180, arco = (360 - apre) * Math.PI / 180;
      const punto = (b, cx, cy, out) => { const r = grosso * Math.cos(b), s = Math.sin(b); pos.push(cx + out[0] * r, cy + out[1] * r, verso * (z + Math.max(0, s) * grosso * alto)); nor.push(out[0] * Math.cos(b), out[1] * Math.cos(b), verso * Math.max(.15, s)); uv.push(0, 0); fac.push(1); };
      for (let i = 0; i <= N; i++) { const a = da + i / N * arco, c = Math.cos(a), s = Math.sin(a); for (let j = 0; j <= M; j++) punto(j / M * Math.PI, raggio * c, raggio * s, [c, s]); }
      for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; ind.push(a, b, a + 1, a + 1, b, b + 1); }
      if (apre > .01) for (const [a, w] of [[da, -1], [da + arco, 1]]) {                  // le due punte tonde
        const cx = raggio * Math.cos(a), cy = raggio * Math.sin(a), t = [-Math.sin(a) * w, Math.cos(a) * w], o = [Math.cos(a), Math.sin(a)], i0 = pos.length / 3;
        for (let i = 0; i <= 14; i++) { const q = i / 14 * Math.PI, out = [o[0] * Math.cos(q) + t[0] * Math.sin(q), o[1] * Math.cos(q) + t[1] * Math.sin(q)]; for (let j = 0; j <= 7; j++) punto(j / 7 * Math.PI / 2, cx, cy, out); }
        for (let i = 0; i < 14; i++) for (let j = 0; j < 7; j++) { const p = i0 + i * 8 + j, b = p + 8; ind.push(p, b, p + 1, p + 1, b, b + 1); }
      }
      versa(gA, { pos, nor, uv, fac, ind });
    } };
  }
  const anelloA = Anello("#061d33", 1), anelloB = Anello("#fcfaf8", -1); let chiave = "";
  /* la fotocamera del telefono: chiude il foro da dietro */
  const lente = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: "varying vec2 q; void main() { q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "varying vec2 q; void main() { float d = length(q); vec3 c = mix(vec3(.0025, .006, .012), vec3(.012, .035, .075), smoothstep(.62, .50, d)); c += vec3(.16, .26, .42) * smoothstep(.24, .10, length(q - vec2(.20, .24))); gl_FragColor = vec4(c, 1.); }" })); lente.frustumCulled = false; gruppo.add(lente);
  /* telefono: 0 cartellino, 1 telefono, in mezzo tutte le forme fra i due. Le misure si possono cambiare una per una */
  function forma({ telefono = 0, w = MISURE.w, h = MISURE.h, spesso = mix(MISURE.spesso, 38, telefono), foro = mix(MISURE.foro, 19, telefono), foroY = mix(MISURE.foroY, h / 2 - 62, telefono), raggio = 96, taglio = 1 - telefono, basso = mix(MISURE.basso, 96, telefono) } = {}) {
    const d = { w, h, spesso, angolo: MISURE.angolo, tondo: raggio, taglio, basso, foro, foroY, bordo: mix(MISURE.bordo, 11, telefono) }, k = JSON.stringify(d);
    if (k !== chiave) { chiave = k; versa(g, lastraForata(d)); }
    u.uForo.value.set(0, foroY); u.uMisura.value.set(w, h, raggio); u.uTelefono.value = telefono; anelloA.mesh.position.y = anelloB.mesh.position.y = foroY; lente.visible = telefono > .5; lente.position.set(0, foroY, -spesso / 2 + 3); lente.scale.setScalar(foro + 3);
    const via = stringi(telefono * 2.2); anelloA.mesh.scale.setScalar(Math.max(.001, 1 - via)); anelloB.mesh.scale.copy(anelloA.mesh.scale); anelloA.mesh.visible = anelloB.mesh.visible = via < .99;
  }
  forma(); for (const a of [anelloA, anelloB]) a.fai({ raggio: 46, grosso: 13, z: MISURE.spesso / 2 });
  return { gruppo, corpo, anelloA, anelloB, lente, u, forma };
}
/* Telefono: lo stesso pezzo già pronto e acceso. pagina = schermo(…). Muovi .gruppo: con rotazione zero lo schermo guarda in camera */
export function Telefono(pagina, { scocca = "#061d33" } = {}) {
  const c = Cartellino({ davanti: scocca }), gruppo = new THREE.Group(); c.forma({ telefono: 1 }); c.u.uSchermo.value = pagina.texture; c.u.uIride.value = 1750; c.gruppo.rotation.y = Math.PI; gruppo.add(c.gruppo);
  return { ...c, gruppo };
}

/* ---------------------------------------------------------------- lo spago: due colori ritorti. Una striscia che guarda sempre la camera, con l'ombra di un cilindro. tira(curva): curva(k) torna [x, y, z] per k da 0 a 1 */
export function Spago({ a = "#fcfaf8", b = "#061d33", grosso = 5.5, passo = 26, punti = 60 } = {}) {
  const u = { uA: { value: lin(a) }, uB: { value: lin(b) }, uPasso: { value: passo }, uNebbia: { value: 0 }, uFondo: { value: lin("#061d33") } };
  const m = new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: "attribute vec2 dove; varying vec2 vD; void main() { vD = dove; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `
    uniform vec3 uA, uB, uFondo; uniform float uPasso, uNebbia; varying vec2 vD;
    void main() { float x = vD.x, q = fract((vD.y + x * 11.) / uPasso), s = smoothstep(.40, .46, q) * (1. - smoothstep(.90, .96, q)); float luce = .55 + .5 * sqrt(max(0., 1. - pow(min(abs(x + .25) / 1.25, 1.), 2.))); gl_FragColor = vec4(mix(mix(uA, uB, s) * luce, uFondo, uNebbia), 1.); }` });
  const g = new THREE.BufferGeometry(), pos = new Float32Array((punti + 1) * 6), dove = new Float32Array((punti + 1) * 4), ind = [];
  for (let i = 0; i < punti; i++) ind.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 2, 2 * i + 1, 2 * i + 3);
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("dove", new THREE.BufferAttribute(dove, 2)); g.setIndex(ind);
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false;
  function tira(curva, spessore = grosso) {
    let lungo = 0, prima = null; const Q = []; for (let i = 0; i <= punti; i++) Q.push(curva(i / punti));
    for (let i = 0; i <= punti; i++) {
      const p = Q[i], q = Q[Math.min(i + 1, punti)], r = Q[Math.max(i - 1, 0)], dx = q[0] - r[0], dy = q[1] - r[1], n = Math.hypot(dx, dy) || 1; if (prima) lungo += Math.hypot(p[0] - prima[0], p[1] - prima[1], p[2] - prima[2]); prima = p;
      for (const l of [0, 1]) { const w = l ? 1 : -1, j = (2 * i + l); pos[3 * j] = p[0] - dy / n * spessore * w; pos[3 * j + 1] = p[1] + dx / n * spessore * w; pos[3 * j + 2] = p[2]; dove[2 * j] = w; dove[2 * j + 1] = lungo; }
    }
    g.attributes.position.needsUpdate = true; g.attributes.dove.needsUpdate = true; g.boundingBox = null;
  }
  return { mesh, u, tira };
}

/* ---------------------------------------------------------------- l'ombra sul muro: morbida, l'unica di tutto il video. uMezzo = metà larghezza e metà altezza, uSfuma e uRaggio in pixel, uForza da 0 a 1 */
export function Ombra({ colore = "#061d33" } = {}) {
  const u = { uColore: { value: lin(colore) }, uForza: { value: .2 }, uMezzo: { value: new THREE.Vector2(350, 700) }, uSfuma: { value: 80 }, uRaggio: { value: 90 } };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: false, depthWrite: false, depthTest: false, vertexShader: "varying vec2 p; void main() { p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `
    uniform vec3 uColore; uniform vec2 uMezzo; uniform float uForza, uSfuma, uRaggio; varying vec2 p;
    void main() { vec2 q = abs(p) - uMezzo + uRaggio; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - uRaggio, a = 1. - smoothstep(-uSfuma, uSfuma, d); a = a * a * (3. - 2. * a) * uForza; gl_FragColor = vec4(uColore * a, a); }`, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3600), m); mesh.renderOrder = -10; mesh.frustumCulled = false; mesh.userData.ferma = true;      // è già sfocata: non serve contarla per la scia
  return { mesh, u };
}

/* ---------------------------------------------------------------- appeso: cartellino, cappio, spago e ombra che si muovono insieme
   posa({ x, y, z, rx, ry, rz, scala, ancora: [x, y], stacca, pizzico, forza })   x, y = centro del cartellino; ancora = dove sale lo spago; stacca 0 → 1 lo spago se ne va in su;
   pizzico = di quanto vibra (pixel); forza = quanto è scura l'ombra; sfuma, muro, larga, alta = quanto è morbida, lontana e grande; nebbia 0 → 1 = quanto è lontano lui */
export function Appeso(scena, opzioni) {
  const c = Cartellino(opzioni), filo = Spago({ punti: 72 }), cappio = [Spago({ punti: 20 }), Spago({ punti: 20 })], ombra = Ombra(), Q = new THREE.Vector3(), NODO = 215;
  scena.add(ombra.mesh, c.gruppo, filo.mesh); cappio.forEach((q) => c.gruppo.add(q.mesh)); let foroY = MISURE.foroY, spesso = MISURE.spesso;
  cappio.forEach((q, i) => q.tira((k) => { const v = i ? -1 : 1, x = 16 * v * Math.sin(Math.PI * Math.min(1, k * 1.12)); return [x, mix(0, NODO, k), v * (MISURE.spesso / 2 + 11) * (1 - k * k)]; }));
  const forma = (m = {}) => { c.forma(m); foroY = c.u.uForo.value.y; cappio.forEach((q) => { q.mesh.position.y = foroY + 4; }); }; forma();
  return { ...c, filo, cappio, ombra, forma,
    vedi(si) { c.gruppo.visible = filo.mesh.visible = ombra.mesh.visible = si; },
    posa({ x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, scala = 1, ancora, stacca = 0, pizzico = 0, forza = .2, sfuma = 95, muro = 150, larga = 350, alta = 690, nebbia = 0 }) {
      c.gruppo.position.set(x, y, z); c.gruppo.rotation.set(rx, ry, rz); c.gruppo.scale.setScalar(scala); c.gruppo.updateMatrixWorld(true); c.u.uNebbia.value = nebbia; filo.u.uNebbia.value = nebbia; cappio.forEach((q) => { q.u.uNebbia.value = nebbia; q.mesh.visible = stacca <= 0; });
      Q.set(0, foroY + NODO + 4, 0).applyMatrix4(c.gruppo.matrixWorld); const [ax, ay] = ancora || [Q.x, 1500], su = 2600 * stacca * stacca, n = (Math.max(ay, Q.y + 60) - Q.y) / 900;
      filo.mesh.visible = c.gruppo.visible && stacca < 1; if (filo.mesh.visible) filo.tira((k) => [mix(Q.x, ax, k) + pizzico * Math.sin(Math.PI * k * Math.max(1, 2 * n)), mix(Q.y, Math.max(ay, Q.y + 60), k) + su, mix(Q.z, 0, k)], 5.6 * Math.max(.62, scala) * (1 + z / 2300));
      const cs = Math.abs(Math.cos(ry)), sn = Math.abs(Math.sin(ry)); ombra.mesh.position.set(x + .5 * muro * scala, y - .8 * muro * scala, -muro); ombra.mesh.rotation.z = rz; ombra.u.uMezzo.value.set((cs * larga + sn * spesso / 2) * scala, alta * scala); ombra.u.uSfuma.value = (sfuma + Math.max(0, z) * .2) * Math.max(.5, scala); ombra.u.uRaggio.value = Math.min(90 * scala, ombra.u.uMezzo.value.x); ombra.u.uForza.value = forza;
    } };
}

/* ---------------------------------------------------------------- lo scoppio: mini cartellini che scappano da dietro all'oggetto, tutto intorno, e ricadono. Davanti non passa niente, così non sporcano la mano
   al(t, x, y)   t = secondi dallo scoppio; x, y = da dove partono; corsa = quanto vanno lontano */
export function Scoppio(scena, { quanti = 30, colori = ["#adff00", "#061d33"] } = {}) {
  const g = versa(new THREE.BufferGeometry(), lastraForata({ ...MISURE, spesso: 90, bordo: 20, taglio: 1, tondo: 96 })), caso = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  const pezzi = Array.from({ length: quanti }, (_, i) => { const n = i % 3 ? 0 : 1, c = Cartellino({ davanti: colori[n], dietro: colori[n] }); c.corpo.geometry = g; for (const a of [c.anelloA, c.anelloB]) c.gruppo.remove(a.mesh); c.gruppo.remove(c.lente); c.gruppo.visible = false; scena.add(c.gruppo); return c.gruppo; });
  return { al(t, x, y, { z = -190, corsa = 1, dura = .95 } = {}) {
    pezzi.forEach((m, i) => { m.visible = t > 0 && t < dura; if (!m.visible) return; const a = (i + .2 + .6 * caso(i + 3)) / quanti * 2 * Math.PI, v = (2700 + 1900 * caso(i + 21)) * corsa, k = (1 - Math.exp(-3.4 * t)) / 3.4;
      m.position.set(x + Math.cos(a) * v * k * .82, y + Math.sin(a) * v * k * 1.12 + 260 * k - 1500 * t * t, z - 160 * caso(i + 41)); m.rotation.set(6 * t * (caso(i + 5) - .3), 10 * t * (caso(i + 6) - .5) + i, a - 1.57 + 7 * t * (caso(i + 7) - .5)); m.scale.setScalar((.085 + .060 * caso(i + 61)) * Math.min(1, .4 + t / .12) * (1 - Math.pow(t / dura, 7))); });
  } };
}

/* ---------------------------------------------------------------- la mano: un guanto solo, scolpito da una formula (dita e palmo fusi insieme) e vestito con una manica.
   Lo zero è la punta dell'indice, che guarda in su: metti .gruppo dove deve toccare e avvicinalo con z. Si vede il dorso, come quando tocchi tu lo schermo */
function guanto(p) {
  const indice = fonde(osso(p, [16, -318, -2], [6, -190, 2], 46, 42), osso(p, [6, -190, 2], [0, -36, 0], 42, 36), 14);
  const medio = fonde(osso(p, [92, -330, 6], [88, -262, 2], 45, 44), osso(p, [88, -262, 2], [86, -270, -74], 44, 36), 16);
  const anulare = fonde(osso(p, [166, -338, 2], [162, -280, -4], 43, 42), osso(p, [162, -280, -4], [160, -290, -76], 42, 34), 16);
  const mignolo = fonde(osso(p, [232, -362, -8], [228, -318, -14], 38, 37), osso(p, [228, -318, -14], [226, -326, -74], 37, 30), 16);
  const q = [Math.max(Math.abs(p[0] - 124) - 78, 0), Math.max(Math.abs(p[1] + 420) - 74, 0), Math.max(Math.abs(p[2] + 4) - 6, 0)], palmo = Math.hypot(...q) - 58;
  const polso = osso(p, [128, -470, -6], [134, -640, -6], 92, 84, .82);
  const pollice = fonde(osso(p, [52, -470, 6], [-44, -372, 14], 50, 43), osso(p, [-44, -372, 14], [-66, -286, 2], 43, 34), 22);
  let d = fonde(fonde(medio, anulare, 9), mignolo, 9); d = fonde(d, palmo, 46); d = fonde(d, indice, 12); d = fonde(d, fonde(indice, palmo, 60), 4); d = fonde(d, polso, 60); return fonde(d, pollice, 34);
}
export function Mano({ colore = "#fcfaf8", manica = "#061d33", polsino = "#adff00" } = {}) {
  const g = new THREE.Group(), pelle = Argilla(colore), stoffa = Argilla(manica), bordo = Argilla(polsino); stoffa.side = THREE.DoubleSide;
  g.add(new THREE.Mesh(scolpisci(guanto, [-122, -650, -122], [290, 16, 78], 6.5), pelle));
  const tubo = (y0, y1, r0, r1, m) => { const q = new THREE.Mesh(tornito([[y0 - 8, r0 - 14], [y0 - 2, r0 - 4], [y0 + 6, r0], [y1 - 6, r1], [y1 + 2, r1 - 4], [y1 + 6, r1 - 14], [y1 + 2, r1 - 26]]), m); q.scale.z = .84; q.position.set(133, 0, -6); g.add(q); };
  tubo(-640, -574, 112, 108, bordo); tubo(-1900, -618, 196, 126, stoffa);
  g.traverse((o) => { o.frustumCulled = false; });
  const gruppo = new THREE.Group(); gruppo.add(g); return { gruppo };
}
