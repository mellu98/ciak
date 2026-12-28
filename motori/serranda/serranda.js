/* SERRANDA: una serranda di metallo vera, disegnata riga per riga dalla scheda video.

   Cosa sa fare:
   1. scendere e salire, con il tonfo e le lamelle che ballano;
   2. cambiare scritta lamella per lamella, come i vecchi tabelloni degli aeroporti;
   3. aprire uno sportello a forma di telefono, con la luce che esce e bagna il metallo intorno;
   4. far passare le ore: giorno, tramonto, notte col lampione, alba.
   Dove la serranda non c'è il canvas è trasparente: quello che sta sotto nella pagina si vede.

   Tutto dipende solo dai numeri che gli passi: stesso secondo, stesso fotogramma. Va bene per Hyperframes.

   Uso:
     const s = Serranda(canvas, {L:1080, A:1920, passo:96, vernice:'#0e3557', porta:{x:190, y:830, w:700, h:1250, r:80}});
     s.scritta('chiuso', c => { c.fillStyle='#fcfaf8'; c.font='900 300px Geist'; c.fillText('CHIUSO', 100, 900); });
     s.disegna({t, alza:0, da:'chiuso', a:'dopo', giro:.4, porta:0, traccia:0, luce:0, ora:0, botto:.2});

   alza     0 chiusa, 1 tutta su          giro    0 prima scritta, 1 seconda scritta
   porta    0 sportello chiuso, 1 aperto  traccia 0-1 quanto contorno dello sportello si vede
   luce     0-1 luce che esce             ora     0 giorno, 1 tramonto, 2 notte, 3 alba (anche valori in mezzo)
   botto    secondi passati dal tonfo (non passarlo se non c'è stato) */
(function () {
  const VERTICI = 'attribute vec2 v;void main(){gl_Position=vec4(v,0.,1.);}';
  const COLORI = `
precision highp float;
uniform sampler2D uA,uB;
uniform vec2 uWH;
uniform vec4 uPorta;
uniform vec3 uVernice,uSole,uSoleC,uAmb;
uniform float uT,uAlza,uP,uGiro,uR,uPortaSu,uTraccia,uLuce,uLampione,uBotto;

float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float rumore(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float bordo(vec2 p){                                            // distanza dal contorno dello sportello, negativa dentro
  vec2 c=uPorta.xy+uPorta.zw*.5,d=abs(p-c)-uPorta.zw*.5+uR;
  return length(max(d,0.))+min(max(d.x,d.y),0.)-uR;}

/* un punto di lamiera: s e' la coordinata lungo il telo, che scorre quando la serranda si muove */
vec4 lamiera(vec2 px,float s,float giri){
  float i=floor(s/uP),u=fract(s/uP);
  float rit=.62*clamp(i*uP/uWH.y,0.,1.)+.07*h1(i+4.);          // la cascata parte dall'alto
  float p=clamp((giri*(1.+.69)-rit*1.45)/.46,0.,1.);p=p*p*(3.-2.*p);
  float th=3.14159*p,cs=abs(cos(th)),v=u-.5;
  float dentro=smoothstep(.5*cs+.012,.5*cs-.012,abs(v));         // di taglio la lamella si assottiglia
  float w=clamp(v/max(cs,.02)+.5,0.,1.);
  float piega=(w-.5)*1.35+(th<1.5708?th:th-3.14159);
  float onda=(rumore(vec2(px.x*.0052+i*3.1,i*1.7))-.5)*.34+(rumore(vec2(px.x*.019+i*9.,i*5.))-.5)*.10;
  vec3 N=normalize(vec3(onda,sin(piega),cos(piega)));
  float riga=rumore(vec2(px.x*.011+i*13.,s*1.3));               // metallo spazzolato
  vec2 tc=vec2(px.x/uWH.x,(i+w)*uP/uWH.y);
  vec4 sc=p<.5?texture2D(uA,tc):texture2D(uB,tc);
  // usura: qualche scheggia sulla cresta e graffi lunghi e sottili, non una mimetica
  float cresta=exp(-pow((w-.5)/.22,2.));
  float usura=rumore(vec2(px.x*.05,s*.06))*.55+rumore(vec2(px.x*.21,s*.24))*.45;
  float scheggia=smoothstep(.835,.875,usura+.06*cresta);
  float graffio=smoothstep(.86,.95,rumore(vec2(px.x*.011+i*7.,s*.55)))*smoothstep(.50,.85,rumore(vec2(px.x*.031,s*.021)));
  vec3 alb=uVernice*(.88+.24*riga)*(.93+.14*rumore(vec2(px.x*.004,s*.003)));
  alb=mix(alb,sc.rgb/max(sc.a,.001)*(.95+.05*riga),sc.a*(1.-.70*scheggia-.35*graffio));
  alb=mix(alb,vec3(.46,.50,.54),max(scheggia*.55,graffio*.30));
  float so=smoothstep(0.,.10,w)*smoothstep(1.,.86,w);            // ombra nel solco fra una lamella e l'altra
  vec3 V=vec3(0.,0.,1.);
  vec3 k=alb*uAmb*(.72+.28*cos(piega));
  float lato=clamp(.80+1.15*dot(uSole.xy,(px-uWH*.5)/uWH.y*vec2(1.9,.5)),.15,1.9);   // da che parte arriva il sole
  float dif=max(dot(N,uSole),0.)*lato;
  float spe=pow(max(dot(N,normalize(uSole+V)),0.),46.)*(.35+.9*riga);
  k+=alb*uSoleC*dif+uSoleC*spe*.34+uSoleC*abs(uSole.x)*lato*lato*(.015+.15*riga*riga);
  // lampione: un cono dall'alto, solo di notte
  vec3 dl=vec3(uWH.x*.5-px.x,-260.-px.y,520.);float ll=length(dl);dl/=ll;
  float cono=exp(-pow((px.x-uWH.x*.5)/(300.+px.y*.34),2.))*smoothstep(1900.,150.,px.y);
  vec3 lam=vec3(1.,.86,.62)*uLampione*cono;
  k+=lam*(alb*max(dot(N,dl),0.)*1.7+.30*pow(max(dot(N,normalize(dl+V)),0.),30.)*(.35+.9*riga));
  // luce che esce dallo sportello aperto
  float d=max(bordo(px),0.);vec2 c=clamp(px,uPorta.xy+30.,uPorta.xy+uPorta.zw-30.)-px;
  vec3 lp=normalize(vec3(c,70.));
  float es=uLuce*exp(-d/170.);
  k+=vec3(1.,.97,.90)*es*(alb*max(dot(N,lp),0.)*1.9+.22*pow(max(dot(N,normalize(lp+V)),0.),22.));
  k*=mix(.16,1.,so);
  return vec4(k,dentro);                                        // fra una lamella e l'altra, mentre girano, si vede dietro
}

void main(){
  vec2 px=vec2(gl_FragCoord.x,uWH.y-gl_FragCoord.y);
  float b=uBotto<0.?0.:exp(-uBotto*6.5);
  float s=px.y+uAlza;
  s+=b*13.*sin(uBotto*72.-floor(s/uP)*.9);                      // il tonfo: ogni lamella balla per conto suo
  px.x+=b*4.*sin(uBotto*95.+floor(s/uP)*1.7);
  float fine=uWH.y+24.;                                          // dove finisce il telo
  vec3 k;vec4 q;float a=1.;
  if(s>fine){                                                    // sotto la serranda: solo la sua ombra
    a=.50*exp(-(s-fine)/120.)*smoothstep(0.,60.,uAlza);k=vec3(0.);
    gl_FragColor=vec4(k*a,a);return;}
  if(s>fine-74.&&uAlza>.5){                                      // la barra pesante in fondo
    float u=(s-fine+74.)/74.;float n=(u-.5)*1.5;vec3 N=normalize(vec3(0.,sin(n),cos(n)));
    k=vec3(.30,.33,.37)*(uAmb+uSoleC*max(dot(N,uSole),0.))+uSoleC*pow(max(N.z,0.),60.)*.25;
    float m=smoothstep(92.,88.,abs(px.x-uWH.x*.5))*smoothstep(20.,16.,abs(s-fine+37.));
    k=mix(k,vec3(.05,.06,.07),m);k*=smoothstep(0.,.08,u)*smoothstep(1.,.90,u)*.8+.2;
    gl_FragColor=vec4(k,1.);return;}
  float d=bordo(px);
  if(d<0.&&uPortaSu>0.){                                         // dentro lo sportello
    float sp=px.y+uPortaSu*(uPorta.w+40.),orlo=uPorta.y+uPorta.w;
    if(sp>orlo){                                                 // aperto: si vede sotto, con l'ombra dello spessore
      a=.55*exp(d/9.)+.45*exp(-(sp-orlo)/46.)*(1.-uPortaSu);k=vec3(0.);
      gl_FragColor=vec4(k,clamp(a,0.,1.));return;}
    q=lamiera(px,sp+uAlza,uGiro);k=q.rgb;a=q.a;
    if(sp>orlo-30.)k=vec3(.52,.55,.58)*(uAmb+uSoleC*.7+uLuce*.6);
  }else{q=lamiera(px,s,uGiro);k=q.rgb;a=q.a;}
  if(uTraccia>0.){                                               // il contorno tagliato nel metallo
    vec2 c=px-(uPorta.xy+uPorta.zw*.5);float an=fract(atan(c.x,-c.y)/6.28318+.5);
    float vis=smoothstep(uTraccia*1.04,uTraccia*1.04-.03,an);
    float lama=smoothstep(4.5,2.,abs(d-2.));
    k=mix(k,mix(vec3(1.,.98,.92),vec3(.78,.82,.86)*(uAmb+uSoleC*.8+.35),uPortaSu),lama*vis);
    k+=vec3(1.,.97,.88)*exp(-abs(d)/26.)*vis*(1.-uPortaSu)*.55;
  }
  gl_FragColor=vec4(pow(clamp(k,0.,1.),vec3(.94))*a,a);
}`;

  /* le ore del giorno: direzione della luce, colore della luce, luce diffusa, lampione */
  const ORE = [
    { dir: [-.18, -.52, .83], luce: [1.22, 1.20, 1.17], amb: [.50, .52, .54], lamp: 0 },
    { dir: [-.88, -.26, .36], luce: [1.62, 1.06, .66], amb: [.42, .39, .44], lamp: 0 },
    { dir: [.30, -.80, .50], luce: [.10, .16, .28], amb: [.085, .115, .19], lamp: 1.05 },
    { dir: [.90, -.22, .36], luce: [1.75, 1.32, .88], amb: [.48, .46, .50], lamp: 0 },
  ];

  function Serranda(canvas, o) {
    const L = o.L || 1080, A = o.A || 1920, P = o.passo || 96, R = o.porta || { x: 0, y: 0, w: 1, h: 1, r: 0 };
    canvas.width = L; canvas.height = A;
    const gl = canvas.getContext('webgl', { preserveDrawingBuffer: true, antialias: false, alpha: true, premultipliedAlpha: true });
    if (!gl) throw new Error('Serranda: WebGL non disponibile');
    const pezzo = (tipo, testo) => {
      const s = gl.createShader(tipo); gl.shaderSource(s, testo); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('Serranda: ' + gl.getShaderInfoLog(s));
      return s;
    };
    const pr = gl.createProgram();
    gl.attachShader(pr, pezzo(gl.VERTEX_SHADER, VERTICI)); gl.attachShader(pr, pezzo(gl.FRAGMENT_SHADER, COLORI));
    gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const v = gl.getAttribLocation(pr, 'v'); gl.enableVertexAttribArray(v); gl.vertexAttribPointer(v, 2, gl.FLOAT, false, 0, 0);
    gl.viewport(0, 0, L, A);
    const nota = {}, u = n => (n in nota ? nota[n] : (nota[n] = gl.getUniformLocation(pr, n)));
    const f = (n, x) => gl.uniform1f(u(n), x), f3 = (n, x) => gl.uniform3f(u(n), x[0], x[1], x[2]);
    const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

    const S = {};
    /* disegna una scritta su un foglio trasparente grande come il video: quello che c'è diventa vernice sul metallo */
    function scritta(nome, fai) {
      const c = document.createElement('canvas'); c.width = L; c.height = A;
      if (fai) fai(c.getContext('2d'));
      const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      for (const [k, w] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, w);
      S[nome] = t;
    }
    scritta('', null);

    function disegna(s) {
      const o0 = Math.max(0, Math.min(3, s.ora || 0)), i = Math.min(2, Math.floor(o0)), q = o0 - i;
      const m = (a, b) => a.map((x, j) => x + (b[j] - x) * q), a = ORE[i], b = ORE[i + 1];
      const d = m(a.dir, b.dir), n = Math.hypot(...d);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, S[s.da || '']); gl.uniform1i(u('uA'), 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, S[s.a || s.da || '']); gl.uniform1i(u('uB'), 1);
      gl.uniform2f(u('uWH'), L, A); gl.uniform4f(u('uPorta'), R.x, R.y, R.w, R.h); f('uR', R.r);
      f3('uVernice', rgb(o.vernice || '#0e3557')); f3('uSole', d.map(x => x / n)); f3('uSoleC', m(a.luce, b.luce)); f3('uAmb', m(a.amb, b.amb));
      f('uLampione', a.lamp + (b.lamp - a.lamp) * q); f('uT', s.t || 0); f('uP', P); f('uAlza', (s.alza || 0) * (A + 180));
      f('uGiro', s.giro || 0); f('uPortaSu', s.porta || 0); f('uTraccia', s.traccia || 0); f('uLuce', s.luce || 0);
      f('uBotto', s.botto === undefined || s.botto < 0 ? -1 : s.botto);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    return { scritta, disegna };
  }

  /* un numero che cambia nel tempo: chiavi([{t:0,v:1},{t:.6,v:0,passo:'power2.in'}]) torna una funzione del secondo.
     «passo» è il modo di arrivare a quella riga (i nomi di GSAP); 'taglio' = di scatto. */
  Serranda.chiavi = righe => t => {
    if (t <= righe[0].t) return righe[0].v;
    let i = 0; while (i + 1 < righe.length && t >= righe[i + 1].t) i++;
    if (i + 1 >= righe.length) return righe[i].v;
    const a = righe[i], b = righe[i + 1], x = (t - a.t) / (b.t - a.t);
    const c = b.passo === 'taglio' ? 0 : ((window.gsap && gsap.parseEase(b.passo || 'none')) || (y => y))(x);
    return a.v + (b.v - a.v) * c;
  };
  window.Serranda = Serranda;
})();
