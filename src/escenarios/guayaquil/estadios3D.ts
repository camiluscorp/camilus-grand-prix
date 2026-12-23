import * as T from 'three';
import {Recursos3D,aleatorio,letrero,agruparEstaticos} from '../../motor/tresD/visual';
import type {TexturasUrbanas} from '../../motor/tresD/texturas';

export type Animador=(tiempo:number)=>void;
function foco(r:Recursos3D,g:T.Group,x:number,z:number,altura=36){
 const metal=r.material('#687683',.58,.5),luz=r.material('#fff1c5',.43),b=r.caja.bind(r);
 for(const dx of [-.6,.6])for(const dz of [-.6,.6])r.barra(g,new T.Vector3(x+dx,0,z+dz),new T.Vector3(x+dx*.5,altura-1,z+dz*.5),.12,metal);
 for(let y=3;y<altura-2;y+=4){r.barra(g,new T.Vector3(x-.65,y,z),new T.Vector3(x+.55,y+3,z),.07,metal);r.barra(g,new T.Vector3(x+.65,y,z),new T.Vector3(x-.55,y+3,z),.07,metal);}
 b(g,x,altura,z,4.8,2.5,.5,metal);
 for(let j=0;j<3;j++)for(let i=0;i<6;i++)b(g,x-1.9+i*.76,altura-.8+j*.78,z+.35,.58,.58,.19,luz);
}
function cancha(r:Recursos3D,g:T.Group,ancho:number,largo:number){
 const b=r.caja.bind(r),verde=r.material('#4a8a45'),claro=r.material('#59964c'),blanco=r.material('#f4f4e9');
 b(g,0,.09,0,ancho+6,.18,largo+6,verde);
 for(let i=0;i<10;i++)b(g,0,.195,-largo/2+largo*(i+.5)/10,ancho,.03,largo/10,i%2?claro:verde);
 for(const lado of [-1,1]){
  b(g,lado*ancho/2,.226,0,.14,.025,largo,blanco);
  b(g,0,.226,lado*largo/2,ancho,.025,.14,blanco);
  b(g,0,.226,lado*(largo/2-12),24,.025,.14,blanco);
  for(const x of [-12,12])b(g,x,.226,lado*(largo/2-6),.14,.025,12,blanco);
  for(const x of [-3.66,3.66])b(g,x,1.2,lado*(largo/2+.15),.13,2.4,.13,blanco);
  b(g,0,2.45,lado*(largo/2+.15),7.45,.14,.14,blanco);
 }
 b(g,0,.23,0,ancho,.025,.14,blanco);
 const circle=new T.Mesh(new T.RingGeometry(7.9,8.08,48),blanco);circle.rotation.x=-Math.PI/2;circle.position.y=.23;g.add(circle);
}
function anillo(g:T.Group,rx:number,rz:number,rx2:number,rz2:number,altura:number,mat:T.Material){
 const n=96,vertices:number[]=[],idx:number[]=[];
 for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;vertices.push(rx*Math.cos(a),altura,rz*Math.sin(a),rx2*Math.cos(a),altura,rz2*Math.sin(a));if(i<n){const k=2*i;idx.push(k,k+2,k+1,k+1,k+2,k+3);}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(idx);geo.computeVertexNormals();mat.side=T.DoubleSide;const m=new T.Mesh(geo,mat);m.castShadow=true;m.receiveShadow=true;g.add(m);
}
/** Monumental: graderías elípticas de varios niveles, marquesinas segmentadas, columnas y fachadas de suites. */
export function monumental(r:Recursos3D,t:TexturasUrbanas,g:T.Group){
 const b=r.caja.bind(r),amarillo=r.material('#f3c526'),rojo=r.material('#963230'),crema=r.material('#d5d1bd'),negro=r.material('#25313a'),vidrio=r.material('#223f4b',.34,.30),techo=r.material('#d9dedd',.77,.15);
 b(g,0,.08,0,176,.16,129,r.material('#bdb9aa',.91,0,t.acera));cancha(r,g,68,104);
 for(let i=0;i<18;i++){
   const rx=46+i*1.85,rz=55+i*.63,y=1+i*.72;
   anillo(g,rx,rz,rx+1.86,rz+.64,y,i%5===0?crema:amarillo);
   // frentes de las gradas: bandas con textura geométrica.
   if(i%3===0)anillo(g,rx-.03,rz-.03,rx+.1,rz+.1,y+.35,negro);
 }
 for(let i=0;i<64;i++){
   const a=i*Math.PI*2/64,x=81*Math.cos(a),z=68*Math.sin(a),ang=Math.atan2(Math.cos(a)/81,Math.sin(a)/68);
   const marco=new T.Group();marco.position.set(x,0,z);marco.rotation.y=ang;g.add(marco);
   b(marco,0,8.4,0,7.8,16.8,2.1,crema);b(marco,0,9.4,1.2,7.6,2.5,.32,amarillo);
   for(let j=0;j<3;j++){b(marco,0,4.5+j*4.4,1.25,6.8,2.4,.24,vidrio);b(marco,0,3.2+j*4.4,1.55,7.7,.35,.70,amarillo);}
   b(marco,-3.66,9.0,1.46,.58,18,.65,rojo);b(marco,0,16.3,1.54,7.8,1.05,.52,amarillo);
 }
 // Marquesinas sobre las dos grandes tribunas, extremos abiertos.
 for(const lado of [-1,1])for(let i=0;i<18;i++){
  const a=lado>0?Math.PI*.19+i*Math.PI*.035:Math.PI*1.19+i*Math.PI*.035;
  const x=75*Math.cos(a),z=64*Math.sin(a),q=b(g,x,20.4,z,17,.66,7.2,techo);q.rotation.y=-a;
  r.barra(g,new T.Vector3(x*1.08,16,z*1.08),new T.Vector3(x*.84,20,z*.84),.24,rojo);
 }
 // Acceso de fachada, señal grande legible desde la pista.
 b(g,0,8,69,46,16,3.7,crema);for(let i=-4;i<=4;i++){b(g,i*5,3.2,71.1,3.3,5.7,.2,negro);b(g,i*5,7.6,71.1,3.5,2.8,.26,vidrio);}
 b(g,0,13.6,71.2,46,4.1,.55,amarillo);letrero(r,g,'ESTADIO MONUMENTAL',0,13.65,71.54,43,3.6,'#654c02',false);
 letrero(r,g,'BARCELONA SPORTING CLUB',0,10.35,71.48,39,1.85,'#7e251d',false);
 // Cartelería de acceso y franjas amarillas visibles desde la aproximación.
 for(const sx of [-1,1]){
   const acceso=new T.Group();acceso.position.set(sx*42,0,62);acceso.rotation.y=sx*.52;g.add(acceso);
   b(acceso,0,8.7,0,30,7.2,.65,amarillo);
   letrero(r,acceso,'BSC · MONUMENTAL',0,9.7,.37,27,3.65,'#80600a',false);
   letrero(r,acceso,'BARCELONA SPORTING CLUB',0,6.7,.38,26,1.95,'#8e3022',false);
 }
 for(const x of [-71,71])for(const z of [-56,56])foco(r,g,x,z,31);
}
/** Capwell: recinto rectangular compacto, azul/metal y cuatro torres de esquina. */
export function capwell(r:Recursos3D,t:TexturasUrbanas,g:T.Group){
 const b=r.caja.bind(r),azul=r.material('#155ab4'),azul2=r.material('#153d86'),gris=r.material('#bac4ca'),blanco=r.material('#ecf0ed'),vidrio=r.material('#26495c',.30,.32);
 b(g,0,.09,0,148,.18,121,r.material('#bdb9af',.88,0,t.acera));cancha(r,g,64,94);
 for(const s of [-1,1]){
  for(let i=0;i<13;i++){const y=1+i*.86;b(g,s*(34+i*1.75),y/2,0,1.76,y,98+i*1.2,i%4===0?gris:azul);}
  for(let i=0;i<12;i++){const y=1+i*.88;b(g,0,y/2,s*(49+i*.8),73+i*2.8,y,.85,i%4===0?gris:azul);}
  // Fachadas de paneles horizontales y dos bandas diagonales.
  b(g,s*61,11.5,0,2.8,23,115,azul2);b(g,0,11.5,s*60,124,23,2.8,azul2);
  for(let y=3;y<=20;y+=3.25){
    b(g,s*62.5,y,0,.24,1.8,108,gris);b(g,0,y,s*61.5,116,1.7,.24,gris);
  }
  for(const sx of [-1,1]){const q=b(g,sx*30,13,s*61.85,32,4.1,.32,azul);q.rotation.z=sx*.39;}
  b(g,s*53.5,24.0,0,19,.60,118,azul);b(g,0,24.0,s*56,126,.60,9,azul);
 }
 for(const x of [-64,64])for(const z of [-62,62]){
  b(g,x,16,z,12,32,12,blanco);b(g,x,32.3,z,13,.6,13,gris);
  for(let i=0;i<7;i++){b(g,x,4+i*4,z+6.05,8.8,2.35,.13,vidrio);b(g,x+6.05,4+i*4,z,.13,2.35,8.8,vidrio);}
  foco(r,g,x,z,37);
 }
 b(g,0,3.6,62.1,48,7.2,2,blanco);for(let i=-4;i<=4;i++)b(g,i*5,3.0,63.13,3.1,5.0,.22,vidrio);
 letrero(r,g,'ESTADIO GEORGE CAPWELL',0,17.9,62.05,73,4.7,'#133f89',false);
 letrero(r,g,'CLUB SPORT EMELEC',0,10.5,62.05,54,3.1,'#0c316d',false);
}
/** Tribuna de carrera: mayoría amarilla, banderas negro/amarillo, pancartas originales.
 * Los brazos elevados estáticos y banderas animadas representan aliento visual. */
export function tribunaSurOscura(r:Recursos3D,g:T.Group):Animador{
 const b=r.caja.bind(r),rng=aleatorio(2338),amarillo=r.material('#f7c927'),negro=r.material('#20252a'),cemento=r.material('#bfc1ba'),rojo=r.material('#c53830'),piel=['#a87350','#daac82','#f1c6a4'].map(c=>r.material(c)),w=44;
 for(let fila=0;fila<8;fila++){
  const z=5.4-fila*1.46,y=.5+fila*.65;
  b(g,0,y/2,z,w,y,1.47,cemento);
  b(g,0,y+.1,z-.22,w,.16,.45,amarillo);
  for(let i=0;i<48;i++){if(rng()<.065)continue;const x=-21.4+i*.91,ropa=rng()<.82?amarillo:rng()<.75?negro:rojo;
   r.esfera(g,x,y+.78,z,.23,.35,.18,ropa);r.esfera(g,x,y+1.2,z,.13,.15,.13,piel[i%3]!);
   for(const l of [-1,1])r.barra(g,new T.Vector3(x+l*.17,y+.92,z),new T.Vector3(x+l*.34,y+(rng()>.28?1.47:.67),z+.13),.067,piel[i%3]!);
  }
 }
 const flags:{mesh:T.Mesh;fase:number}[]=[];
 for(let i=0;i<12;i++){
  const x=-19+i*3.45,z=-2.8+(i%3)*2.2,y=5+(i%3)*.25;
  b(g,x,y+.80,z,.065,2.85,.065,negro);
  const geo=new T.PlaneGeometry(2.45,1.25,16,5),mat=new T.MeshBasicMaterial({color:i%3?'#ffd323':'#181921',side:T.DoubleSide});const flag=new T.Mesh(geo,mat);
  flag.position.set(x+1.24,y+1.72,z);g.add(flag);flags.push({mesh:flag,fase:i*.9});
  const stripe=new T.Mesh(new T.PlaneGeometry(2.45,.25,16,1),new T.MeshBasicMaterial({color:i%3?'#1e2124':'#ffd323',side:T.DoubleSide}));stripe.position.set(x+1.24,y+1.72,z+.012);g.add(stripe);flags.push({mesh:stripe,fase:i*.9});
 }
 b(g,0,.78,6.7,w,1.55,.26,negro);
 letrero(r,g,'SUR OSCURA  ·  BARCELONA S.C.',0,1.02,6.86,35,1.18,'#24211b',false);
 b(g,0,6.1,-6.4,w,1.25,.26,amarillo);
 letrero(r,g,'AMARILLO Y NEGRO  ·  VAMOS BARCELONA',0,6.15,-6.22,41,1.04,'#735711',false);
 const dinamicos=new Set<T.Object3D>(flags.map(f=>f.mesh)),estaticos=new T.Group();
 for(const o of [...g.children])if(!dinamicos.has(o))estaticos.add(o);
 g.add(agruparEstaticos(estaticos));
 return tiempo=>{for(const {mesh,fase} of flags){const v=mesh.geometry.getAttribute('position');for(let i=0;i<v.count;i++){const x=v.getX(i);v.setZ(i,Math.sin(x*2.2-tiempo*5+fase)*.21*(x+1.225)/2.45);}v.needsUpdate=true;}};
}
