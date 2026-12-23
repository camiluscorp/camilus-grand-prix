import * as T from 'three';
import { Recursos3D, agruparEstaticos, aleatorio, letrero } from '../../motor/tresD/visual';
import type { TexturasUrbanas } from '../../motor/tresD/texturas';
import { MobiliarioRiobamba as Mobiliario } from '../riobamba/mobiliario3D';
import { persona } from '../riobamba/vidaUrbana3D';
import { puntoMapa, posicionCircuito, obtenerSector } from './trazado';
import { ELEMENTOS_QUITO, CIRCUITO_QUITO, type ElementoQuito } from './configuracion';
import { BOCACALLES_QUITO, CRUCES_QUITO } from './obstaculos';

export function pose(d:number,l=0){
  const a=puntoMapa(d), b=puntoMapa(d+100), c=puntoMapa(d-100);
  const ang=Math.atan2(b.y-c.y,b.x-c.x);
  return {x:a.x/100-Math.sin(ang)*l,z:a.y/100+Math.cos(ang)*l,ang};
}
const BLOQUE=14000;

export function crearCiudadQuito(escena:T.Scene,r:Recursos3D,t:TexturasUrbanas){
 const mob=new Mobiliario(r,t);
 const bloques=new Map<number,T.Group>(); const luces:T.MeshStandardMaterial[]=[];
 const total=CIRCUITO_QUITO.longitud,n=Math.ceil(total/BLOQUE);
 const b=r.caja.bind(r);
 const piedra=r.material('#b7a58b',.9,0,t.estuco),claro=r.material('#d8d9d3',.86,0,t.estuco),acera=r.material('#a7a6a0',.94,0,t.acera);
 const cristal=r.material('#4a7891',.32,.25),vidrioOsc=r.material('#263d50',.45,.1),metal=r.material('#405264',.6,.3),verde=r.material('#65954a',.96,0,t.hierba);
 const azul=r.material('#155896',.65),rojo=r.material('#ba3940',.65),amarillo=r.material('#efc94a',.7);
 const agua=r.material('#397f86',.22,.2);
 function torre(g:T.Group,semilla:number,h:number,w:number,d:number){
   const rng=aleatorio(semilla); const color=r.material(['#bbb9ae','#e0d9c8','#7c9bab','#a4aaa8'][Math.floor(rng()*4)]!, .83,0,t.estuco);
   b(g,0,.15,0,w+2,.3,d+2,acera);
   b(g,0,h/2,0,w,h,d,color);
   const columnas=Math.max(2,Math.round(w/2.1));
   const tonoCristal=rng()>.65?r.material('#6a9fa6',.34,.24):rng()>.55?r.material('#7c8eaa',.35,.22):cristal;
   for(let y=2.9;y<h-1;y+=2.9){
     b(g,0,y,d/2+.02,w-.65,1.75,.09,tonoCristal);
     b(g,0,y,-d/2-.02,w-.65,1.75,.09,vidrioOsc);
     for(let x=1;x<columnas;x++){const xx=-w/2+x*w/columnas;b(g,xx,y,d/2+.08,.10,1.8,.11,metal);}
     for(const l of [-1,1])b(g,l*(w/2+.03),y,0,.09,1.65,d-.65,tonoCristal);
   }
   b(g,0,h+.15,0,w+.2,.3,d+.2,metal);
   b(g,0,h+.8,-d*.22,w*.32,1.5,d*.33,color);
   if(h>25&&rng()>.5){b(g,0,h+2.7,-d*.13,w*.72,5.3,d*.72,color);b(g,0,h+3.1,d*.23,w*.68,2.15,.09,tonoCristal);}
   if(rng()>.52){b(g,0,3.5,d/2+.17,w+.4,.22,1.3,metal);b(g,-w*.28,1.3,d/2+.04,w*.29,2.2,.12,cristal);b(g,w*.28,1.3,d/2+.04,w*.29,2.2,.12,cristal);}
   b(g,0,1.25,d/2+.04,w*.42,2.5,.13,vidrioOsc);
 }
 function barrio(g:T.Group,semilla:number){
   const rng=aleatorio(semilla),h=5+rng()*5,w=9+rng()*5,d=9+rng()*3;
   const muro=r.material(['#cfc5ac','#dcc39a','#c8aa96','#c0c5b9'][Math.floor(rng()*4)]!, .93,0,t.estuco);
   b(g,0,h/2,0,w,h,d,muro); b(g,0,h+.17,0,w+.45,.34,d+.45,r.material('#7b5143'));
   for(let y=2;y<h-.7;y+=2.6)for(let x=-w/2+1.4;x<w/2-.6;x+=2.6){b(g,x,y,d/2+.034,1.5,1.35,.09,vidrioOsc);b(g,x,y-.77,d/2+.15,1.7,.14,.30,claro);}
   b(g,0,1.1,d/2+.04,1.75,2.2,.1,metal);
 }
 function parque(g:T.Group,carolina:boolean){
   b(g,0,.13,0,45,.26,24,verde);
   for(const z of [-10,10])b(g,0,.27,z,44,.08,2.5,acera);
   if(carolina){
     r.esfera(g,0,.30,-1,13,.17,6.3,agua);
     r.esfera(g,-5,.48,-1,1.0,.19,2.4,amarillo);
     r.esfera(g,6,.48,1,1.0,.19,2.4,rojo);
     for(let i=0;i<6;i++)b(g,-19+i*7,.30,8,3,.07,1.05,claro);
   }else{
     b(g,0,.28,0,2.3,.08,24,piedra);
     for(let i=0;i<5;i++)r.esfera(g,-15+i*8,.32,-4,3.2,.17,5.4,verde);
   }
   for(const x of [-19,-11,11,19])for(const z of [-7,6])mob.arbol(g,x,z,Math.abs(x*67+z*13));
   mob.banco(g,-8,9);mob.banco(g,8,9);
   letrero(r,g,carolina?'PARQUE LA CAROLINA':'PARQUE METROPOLITANO',0,3.3,12.35,11,1.05,'#255d43');
 }
 function metro(g:T.Group,detalle:string){
   b(g,0,.12,0,14,.24,11,acera);b(g,0,.35,0,7,.70,7,metal);
   for(let i=0;i<8;i++)b(g,0,.4+i*.09,2.6-i*.63,4.7,.15,.68,claro);
   for(const x of [-3.6,3.6]){b(g,x,1.55,0,.16,3.1,7.4,cristal);b(g,x,3.1,0,.20,.16,7.6,metal);}
   for(const x of [-3.6,3.6])for(const z of [-4,4])b(g,x,2,z,.18,4,.18,metal);
   b(g,0,4.03,0,8.2,.26,9,azul);
   letrero(r,g,'METRO DE QUITO',0,3.65,4.56,7.6,.78,'#17558c');
   letrero(r,g,detalle,0,2.65,4.58,5.2,.65,'#243e53');
   r.cilindro(g,-5.4,2.15,4,.13,.13,4.3,metal);
   r.cilindro(g,-5.4,4.1,4,1,1,.22,azul,20);
   letrero(r,g,'M',-5.4,4.1,4.15,1.35,1.35,'#185b9d',false);
 }
 function recreo(g:T.Group){
   b(g,0,.15,0,45,.3,22,acera);b(g,0,4.8,0,40,9.6,19,claro);
   b(g,0,8.8,0,40.6,1.5,19.4,azul);
   b(g,0,3.45,9.56,16,5.8,.2,cristal);
   for(let x=-7;x<=7;x+=2)b(g,x,3.5,9.7,.14,5.8,.18,metal);
   b(g,0,2.5,11,17,.35,4.5,rojo);
   letrero(r,g,'C.C. EL RECREO',0,8.85,9.78,22,1.7,'#174f88');
   for(const x of [-15,15]){b(g,x,3,9.6,6,4,.16,vidrioOsc);mob.jardinera(g,x,11,Math.abs(x));}
 }
 function ecuador(g:T.Group){
   b(g,0,.12,0,50,.24,32,acera);
   b(g,0,.255,0,.45,.03,32,amarillo);
   for(let i=0;i<4;i++)b(g,0,.55+i*.65,0,17-i*2.5,.66,17-i*2.5,piedra);
   b(g,0,9.1,0,7.7,13.1,7.7,piedra);
   b(g,0,15.8,0,9.0,.7,9.0,piedra);
   r.cilindro(g,0,16.8,0,1.9,3.2,1.5,piedra,8);
   const globo=r.esfera(g,0,21.2,0,3.8,3.8,3.8,r.material('#777a75',.55,.40));
   globo.rotation.z=.4;
   for(let i=0;i<3;i++){ const aro=new T.Mesh(r.geometria('aro-globo',()=>new T.TorusGeometry(3.82,.09,8,36)),metal);aro.position.y=21.2;aro.rotation.set(i===0?Math.PI/2:0,0,i*Math.PI/3);g.add(aro);}
   letrero(r,g,'MITAD DEL MUNDO',0,4.5,8.7,11,1.2,'#5b4d3e');
   letrero(r,g,'LATITUD 0° 0′ 0″',0,3.2,8.7,8.8,.9,'#725b44');
   for(const x of [-17,17]){mob.farol(g,x,12);mob.banco(g,x,9);}
 }
 function colocar(bruto:T.Group,d:number,l:number,separacion:number,accion:(g:T.Group)=>void,transversal=false){
   const q=pose(d,l*separacion),g=new T.Group();
   g.position.set(q.x,0,q.z);
   g.rotation.y=transversal?-q.ang-Math.PI/2:-q.ang+(l===1?Math.PI:0);
   bruto.add(g);accion(g);
 }
 function colocarEspecial(bruto:T.Group,e:ElementoQuito){
   const {distancia:d,lado:l,tipo}=e;
   const sep=tipo==='portico'?0:tipo==='cartel'?10.5:tipo==='tribuna'?21:tipo==='metro'?19:tipo==='ecuador'?33:tipo==='recreo'?27:tipo==='carolina'||tipo==='metropolitano'?28:24;
   colocar(bruto,d,l,sep,g=>{
     switch(tipo){
       case 'cartel':mob.senal(g,[e.texto??'',...(e.detalle?[e.detalle]:[])]);break;
       case 'portico':luces.push(...mob.portico(g,'QUITO'));break;
       case 'tribuna':mob.tribuna(g);break;
       case 'torres':torre(g,d,35,16,15);break;
       case 'barrio':barrio(g,d);break;
       case 'carolina':parque(g,true);break;
       case 'metropolitano':parque(g,false);break;
       case 'metro':metro(g,e.detalle??'ESTACIÓN');break;
       case 'recreo':recreo(g);break;
       case 'ecuador':ecuador(g);break;
     }
   },tipo==='portico'||tipo==='cartel');
 }
 function construir(i:number){
   const bruto=new T.Group(),rng=aleatorio(1101+i*347);
   const inicio=i*BLOQUE,fin=Math.min(total,(i+1)*BLOQUE);
   for(const e of ELEMENTOS_QUITO)if(e.distancia>=inicio&&e.distancia<fin)colocarEspecial(bruto,e);
   for(let d=inicio+1000;d<fin;d+=2000)for(const l of [-1,1] as const){
      const s=obtenerSector(d),esVerde=s===6||s===5||(s===1&&l===-1),sectorModerno=s<=2;
      if(BOCACALLES_QUITO.some(e=>Math.abs(e.distancia-d)<1900))continue;
      if(ELEMENTOS_QUITO.some(e=>e.lado===l&&e.tipo!=='cartel'&&e.tipo!=='portico'&&Math.abs(e.distancia-d)<(e.tipo==='metro'?2200:e.tipo==='ecuador'||e.tipo==='recreo'||e.tipo==='carolina'||e.tipo==='metropolitano'?5300:3400)))continue;
      if(esVerde){colocar(bruto,d,l,18,g=>{mob.arbol(g,0,0,d);mob.arbol(g,5,-4,d+5);});}
      else if(sectorModerno){if(rng()>.25)colocar(bruto,d,l,22,g=>torre(g,d+l+1,10+rng()*32,11+rng()*3,12));else colocar(bruto,d,l,18,g=>barrio(g,d+l+1));}
      else colocar(bruto,d,l,19,g=>barrio(g,d+l+1));
      if(!ELEMENTOS_QUITO.some(e=>e.lado===l&&e.tipo==='cartel'&&Math.abs(e.distancia-d)<900))colocar(bruto,d+300,l,10.2,g=>{if(esVerde)mob.arbol(g,0,0,d);else mob.farol(g);});
      if(!esVerde&&d%4000<2000)colocar(bruto,d,l,45,g=>torre(g,d+13,15+rng()*20,17,18));
   }
   for(let d=inicio+1400;d<fin;d+=3200)for(const l of [-1,1] as const){
     if([...BOCACALLES_QUITO,...CRUCES_QUITO].some(e=>Math.abs(e.distancia-d)<1500))continue;
     for(let j=0;j<3;j++)colocar(bruto,d+j*130,l,8.5+rng(),g=>g.add(persona(r,Math.floor(rng()*100000),true).grupo));
   }
   const lote=agruparEstaticos(bruto);escena.add(lote);bloques.set(i,lote);
 }
 return {actualizar(d:number,cantidadLuces:number){
    const i=Math.floor(posicionCircuito(d)/BLOQUE),visibles=new Set<number>();
    for(let k=-1;k<=3;k++){const j=(i+k+n)%n;visibles.add(j);if(!bloques.has(j))construir(j);}
    bloques.forEach((b,j)=>b.visible=visibles.has(j));
    luces.forEach((m,i)=>{const activo=i<cantidadLuces;m.color.set(activo?'#ff301e':'#441b1d');m.emissiveIntensity=activo?1.1:0;});
 }};
}
