import * as T from 'three';
import {Recursos3D,aleatorio,lienzo,letrero,agruparEstaticos} from '../../motor/tresD/visual';
import type {TexturasUrbanas} from '../../motor/tresD/texturas';
import {MobiliarioRiobamba as Mobiliario} from '../riobamba/mobiliario3D';
import type {Animador} from './estadios3D';

export function crearHitos(r:Recursos3D,t:TexturasUrbanas){
 const mob=new Mobiliario(r,t),b=r.caja.bind(r),piedra=r.material('#d9d4c1',.9,0,t.estuco),blanco=r.material('#f0eee3'),gris=r.material('#717e87',.64,.30),oscuro=r.material('#354651',.5,.25),verde=r.material('#698c42',.94,0,t.hierba),bronce=r.material('#596a53',.52,.6);
 function compactar(g:T.Group,conservar:readonly T.Object3D[]){const set=new Set(conservar),tmp=new T.Group();for(const o of [...g.children])if(!set.has(o))tmp.add(o);g.add(agruparEstaticos(tmp));}
 function base(g:T.Group,w:number,d:number){b(g,0,.03,0,w,.12,d,r.material('#c9b295',.9,0,t.acera));}
 function palmas(g:T.Group,x:number,z:number){mob.arbol(g,x,z,Math.abs(x*31+z*117),true);}
 function torreMorisca(g:T.Group){
  base(g,22,24);const amar=r.material('#e2c995'),az=r.material('#7294a7'),oro=r.material('#ae9a63',.72,.35);
  for(let i=0;i<3;i++)r.cilindro(g,0,.16+i*.27,0,3.9-i*.32,4.1-i*.31,.30,piedra,8);
  r.cilindro(g,0,6.5,0,3.15,3.30,12.0,amar,8);r.cilindro(g,0,13.1,0,3.5,3.0,1.2,blanco,8);
  for(let i=0;i<8;i++){const a=i*Math.PI/4,sub=new T.Group();sub.rotation.y=a;g.add(sub);
   for(const x of [-1.4,1.4])b(sub,x,6.45,2.94,.30,11.75,.31,blanco);
   b(sub,0,6.9,3.05,.82,3.65,.14,oscuro);r.cilindro(sub,0,8.79,3.07,.42,.42,.17,oscuro,12).rotation.x=Math.PI/2;
   const {c,g:ctx}=lienzo(128,128);ctx.fillStyle='#f4efe0';ctx.fillRect(0,0,128,128);ctx.beginPath();ctx.arc(64,64,57,0,2*Math.PI);ctx.fillStyle='#fffaf1';ctx.fill();ctx.strokeStyle='#596771';ctx.lineWidth=4;ctx.stroke();
   for(let n=0;n<12;n++){const a=n*Math.PI/6;ctx.beginPath();ctx.moveTo(64+Math.sin(a)*43,64-Math.cos(a)*43);ctx.lineTo(64+Math.sin(a)*51,64-Math.cos(a)*51);ctx.stroke();}
   ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(45,45);ctx.lineTo(64,64);ctx.lineTo(90,41);ctx.stroke();
   const mm=new T.MeshBasicMaterial({map:r.textura(c,false),side:T.DoubleSide});const reloj=new T.Mesh(new T.PlaneGeometry(1.8,1.8),mm);reloj.position.set(0,11.45,3.13);sub.add(reloj);
  }
  r.cilindro(g,0,15.1,0,2.45,2.45,3.05,az,8);r.cilindro(g,0,16.72,0,2.85,2.4,.38,blanco,8);
  r.esfera(g,0,17.95,0,2.35,1.88,2.35,oro);r.cilindro(g,0,20.1,0,0,.20,1.1,oro,10);
  letrero(r,g,'TORRE MORISCA',0,2.8,3.32,5.0,.95,'#63583f');
 }
 function catedral(g:T.Group){
  base(g,40,39);const paredes=r.material('#e2dbc9',.91,0,t.estuco),ventana=r.material('#344d61',.56,.05),teja=r.material('#8f7160');
  b(g,0,9.7,-5,25,19.4,23,paredes);b(g,0,19.5,-5,26,.5,24,teja);
  for(const x of [-10,10]){
   b(g,x,12,7,6,24,6,paredes);for(let k=0;k<3;k++){b(g,x,5.9+k*6.6,10.07,2.2,3.3,.13,ventana);for(const l of [-1,1])b(g,x+l*1.35,6.0+k*6.6,10.14,.23,4,.24,blanco);}
   for(const a of [-1,1])for(const z of [-1,1])r.cilindro(g,x+a*2.55,25,z*2.55+7,0,.40,4.8,paredes,4);
   r.cilindro(g,x,29.4,7,0,2.9,10.4,paredes,8);b(g,x,35.0,7,.17,1.5,.17,gris);b(g,x,35.24,7,.85,.15,.15,gris);
  }
  const rose=new T.Mesh(new T.CircleGeometry(3,32),ventana);rose.position.set(0,13.85,8);g.add(rose);
  const ring=new T.Mesh(new T.RingGeometry(2.85,3.15,36),blanco);ring.position.set(0,13.85,8.06);g.add(ring);
  for(let i=0;i<12;i++){const a=i*Math.PI/6;r.barra(g,new T.Vector3(0,13.85,8.1),new T.Vector3(Math.cos(a)*2.8,13.85+Math.sin(a)*2.8,8.1),.10,blanco);}
  for(const x of [-5.6,0,5.6]){b(g,x,3.0,8.1,3.1,5.9,.19,oscuro);r.cilindro(g,x,5.9,8.12,1.55,1.55,.22,oscuro,16).rotation.x=Math.PI/2;}
  letrero(r,g,'CATEDRAL METROPOLITANA',0,8.4,8.17,16.5,1.20,'#70624f');
 }
 function iguana(g:T.Group,x:number,z:number,semilla:number){
  const a=new T.Group();a.position.set(x,.08,z);a.rotation.y=semilla*1.17;g.add(a);
  const piel=r.material('#768441'),dorso=r.material('#516138'),panza=r.material('#b2ad62');
  r.esfera(a,0,.32,0,.29,.27,.64,piel);r.esfera(a,0,.37,.5,.22,.20,.29,piel);
  r.esfera(a,0,.19,.22,.19,.15,.37,panza);for(const l of [-1,1]){r.esfera(a,l*.19,.45,.59,.037,.043,.045,oscuro);for(const z of [-.38,.30]){r.barra(a,new T.Vector3(l*.14,.29,z),new T.Vector3(l*.43,.17,z+.07),.075,piel);r.barra(a,new T.Vector3(l*.43,.17,z+.07),new T.Vector3(l*.51,.06,z+.18),.045,piel);}}
  for(let j=0;j<8;j++){r.cilindro(a,0,.57-j*.013,.30-j*.12,0,.078-j*.004,.17-j*.012,dorso,5);}
  for(let j=0;j<8;j++){const z=-.55-j*.19,xx=Math.sin(j*.4)*.30;r.barra(a,new T.Vector3(xx,.17-j*.012,z),new T.Vector3(Math.sin((j+1)*.4)*.30,.16-j*.012,z-.19),.13-j*.013,piel);}
  return a;
 }
 function parque(g:T.Group,centenario=false):Animador{
  base(g,62,34);const animales:T.Group[]=[];
  for(const x of [-23,-10,10,23])for(const z of [-9,6]){
   b(g,x,.20,z,10.4,.34,9,piedra);b(g,x,.39,z,10,.08,8.6,verde);mob.arbol(g,x,z,Math.abs(x*67+z*43),Math.abs(x)===23);
   if(!centenario)animales.push(iguana(g,x+1.3,z+2.8,Math.abs(x+z)));
  }
  if(centenario){
   for(let i=0;i<4;i++)r.cilindro(g,0,.16+i*.26,0,4.2-i*.6,4.4-i*.6,.28,piedra,12);
   r.cilindro(g,0,6,0,.85,1.1,10.0,piedra,12);r.esfera(g,0,11.75,0,.55,1.1,.5,bronce);
  }else{
   b(g,0,1.0,0,4.6,2.0,3.4,piedra);b(g,0,2.15,0,4.9,.3,3.7,piedra);
   r.esfera(g,0,3.43,0,.69,.71,1.23,bronce);
   for(const x of [-.4,.4])for(const z of [-.72,.66])r.barra(g,new T.Vector3(x,3,z),new T.Vector3(x,2.39,z+.16),.15,bronce);
   r.esfera(g,0,3.95,1.10,.26,.46,.33,bronce);r.esfera(g,0,4.07,1.36,.22,.29,.34,bronce);
   r.esfera(g,0,4.27,-.1,.28,.55,.24,bronce);r.esfera(g,0,4.97,-.1,.18,.25,.18,bronce);
   for(const x of [-0.28,.28])r.barra(g,new T.Vector3(x,4.3,0),new T.Vector3(x*1.8,3.85,.43),.09,bronce);
   for(let i=0;i<3;i++)animales.push(iguana(g,-5+i*4,12.4,i+5));
  }
  for(let i=0;i<31;i++){const x=-30+i*2;if(Math.abs(x)<3.5)continue;b(g,x,.74,16,.08,1.28,.08,oscuro);b(g,x,1.33,16,.18,.13,.18,oscuro);}
  for(const x of [-17,17]){b(g,x,.48,16,26,.06,.08,oscuro);b(g,x,1.24,16,26,.06,.08,oscuro);mob.banco(g,x,13);mob.farol(g,x,13);}
  letrero(r,g,centenario?'PARQUE CENTENARIO':'PARQUE SEMINARIO · IGUANAS',0,2.8,16.15,12,1.05,'#235d48');
  compactar(g,animales);
  return time=>{for(let i=0;i<animales.length;i++){const a=animales[i]!;a.rotation.y+=(Math.sin(time*.42+i)-Math.sin((time-.016)*.42+i))*.08;}};
 }
 function malecon(g:T.Group){
  base(g,104,36);const metal=r.material('#778d98',.58,.5);
  for(let x=-49;x<=49;x+=2.8)b(g,x,.8,-17.5,.11,1.5,.11,metal);
  for(const y of [.44,1.49])b(g,0,y,-17.5,102,.09,.12,metal);
  for(let i=0;i<12;i++){const x=-47+i*8.5;palmas(g,x,-4);b(g,x,.23,-4,3.4,.46,3.4,piedra);mob.banco(g,x,8);mob.farol(g,x,12);}
  letrero(r,g,'MALECÓN 2000 · RÍO GUAYAS',0,3.1,17.3,19,1.28,'#1d6681');
 }
 function rotonda(g:T.Group){
  base(g,34,24);
  for(let i=0;i<3;i++)b(g,0,.14+i*.19,-2,29-i*2,.22,17-i*1.5,piedra);
  for(let i=0;i<11;i++){const x=-12+i*2.4,z=-5+3*Math.cos((i-5)*Math.PI/10);r.cilindro(g,x,3.6,z,.3,.38,6.2,piedra,12);b(g,x,6.85,z,1.0,.46,1.0,piedra);b(g,x,.59,z,.9,.42,.9,piedra);}
  for(let i=0;i<10;i++){const x=-10.8+i*2.4,z=-5+3*Math.cos((i-4.5)*Math.PI/10);const m=b(g,x,7.15,z,2.7,.52,.65,piedra);m.rotation.y=-Math.atan2(-.9*Math.sin((i-4.5)*Math.PI/10),2.4);}
  for(const x of [-.9,.9]){b(g,x,.9,2,1.6,1.3,1.8,piedra);r.esfera(g,x,2.7,2,.34,.72,.25,bronce);r.esfera(g,x,3.58,2,.20,.25,.20,bronce);for(const dx of [-.13,.13])r.barra(g,new T.Vector3(x+dx,2.38,2),new T.Vector3(x+dx,1.57,2),.12,bronce);r.barra(g,new T.Vector3(x,2.9,2),new T.Vector3(0,2.6,2.38),.12,bronce);}
  letrero(r,g,'HEMICICLO LA ROTONDA',0,1.75,8.4,12,1.0,'#756b55');
 }
 function perla(g:T.Group):Animador{
  base(g,40,24);const radio=20,cy=24.0,rueda=new T.Group();rueda.position.set(0,cy,0);g.add(rueda);const cabinas:T.Group[]=[];
  for(const z of [-2.4,2.4]){
   const ring=new T.Mesh(new T.TorusGeometry(radio,.22,8,90),blanco);ring.position.z=z;rueda.add(ring);
   for(let i=0;i<20;i++){const a=i*Math.PI/10;const x=Math.cos(a)*radio,y=Math.sin(a)*radio;r.barra(rueda,new T.Vector3(0,0,0),new T.Vector3(x,y,z),.087,blanco);r.barra(rueda,new T.Vector3(x,y,-2.4),new T.Vector3(x,y,2.4),.08,blanco);}
   r.barra(g,new T.Vector3(-9,0,z*2),new T.Vector3(0,cy,z),.40,gris);r.barra(g,new T.Vector3(9,0,z*2),new T.Vector3(0,cy,z),.40,gris);
  }
  for(let i=0;i<20;i++){
   const a=i*Math.PI/10,c=new T.Group();c.position.set(Math.cos(a)*radio,Math.sin(a)*radio,0);rueda.add(c);cabinas.push(c);
   b(c,0,-.4,0,2.3,1.72,1.8,blanco);b(c,0,-.32,.94,1.94,.99,.13,r.material('#73acbc',.3,.15));b(c,0,-.32,-.94,1.94,.99,.13,r.material('#73acbc',.3,.15));
  }
  letrero(r,g,'LA PERLA',0,2.1,11.65,11,1.3,'#376a88');
  compactar(rueda,cabinas);compactar(g,[rueda]);
  return tiempo=>{const a=tiempo*.036;rueda.rotation.z=a;cabinas.forEach(c=>c.rotation.z=-a);};
 }
 function puerto(g:T.Group){
  base(g,80,50);
  for(let i=0;i<5;i++){const x=-31+i*15.5,h=26+(i%3)*13;const mat=r.material(i%2?'#9cb6c0':'#4d819c',.48,.15);b(g,x,h/2,-4,12.5,h,18,mat);
   for(let y=3;y<h-1;y+=3.1){b(g,x,y,5.04,12.6,.33,.38,blanco);for(const dx of [-4,0,4])b(g,x+dx,y+1.25,5.15,3.5,2,.25,oscuro);}
  }
  for(const x of [-31,-12,12,31]){palmas(g,x,15);mob.banco(g,x,20);}
  letrero(r,g,'PUERTO SANTA ANA',0,3.3,24.3,16,1.1,'#26708b');
 }
 function penas(g:T.Group){
  const rng=aleatorio(441),col=['#f0bd63','#de7e55','#66b1c9','#d5d59e','#b68fb8','#eaab9a','#78b3a3'];
  const roca=r.material('#81915a',.94,0,t.hierba);
  r.esfera(g,0,-9,-10,51,31,34,roca);
  for(let nivel=0;nivel<4;nivel++)for(let i=0;i<8-nivel;i++){
   const x=(i-(7-nivel)/2)*9+(rng()-.5)*2.5,y=2+nivel*5.6,z=21-nivel*9,h=4.9+rng()*2.7,w=7.6;
   b(g,x,y+h/2,z,w,h,7.5,r.material(col[(i+nivel*3)%col.length]!,.9,0,t.estuco));
   const techo=r.material('#9e5640',.91,0,t.tejado);for(const s of [-1,1]){const q=b(g,x,y+h+.5,z+s*1.9,w+.3,.2,4.4,techo);q.rotation.x=s*.25;}
   for(const dx of [-2,2])b(g,x+dx,y+h*.69,z+3.78,1.4,1.7,.13,oscuro);
   b(g,x,y+1.18,z+3.8,1.3,2.35,.13,oscuro);
  }
  for(let i=0;i<36;i++){const y=.17+i*.65,z=31-i*1.5;b(g,0,y,z,3.6,.45,1.8,piedra);}
  const torreY=24;for(let i=0;i<8;i++)r.cilindro(g,4,torreY+i*1.5,-10,2.1-i*.06,2.14-i*.06,1.51,i%2?r.material('#4c8ec1'):blanco,20);
  r.cilindro(g,4,torreY+12.0,-10,2.5,1.85,.6,blanco,20);r.cilindro(g,4,torreY+13.7,-10,1.65,1.65,2.8,r.material('#86b1bd',.3,.2),16);r.esfera(g,4,torreY+15.4,-10,2.1,1.35,2.1,r.material('#837156'));
  letrero(r,g,'LAS PEÑAS · CERRO SANTA ANA',0,3.2,33.0,20,1.20,'#3e6c80');
 }
 function avion(g:T.Group){
  const a=new T.Group();g.add(a);const ala=r.material('#d9e3e5',.58,.2),azul=r.material('#347bbc'),vidrio=r.material('#253f54',.28,.25);
  r.esfera(a,0,0,0,1.9,1.9,13,ala);r.esfera(a,0,.45,-10.8,1.50,.85,1.65,vidrio);
  for(const s of [-1,1]){
   const wing=b(a,s*7.9,-.22,1.2,16,.21,4.3,ala);wing.rotation.y=s*.29;
   r.cilindro(a,s*4.7,-1.45,.18,1.05,1.05,4.5,gris,20).rotation.x=Math.PI/2;r.cilindro(a,s*4.7,-1.45,-2.10,.76,.76,.16,oscuro,20).rotation.x=Math.PI/2;
   const tail=b(a,s*3.25,.1,10.1,6.7,.18,2.45,ala);tail.rotation.y=s*.33;
   for(let i=0;i<11;i++)b(a,s*1.82,.45,-6.8+i*1.2,.12,.42,.62,vidrio);
  }
  const cola=b(a,0,2.45,9.25,.3,4.7,3.5,azul);cola.rotation.x=-.30;
  for(const x of [-1.6,1.6])r.cilindro(a,x,-2.14,2,.46,.46,.30,oscuro,12).rotation.z=Math.PI/2;
  return a;
 }
 function aeropuerto(g:T.Group):Animador{
  base(g,126,100);const vidrio=r.material('#2a768a',.36,.23),metal=r.material('#8599a6',.65,.25);
  b(g,0,5.7,8,105,11.4,26,vidrio);b(g,0,12,7.4,109,1.35,30,metal);
  for(let x=-50;x<=50;x+=4.7){b(g,x,5.7,21.1,.16,11.3,.32,blanco);b(g,x,2.1,23.5,.20,4.2,.20,blanco);}
  for(const y of [3.3,6.2,9.1])b(g,0,y,21.2,106,.16,.36,blanco);
  b(g,0,4.4,23.6,110,.34,5.1,gris);letrero(r,g,'AEROPUERTO JOSÉ JOAQUÍN DE OLMEDO',0,10,21.42,83,1.85,'#1e5976',false);
  r.cilindro(g,-56,11,13,2.1,2.8,22,blanco,16);r.cilindro(g,-56,23.5,13,4.1,2.4,3.6,vidrio,12);r.cilindro(g,-56,25.7,13,4.6,4.4,.65,gris,12);
  for(const x of [-27,13]){const a=avion(g);a.position.set(x,2.55,-28);a.rotation.y=Math.PI/2;}
  const estacionado=avion(g);estacionado.position.set(61,2.55,17);estacionado.rotation.y=Math.PI/2;
  const volando=avion(g);volando.position.set(-30,37,-65);volando.rotation.y=-Math.PI/2;
  for(const x of [-44,-22,0,22,44]){palmas(g,x,37);mob.farol(g,x,39);}
  compactar(g,[volando]);
  return tiempo=>{volando.position.x=((tiempo*16+140)%280)-140;volando.position.y=36+Math.sin(tiempo*.14)*3;};
 }
 return {torreMorisca,catedral,parque,malecon,rotonda,perla,puerto,penas,aeropuerto};
}
