import * as T from 'three';
import {Recursos3D,agruparEstaticos,aleatorio,lienzo,letrero} from '../../motor/tresD/visual';
import type {TexturasUrbanas} from '../../motor/tresD/texturas';
import {MobiliarioRiobamba} from '../riobamba/mobiliario3D';
import {TRAZADO as tr,LONGITUD,CURVAS} from './trazado';
import {VOLCAN} from './volcan';
import {crearErupcionTungurahua} from './erupcion3D';

export function crearAmbienteAmbato(escena:T.Scene,r:Recursos3D,t:TexturasUrbanas){
 const rng=aleatorio(1879),b=r.caja.bind(r),mob=new MobiliarioRiobamba(r,t);
 const {c,g}=lienzo(2048,1024),sky=g.createLinearGradient(0,0,0,1024);
 sky.addColorStop(0,'#267aca');sky.addColorStop(.46,'#8bc9ed');sky.addColorStop(.57,'#d4e8ee');sky.addColorStop(1,'#b8c8b0');g.fillStyle=sky;g.fillRect(0,0,2048,1024);
 for(let i=0;i<32;i++){const x=rng()*2048,y=200+rng()*290;for(let j=0;j<7;j++){const px=x+(rng()-.5)*180,py=y+(rng()-.5)*50;const rr=40+rng()*80;for(const dx of [-2048,0,2048]){g.save();g.translate(px+dx,py);g.scale(1,.30);const gg=g.createRadialGradient(0,0,1,0,0,rr);gg.addColorStop(0,'#ffffffb8');gg.addColorStop(1,'#ffffff00');g.fillStyle=gg;g.fillRect(-rr,-rr,rr*2,rr*2);g.restore();}}}
 const cielo=r.textura(c,false);cielo.mapping=T.EquirectangularReflectionMapping;escena.background=cielo;
 const tierra=new T.Mesh(new T.PlaneGeometry(8000,8000),r.material('#87a260',1,0,t.hierba));tierra.position.y=-.14;tierra.rotation.x=-Math.PI/2;tierra.receiveShadow=true;const uv=tierra.geometry.getAttribute('uv');for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*320,uv.getY(i)*320);escena.add(tierra);
 // Cordillera de fondo modelada, sin fotografías de otros circuitos.
 for(let j=2;j>=0;j--){const v:number[]=[],colors:number[]=[],idx:number[]=[],N=150,R=2000+j*620;
  const col=new T.Color(['#72905d','#86a3a0','#abc4d0'][j]!);
  for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,h=110+j*30+65*Math.sin(a*3+j)+42*Math.cos(a*7+j);
   for(const y of [-5,Math.max(30,h)]){v.push(Math.cos(a)*R,y,Math.sin(a)*R);const q=col.clone().multiplyScalar(y<0?.72:1.08);colors.push(q.r,q.g,q.b);}if(i<N){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2);}}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(idx);escena.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false})));
 }
 // Volcán Tungurahua: cono irregular con surcos y nieve en la cumbre.
 const v:number[]=[],co:number[]=[],idx:number[]=[],N=90,M=24;
 for(let j=0;j<=M;j++){const f=j/M;for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,rr=VOLCAN.radio*(1-f)**1.45+55*f,onda=1+.13*Math.sin(7*a+1)+.07*Math.cos(13*a),h=f*VOLCAN.altura+Math.sin(a*6)*55*Math.sin(f*Math.PI);
  v.push(VOLCAN.x+rr*onda*Math.cos(a),h,VOLCAN.z+rr*onda*Math.sin(a));const base=new T.Color(f>.84?'#e3e7e2':f>.58?'#8393a0':'#657f79').multiplyScalar(.88+.17*Math.sin(a*8+f));co.push(base.r,base.g,base.b);
  if(j<M&&i<N){const k=j*(N+1)+i;idx.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1);}
 }}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(co,3));geo.setIndex(idx);escena.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false})));
 const actualizarErupcion=crearErupcionTungurahua(escena,r);
 const cemento=r.material('#b4babd',.9),blanco=r.material('#eeede3',.83,0,t.estuco),gris=r.material('#53616a',.7,.3),vidrio=r.material('#345965',.43,.12),teja=r.material('#a45f44',.92,0,t.tejado),verde=r.material('#658d42',.93,0,t.hierba),rojo=r.material('#b62f49');
 const lotes=new Map<string,T.Group>();
 function local(d:number,l:number,fn:(g:T.Group)=>void,rot=0,lote?:string){
  const q=tr.pose(d,l),g=new T.Group();g.position.set(q.x,-.08,q.z);g.rotation.y=-q.ang+(l>0?Math.PI:0)+rot;fn(g);
  if(lote){const key=lote+','+Math.floor(q.x/220)+','+Math.floor(q.z/220);let bruto=lotes.get(key);if(!bruto){bruto=new T.Group();lotes.set(key,bruto);}bruto.add(g);return g;}
  const grupo=agruparEstaticos(g);escena.add(grupo);return grupo;
 }
 // Graderíos modulares, público instanciado, cubierta y banderas. Orientados hacia la pista.
 const ropa=['#d63249','#f0e6d6','#235eae','#edb836','#4a8c70','#e17f30','#242e3d'].map(c=>r.material(c)),piel=['#d7a17c','#966546','#e5b391'].map(c=>r.material(c));
 const asiento=['#c5304a','#e3e6e0','#33649a'].map(c=>r.material(c));
 function tribuna(d:number,l:number,nombre:string,w=48){
  local(d,l,g=>{
   const alto=12,filas=10;
   b(g,0,1.25,0,w,2.5,19,cemento);
   for(let f=0;f<filas;f++){const z=8-f*1.72,y=2.5+f*.70;
    b(g,0,(y+2.5)/2,z,w,y-2.5+.14,1.72,cemento);
    b(g,0,y+.21,z-.38,w,.28,.57,asiento[Math.floor(f/3)%3]!);
    for(let i=0;i<Math.floor(w/.95);i++){const x=-w/2+.55+i*.95;if(Math.abs(x)<1.15||rng()<.09)continue;
     r.caja(g,x,y+.61,z-.14,.40,.58,.34,ropa[Math.floor(rng()*ropa.length)]!);
     r.esfera(g,x,y+1.05,z-.10,.16,.18,.16,piel[i%3]!);
     if(rng()>.83){const a=b(g,x+.26,y+.98,z-.08,.12,.54,.12,ropa[Math.floor(rng()*ropa.length)]!);a.rotation.z=-.45;}
    }
   }
   for(const x of [-w/2+1,0,w/2-1])for(let f=0;f<filas;f++){const y=2.5+f*.70,z=8-f*1.72;b(g,x,y+.26,z,1.8,.28,1.45,cemento);}
   for(let x=-w/2+1;x<w/2;x+=9.5){b(g,x,alto/2,-8.9,.29,alto,.32,gris);r.barra(g,new T.Vector3(x,alto-.2,-9),new T.Vector3(x,alto+1.1,9.2),.12,gris);}
   const roof=b(g,0,alto+.4,0,w+1,.35,20,gris);roof.rotation.x=.065;
   b(g,0,2.45,9.5,w,1,.37,rojo);letrero(r,g,nombre,0,2.49,9.72,w*.87,.85,'#93263f',false);
   b(g,0,3.28,9.6,w,.10,.11,gris);
  },0,'tribuna');
 }
 // Grandes graderíos longitudinales y módulos alrededor de las cuatro curvas.
 for(let d=13000,i=0;d<=81000;d+=5800,i++)tribuna(d,23,i%3===0?'AMBATO · TIERRA DE FLORES Y FRUTAS':'TRIBUNA PRINCIPAL · '+(i+1));
 for(const [i,cu] of CURVAS.entries())for(const f of [.25,.65])tribuna(cu.inicio+(cu.fin-cu.inicio)*f,25,'TRIBUNA CURVA '+(i+1),40);
 for(let d=190000,i=0;d<263000;d+=8200,i++)tribuna(d,24,'TRIBUNA TRES JUANES · '+(i+1),52);
 // Carteles florales y mojones visibles al lado interior; ningún elemento invade la pista.
 function cartel(g:T.Group,nombre:string,w=15,y=3.5){for(const x of [-w*.38,w*.38])b(g,x,y/2,0,.23,y,.23,gris);letrero(r,g,nombre,0,y,.13,w,1.45,'#7b2440');}
 function marcador(d:number,l:number,nombre:string){local(d,l,g=>cartel(g,nombre,14,4),-Math.PI/2);}
 // Catedral: torre única alta con celosía, cúpula, vitrales y nave blanca.
 local(109000,-38,g=>{
  b(g,0,.14,0,49,.28,26,cemento);b(g,0,6,0,39,12,16,blanco);b(g,0,7.9,3,15,15.8,14,blanco);
  r.cilindro(g,0,17.2,0,5.2,5.5,4.3,blanco,24);r.esfera(g,0,19.4,0,5.15,5.2,5.15,blanco);
  for(let i=0;i<16;i++){const a=i*Math.PI/8;const q=b(g,5.38*Math.cos(a),17.3,5.38*Math.sin(a),.13,2.6,1.05,vidrio);q.rotation.y=-a;}
  b(g,-14,15,-2,6.9,30,6.9,blanco);b(g,-14,30.4,-2,7.2,1,7.2,blanco);r.esfera(g,-14,30.7,-2,3.4,2.5,3.4,blanco);
  b(g,-14,34.1,-2,.20,3,.20,gris);b(g,-14,34.55,-2,1.9,.20,.19,gris);
  for(let i=0;i<5;i++){const x=-16.5+i*1.23;b(g,x,22.2,1.5,.72,12.7,.14,vidrio);for(let j=0;j<7;j++)b(g,x,16.4+j*1.8,1.61,.72,.12,.17,blanco);}
  for(const side of [-1,1])for(let i=0;i<6;i++){const x=side*(8.5+i*1.65);b(g,x,6.2,8.07,.92,6.3,.13,vidrio);r.esfera(g,x,9.25,8.1,.46,.52,.10,vidrio);}
  b(g,0,2.7,10.15,3.3,5.4,.20,r.material('#926e45'));r.esfera(g,0,5.4,10.2,1.65,1.65,.14,blanco);
  letrero(r,g,'CATEDRAL DE AMBATO',0,11.45,10.31,13,1.3,'#5a4d41',false);
 },-.62);
 // Parque Montalvo condensado: fuente, monumento, palmas y jardines.
 local(119000,-34,g=>{
  b(g,0,.08,0,42,.18,28,cemento);
  for(const x of [-13,13])for(const z of [-7,7]){b(g,x,.20,z,14,.35,9,verde);mob.arbol(g,x,z,Math.abs(x*97+z),true);for(let dx=-5;dx<=5;dx+=2)mob.jardinera(g,x+dx,z+4.0,dx+25);}
  r.cilindro(g,0,.42,2,4,4.3,.78,blanco,24);r.cilindro(g,0,.85,2,3.6,3.6,.06,r.material('#459bc1',.28,.2),24);
  b(g,0,1.8,2,1.1,1.9,1.1,cemento);const bronze=r.material('#57665f',.6,.4);r.cilindro(g,0,3.55,2,.32,.42,1.5,bronze);r.esfera(g,0,4.51,2,.30,.37,.30,bronze);
  cartel(g,'PARQUE MONTALVO',14,4);
 },-.45);
 // Bellavista: estadio separado del óvalo, césped y cuatro graderíos, luminarias.
 local(153000,-65,g=>{
  b(g,0,.15,0,74,.30,52,cemento);b(g,0,.35,0,53,.08,30,verde);
  const linea=r.material('#f5f5ec');for(const z of [-15,15])b(g,0,.41,z,53,.02,.12,linea);for(const x of [-26.5,0,26.5])b(g,x,.41,0,.12,.02,30,linea);
  for(const lado of [-1,1]){
    for(let i=0;i<6;i++){const z=lado*(16+i*2),y=1.0+i*1.15;b(g,0,y/2,z,70,y,2,cemento);b(g,0,y+.18,z,70,.22,.52,asiento[i%3]!);}
    b(g,0,3.8,lado*26.6,73,7.6,.5,blanco);
    b(g,0,8.7,lado*22,74,.35,12,gris);
    for(const x of [-32,-12,12,32])b(g,x,4.6,lado*27,.25,9.2,.25,gris);
    for(const x of [-35,35]){b(g,x,10,lado*25,.40,20,.4,gris);b(g,x,19.7,lado*25,4.2,2.1,.65,blanco);}
  }
  for(const x of [-35,35])b(g,x,3.3,0,3.7,6.6,41,cemento);
  letrero(r,g,'ESTADIO BELLAVISTA',0,7.05,27,39,2,'#293f70',false);
 },-.35);
 // Atocha: casa patrimonial con teja, soportales, huerto y jardines.
 local(306000,-40,g=>{
  b(g,0,.09,0,48,.18,25,cemento);b(g,0,3.2,-4,33,6.4,11,blanco);
  for(const side of [-1,1]){const roof=b(g,0,7.5,-4+side*2.85,35,.32,6.4,teja);roof.rotation.x=side*.36;}
  for(const x of [-13,-6.5,0,6.5,13]){b(g,x,2.9,3.0,.45,5.8,.45,r.material('#745940'));b(g,x,2.7,1.6,2.3,3.8,.16,vidrio);}
  b(g,0,5.95,4,34,.3,5.6,teja);
  for(const x of [-18,-12,-6,6,12,18]){mob.arbol(g,x,8,Math.abs(x*31));mob.jardinera(g,x,10,Math.abs(x*43));}
  letrero(r,g,'QUINTA JUAN LEÓN MERA · ATOCHA',0,6.02,6.9,27,1.3,'#71482d',false);
 },-.50);
 // Parque de las Flores y Fiesta de la Fruta y de las Flores: parterres y figuras originales.
 local(236000,-29,g=>{
  b(g,0,.08,0,58,.18,24,verde);
  const flores=['#f4d52b','#db3b59','#f38f43','#f8ecdd','#b056c4'].map(c=>r.material(c));
  for(let j=0;j<6;j++){const x=-24+j*9;r.cilindro(g,x,.30,0,3.6,3.9,.5,cemento,16);for(let i=0;i<45;i++){const a=i*2.39996,rad=3.15*Math.sqrt(i/45);r.esfera(g,x+Math.cos(a)*rad,.68,Math.sin(a)*rad,.31,.28,.31,flores[(i+j)%5]!);}}
  for(const x of [-15,15]){r.cilindro(g,x,1.5,-5,.45,.7,3,cemento,12);r.esfera(g,x,4.5,-5,2.7,2.6,2.7,r.material(x<0?'#c82e3d':'#f0ad29'));r.barra(g,new T.Vector3(x,6.6,-5),new T.Vector3(x+.45,7.7,-5),.35,r.material('#67513b'));r.esfera(g,x+1,7.4,-5,1.4,.3,.65,verde);}
  cartel(g,'PARQUE DE LAS FLORES',19,5);
 },-.3);
 // Homenaje a los tres Juanes, con pedestales/bustos de bronce y jardín de flores.
 local(193000,-27,g=>{
  b(g,0,.09,0,37,.18,15,cemento);
  const br=r.material('#53615d',.60,.55);
  ['JUAN MONTALVO','JUAN LEÓN MERA','JUAN BENIGNO VELA'].forEach((n,i)=>{const x=-11+i*11;b(g,x,1.35,0,2.9,2.7,2.9,blanco);r.esfera(g,x,3.3,0,1.0,.85,.58,br);r.esfera(g,x,4.35,0,.43,.57,.46,br);letrero(r,g,n,x,1.8,1.47,2.7,.53,'#3f4b48',false);});
  cartel(g,'CUNA DE LOS TRES JUANES',22,5.6);for(let i=0;i<12;i++)mob.jardinera(g,-17+i*3,5,i);
 },-.37);
 for(const [d,n] of [[85000,'AMBATO · TUNGURAHUA'],[177000,'TIERRA DE FLORES Y FRUTAS'],[280000,'ATOCHA · LA LIRIA']] as const)marcador(d,-17,n);
 // Edificaciones de fondo y árboles lejos de los hitos, para una implantación urbana de valle.
 for(let i=0;i<180;i++){const d=rng()*LONGITUD,l=100+rng()*170,q=tr.pose(d,l),w=12+rng()*20,h=5+rng()*18;
  if(tr.distanciaPista(q.x,q.z)<65)continue;
  local(d,l,g=>{const m=r.material(['#d6c9af','#d3d9d4','#b9c8c8','#e2d6bd'][i%4]!);b(g,0,h/2,0,w,h,12,m);
   for(let y=2.8;y<h-1;y+=3.1)for(let x=-w/2+2;x<w/2-1;x+=4.5)b(g,x,y,6.1,2.6,1.5,.13,vidrio);
   b(g,0,h+.20,0,w+.4,.4,12.5,gris);
  },0,'ciudad');
 }
 for(let d=3000;d<LONGITUD;d+=3900){local(d,46+rng()*22,g=>mob.arbol(g,0,0,Math.floor(d)),0,'árbol');if(rng()>.6)local(d,-82-rng()*35,g=>mob.arbol(g,0,0,Math.floor(d+10)),0,'árbol');}
 for(const [key,bruto] of lotes){const grupo=agruparEstaticos(bruto);grupo.name=key;grupo.traverse(o=>{if(o instanceof T.InstancedMesh)o.castShadow=false;});escena.add(grupo);}
 return actualizarErupcion;
}
