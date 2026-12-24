import {crearTrazado} from '../oficiales/trazado';
import type {SectorVistaCircuito} from '../ContratoEscenario';
// El mapa de referencia de febrero de 2021 tiene el norte a la derecha.
// Rotación de los puntos originales para mostrarlo con el norte arriba.
// Circuito arcade cerrado: se condensan las longitudes, cruces y topografía.
const REFERENCIA=[
 [105,38],[158,40],[197,48],[235,61],[270,88],[307,113],[345,140],[373,146],
 [402,159],[439,156],[476,182],[515,201],[557,187],[599,181],[636,172],[676,211],
 [720,230],[755,258],[764,314],[705,316],[659,301],[604,325],[556,337],
 [511,320],[470,321],[437,306],[405,310],[367,290],[326,275],[289,248],
 [312,215],[290,197],[249,183],[210,159],[166,156],[122,149],[85,138],
 [46,132],[8,108],[32,65],[75,42]
] as const;
export const LONGITUD=1_420_000, META=12000, NOMBRE='Quito Pico y Placa GP';
const tr=crearTrazado(REFERENCIA.map(p=>[p[1],-p[0]] as const),LONGITUD,META,.40);
export const posicionCircuito=tr.posicionCircuito,distanciaPista=tr.distanciaPista;
// Eje periódico Catmull-Rom: dirección analítica continua, sin saltos entre
// segmentos de la tabla poligonal. El pequeño filtro suaviza las uniones.
const PASO=250,N=LONGITUD/PASO;
const muestras=Array.from({length:N},(_,i)=>{
 const a=tr.puntoMapa(i*PASO-500),b=tr.puntoMapa(i*PASO-250),c=tr.puntoMapa(i*PASO),d=tr.puntoMapa(i*PASO+250),e=tr.puntoMapa(i*PASO+500);
 return {x:(a.x+4*b.x+6*c.x+4*d.x+e.x)/16,y:(a.y+4*b.y+6*c.y+4*d.y+e.y)/16};
});
const muestra=(i:number)=>muestras[(i+N)%N]!;
function spline(d:number){
 const q=posicionCircuito(d)/PASO,i=Math.floor(q),t=q-i,tt=t*t,ttt=tt*t;
 const a=muestra(i-1),b=muestra(i),c=muestra(i+1),e=muestra(i+2);
 function eje(k:'x'|'y'){
  const p0=a[k],p1=b[k],p2=c[k],p3=e[k],m1=(p2-p0)/2,m2=(p3-p1)/2;
  return {v:(2*ttt-3*tt+1)*p1+(ttt-2*tt+t)*m1+(-2*ttt+3*tt)*p2+(ttt-tt)*m2,
   dv:(6*tt-6*t)*p1+(3*tt-4*t+1)*m1+(-6*tt+6*t)*p2+(3*tt-2*t)*m2};
 }
 const x=eje('x'),y=eje('y');return {x:x.v,y:y.v,ang:Math.atan2(y.dv,x.dv)};
}
export function puntoMapa(d:number){const {x,y}=spline(d);return {x,y,distancia:posicionCircuito(d)};}
export const PUNTOS_MAPA=Array.from({length:N+1},(_,i)=>({...puntoMapa(i*PASO),distancia:i*PASO}));
const curva=(d:number)=>{const a=spline(d-350).ang,b=spline(d+350).ang;return Math.atan2(Math.sin(b-a),Math.cos(b-a))/700;};
const curvas=Float64Array.from({length:N},(_,i)=>curva(i*PASO));
function curvatura(d:number){const q=posicionCircuito(d)/PASO,i=Math.floor(q),f=q-i;return curvas[i]!+(curvas[(i+1)%N]!-curvas[i]!)*f;}
export function obtenerCurvaturaCircuito(d:number){return Math.max(-.65,Math.min(.65,curvatura(d)*4000));}
export function crearPerfilCarretera(pos:number,alcance:number){
 const paso=200,n=Math.ceil(alcance/paso),arr=new Float64Array(n+1);let ang=0,lateral=0;
 for(let i=1;i<=n;i++){const d=i*paso;ang+=curvatura(pos+d-paso/2)*paso;lateral+=Math.sin(Math.max(-1.2,Math.min(1.2,ang)))*paso;arr[i]=Math.max(-.63,Math.min(.63,lateral/(d+6000)*.88));}
 return (d:number)=>{const x=Math.max(0,Math.min(n,d/paso)),i=Math.floor(x);return i>=n?arr[n]!:arr[i]!+(arr[i+1]!-arr[i]!)*(x-i);};
}
// Localiza los hitos en el eje del circuito a partir de la geometría, no de un GPS.
const minX=Math.min(...PUNTOS_MAPA.map(p=>p.x)),maxX=Math.max(...PUNTOS_MAPA.map(p=>p.x));
const minRef=Math.min(...REFERENCIA.map(p=>p[1])),maxRef=Math.max(...REFERENCIA.map(p=>p[1]));
const escala=(maxX-minX)/(maxRef-minRef);
function ancla(x:number,y:number){const a=(y-REFERENCIA[0][1])*escala,b=-(x-REFERENCIA[0][0])*escala;return PUNTOS_MAPA.reduce((m,p)=>Math.hypot(m.x-a,m.y-b)<=Math.hypot(p.x-a,p.y-b)?m:p).distancia;}
export const HITOS={
 panecillo:ancla(231,60),sanDiego:ancla(256,77),sanRoque:ancla(289,101),sanJuan:ancla(325,126),
 teleferico:ancla(404,158),condado:ancla(676,211),policia:ancla(755,258),villorita:ancla(764,314),
 carapungo:ancla(659,301),ciclista:ancla(556,337),metropolitano:ancla(505,320),guapulo:ancla(438,306),
 ruminahui:ancla(367,290),guajalo:ancla(85,138),morVal:ancla(19,88)
};
// Se condensan los cuatro hitos del sur a lo largo de Morán Valverde.
// Orden a lo largo de la vuelta: Guajaló → Quicentro → UPS y Aucas
// enfrentados en un tramo continuo → estación junto al edificio universitario.
const campus=HITOS.morVal-31000;
export const HITOS_SUR={quicentro:campus-9000,ups:campus,aucas:campus,metro:campus+3500} as const;
export const TUNELES=[
 {nombre:'SAN DIEGO',centro:HITOS.sanDiego,longitud:12500,color:'#d16d44'},
 {nombre:'SAN ROQUE',centro:HITOS.sanRoque,longitud:15500,color:'#cb4255'},
 {nombre:'SAN JUAN',centro:HITOS.sanJuan,longitud:18500,color:'#398d96'}
].map(t=>({...t,inicio:t.centro-t.longitud/2,fin:t.centro+t.longitud/2}));
export function enTunel(d:number,margen=0){const p=posicionCircuito(d);return TUNELES.find(t=>p>=t.inicio-margen&&p<=t.fin+margen);}
export const SECTORES:readonly SectorVistaCircuito[]=[
 {nombre:'Occidental / Panecillo',inicio:0,fin:TUNELES[0]!.inicio,color:'#f6c65c'},
 {nombre:'San Diego · San Roque · San Juan',inicio:TUNELES[0]!.inicio,fin:TUNELES[2]!.fin,color:'#fb9679'},
 {nombre:'Occidental / El Condado',inicio:TUNELES[2]!.fin,fin:HITOS.policia-18000,color:'#b7a4f5'},
 {nombre:'Córdova Galarza / Villorita',inicio:HITOS.policia-18000,fin:HITOS.carapungo+24000,color:'#63c9e2'},
 {nombre:'Simón Bolívar / Ciclista',inicio:HITOS.carapungo+24000,fin:HITOS.metropolitano+14500,color:'#85db96'},
 {nombre:'Metropolitano / Guápulo',inicio:HITOS.metropolitano+14500,fin:HITOS.ruminahui+20000,color:'#38ba94'},
 {nombre:'Oriental / Sur',inicio:HITOS.ruminahui+20000,fin:HITOS.guajalo-12500,color:'#8fbaff'},
 {nombre:'Guajaló / Morán Valverde',inicio:HITOS.guajalo-12500,fin:LONGITUD,color:'#e9d88a'},
];
export function obtenerSector(d:number){const p=posicionCircuito(d);return Math.max(0,SECTORES.findIndex(s=>p>=s.inicio&&p<s.fin));}
// Perfil vertical original y continuo; elevaciones relativas a la pista, no altitudes topográficas.
const NIVELES=[
 [0,15],[HITOS.panecillo,35],[HITOS.sanJuan,60],[HITOS.teleferico,125],
 [HITOS.condado,60],[HITOS.villorita,14],[HITOS.carapungo,58],[HITOS.ciclista,132],
 [HITOS.metropolitano,173],[HITOS.guapulo,108],[HITOS.ruminahui-18000,67],[HITOS.ruminahui+18000,64],
 [HITOS.guajalo-11500,73],[HITOS.guajalo,86],[HITOS.guajalo+11500,69],[HITOS.morVal-45000,30],[HITOS.morVal,15],[LONGITUD,15],
] as const;
export function altura(d:number){
 const p=posicionCircuito(d);let i=0;
 while(i<NIVELES.length-2&&p>NIVELES[i+1]![0])i++;
 const a=NIVELES[i]!,b=NIVELES[i+1]!,f=(p-a[0])/(b[0]-a[0]),s=f*f*(3-2*f);
 return a[1]+(b[1]-a[1])*s;
}
export function pendiente(d:number){return (altura(d+100)-altura(d-100))/2;}
export function pose(d:number,l=0){const q=spline(d);return {x:q.x/100-Math.sin(q.ang)*l,z:q.y/100+Math.cos(q.ang)*l,ang:q.ang,y:altura(d),pendiente:Math.atan(pendiente(d))};}
export const CIRCUITO={nombre:NOMBRE,longitud:LONGITUD,posicionMeta:META} as const;
