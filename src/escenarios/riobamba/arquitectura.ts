import type { ObjetoRiobamba } from './configuracion';

type Ctx = CanvasRenderingContext2D;
type Punto = readonly [number, number];
export const DIMENSIONES_URBANAS: Partial<Record<ObjetoRiobamba, readonly [number, number]>> = {
  parqueMaldonado: [.34, 2.1], parqueSucre: [.34, 2.1], parqueGuayaquil: [.38, 2.4], estadio: [.42, 2.5],
  fachada: [.43, 1.05], avenida: [.38, 1.35], catedral: [.65, 1.05],
  colegio: [.45, 1.9], estacion: [.32, 1.65], monumento: [.28, .55], parque: [.25, 1.5],
};
const paletas = [ ['#e6c58b','#ae8959','#a44e36'], ['#e5ded0','#aaa59b','#79534a'], ['#c5d5df','#8298aa','#536d80'], ['#e6b6a0','#ae7866','#984a39'] ];
function poli(c: Ctx, color: string, puntos: Punto[]) {
  c.fillStyle=color; c.beginPath(); puntos.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y)); c.closePath(); c.fill();
}
function rect(c: Ctx, color: string, x:number,y:number,w:number,h:number) { c.fillStyle=color; c.fillRect(x,y,w,h); }
function ventana(c: Ctx,x:number,y:number,w:number,h:number, arco=false) {
  rect(c,'#f0e8d8',x-w*.10,y-h*.06,w*1.2,h*1.12);
  c.fillStyle='#443b35'; c.beginPath();
  if(arco){c.moveTo(x,y+h);c.lineTo(x,y+w/2);c.arc(x+w/2,y+w/2,w/2,Math.PI,0);c.lineTo(x+w,y+h);c.closePath();c.fill();}else c.fillRect(x,y,w,h);
  rect(c,'#607985',x+w*.12,y+h*.24,w*.76,h*.66);
  rect(c,'#77513c',x+w*.46,y+h*.14,w*.08,h*.8); rect(c,'#77513c',x,y+h*.52,w,h*.06);
}
/** Fachadas vectoriales con caras laterales, cubiertas y detalles arquitectónicos. */
export function dibujarArquitectura(c:Ctx,tipo:ObjetoRiobamba,x:number,y:number,w:number,h:number,lado:number,semilla:number) {
  c.save(); c.translate(x-w/2,y-h); c.scale(w,h);
  const [base,sombra,techo]=paletas[Math.abs(semilla)%paletas.length];
  const especial=tipo==='catedral'||tipo==='colegio'||tipo==='estacion';
  if(tipo==='parqueMaldonado'||tipo==='parqueSucre'||tipo==='parqueGuayaquil') {
    poli(c,'#a9a28e',[[0,1],[.12,.68],[.88,.68],[1,1]]);
    poli(c,'#77965c',[[.04,.95],[.15,.72],[.43,.72],[.38,.95]]);
    poli(c,'#77965c',[[.62,.95],[.57,.72],[.85,.72],[.96,.95]]);
    for(const a of [.16,.29,.73,.86]) {
      rect(c,'#70533b',a,.45,.018,.40);c.fillStyle='#416b43';c.beginPath();c.ellipse(a+.009,.42,.085,.24,0,0,Math.PI*2);c.fill();
      c.fillStyle='#658a50';c.beginPath();c.ellipse(a-.012,.35,.055,.15,0,0,Math.PI*2);c.fill();
    }
    if(tipo==='parqueGuayaquil') {
      c.strokeStyle='#b54b36';c.lineWidth=.025;c.beginPath();c.moveTo(.37,.81);c.lineTo(.44,.32);c.lineTo(.56,.32);c.lineTo(.63,.81);c.stroke();
      for(const a of [.47,.53]){rect(c,'#555c61',a,.34,.006,.35);rect(c,'#d6a53b',a-.025,.69,.05,.035);}
    } else {
      rect(c,'#b1a99b',.37,.87,.26,.08);rect(c,'#d4c9b4',.40,.70,.20,.17);rect(c,'#b1a99b',.43,.57,.14,.13);
      const bronce='#52645b';poli(c,bronce,[[.46,.57],[.47,.39],[.44,.34],[.48,.26],[.52,.26],[.56,.34],[.53,.40],[.54,.57]]);
      c.fillStyle=bronce;c.beginPath();c.ellipse(.5,.21,.036,.055,0,0,Math.PI*2);c.fill();
      if(tipo==='parqueSucre')rect(c,bronce,.55,.34,.012,.25);else rect(c,'#c3b79a',.44,.36,.05,.065);
    }
    if(w>85){c.fillStyle='#f6eee0';rect(c,'#364b43',.23,.94,.54,.055);c.fillStyle='#fff';c.font='bold .038px sans-serif';c.textAlign='center';c.fillText(tipo==='parqueSucre'?'PARQUE SUCRE':tipo==='parqueMaldonado'?'PARQUE MALDONADO':'PARQUE GUAYAQUIL',.5,.982,.51);}
    c.restore();return;
  }
  if(tipo==='estadio') {
    poli(c,'#777e80',[[0,.38],[.12,.22],[.88,.22],[1,.38],[1,.91],[.86,1],[.14,1],[0,.91]]);
    rect(c,'#c7c7bf',.08,.40,.84,.50);
    for(let i=0;i<6;i++){rect(c,i%2?'#a7b6bf':'#d9dedc',.10,.40+i*.055,.80,.045);}
    for(let i=0;i<7;i++){const a=.09+i*.13;rect(c,'#858d90',a,.40,.022,.50);rect(c,'#37464e',a+.035,.77,.065,.13);}
    poli(c,'#546b78',[[.02,.37],[.14,.18],[.86,.18],[.98,.37]]);rect(c,'#e0e3df',.02,.37,.96,.035);
    for(const a of [.12,.88]){rect(c,'#59646a',a,.05,.012,.33);rect(c,'#e4e7df',a-.035,.025,.08,.055);}
    rect(c,'#354b59',.20,.68,.60,.075);if(w>75){c.fillStyle='#fff';c.font='bold .043px sans-serif';c.textAlign='center';c.fillText('ESTADIO OLÍMPICO',.5,.735,.56);}
    c.restore();return;
  }
  if(tipo==='monumento') {
    rect(c,'#a8a39a',.15,.82,.7,.18);rect(c,'#c4bfb4',.25,.58,.5,.24);rect(c,'#666d68',.43,.22,.14,.38);
    c.fillStyle='#666d68';c.beginPath();c.ellipse(.5,.15,.11,.10,0,0,Math.PI*2);c.fill();
    c.restore();return;
  }
  if(tipo==='parque') {
    rect(c,'#8b9871',0,.88,1,.12);
    for(let i=0;i<4;i++){const a=.14+i*.24;rect(c,'#70533b',a,.38,.035,.52);c.fillStyle=i%2?'#68844a':'#486d3b';c.beginPath();c.ellipse(a+.02,.35,.16,.28,0,0,Math.PI*2);c.fill();}
    c.restore();return;
  }
  // La cara hacia la calzada converge hacia el horizonte.
  const a=lado===-1?0:.24, b=lado===-1?.76:1, borde=lado===-1?b:a, extremo=lado===-1?1:0;
  const superior=tipo==='catedral'?.32:.16;
  poli(c,sombra,[[borde,superior],[extremo,superior+.14],[extremo,.82],[borde,1]]);
  rect(c,especial?'#e2d2ba':base,a,superior,b-a,1-superior);
  poli(c,techo,[[a,superior],[a+.09,superior-.12],[b-.06,superior-.12],[b,superior]]);
  poli(c,'#784637',[[borde,superior],[extremo,superior+.14],[extremo,superior+.07],[borde,superior-.12]]);
  rect(c,'#eee5d4',a,superior,b-a,.035);rect(c,'#b5a899',a,.91,b-a,.09);
  const columnas=tipo==='colegio'?5:3; const paso=(b-a)/columnas;
  for(let i=0;i<columnas;i++){
    const vx=a+paso*(i+.23), vw=paso*.54;
    ventana(c,vx,superior+.10,vw,.22,especial);
    if(i===Math.floor(columnas/2)){rect(c,'#f2e6d2',vx-.018,.62,vw+.036,.29);rect(c,'#694936',vx,.64,vw,.27);}
    else ventana(c,vx,.65,vw,.20,especial);
    if(!especial){rect(c,'#6b4633',vx-.02,.49,vw+.04,.025);for(let k=0;k<4;k++)rect(c,'#493b34',vx+k*vw/3,.43,.009,.06);}
  }
  rect(c,'#f2e6d2',a,.56,b-a,.025);
  for(let i=0;i<2;i++){const f=(i+.5)/2;const xx=borde+(extremo-borde)*f;ventana(c,xx-.035,superior+.18+f*.07,.07,.16);ventana(c,xx-.035,.65-f*.07,.07,.14);}
  if(tipo==='catedral'){
    for(const tx of [a+.03,b-.20]){rect(c,'#d3c3a9',tx,.10,.17,.39);ventana(c,tx+.045,.17,.08,.15,true);rect(c,'#f0e4cf',tx-.015,.10,.20,.025);c.fillStyle='#8d9998';c.beginPath();c.ellipse(tx+.085,.10,.085,.075,0,Math.PI,0);c.fill();rect(c,'#6b6252',tx+.079,0,.012,.045);rect(c,'#6b6252',tx+.055,.015,.06,.009);}
    poli(c,'#e8dac4',[[a+.18,.32],[(a+b)/2,.19],[b-.18,.32]]);
  }
  if(especial&&w>65){c.fillStyle='#53483e';c.font='bold 0.045px sans-serif';c.textAlign='center';c.fillText(tipo==='colegio'?'COLEGIO MALDONADO':tipo==='catedral'?'CATEDRAL DE RIOBAMBA':'ESTACIÓN DEL TREN',(a+b)/2,.59,b-a-.04);}
  c.restore();
}
