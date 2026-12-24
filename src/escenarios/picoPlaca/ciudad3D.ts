import * as T from 'three';
import {Recursos3D,agruparEstaticos,aleatorio,letrero} from '../../motor/tresD/visual';
import type {TexturasUrbanas} from '../../motor/tresD/texturas';
import {MobiliarioRiobamba as Mobiliario} from '../riobamba/mobiliario3D';
import {persona} from '../riobamba/vidaUrbana3D';
import {pose,LONGITUD,META,HITOS,HITOS_SUR,obtenerSector,distanciaPista,enTunel,posicionCircuito,pendiente,TUNELES} from './trazado';
import {cercaPasarela,cercaParada} from './ubicaciones';
import {BOCACALLES,CRUCES} from './obstaculos';

export const CARTELES=[
 {d:24500,l:1,texto:'AV. MARISCAL SUCRE',detalle:'OCCIDENTAL · NORTE'},
 {d:HITOS.panecillo-7600,l:1,texto:'VIRGEN DEL PANECILLO',detalle:'CENTRO HISTÓRICO'},
 ...TUNELES.map(t=>({d:t.inicio-6500,l:1,texto:'TÚNEL DE '+t.nombre,detalle:'PRECAUCIÓN'})),
 {d:HITOS.teleferico-3500,l:-1,texto:'TELEFÉRIQO',detalle:'LADERAS DEL PICHINCHA'},
 {d:HITOS.condado-6000,l:1,texto:'REDONDEL EL CONDADO',detalle:'AV. CÓRDOVA GALARZA'},
 {d:HITOS.policia-6500,l:1,texto:'ESCUELA DE POLICÍA',detalle:'CALLE LOS NARCISOS'},
 {d:HITOS.villorita-6500,l:1,texto:'PUENTE VILLORITA',detalle:'AV. SIMÓN BOLÍVAR'},
 {d:HITOS.carapungo-6500,l:1,texto:'INTERCAMBIADOR CARAPUNGO',detalle:'SIMÓN BOLÍVAR · SUR'},
 {d:HITOS.ciclista-6500,l:1,texto:'REDONDEL DEL CICLISTA',detalle:'AV. DE LOS GRANADOS'},
 {d:HITOS.metropolitano-4500,l:-1,texto:'PARQUE METROPOLITANO',detalle:'AV. ORIENTAL'},
 {d:HITOS.guapulo-5500,l:1,texto:'GUÁPULO',detalle:'VISTA A LOS VALLES'},
 {d:HITOS.ruminahui-6500,l:1,texto:'AUTOPISTA GRAL. RUMIÑAHUI',detalle:'INTERCAMBIADOR'},
 {d:HITOS.guajalo-6500,l:1,texto:'PUENTE DE GUAJALÓ',detalle:'SUR DE QUITO'},
 {d:HITOS.guajalo+13000,l:1,texto:'AV. MORÁN VALVERDE',detalle:'SUR DE QUITO'},
 {d:HITOS_SUR.quicentro-6500,l:1,texto:'QUICENTRO SUR',detalle:'CENTRO COMERCIAL'},
 {d:HITOS_SUR.ups-6500,l:-1,texto:'UNIVERSIDAD POLITÉCNICA SALESIANA',detalle:'CAMPUS SUR'},
 {d:HITOS_SUR.aucas-6500,l:1,texto:'ESTADIO DEL AUCAS',detalle:'GONZALO POZO RIPALDA'},
 {d:HITOS_SUR.metro-3500,l:-1,texto:'METRO DE QUITO',detalle:'ESTACIÓN MORÁN VALVERDE'}
];
const BLOQUE=18000;
export function crearCiudadPicoPlaca(escena:T.Scene,r:Recursos3D,t:TexturasUrbanas){
 const mob=new Mobiliario(r,t),b=r.caja.bind(r),bloques=new Map<number,T.Group>(),luces:T.MeshStandardMaterial[]=[];
 const n=Math.ceil(LONGITUD/BLOQUE),muros=['#d7c3aa','#cec9c4','#d8bdae','#aabfc3','#ccc1a1','#b7c8b5'].map(c=>r.material(c,.92,0,t.estuco));
 const vidrio=r.material('#344d5b',.52,.13),techo=r.material('#885e4a',.92,0,t.tejado),terraza=r.material('#9b9e9b',.85),metal=r.material('#7b8a91',.6,.32),hormigon=r.material('#abb0ad',.95,0,t.estuco);
 function colocar(bruto:T.Group,d:number,l:number,fn:(g:T.Group)=>void,transversal=false){
  const q=pose(d,l),g=new T.Group();g.position.set(q.x,q.y,q.z);g.rotation.y=-q.ang-(transversal?Math.PI/2:l>0?-Math.PI:0);bruto.add(g);fn(g);
 }
 function casa(g:T.Group,semilla:number,w:number,alto:number,prof:number){
  const rnd=aleatorio(semilla),mat=muros[Math.floor(rnd()*muros.length)]!;
  b(g,0,(alto-1)/2,0,w,alto+1,prof,mat);
  if(rnd()>.55){for(const l of [-1,1]){const a=b(g,0,alto+.28,l*prof*.25,w+.5,.21,prof*.55,techo);a.rotation.x=l*.20;}}else b(g,0,alto+.15,0,w+.4,.3,prof+.4,terraza);
  for(let y=2.2;y<alto;y+=2.9){for(let xx=-w*.35;xx<w*.43;xx+=2.7){b(g,xx,y,prof/2+.05,1.55,1.48,.12,vidrio);b(g,xx,y-.8,prof/2+.13,1.78,.12,.30,terraza);}for(const l of [-1,1])b(g,l*(w/2+.05),y,0,.09,1.25,prof*.57,vidrio);}
  b(g,0,1.1,prof/2+.07,1.6,2.2,.13,vidrio);
 }
 const corredores=[{d:HITOS.panecillo,l:1,antes:37000,despues:7500},
 {d:HITOS.teleferico,l:-1,antes:42000,despues:12000},{d:HITOS.ciclista,l:1,antes:32000,despues:12000},
 {d:HITOS.ciclista,l:-1,antes:32000,despues:12000},{d:HITOS.guapulo,l:-1,antes:21000,despues:10000},
 {d:HITOS.ruminahui,l:1,antes:24000,despues:12000},{d:HITOS.ruminahui,l:-1,antes:24000,despues:12000},
 {d:HITOS.guajalo,l:1,antes:18000,despues:15000},{d:HITOS.guajalo,l:-1,antes:18000,despues:15000},
 {d:HITOS_SUR.aucas,l:1,antes:24000,despues:6500},{d:HITOS_SUR.ups,l:-1,antes:21000,despues:5500},
 {d:HITOS_SUR.quicentro,l:1,antes:21000,despues:6500},{d:HITOS_SUR.metro,l:-1,antes:12000,despues:4500}];
 function cercaHito(d:number){return [...Object.values(HITOS),...Object.values(HITOS_SUR)].some(h=>Math.abs(d-h)<7500);}
 function libre(d:number){return !enTunel(d,2200)&&![...BOCACALLES,...CRUCES].some(o=>Math.abs(d-o.distancia)<1600);}
 function construir(i:number){
  const bruto=new T.Group(),rng=aleatorio(1243+i*73),inicio=i*BLOQUE,fin=Math.min(LONGITUD,(i+1)*BLOQUE);
  if(META>=inicio&&META<fin){colocar(bruto,META,0,g=>luces.push(...mob.portico(g,'QUITO · PICO Y PLACA')),true);colocar(bruto,META+1700,-22,g=>mob.tribuna(g));}
  for(const a of CARTELES)if(a.d>=inicio&&a.d<fin&&!enTunel(a.d,1100))colocar(bruto,a.d,a.l*13,g=>mob.senal(g,[a.texto,a.detalle]),true);
  for(let d=inicio+800;d<fin;d+=1900){
   const sector=obtenerSector(d),verde=sector===4||sector===5||sector===6,moderno=sector===2||sector===3||sector===7;
   if(!libre(d)||cercaPasarela(d)||[HITOS.carapungo,HITOS.ruminahui,HITOS.guajalo].some(h=>Math.abs(d-h)<4000))continue;
   for(const l of [-1,1]){
    if(cercaParada(d,l,2400))continue;
    const hito=cercaHito(d);
    // Corredor visual hacia la colina del Panecillo: ninguna fachada alta
    // ni árbol alto oculta el monumento durante la aproximación.
    if(corredores.some(h=>l===h.l&&d>h.d-h.antes&&d<h.d+h.despues)){
       if(d%4000<1900)colocar(bruto,d,15.5,g=>{g.scale.setScalar(.7);mob.farol(g);});
       continue;
    }
    const sep=20+rng()*7,q=pose(d,l*sep);
    if(distanciaPista(q.x,q.z)<17)continue;
    if(verde||hito){colocar(bruto,d,l*(18+rng()*6),g=>{g.scale.setScalar(1.2+rng()*.65);mob.arbol(g,0,0,Math.floor(d+l*9));});if(verde&&sector!==5&&rng()>.66)colocar(bruto,d+350,l*43,g=>casa(g,d+l,9,5+rng()*5,9));}
    else {
      colocar(bruto,d,l*sep,g=>casa(g,d+l,11+rng()*3,moderno?8+rng()*13:5+rng()*6,11+rng()*3));
      if(rng()>.45)colocar(bruto,d+200,l*42,g=>casa(g,d+l+333,14,10+rng()*18,13));
    }
    if(!CARTELES.some(a=>Math.abs(a.d-d)<800))colocar(bruto,d+300,l*12.5,g=>mob.farol(g));
   }
  }
  // Protección junto a la quebrada, muros y barandas iluminados por el sol.
  for(let d=inicio;d<fin;d+=650){
   if(enTunel(d,1500)||cercaPasarela(d,2500)||cercaParada(d,1,1200)||cercaParada(d,-1,1200)||BOCACALLES.some(o=>Math.abs(o.distancia-d)<1100))continue;
   const s=obtenerSector(d);if(s<2||s===7)continue;
   for(const l of [-1,1]){
    const p=pose(d,l*12.3),q=pose(Math.min(d+650,fin),l*12.3);
    const a=new T.Vector3(p.x,p.y+.66,p.z),bb=new T.Vector3(q.x,q.y+.66,q.z);
    r.barra(bruto,a,bb,.098,metal);r.barra(bruto,a.clone().add(new T.Vector3(0,-.36,0)),bb.clone().add(new T.Vector3(0,-.36,0)),.075,metal);
    b(bruto,p.x,p.y+.45,p.z,.14,.92,.14,metal);
    if(s===5||s===6)b(bruto,p.x,p.y-.55,p.z,.6,1.1,.6,hormigon);
   }
  }
  for(let d=inicio+1500;d<fin;d+=4400){
   if(!libre(d)||cercaPasarela(d,3000)||cercaHito(d)||obtenerSector(d)>=4&&obtenerSector(d)<=6)continue;
   for(let j=0;j<3;j++)colocar(bruto,d+j*150,-8.8,g=>g.add(persona(r,d+j,true).grupo));
  }
  // Carteles de pendientes en las secciones más pronunciadas.
  if(Math.abs(pendiente(inicio+8000))>.047&&!enTunel(inicio+8000,3000))colocar(bruto,inicio+8000,13,g=>{letrero(r,g,pendiente(inicio+8000)>0?'SUBIDA':'DESCENSO',0,2.4,0,4.2,.8,'#705422');},true);
  const lote=agruparEstaticos(bruto);bloques.set(i,lote);
 }
 // Generación y agrupación durante la carga, no en el bucle de animación.
 for(let i=0;i<n;i++)construir(i);
 // Se mantienen todos los grupos en escena para liberarlos al salir; solo
 // las ventanas cercanas se activan, sin crear geometría durante la carrera.
 bloques.forEach(g=>{g.visible=false;escena.add(g);});
 let anterior=-1;
 return {actualizar(d:number,cantidadLuces:number){
  const i=Math.floor(posicionCircuito(d)/BLOQUE);
  if(i!==anterior){const visibles=new Set<number>();
   for(let k=-1;k<=4;k++)visibles.add((i+k+n)%n);
   bloques.forEach((g,j)=>g.visible=visibles.has(j));anterior=i;
  }
  luces.forEach((m,i)=>{const activo=i<cantidadLuces;m.color.set(activo?'#ff301e':'#441b1d');m.emissiveIntensity=activo?1.1:0;});
 }};
}
