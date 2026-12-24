import * as T from 'three';
import {Recursos3D,letrero,aleatorio} from '../../motor/tresD/visual';
import type {TexturasUrbanas} from '../../motor/tresD/texturas';
import {HITOS_SUR,pose} from './trazado';
import {MobiliarioRiobamba} from '../riobamba/mobiliario3D';

export function crearHitosSur(bruto:T.Group,r:Recursos3D,t:TexturasUrbanas){
 const b=r.caja.bind(r),m=(c:string)=>r.material(c,.86),blanco=r.material('#e7e4d9',.9,0,t.estuco),vidrio=r.material('#387aa0',.38,.2),azul=m('#124a7b'),amarillo=m('#ffc526'),rojo=m('#c72828'),osc=m('#34434b'),verde=r.material('#5c9445',.9,0,t.hierba),mob=new MobiliarioRiobamba(r,t);
 function grupo(d:number,l:number){const p=pose(d,l),g=new T.Group();g.position.set(p.x,p.y,p.z);g.rotation.y=-p.ang-Math.PI/2;bruto.add(g);return g;}
 function plataforma(g:T.Group,w:number,z:number){b(g,0,-.16,0,w,.32,z,blanco);b(g,0,-4.5,0,w,8.5,z,blanco);}
 function nombre(g:T.Group,n:string,x:number,y:number,z:number,w:number,h:number,c:string){letrero(r,g,n,x,y,z,w,h,c,false);}
 function ventana(g:T.Group,x:number,y:number,z:number,w=2.2,h=1.8){b(g,x,y,z,w,h,.12,vidrio);}
 // Estadio Gonzalo Pozo Ripalda: graderíos amarillos y rojos, cancha y
 // cuatro torres de iluminación. Frente con colores de Papá Aucas.
 const aucas=grupo(HITOS_SUR.aucas,55);
 plataforma(aucas,76,94);
 b(aucas,0,.18,0,42,.22,64,verde);
 b(aucas,0,.32,0,.15,.04,62,blanco);b(aucas,0,.32,0,40,.04,.15,blanco);
 for(const x of [-20,20])b(aucas,x,.32,0,.15,.04,62,blanco);
 for(const z of [-31,31])b(aucas,0,.32,z,40,.04,.15,blanco);
 for(const l of [-1,1]){
  for(let i=0;i<10;i++){
   b(aucas,l*(22+i*1.22),.6+i*.73,0,1.35,1.4,69,i%3===0?rojo:amarillo);
   b(aucas,0,.6+i*.73,l*(34+i*.92),46,1.4,1.04,i%3===0?rojo:amarillo);
  }
  b(aucas,l*33.4,4.8,0,.75,10,77,rojo);
  b(aucas,l*28,10.3,0,13,.54,67,amarillo);
 }
 b(aucas,0,4.8,44,68,9.6,.85,amarillo);b(aucas,0,9,44,68,1.5,.95,rojo);
 for(let x=-29;x<=29;x+=7.25)b(aucas,x,2.8,44.5,3.3,4.8,.16,osc);
 nombre(aucas,'ESTADIO GONZALO POZO RIPALDA',0,6.6,44.48,62,2.8,'#a82121');
 nombre(aucas,'S. D. AUCAS',0,10.45,44.49,29,3.1,'#a82121');
 const lateralEstadio=letrero(r,aucas,'S. D. AUCAS',-34.01,8.6,0,35,2.5,'#a82121',false);lateralEstadio.rotation.y=-Math.PI/2;
 const lateralEstadio2=letrero(r,aucas,'ESTADIO GONZALO POZO RIPALDA',-34.02,6.1,0,54,1.7,'#a82121',false);lateralEstadio2.rotation.y=-Math.PI/2;
 for(const x of [-33,33])for(const z of [-41,41]){
  b(aucas,x,16,z,.65,32,.65,osc);b(aucas,x,31.4,z,5,2.3,.6,osc);
  for(let j=0;j<4;j++)b(aucas,x-1.65+j*1.1,31.5,z+.34,.94,1.55,.12,blanco);
 }
 for(let j=0;j<6;j++){const f=new T.Group();f.position.set(-25+j*10,10.4,44);aucas.add(f);b(f,0,2.6,0,.13,5.2,.13,osc);b(f,1,4.1,0,2.1,.83,.12,amarillo);b(f,1,3.28,0,2.1,.83,.12,rojo);}
 // Universidad: campus de bloques claros, entradas acristaladas, mural
 // geométrico original y gran denominación frente a la vía.
 const ups=grupo(HITOS_SUR.ups,-42);plataforma(ups,57,31);
 for(const [x,w,h,z,p] of [[-18,18,18,-2,24],[3,20,13,0,23],[21,12,17,-4,18]] as const){
  b(ups,x,h/2,z,w,h,p,blanco);b(ups,x,h+.28,z,w+.5,.56,p+.5,osc);
  for(let y=3;y<h-1;y+=3.3)for(let a=x-w*.38;a<x+w*.4;a+=3.2)ventana(ups,a,y,z+p/2+.06,2.1,1.7);
 }
 b(ups,3,4,12,12,8,.4,vidrio);b(ups,3,8.4,13.1,15,.52,3.4,azul);
 nombre(ups,'UNIVERSIDAD POLITÉCNICA',-18,17.2,10.2,17,1.42,'#194c75');
 nombre(ups,'SALESIANA · CAMPUS SUR',-18,15.7,10.21,17,1.25,'#194c75');
 nombre(ups,'UPS',3,11.6,11.7,10,2.6,'#194c75');
 const lateralUPS=letrero(r,ups,'UPS · CAMPUS SUR',27.1,13.6,-4,17,2.1,'#194c75',false);lateralUPS.rotation.y=Math.PI/2;
 for(let i=0;i<7;i++){const mat=[azul,amarillo,rojo,vidrio][i%4]!;const q=b(ups,21,3.2+i*1.68,5.10,10.9,1.4,.22,mat);q.rotation.z=(i%2?1:-1)*.14;}
 b(ups,0,.18,14.6,50,.36,3.1,verde);
 // Quicentro Sur: fachada azul de tres naves arqueadas, vidrio y cubierta
 // de acceso. Cartel grande y franjas de tiendas iluminadas.
 const mall=grupo(HITOS_SUR.quicentro,42);plataforma(mall,58,38);
 b(mall,0,6.1,-2,55,12.2,32,blanco);
 for(let k=-1;k<=1;k++){
  const x=k*18;
  b(mall,x,8.5,14.04,17.4,7.6,.4,vidrio);
  const arco=new T.Shape();arco.moveTo(-8.6,0);arco.quadraticCurveTo(0,11.5,8.6,0);arco.closePath();
  const mesh=new T.Mesh(new T.ShapeGeometry(arco),vidrio);mesh.position.set(x,12.3,14.28);mall.add(mesh);
  for(let j=-3;j<=3;j++)b(mall,x+j*2.6,10,14.31,.13,10,.15,azul);
  b(mall,x,12.2,14.34,17.4,.18,.2,azul);
  for(let i=0;i<4;i++)b(mall,x,5.2+i*2.1,14.35,17.4,.12,.13,blanco);
 }
 b(mall,0,4,14.34,55,2.1,.35,blanco);
 nombre(mall,'Quicentro Sur',0,11.3,14.60,30,2.8,'#075187');
 for(let i=0;i<6;i++)b(mall,-22.5+i*9,1.9,14.4,7.3,3.8,.17,[rojo,azul,amarillo,vidrio][i%4]!);
 // Marquesina de acceso inspirada en los arcos de cristal.
 const cubierta=new T.Mesh(new T.CylinderGeometry(6.4,6.4,13,24,1,true,0,Math.PI),vidrio);cubierta.rotation.z=Math.PI/2; cubierta.rotation.y=Math.PI/2; cubierta.position.set(0,3.7,21);mall.add(cubierta);
 b(mall,0,3.8,20,13,.28,13,azul);
 for(const x of [-7,7]){b(mall,x,2.0,20,.25,4,.25,azul);mob.arbol(mall,x*2.6,16,802+x);}
 // Acceso de estación de Metro, con rótulo alto y escaleras bajo cubierta.
 const metro=grupo(HITOS_SUR.metro,-24);plataforma(metro,21,17);
 b(metro,0,1.7,0,16,3.4,12,vidrio);b(metro,0,3.72,0,17,.68,13,azul);
 b(metro,0,1.7,6.18,8.2,3.4,.26,osc);
 for(let j=0;j<7;j++)b(metro,0,.12+j*.12,8.55-j*.62,7.4,.24,1.0,blanco);
 nombre(metro,'METRO DE QUITO',0,3.72,6.7,16,1.3,'#15528a');
 nombre(metro,'MORÁN VALVERDE',0,5.18,6.7,16,1.3,'#15528a');
 b(metro,7.4,4.8,7.6,.48,9.6,.48,azul);nombre(metro,'M',7.4,8.7,7.93,2.6,2.6,'#005ba6');
 const rnd=aleatorio(295);
 for(let i=0;i<6;i++){const x=-8+i*3.2;mob.banco(metro,x,-4.4+rnd());}
}
