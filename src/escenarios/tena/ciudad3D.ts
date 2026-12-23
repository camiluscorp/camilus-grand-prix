import * as T from 'three';
import { Recursos3D, agruparEstaticos, aleatorio, letrero } from '../../motor/tresD/visual';
import type { TexturasUrbanas } from '../../motor/tresD/texturas';
import { MobiliarioRiobamba as Mobiliario } from '../riobamba/mobiliario3D';
import { persona } from '../riobamba/vidaUrbana3D';
import { pose } from './pose';
import { obtenerSector, posicionCircuito } from './trazado';
import { ELEMENTOS_TENA,CIRCUITO_TENA,enPuente,type ElementoTena } from './configuracion';
import { distanciaRio } from './rios3D';
import { BOCACALLES_TENA,CRUCES_TENA } from './obstaculos';

export {pose} from './pose';

const BLOQUE=16000;
export function crearCiudadTena(escena:T.Scene,r:Recursos3D,t:TexturasUrbanas){
 const mob=new Mobiliario(r,t),bloques=new Map<number,T.Group>(),luces:T.MeshStandardMaterial[]=[];
 const total=CIRCUITO_TENA.longitud,n=Math.ceil(total/BLOQUE),b=r.caja.bind(r);
 const madera=r.material('#765b40',.94,0,t.veta),corteza=r.material('#5d5741',.94,0,t.veta);
 const piedra=r.material('#c9c8b5',.9,0,t.acera),piso=r.material('#b9b19c',.94,0,t.acera),arena=r.material('#d0bb86',.94);
 const verde=r.material('#668d45',.94,0,t.hierba),metal=r.material('#46625d',.53,.4),vidrio=r.material('#354d55',.4,.15);
 const hojas=['#40753b','#568e3d','#6b9b41','#377444','#427b36','#284f32'].map(x=>r.material(x,.95));
 const hojasGeo=r.geometria('hoja-tena',()=>new T.IcosahedronGeometry(1,1));
 const colores=['#dec19a','#b6d2bb','#e3d6af','#d2a09a','#b3c9ce','#ddba72','#c6b5a1'];
 function arbolTropical(g:T.Group,semilla:number,tipo:'ceibo'|'palma'|'platanera',escala=1,x=0,z=0){
  const rand=aleatorio(semilla),a=new T.Group();a.position.set(x,0,z);a.scale.setScalar(escala);g.add(a);
  if(tipo==='palma'||tipo==='platanera'){
   const h=tipo==='palma'?7+rand()*2:2.8+rand()*1.1;
   r.cilindro(a,0,h/2,0,tipo==='palma'?.13:.10,.19,h,madera,8);
   for(let i=0;i<8;i++){
    const ang=i*Math.PI/4+rand()*.17,dx=Math.cos(ang),dz=Math.sin(ang),l=tipo==='palma'?2.8:1.7;
    const hoja=r.esfera(a,dx*l*.48,h+.12,dz*l*.48,l*.62,.13,tipo==='palma'?.34:.47,hojas[i%hojas.length]!);
    hoja.rotation.y=-ang;hoja.rotation.z=-.20;
    r.barra(a,new T.Vector3(0,h,0),new T.Vector3(dx*l,h-.5,dz*l),.035,hojas[2]!);
   }
   if(tipo==='palma')for(let j=0;j<4;j++)r.esfera(a,.24*Math.cos(j*1.57),h-.34,.24*Math.sin(j*1.57),.16,.18,.16,madera);
  }else{
   const h=7.5+rand()*5;
   r.cilindro(a,0,h*.49,0,.24,.52,h*.98,corteza,9);
   for(let i=0;i<5;i++){const ang=i*Math.PI*2/5,dx=Math.cos(ang),dz=Math.sin(ang);
    r.barra(a,new T.Vector3(0,h*.57,0),new T.Vector3(dx*2,h*.88,dz*2),.16,corteza);
    r.barra(a,new T.Vector3(dx*.8,.08,dz*.8),new T.Vector3(0,1.25,0),.19,corteza);
    r.malla(a,hojasGeo,hojas[i%hojas.length]!,dx*1.8,h, dz*1.8,2.4,1.62,2.30).rotation.y=ang;
   }
   r.malla(a,hojasGeo,hojas[2]!,0,h+1.6,0,2.85,1.8,2.8);
   if(rand()>.5)for(let j=0;j<3;j++){const x=(rand()-.5)*2.7,z=(rand()-.5)*2.7;r.barra(a,new T.Vector3(x,h-.6,z),new T.Vector3(x+.25,h-3,z+.15),.043,hojas[5]!);}
  }
 }
 function sotobosque(g:T.Group,x:number,z:number,seed:number){
  const rng=aleatorio(seed),altura=.65+rng()*.55;
  for(let i=0;i<6;i++){const a=i*Math.PI/3,dx=Math.cos(a),dz=Math.sin(a);
   const hoja=r.esfera(g,x+dx*.48,altura*.58,z+dz*.48,.72,.10,.22,hojas[(i+seed)%hojas.length]!);
   hoja.rotation.y=-a;hoja.rotation.z=.36;
  }
  if(rng()>.55){const tallo=r.material('#41814a'),flor=r.material(rng()>.5?'#f05b2b':'#e5b824');r.cilindro(g,x,altura*.62,z,.026,.035,altura*1.3,tallo,6);
   for(let i=0;i<3;i++)r.esfera(g,x+(i%2?-.12:.12),altura+i*.12,z,.21,.075,.11,flor);}
 }
 function casa(g:T.Group,seed:number,puerto=false,elevada=false){
  const rand=aleatorio(seed),w=8.5+rand()*5,d=7+rand()*4,h=puerto?3.3+rand()*2:3.4+Math.floor(rand()*3)*2.65;
  const base=elevada?.95:0,muro=r.material(colores[Math.floor(rand()*colores.length)]!,.9,0,t.estuco);
  if(elevada)for(const x of [-w*.37,w*.37])for(const z of [-d*.36,d*.36])b(g,x,.5,z,.21,1.0,.21,madera);
  b(g,0,base+h/2,0,w,h,d,muro);
  const techo=r.material(rand()>.55?'#8b4935':'#6c7779',.88,0,rand()>.55?t.tejado:undefined);
  for(const s of [-1,1]){const q=b(g,0,base+h+.67,s*d*.25,w+.75,.18,d*.57,techo);q.rotation.x=s*.34;}
  for(let x=-w/2+1.5;x<w/2-.4;x+=2.7)for(let y=base+1.65;y<base+h-.5;y+=2.6){
    b(g,x,y,d/2+.035,1.45,1.35,.09,vidrio);b(g,x,y-.72,d/2+.13,1.65,.14,.30,madera);b(g,x,y,d/2+.10,.08,1.38,.11,madera);
  }
  b(g,0,base+1.1,d/2+.04,1.6,2.2,.12,madera);
  if(puerto||rand()>.55){b(g,0,base+2.55,d/2+.93,w+.45,.22,2.1,techo);for(const x of [-w*.42,w*.42])b(g,x,base+1.36,d/2+1.65,.12,2.7,.13,madera);}
  if(elevada)for(let i=0;i<5;i++)b(g,0,.1+i*.18,d/2+1.6-i*.28,1.9,.18,.39,madera);
 }
 function parque(g:T.Group,puerto=false){
  b(g,0,.11,0,52,.22,27,piso);
  for(const x of [-18,-8,8,18])for(const z of [-7,6]){
    b(g,x,.24,z,8.3,.26,8.2,piedra);b(g,x,.39,z,7.9,.09,7.8,verde);
    arbolTropical(g,Math.abs(31*x+53*z),puerto?'palma':'ceibo',.63,x,z);
  }
  const agua=r.material('#4d9da1',.31,.08);
  r.cilindro(g,0,.36,0,3.1,3.4,.73,piedra,24);r.cilindro(g,0,.73,0,2.79,2.79,.06,agua,24);
  r.cilindro(g,0,1.31,0,.42,.74,1.1,piedra);r.cilindro(g,0,1.93,0,.9,.42,.31,piedra,16);
  for(const x of [-21,-5,5,21]){mob.banco(g,x,10.5);mob.farol(g,x,12);}
  letrero(r,g,puerto?'PUERTO MISAHUALLÍ':'PARQUE CENTRAL TENA',0,3.4,13.62,11,1.0,'#236d56');
 }
 function malecon(g:T.Group){
  b(g,0,.15,0,58,.3,16,piso);b(g,0,.33,-5,58,.1,2.1,piedra);
  for(let x=-28;x<=28;x+=2)b(g,x,.84,-7.7,.11,1.44,.12,metal);
  for(const y of [.42,1.52])b(g,0,y,-7.7,58,.095,.14,metal);
  for(const x of [-24,-12,12,24]){arbolTropical(g,301+Math.floor(x*23),'palma',.8,x,-3);mob.banco(g,x,4.8);mob.farol(g,x,6);}
  letrero(r,g,'MALECÓN DE TENA',0,3.4,8.2,10,1.0,'#236d56');
 }
 function mercado(g:T.Group,puerto:boolean){
  for(let j=-1;j<=1;j++){
   const x=j*10,sub=new T.Group();sub.position.x=x;g.add(sub);casa(sub,215+j*59,true);
   const color=r.material(['#d48d49','#b84e45','#3e8d7f'][j+1]!);
   b(sub,0,2.75,5.3,8.2,.21,2.4,color);
   for(let k=0;k<5;k++)r.esfera(sub,-2.8+k*1.2,.95,5.8,.23,.24,.24,r.material(k%2?'#e6b83f':'#9ebf52'));
   letrero(r,sub,puerto?['ARTESANÍAS','PUERTO','CACAO'][j+1]! : ['GUAYUSA','MERCADO','CAFÉ'][j+1]!,0,3.2,5.45,5.2,.63,'#435f50');
  }
 }
 function playa(g:T.Group){
  b(g,0,.03,-1,62,.13,22,arena);
  for(const x of [-24,-12,13,24]){arbolTropical(g,400+x*17,'palma',.80,x,2);mob.banco(g,x,7);}
  for(const x of [-15,0,15]){r.cilindro(g,x,1.1,-3,.045,.065,2.2,madera);r.cilindro(g,x,2.26,-3,.14,1.55,.48,r.material('#b89760'),8);}
  letrero(r,g,'PLAYA DE LOS MONOS',0,3.4,10.2,11,1.0,'#2e6b58');
  letrero(r,g,'PUERTO MISAHUALLÍ',0,2.2,10.2,8.4,.72,'#386d76');
 }
 function colocar(bruto:T.Group,d:number,l:number,separacion:number,accion:(g:T.Group)=>void,transversal=false,evitarAgua=true){
  const q=pose(d,l*separacion);if(evitarAgua&&distanciaRio(q.x,q.z)<9)return;
  const g=new T.Group();g.position.set(q.x,0,q.z);g.rotation.y=transversal?-q.ang-Math.PI/2:-q.ang+(l===1?Math.PI:0);bruto.add(g);accion(g);
 }
 function especial(bruto:T.Group,e:ElementoTena){
  const {distancia:d,lado:l,tipo}=e;
  const sep=tipo==='portico'?0:tipo==='cartel'?10.5:tipo==='tribuna'?20:tipo==='parque'||tipo==='plaza'?31:tipo==='playa'?33:tipo==='malecon'?24:tipo==='mercado'?25:tipo==='isla'?24:22;
  colocar(bruto,d,l,sep,g=>{
   switch(tipo){
    case 'cartel':mob.senal(g,[e.texto??'',...(e.detalle?[e.detalle]:[])]);break;
    case 'portico':luces.push(...mob.portico(g,'TENA'));break;
    case 'tribuna':mob.tribuna(g);break;
    case 'parque':parque(g);break;
    case 'plaza':parque(g,true);break;
    case 'malecon':malecon(g);break;
    case 'mercado':mercado(g,d>400000);break;
    case 'playa':playa(g);break;
    case 'palafito':casa(g,d,true,true);arbolTropical(g,d,'palma',.8,9,-3);break;
    case 'isla':
     for(const x of [-7,7])arbolTropical(g,d+x,'ceibo',1,x,0);
     b(g,0,2.55,5,12,.32,.3,madera);for(const x of [-5.7,5.7])b(g,x,1.35,5,.23,2.7,.23,madera);
     letrero(r,g,'PARQUE AMAZÓNICO LA ISLA',0,2.7,5.22,10.5,.95,'#285c3b');
     break;
   }
  },tipo==='portico'||tipo==='cartel',tipo!=='portico');
 }
 function construir(i:number){
  const bruto=new T.Group(),rng=aleatorio(8331+i*773),inicio=i*BLOQUE,fin=Math.min(total,(i+1)*BLOQUE);
  for(const e of ELEMENTOS_TENA)if(e.distancia>=inicio&&e.distancia<fin)especial(bruto,e);
  for(let d=inicio+650;d<fin;d+=1800)for(const l of [-1,1] as const){
   const sector=obtenerSector(d),urbano=sector===0||sector===1||sector===2||sector===5,puerto=sector===5;
   if(enPuente(d,24)||BOCACALLES_TENA.some(e=>Math.abs(e.distancia-d)<1800))continue;
   const cerca=ELEMENTOS_TENA.some(e=>e.lado===l&&e.tipo!=='cartel'&&e.tipo!=='portico'&&Math.abs(e.distancia-d)<4500);
   if(!cerca){
    if(urbano&&rng()>.18){
     colocar(bruto,d,l,18+rng()*4,g=>casa(g,d+l,puerto));
     if(rng()>.22)colocar(bruto,d+400,l,39,g=>casa(g,d+l+25,puerto));
    }else{
     colocar(bruto,d,l,16+rng()*6,g=>{arbolTropical(g,d+l,rng()>.28?'ceibo':'palma',.8+rng()*.5);sotobosque(g,3,0,d);sotobosque(g,-3,-2,d+4);});
     colocar(bruto,d+650,l,31+rng()*12,g=>{arbolTropical(g,d+l+41,'ceibo',1.05+rng()*.6);arbolTropical(g,d+l+42,'palma',.97,5,-4);});
    }
   }
   if(!ELEMENTOS_TENA.some(e=>e.lado===l&&e.tipo==='cartel'&&Math.abs(e.distancia-d)<1000)){
    colocar(bruto,d+320,l,10.3,g=>{if(urbano) {if(rng()>.55)mob.farol(g);else arbolTropical(g,d,'palma',.7);}else sotobosque(g,0,0,d);});
   }
   // Fondo selvático continuo en dos filas, con claros alrededor de las riberas.
   if(!urbano||puerto){colocar(bruto,d,l,58+rng()*22,g=>{arbolTropical(g,d+37,'ceibo',1.3+rng()*.6);arbolTropical(g,d+38,'ceibo',1.5,6,4);});}
  }
  for(let d=inicio+1800;d<fin;d+=3900)for(const l of [-1,1] as const){
   const s=obtenerSector(d);if(![0,1,2,5].includes(s)||enPuente(d,20)||[...BOCACALLES_TENA,...CRUCES_TENA].some(e=>Math.abs(e.distancia-d)<1400))continue;
   for(let j=0;j<2;j++)colocar(bruto,d+j*140,l,8.65+rng()*.7,g=>g.add(persona(r,Math.floor(rng()*100000),true).grupo));
  }
  const lote=agruparEstaticos(bruto);escena.add(lote);bloques.set(i,lote);
 }
 return {actualizar(d:number,cantidadLuces:number){
  const i=Math.floor(posicionCircuito(d)/BLOQUE),visibles=new Set<number>();
  for(let k=-1;k<=3;k++){const j=(i+k+n)%n;visibles.add(j);if(!bloques.has(j))construir(j);}
  bloques.forEach((b,j)=>b.visible=visibles.has(j));luces.forEach((m,i)=>{const activo=i<cantidadLuces;m.color.set(activo?'#ff301e':'#441b1d');m.emissiveIntensity=activo?1.1:0;});
 }};
}
