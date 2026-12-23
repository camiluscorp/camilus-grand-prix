// Ocho original asimétrico. Parámetro continuo, tabla de longitud de arco en cm.
// No es una copia de Suzuka ni una cartografía de Guayaquil.
const INICIO=-.65,N=10000;
function punto(t:number){const s=Math.sin(t);return {x:100000*s*(1+.12*s),y:53000*Math.sin(2*t)*(1+.10*s)+9500*s*s};}
export interface PuntoTrazado{x:number;y:number;distancia:number;t:number}
const tabla:PuntoTrazado[]=[{...punto(INICIO),distancia:0,t:INICIO}];
for(let i=1;i<=N;i++){const t=INICIO+2*Math.PI*i/N,q=punto(t),p=tabla[i-1]!;tabla.push({...q,t,distancia:p.distancia+Math.hypot(q.x-p.x,q.y-p.y)});}
export const LONGITUD_GUAYAQUIL=Math.round(tabla[N]!.distancia);
const k=LONGITUD_GUAYAQUIL/tabla[N]!.distancia;tabla.forEach(p=>p.distancia*=k);
function distanciaParametro(t:number){const i=(t-INICIO)/(2*Math.PI)*N,lo=Math.floor(i),a=tabla[lo]!,b=tabla[lo+1]!;return a.distancia+(b.distancia-a.distancia)*(i-lo);}
export const CRUCE_INFERIOR=distanciaParametro(0);
export const CRUCE_SUPERIOR=distanciaParametro(Math.PI);
export const PUNTOS_MAPA=tabla.filter((_,i)=>i%8===0||i===N);
export function posicionCircuito(d:number){return ((d%LONGITUD_GUAYAQUIL)+LONGITUD_GUAYAQUIL)%LONGITUD_GUAYAQUIL;}
export function puntoMapa(posicion:number):PuntoTrazado{
 const d=posicionCircuito(posicion);let l=0,r=tabla.length-1;
 while(r-l>1){const m=(l+r)>>1;if(tabla[m]!.distancia<=d)l=m;else r=m;}
 const a=tabla[l]!,b=tabla[r]!,f=(d-a.distancia)/(b.distancia-a.distancia);
 return {...punto(a.t+(b.t-a.t)*f),t:a.t+(b.t-a.t)*f,distancia:d};
}
export function altura(d:number){const m=Math.abs(posicionCircuito(d)-CRUCE_SUPERIOR)/100;return m<28?9:m>=145?0:9*(.5+.5*Math.cos(Math.PI*(m-28)/117));}
export function pose(d:number,l=0){
 const q=puntoMapa(d),a=punto(q.t-.0001),b=punto(q.t+.0001),ang=Math.atan2(b.y-a.y,b.x-a.x);
 return {x:q.x/100-Math.sin(ang)*l,z:q.y/100+Math.cos(ang)*l,ang,y:altura(d),pendiente:Math.atan2(altura(d+50)-altura(d-50),1)};
}
export function obtenerCurvaturaGeometrica(d:number){const a=pose(d-250).ang,b=pose(d+250).ang;return Math.atan2(Math.sin(b-a),Math.cos(b-a))/500;}
export function obtenerCurvaturaCircuito(d:number){return Math.max(-.65,Math.min(.65,obtenerCurvaturaGeometrica(d)*4000));}
export const SECTORES_GUAYAQUIL=[
 {nombre:'Av. 9 de Octubre',inicio:0,fin:52000,color:'#ffe166'},
 {nombre:'Paso inferior / Centro',inicio:52000,fin:97000,color:'#83a9fa'},
 {nombre:'Monumental BSC',inicio:97000,fin:166000,color:'#f5c641'},
 {nombre:'Malecón 2000',inicio:166000,fin:285000,color:'#4ed9e6'},
 {nombre:'Santa Ana / Las Peñas',inicio:285000,fin:363000,color:'#f0a97a'},
 {nombre:'Paso elevado',inicio:363000,fin:443000,color:'#bfc3ff'},
 {nombre:'Estadio Capwell',inicio:443000,fin:510000,color:'#5598ff'},
 {nombre:'Aeropuerto / Retorno',inicio:510000,fin:LONGITUD_GUAYAQUIL,color:'#78dcb4'},
] as const;
export function obtenerSector(d:number){const p=posicionCircuito(d);return SECTORES_GUAYAQUIL.findIndex(s=>p>=s.inicio&&p<s.fin);}
export function crearPerfilCarretera(posicion:number,alcance:number){
 const paso=200,n=Math.ceil(alcance/paso),arr=new Float64Array(n+1);let ang=0,lateral=0;
 for(let i=1;i<=n;i++){const d=i*paso;ang+=obtenerCurvaturaGeometrica(posicion+d-paso/2)*paso;lateral+=Math.sin(Math.max(-1.2,Math.min(1.2,ang)))*paso;arr[i]=Math.max(-.60,Math.min(.60,lateral/(d+6000)*.85));}
 return (d:number)=>{const x=Math.max(0,Math.min(n,d/paso)),i=Math.floor(x);return i>=n?arr[n]!:arr[i]!+(arr[i+1]!-arr[i]!)*(x-i);};
}
// Evita que objetos del entorno invadan la otra rama del ocho.
const muestras=PUNTOS_MAPA.filter((_,i)=>i%2===0);
export function distanciaPista(x:number,z:number){let d=Infinity;for(const p of muestras)d=Math.min(d,Math.hypot(x-p.x/100,z-p.y/100));return d;}
export function cercaCruce(d:number,m=0){const p=posicionCircuito(d);return Math.abs(p-CRUCE_INFERIOR)<(48+m)*100||Math.abs(p-CRUCE_SUPERIOR)<(145+m)*100;}
