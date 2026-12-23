import * as T from 'three';
import {Recursos3D,agruparEstaticos,aleatorio,lienzo} from '../../motor/tresD/visual';
import type {TexturasUrbanas} from '../../motor/tresD/texturas';
import {MobiliarioRiobamba as Mobiliario} from '../riobamba/mobiliario3D';
import {persona} from '../riobamba/vidaUrbana3D';
import {CIRCUITO_GUAYAQUIL,ELEMENTOS_GUAYAQUIL,type ElementoGuayaquil} from './configuracion';
import {pose,obtenerSector,posicionCircuito,cercaCruce,distanciaPista} from './trazado';
import {BOCACALLES_GUAYAQUIL,CRUCES_GUAYAQUIL} from './obstaculos';
import {monumental,capwell,tribunaSurOscura,type Animador} from './estadios3D';
import {crearHitos} from './hitos3D';
const BLOQUE=16000;
export function crearCiudadGuayaquil(escena:T.Scene,r:Recursos3D,t:TexturasUrbanas){
 const mob=new Mobiliario(r,t),hitos=crearHitos(r,t),bloques=new Map<number,{g:T.Group;animar:Animador[]}>();
 const n=Math.ceil(CIRCUITO_GUAYAQUIL.longitud/BLOQUE),luces:T.MeshStandardMaterial[]=[],b=r.caja.bind(r);
 const colores=['#d9d1bd','#b9bcb4','#e2d9c9','#cbb49b','#bfcfd2','#c89a76','#8cb0bc'];
 const ventanas=['#466572','#3a6c83','#617477','#38667a'];
 const mats=colores.map((c,i)=>{
  const {c:cv,g}=lienzo(128,192);g.fillStyle=c;g.fillRect(0,0,128,192);const rng=aleatorio(818+i);
  for(let fila=0;fila<4;fila++)for(let col=0;col<3;col++){const x=col*42+6,y=fila*48+6;g.fillStyle=ventanas[i%4]!;g.fillRect(x,y,28,30);g.fillStyle='#c4d3d444';g.fillRect(x+2,y+2,12,26);g.fillStyle='#e4e4d8';g.fillRect(x+14,y,2,30);if(rng()>.4){g.fillStyle='#2b4d5e';g.fillRect(x+16,y+13,10,15);}g.fillStyle='#d8d7ca';g.fillRect(x-2,y+30,32,4);}
  return r.material('#fff',.86,0,r.textura(cv,true));
 });
 function edificio(g:T.Group,seed:number,alto=false){
  const rng=aleatorio(seed),w=10+rng()*9,z=10+rng()*10,altura=(alto?13:6)+Math.floor(rng()*(alto?13:4))*3.1;
  const mat=mats[Math.floor(rng()*mats.length)]!,base=r.material(colores[Math.floor(rng()*colores.length)]!, .90,0,t.estuco),vidrio=r.material('#365563',.4,.2);
  // Material de fachada repetible según proporciones: geometría individual con UVs.
  const geo=new T.BoxGeometry(w,altura,z);const uv=geo.getAttribute('uv');for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(w/11),uv.getY(i)*(altura/12));
  r.malla(g,geo,mat,0,altura/2,0);b(g,0,1.55,0,w+.3,3.1,z+.3,base);
  for(let i=0;i<Math.floor(w/3);i++)b(g,-w/2+1.7+i*3,1.53,z/2+.18,2.3,2.57,.18,vidrio);
  b(g,0,altura+.28,0,w+.6,.55,z+.6,base);
  if(rng()>.45)b(g,0,altura+1.40,0,w*.4,2.3,z*.40,base);
 }
 function colocar(grupo:T.Group,d:number,l:number,sep:number,accion:(g:T.Group)=>void,transversal=false,radio=0,ignorar=false){
  const q=pose(d,l*sep);if(!ignorar&&(q.x>1168-radio||distanciaPista(q.x,q.z)<12+radio))return;
  const g=new T.Group();g.position.set(q.x,q.y,q.z);g.rotation.y=transversal?-q.ang-Math.PI/2:-q.ang+(l===1?Math.PI:0);grupo.add(g);accion(g);
 }
 function especial(origen:T.Group,animados:T.Group,e:ElementoGuayaquil,animar:Animador[]){
  const {distancia:d,lado:l,tipo}=e,sep=e.separacion??(tipo==='portico'?0:tipo==='cartel'?10.7:22);
  const esAnimado=['tribuna','parque','centenario','perla','aeropuerto'].includes(tipo);
  colocar(esAnimado?animados:origen,d,l,sep,g=>{
    switch(tipo){
    case 'cartel':mob.senal(g,[e.texto??'',...(e.detalle?[e.detalle]:[])]);break;
    case 'portico':luces.push(...mob.portico(g,'GUAYAQUIL'));break;
    case 'tribuna':animar.push(tribunaSurOscura(r,g));break;
    case 'monumental':monumental(r,t,g);break;
    case 'capwell':capwell(r,t,g);break;
    case 'parque':animar.push(hitos.parque(g));break;
    case 'centenario':animar.push(hitos.parque(g,true));break;
    case 'catedral':hitos.catedral(g);break;
    case 'malecon':hitos.malecon(g);break;
    case 'morisca':hitos.torreMorisca(g);break;
    case 'rotonda':hitos.rotonda(g);break;
    case 'perla':animar.push(hitos.perla(g));break;
    case 'penas':hitos.penas(g);break;
    case 'puerto':hitos.puerto(g);break;
    case 'aeropuerto':animar.push(hitos.aeropuerto(g));break;
    }
  },tipo==='portico'||tipo==='cartel',0,true);
 }
 function construir(i:number){
  const origen=new T.Group(),animados=new T.Group(),animar:Animador[]=[],rng=aleatorio(604+i*731),inicio=i*BLOQUE,fin=Math.min(CIRCUITO_GUAYAQUIL.longitud,(i+1)*BLOQUE);
  for(const e of ELEMENTOS_GUAYAQUIL)if(e.distancia>=inicio&&e.distancia<fin)especial(origen,animados,e,animar);
  const radios:Record<string,number>={monumental:13400,capwell:12500,aeropuerto:11500,penas:10500,puerto:9000,malecon:7200,perla:5200,parque:6500,catedral:4700,centenario:6500,tribuna:3500,morisca:2900,rotonda:4200};
  for(let d=inicio+600;d<fin;d+=2000)for(const l of [-1,1] as const){
   if(cercaCruce(d,20)||BOCACALLES_GUAYAQUIL.some(o=>Math.abs(o.distancia-d)<1750))continue;
   const cerca=ELEMENTOS_GUAYAQUIL.some(e=>e.lado===l&&Math.abs(e.distancia-d)<(radios[e.tipo]??0));
   const s=obtenerSector(d),costero=s===3&&l===1,airport=s===7&&l===-1;
   if(!cerca&&!costero&&!airport){
     colocar(origen,d,l,21+rng()*5,g=>edificio(g,d+l,s===0||s===1||s===4),false,9);
     if(rng()>.22)colocar(origen,d+550,l,46+rng()*9,g=>edificio(g,d+l+7,s!==2&&s!==6),false,10);
   }
   if(!cerca&&!ELEMENTOS_GUAYAQUIL.some(e=>e.tipo==='cartel'&&e.lado===l&&Math.abs(e.distancia-d)<1700)){
    colocar(origen,d+300,l,9.6,g=>{if(rng()>.52)mob.arbol(g,0,0,d,true);else mob.farol(g);},false,0,true);
   }
   if(!cerca&&rng()>.52)colocar(origen,d+700,l,12.6,g=>mob.jardinera(g,0,0,d),false,0,true);
  }
  for(let d=inicio+1200;d<fin;d+=3400)for(const l of [-1,1] as const){
   if(cercaCruce(d,18)||[...BOCACALLES_GUAYAQUIL,...CRUCES_GUAYAQUIL].some(e=>Math.abs(e.distancia-d)<1400))continue;
   for(let j=0;j<2;j++)colocar(origen,d+j*140,l,8.7+rng()*.8,g=>g.add(persona(r,Math.floor(rng()*100000),true).grupo),false,0,true);
  }
  const g=new T.Group();g.add(agruparEstaticos(origen),animados);escena.add(g);bloques.set(i,{g,animar});
 }
 return {actualizar(d:number,cantidadLuces:number,tiempo:number){
  const i=Math.floor(posicionCircuito(d)/BLOQUE),visibles=new Set<number>();
  // Además de la sección longitudinal, mostrar la otra rama en el cruce.
  const q=pose(d);
  for(let j=0;j<n;j++){
   const p=pose(j*BLOQUE+BLOQUE*.5);
   if(Math.hypot(q.x-p.x,q.z-p.z)<430)visibles.add(j);
  }
  for(let k=-1;k<=3;k++)visibles.add((i+k+n)%n);
  for(const j of visibles)if(!bloques.has(j))construir(j);
  bloques.forEach((b,j)=>{b.g.visible=visibles.has(j);if(b.g.visible)b.animar.forEach(a=>a(tiempo));});
  luces.forEach((m,i)=>{const activo=i<cantidadLuces;m.color.set(activo?'#ff301e':'#441b1d');m.emissiveIntensity=activo?1.1:0;});
 }};
}
