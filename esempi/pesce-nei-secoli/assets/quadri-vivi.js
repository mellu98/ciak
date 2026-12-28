/* QUADRI VIVI: prende dei dipinti fermi e li fa vivere, uno dentro l'altro.

   Due cose che un normale slideshow non fa:
   1. il soggetto si muove davvero. Ogni quadro ha due immagini, l'opera intera e il solo fondo, più una
      maschera del soggetto. Il soggetto viene piegato da un'onda (un pesce nuota, una bandiera sventola)
      e sotto resta il fondo dipinto, senza buchi.
   2. un quadro diventa l'altro con la materia del quadro nuovo: tessere, rullo di stampa, nastro rovinato,
      pennellate. Se il soggetto è nello stesso punto in tutti i quadri, sembra che cambi solo l'epoca.

   Tutto dipende solo dal tempo che gli passi: stesso secondo, stesso fotogramma. Va bene per Hyperframes.

   Uso:
     const q = QuadriVivi(canvas, {
       L: 1080, A: 1920,
       quadri: [{opera:'assets/1.jpg', fondo:'assets/1_fondo.jpg', luce:'fuoco', punto:[300,1800]}, ...],
       maschera: 'assets/soggetto.png',             // bianco = soggetto. Una sola per tutti i quadri
       asse: {x:535, y:930, gradi:12, lungo:900},   // centro, inclinazione e lunghezza del soggetto
     });
     await q.pronto;
     q.disegna({t, da:0, a:1, passaggio:'tessere', p:0.4, origine:[860,850], zoom:1, centro:[540,960], ruota:0, onda:1});

   luce:       niente | fuoco | riflesso | stampa | nastro
   passaggio:  taglio | tessere | rullo | nastro | pennello
   onda:       0 fermo, 1 nuoto normale, 2 forte. */
(function () {
  const LUCI = { niente: 0, fuoco: 1, riflesso: 2, stampa: 3, nastro: 4 };
  const PASSAGGI = { taglio: 0, tessere: 1, rullo: 2, nastro: 3, pennello: 4 };

  const VERTICI = 'attribute vec2 v;void main(){gl_Position=vec4(v,0.,1.);}';
  const COLORI = `
precision highp float;
uniform sampler2D uOa,uFa,uOb,uFb,uM;
uniform vec2 uWH,uCentro,uOrigine,uLa,uLb;
uniform vec4 uAsse;                    // x, y, angolo, lunghezza
uniform float uT,uP,uZoom,uRuota,uOnda,uLuceA,uLuceB,uModo,uUnico;

float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2  h22(vec2 p){return vec2(h2(p),h2(p+19.19));}
float rumore(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float nuvola(vec2 p){return .5*rumore(p)+.25*rumore(p*2.03)+.125*rumore(p*4.1)+.0625*rumore(p*8.2);}

vec3 leggi(sampler2D op,sampler2D fo,vec2 px,float t){
  float c=cos(uAsse.z),s=sin(uAsse.z),L=uAsse.w;
  vec2 d=px-uAsse.xy;
  float lx=(d.x*c-d.y*s)/L;                                    // lungo il soggetto, muso a destra
  float coda=pow(clamp((.30-lx)/.82,0.,1.),1.5);               // la testa quasi ferma, la coda libera
  float on=uOnda*L*(.060*coda*sin(lx*5.0+t*6.6)+.006*sin(t*6.6+2.2));
  vec2 q=px-on*vec2(s,c);
  float m=texture2D(uM,q/uWH).r;
  return mix(texture2D(fo,px/uWH).rgb,texture2D(op,q/uWH).rgb,m);
}

vec3 quadro(sampler2D op,sampler2D fo,vec2 px,float luce,vec2 pl){
  float t=uT;
  if(luce>2.5&&luce<3.5)t=floor(uT*12.)/12.;                   // la stampa si muove a scatti, come carta
  if(luce>3.5){                                                // nastro: righe che tremano
    float r=floor(px.y/3.);
    px.x+=(h1(r+floor(uT*30.)*7.)-.5)*3.2;
    float banda=fract(uT*.23)*uWH.y*1.3-uWH.y*.15;
    px.x+=26.*exp(-pow((px.y-banda)/34.,2.))*sin(px.y*.5+uT*40.);
  }
  vec3 k=leggi(op,fo,px,t);
  if(luce>.5&&luce<1.5){                                       // fuoco
    float f=.55+.25*sin(uT*11.3+1.)*sin(uT*7.1)+.20*sin(uT*23.7)*sin(uT*3.3+2.);
    float v=smoothstep(uWH.y*1.05,0.,distance(px,pl));
    k*=mix(vec3(.86,.83,.80),vec3(1.22,1.14,1.02),f*v+.25*(1.-v));
  }else if(luce>1.5&&luce<2.5){                                // riflesso che scivola sulle tessere
    float b=px.x*.55+px.y-(mod(uT,2.6)*1700.-500.);
    float g=dot(k,vec3(.3,.59,.11));
    k+=exp(-pow(b/150.,2.))*.42*g*(.6+.8*h2(floor(px/14.)));
  }else if(luce>2.5&&luce<3.5){                                // fuori registro che balla
    float n=floor(uT*12.);
    vec2 o=(vec2(h1(n),h1(n+3.))-.5)*4.4;
    k.r=mix(k.r,leggi(op,fo,px+o,t).r,.85);
    k*=1.-.035*h1(n+9.);
  }else if(luce>3.5){                                          // nastro: colore che scappa, righe, grana
    k.r=leggi(op,fo,px-vec2(5.,0.),t).r;k.b=leggi(op,fo,px+vec2(4.,0.),t).b;
    k*=.93+.07*sin(px.y*2.1);
    k+=(h2(px+floor(uT*30.)*vec2(17.,31.))-.5)*.085;
  }
  return k;
}

void main(){
  vec2 px=vec2(gl_FragCoord.x,uWH.y-gl_FragCoord.y);
  vec2 d=px-uWH*.5;float c=cos(uRuota),s=sin(uRuota);
  px=uCentro+vec2(d.x*c+d.y*s,-d.x*s+d.y*c)/uZoom;
  px=clamp(px,vec2(1.),uWH-1.);
  if(uUnico>.5){gl_FragColor=vec4(quadro(uOa,uFa,px,uLuceA,uLa),1.);return;}
  float k=0.,bordo=0.;vec2 pa=px,pb=px;
  if(uModo<.5){k=step(.5,uP);}
  else if(uModo<1.5){                                          // tessere: partono dall'origine
    float dim=44.;vec2 g=px/dim,i=floor(g),f=fract(g);float md=9.,m2=9.;vec2 id=i;
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y));
      vec2 r=o+.5+.72*(h22(i+o)-.5)-f;float e=dot(r,r);
      if(e<md){m2=md;md=e;id=i+o;}else if(e<m2)m2=e;}
    float so=.74*distance((id+.5)*dim,uOrigine)/(uWH.y*.62)+.26*h2(id+3.);
    float q=uP*1.12-so;k=step(0.,q);
    bordo=smoothstep(.16,0.,abs(q))*k*.55-(1.-smoothstep(0.,.10,sqrt(m2)-sqrt(md)))*k*smoothstep(.30,.0,q)*.55;
  }else if(uModo<2.5){                                         // rullo di stampa dall'alto
    float y=uP*(uWH.y+360.)-180.+26.*(nuvola(vec2(px.x*.012,uP*3.))-.5);
    k=step(px.y,y);float e=(px.y-y);
    bordo=-.75*smoothstep(150.,0.,e)*step(0.,e)-.35*smoothstep(-70.,0.,e)*step(e,0.);
  }else if(uModo<3.5){                                         // nastro: le righe saltano una per volta
    float r=floor(px.y/18.),caos=1.-abs(2.*uP-1.);
    float dx=(h1(r+floor(uP*9.)*13.)-.5)*280.*caos*step(.35,h1(r*1.7+floor(uP*9.)));
    pa.x+=dx;pb.x+=dx;k=step(h1(r*3.1),uP*1.04-.02);
    bordo=.30*caos*(h2(px*.7+uP*90.)-.4)*step(.72,h1(r+floor(uP*14.)));
  }else{                                                       // pennellate larghe
    float so=.62*(px.x*.35+px.y)/(uWH.y+uWH.x*.35)+.38*nuvola(vec2(px.x*.0035+px.y*.0009,px.y*.022));
    float q=uP*1.15-.05-so;k=smoothstep(0.,.018,q);bordo=-.22*smoothstep(.05,0.,abs(q));
  }
  vec3 A=quadro(uOa,uFa,clamp(pa,vec2(1.),uWH-1.),uLuceA,uLa);
  vec3 B=quadro(uOb,uFb,clamp(pb,vec2(1.),uWH-1.),uLuceB,uLb);
  vec3 r=mix(A,B,k);
  r=bordo>0.?r+bordo*(1.-r*.4):r*(1.+bordo);
  gl_FragColor=vec4(r,1.);
}`;

  function QuadriVivi(canvas, o) {
    const L = o.L || 1080, A = o.A || 1920;
    canvas.width = L; canvas.height = A;
    const gl = canvas.getContext('webgl', { preserveDrawingBuffer: true, antialias: false, alpha: false });
    if (!gl) throw new Error('Quadri vivi: WebGL non disponibile');
    const pezzo = (tipo, testo) => {
      const s = gl.createShader(tipo); gl.shaderSource(s, testo); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('Quadri vivi: ' + gl.getShaderInfoLog(s));
      return s;
    };
    const pr = gl.createProgram();
    gl.attachShader(pr, pezzo(gl.VERTEX_SHADER, VERTICI)); gl.attachShader(pr, pezzo(gl.FRAGMENT_SHADER, COLORI));
    gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const v = gl.getAttribLocation(pr, 'v'); gl.enableVertexAttribArray(v); gl.vertexAttribPointer(v, 2, gl.FLOAT, false, 0, 0);
    const u = n => gl.getUniformLocation(pr, n);
    ['uOa', 'uFa', 'uOb', 'uFb', 'uM'].forEach((n, i) => gl.uniform1i(u(n), i));
    gl.viewport(0, 0, L, A);

    const carica = src => new Promise((ok, no) => {
      const im = new Image(); im.onload = () => {
        const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
        for (const [k, w] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
          [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, w);
        ok(t);
      };
      im.onerror = () => no(new Error('Quadri vivi: immagine non trovata, ' + src)); im.src = src;
    });
    let Q = [], M = null;
    const pronto = Promise.all([carica(o.maschera), ...o.quadri.map(async q => {
      const opera = await carica(q.opera);
      return { opera, fondo: q.fondo ? await carica(q.fondo) : opera, luce: LUCI[q.luce] || 0, punto: q.punto || [L / 2, A / 2] };
    })]).then(r => { M = r[0]; Q = r.slice(1); });

    const lega = (i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); };
    function disegna(s) {
      if (!M) return;
      const a = Q[s.da], b = Q[s.a === undefined ? s.da : s.a], p = s.p || 0;
      lega(0, a.opera); lega(1, a.fondo); lega(2, b.opera); lega(3, b.fondo); lega(4, M);
      gl.uniform2f(u('uWH'), L, A);
      const c = s.centro || [L / 2, A / 2]; gl.uniform2f(u('uCentro'), c[0], c[1]);
      const g = s.origine || [L / 2, A / 2]; gl.uniform2f(u('uOrigine'), g[0], g[1]);
      gl.uniform2f(u('uLa'), a.punto[0], a.punto[1]); gl.uniform2f(u('uLb'), b.punto[0], b.punto[1]);
      gl.uniform4f(u('uAsse'), o.asse.x, o.asse.y, o.asse.gradi * Math.PI / 180, o.asse.lungo);
      gl.uniform1f(u('uT'), s.t || 0); gl.uniform1f(u('uP'), p); gl.uniform1f(u('uZoom'), s.zoom || 1);
      gl.uniform1f(u('uRuota'), (s.ruota || 0) * Math.PI / 180); gl.uniform1f(u('uOnda'), s.onda === undefined ? 1 : s.onda);
      gl.uniform1f(u('uLuceA'), a.luce); gl.uniform1f(u('uLuceB'), b.luce);
      gl.uniform1f(u('uModo'), PASSAGGI[s.passaggio] || 0); gl.uniform1f(u('uUnico'), a === b || p <= 0 ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    /* Il copione: tutto il film in una tabella, e q.al(t) disegna il secondo t.
         q.copione({
           atti:   [{quadro:0, da:0}, {quadro:1, da:1.75, dura:.45, passaggio:'tessere', origine:[860,850]}, ...],
           camera: [{t:0, zoom:3.2, centro:[860,825]}, {t:.9, zoom:1, centro:[540,960], passo:'expo.out'}, ...],
           scosse: [{t:3.4, forza:16}],
         });
       Ogni riga della camera dice dove si arriva e in che secondo; «passo» è il modo di arrivarci (i nomi di GSAP),
       'taglio' vuol dire di scatto. Prima della seconda riga si resta fermi sulla prima. */
    let F = { atti: [{ quadro: 0, da: 0 }], camera: [{ t: 0 }], scosse: [] };
    const curva = n => n === 'taglio' ? (x => x < 1 ? 0 : 1) : (window.gsap && gsap.parseEase(n || 'none')) || (x => x);
    const copione = f => { F = Object.assign({ camera: [{ t: 0 }], scosse: [] }, f); };
    function inquadra(t) {
      const k = F.camera; let i = 0;
      while (i + 1 < k.length && t >= k[i + 1].t) i++;
      const piena = x => ({ zoom: x.zoom || 1, centro: x.centro || [L / 2, A / 2], ruota: x.ruota || 0 });
      const a = piena(k[i]);
      if (i + 1 >= k.length) return a;
      const n = k[i + 1], b = piena(n), x = curva(n.passo)((t - k[i].t) / (n.t - k[i].t));
      const zoom = Math.exp(Math.log(a.zoom) + (Math.log(b.zoom) - Math.log(a.zoom)) * x);
      const f = a.zoom === b.zoom ? x : (1 / zoom - 1 / a.zoom) / (1 / b.zoom - 1 / a.zoom);   // zoom attorno a un punto fermo
      return { zoom, centro: [0, 1].map(j => a.centro[j] + (b.centro[j] - a.centro[j]) * f), ruota: a.ruota + (b.ruota - a.ruota) * x };
    }
    function al(t) {
      const k = F.atti; let i = 0;
      while (i + 1 < k.length && t >= k[i + 1].da) i++;
      const x = k[i], p = i && x.dura ? Math.min(1, (t - x.da) / x.dura) : 1, c = inquadra(t);
      for (const s of F.scosse) if (t >= s.t && t < s.t + .5) {
        const d = t - s.t, f = s.forza * Math.exp(-11 * d);
        c.centro = [c.centro[0] + f * Math.sin(d * 95), c.centro[1] + f * Math.cos(d * 78)];
      }
      disegna({ t, da: p < 1 ? k[i - 1].quadro : x.quadro, a: x.quadro, passaggio: x.passaggio, p: p < 1 ? Math.max(p, 1e-4) : 0,
        origine: x.origine, onda: x.onda, zoom: c.zoom, centro: c.centro, ruota: c.ruota });
    }
    return { pronto, disegna, copione, al };
  }
  window.QuadriVivi = QuadriVivi;
})();
