import type {ConfiguracionPits,PuntoVistaCircuito,SectorVistaCircuito} from '../ContratoEscenario';
import type {TrazadoOficial} from '../oficiales/trazado';
// Óvalo original de cuatro curvas a izquierda, dos largas rectas y dos rectas cortas.
// Unidades físicas en metros; API longitudinal en centímetros.
const recta=900,corta=150,radio=230,arco=Math.PI*radio/2;
const tramos=[recta,arco,corta,arco,recta,arco,corta,arco];
const limites=[0];for(const l of tramos)limites.push(limites.at(-1)!+l);
const total=limites.at(-1)!;
export const LONGITUD=Math.round(total*100),META=18000,MAX_PERALTE=14*Math.PI/180;
const modulo=(d:number,l:number)=>((d%l)+l)%l;
const suave=(x:number)=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const escala=total/LONGITUD;
const normalizar=(d:number)=>modulo(d,LONGITUD);
const curvas=[1,3,5,7].map(i=>({inicio:limites[i]!/escala,fin:limites[i+1]!/escala}));
export const CURVAS=curvas;
export function peralte(d:number){
 const m=normalizar(d)*escala;
 let v=0;
 for(const i of [1,3,5,7]){
  const a=limites[i]!,b=limites[i+1]!;
  for(const x of [m-total,m,m+total])v=Math.max(v,suave((x-a+45)/45)*suave((b+45-x)/45));
 }
 return MAX_PERALTE*v;
}
function eje(d:number){
 const m=normalizar(d)*escala;
 const i=Math.min(7,limites.findIndex((n,j)=>j>0&&n>m)-1),u=m-limites[i]!;
 const X=recta/2,Z=corta/2;
 if(i===0)return {x:-X+u,z:Z+radio,ang:0};
 if(i===2)return {x:X+radio,z:Z-u,ang:-Math.PI/2};
 if(i===4)return {x:X-u,z:-Z-radio,ang:-Math.PI};
 if(i===6)return {x:-X-radio,z:-Z+u,ang:-Math.PI*1.5};
 const k=(i-1)/2,ang=-k*Math.PI/2-u/radio;
 const cx=k<2?X:-X,cz=k===0||k===3?Z:-Z;
 return {x:cx-Math.sin(ang)*radio,z:cz+Math.cos(ang)*radio,ang};
}
function altura(d:number,l=0){return .035+(Math.max(-9,Math.min(13,l))+9)*Math.tan(peralte(d));}
export function pose(d:number,l=0){
 const {x,z,ang}=eje(d);
 return {x:x-Math.sin(ang)*l,z:z+Math.cos(ang)*l,ang,y:altura(d,l),pendiente:Math.atan((altura(d+100,l)-altura(d-100,l))/2),peralte:Math.abs(l)<=13?peralte(d):0};
}
function puntoMapa(d:number):PuntoVistaCircuito{const q=eje(d);return {x:q.x*100,y:q.z*100,distancia:normalizar(d)};}
function curvatura(d:number){const a=eje(d-150).ang,b=eje(d+150).ang;return Math.atan2(Math.sin(b-a),Math.cos(b-a))/300;}
function obtenerCurvatura(d:number){return curvatura(d)*4000;}
const puntos:PuntoVistaCircuito[]=[];
for(let d=0;d<LONGITUD;d+=250)puntos.push({...puntoMapa(d),distancia:d});
puntos.push({...puntoMapa(0),distancia:LONGITUD});
function distanciaPista(x:number,z:number){return Math.min(...puntos.map(p=>Math.hypot(x-p.x/100,z-p.y/100)));}
function perfil(pos:number,alcance:number){
 const q=eje(pos);
 return (d:number)=>{const p=eje(pos+Math.min(d,alcance));return Math.max(-.65,Math.min(.65,((p.x-q.x)*-Math.sin(q.ang)+(p.z-q.z)*Math.cos(q.ang))*100/(d+6000)*.9));};
}
export const TRAZADO={longitud:LONGITUD,meta:META,puntos,puntoMapa,pose,posicionCircuito:normalizar,curvatura,obtenerCurvatura,distanciaPista,perfil,peralte} satisfies TrazadoOficial;
export const PITS:ConfiguracionPits={entrada:30000,box:54000,salida:82000,transicion:7000,lateral:-18.5,limite:80,servicio:3};
export const SECTORES:readonly SectorVistaCircuito[]=[
 {nombre:'Recta de las Flores / Pits',inicio:0,fin:Math.round(limites[1]!/escala),color:'#ef8094'},
 {nombre:'Curvas 1–2 · Bellavista',inicio:Math.round(limites[1]!/escala),fin:Math.round(limites[4]!/escala),color:'#ffd36b'},
 {nombre:'Recta de los Tres Juanes',inicio:Math.round(limites[4]!/escala),fin:Math.round(limites[5]!/escala),color:'#6fceb1'},
 {nombre:'Curvas 3–4 · Atocha',inicio:Math.round(limites[5]!/escala),fin:LONGITUD,color:'#78b9ff'},
];
export const NOMBRE='Ambato Oval GP';
