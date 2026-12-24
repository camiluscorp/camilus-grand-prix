import type {ConfiguracionPits,PuntoVistaCircuito} from '../ContratoEscenario';
type Punto=readonly [number,number];
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
const mix=(a:Punto,b:Punto,t:number):Punto=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
const modulo=(d:number,l:number)=>((d%l)+l)%l;
const esq=(a:Punto,b:Punto,c:Punto,t:number):Punto=>mix(mix(a,b,t),mix(b,c,t),t);

/** Digitalización mediante eje vectorial original de puntos de referencia.
 * Curvas redondeadas, tabla de arco y ajuste a la longitud publicada.
 * Sin importar ni redistribuir imágenes de los mapas. */
export function crearTrazado(referencia:readonly Punto[],longitud:number,meta=12000,redondeo=.32){
 const n=referencia.length,raw:Punto[]=[];
 const entradas:Punto[]=[],salidas:Punto[]=[];
 for(let i=0;i<n;i++){
  const p=referencia[i]!,a=referencia[(i+n-1)%n]!,b=referencia[(i+1)%n]!;
  const la=Math.hypot(a[0]-p[0],a[1]-p[1]),lb=Math.hypot(b[0]-p[0],b[1]-p[1]);
  const f=Math.min(la,lb)*redondeo;
  entradas.push(mix(p,a,f/la));salidas.push(mix(p,b,f/lb));
 }
 for(let i=0;i<n;i++){
  const p=referencia[i]!,a=entradas[i]!,b=salidas[i]!,next=entradas[(i+1)%n]!;
  for(let j=0;j<20;j++)raw.push(esq(a,p,b,j/20));
  const pasos=Math.max(2,Math.ceil(Math.hypot(next[0]-b[0],next[1]-b[1])/.45));
  for(let j=0;j<pasos;j++)raw.push(mix(b,next,j/pasos));
 }
 raw.push(raw[0]!);
 let arco=0;const tabla=raw.map((p,i)=>{if(i){const a=raw[i-1]!;arco+=Math.hypot(p[0]-a[0],p[1]-a[1]);}return {x:p[0],y:p[1],distancia:arco};});
 const escala=longitud/arco,origen=referencia[0]!;
 tabla.forEach(p=>{p.x=(p.x-origen[0])*escala;p.y=(p.y-origen[1])*escala;p.distancia*=escala;});
 const refMeta=tabla.reduce((a,b)=>Math.hypot(a.x,a.y)<=Math.hypot(b.x,b.y)?a:b).distancia;
 function puntoBase(d:number):PuntoVistaCircuito{
  d=modulo(d,longitud);let l=0,r=tabla.length-1;
  while(r-l>1){const m=(l+r)>>1;if(tabla[m]!.distancia<=d)l=m;else r=m;}
  const a=tabla[l]!,b=tabla[r]!,f=(d-a.distancia)/(b.distancia-a.distancia);
  return {x:lerp(a.x,b.x,f),y:lerp(a.y,b.y,f),distancia:d};
 }
 function posicionCircuito(d:number){return modulo(d,longitud);}
 function puntoMapa(d:number){const p=puntoBase(d+refMeta-meta);return {...p,distancia:posicionCircuito(d)};}
 function pose(d:number,l=0){
  const q=puntoMapa(d),a=puntoMapa(d-70),b=puntoMapa(d+70),ang=Math.atan2(b.y-a.y,b.x-a.x);
  return {x:q.x/100-Math.sin(ang)*l,z:q.y/100+Math.cos(ang)*l,ang,y:0};
 }
 const puntos:PuntoVistaCircuito[]=[];
 for(let d=0;d<longitud;d+=250)puntos.push({...puntoMapa(d),distancia:d});
 puntos.push({...puntoMapa(0),distancia:longitud});
 function curvatura(d:number){const a=pose(d-250).ang,b=pose(d+250).ang;return Math.atan2(Math.sin(b-a),Math.cos(b-a))/500;}
 function obtenerCurvatura(d:number){let sum=0;for(let i=-2;i<=2;i++)sum+=curvatura(d+i*200);return Math.max(-.65,Math.min(.65,sum/5*4000));}
 function distanciaPista(x:number,z:number){let min=Infinity;for(let i=0;i<puntos.length;i+=2){const p=puntos[i]!;min=Math.min(min,Math.hypot(x-p.x/100,z-p.y/100));}return min;}
 function perfil(posicion:number,alcance:number){
  const paso=200,n=Math.ceil(alcance/paso),arr=new Float64Array(n+1);let ang=0,lateral=0;
  for(let i=1;i<=n;i++){const d=i*paso;ang+=curvatura(posicion+d-paso/2)*paso;lateral+=Math.sin(Math.max(-1.2,Math.min(1.2,ang)))*paso;arr[i]=Math.max(-.63,Math.min(.63,lateral/(d+6000)*.88));}
  return (d:number)=>{const x=Math.max(0,Math.min(n,d/paso)),i=Math.floor(x);return i>=n?arr[n]!:lerp(arr[i]!,arr[i+1]!,x-i);};
 }
 return {longitud,meta,puntos,puntoMapa,pose,posicionCircuito,curvatura,obtenerCurvatura,distanciaPista,perfil};
}
export type TrazadoOficial=ReturnType<typeof crearTrazado> & {peralte?:(d:number)=>number};

export function lateralPits(d:number,p:ConfiguracionPits){
 const x=Math.max(0,Math.min(1,(d-p.entrada)/p.transicion,(p.salida-d)/p.transicion));
 const f=x*x*(3-2*x);
 return lerp(Math.sign(p.lateral)*4.25,p.lateral,f);
}
export function mapaPits(t:TrazadoOficial,p:ConfiguracionPits){
 const a:PuntoVistaCircuito[]=[];
 for(let d=p.entrada;d<p.salida;d+=200){const q=t.pose(d,lateralPits(d,p));a.push({x:q.x*100,y:q.z*100,distancia:d});}
 const q=t.pose(p.salida,lateralPits(p.salida,p));a.push({x:q.x*100,y:q.z*100,distancia:p.salida});return a;
}
