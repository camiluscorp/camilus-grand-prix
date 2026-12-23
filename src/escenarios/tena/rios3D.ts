import * as T from 'three';
import { Recursos3D, aleatorio, lienzo, letrero, agruparEstaticos } from '../../motor/tresD/visual';
import { pose } from './pose';
import { PUENTES_TENA, type PuenteTena } from './configuracion';

interface Cauce {x:number;z:number;ang:number;radio:number;extension:number;fase:number;tono:string}
const CAUCES:Cauce[]=PUENTES_TENA.map((p,i)=>{
 const q=pose(p.distancia);
 return {...q,radio:p.semianchoRio,extension:p.extension,fase:i+1,tono:i===3?'#8d9676':'#648c85'};
});
// Ribera turística paralela a la carretera: el río queda al costado, no bajo la pista.
const playa=pose(553000,82);
CAUCES.push({...playa,ang:playa.ang+Math.PI/2,radio:29,extension:157,fase:5,tono:'#849a82'});
function ancho(c:Cauce,v:number){const t=Math.abs(v)/c.extension;return c.radio*Math.max(.02,Math.min(1,(1-t)*5))*(1+.09*Math.sin(v/33));}
function centro(c:Cauce,v:number){return Math.sin(v/59)*Math.min(16,c.radio*.35)+Math.sin(v/121)*9+Math.sin(v/44)*2;}
// Distancia firmada al borde del agua, en metros. Positiva fuera del cauce.
export function distanciaRio(x:number,z:number){
 let distancia=1e6;
 for(const c of CAUCES){
  const dx=x-c.x,dz=z-c.z,cos=Math.cos(c.ang),sin=Math.sin(c.ang);
  const u=dx*cos+dz*sin,v=-dx*sin+dz*cos;
  if(Math.abs(v)>c.extension+35||Math.abs(u)>c.radio+72)continue;
  distancia=Math.min(distancia,Math.max(Math.abs(u-centro(c,v))-ancho(c,v),Math.abs(v)-c.extension));
 }
 return distancia;
}
export function alturaSuelo(x:number,z:number){
 const d=distanciaRio(x,z);
 const t=Math.min(1,Math.max(0,(d+5)/12));
 return -3.6+3.32*t*t*(3-2*t);
}

function texturaAgua(r:Recursos3D){
 const {c,g}=lienzo(256,256),rand=aleatorio(7001);
 g.fillStyle='#a9c5c3';g.fillRect(0,0,c.width,c.height);
 for(let i=0;i<380;i++){
  const x=rand()*256,y=rand()*256,l=7+rand()*36;
  g.strokeStyle=i%3===0?'#d3d8cb75':'#486f7560';
  g.lineWidth=.55+rand()*1.6;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l*.45,y+(rand()-.5)*5,x+l,y+1.5);g.stroke();
 }
 return r.textura(c);
}
export function crearRiosTena(escena:T.Scene,r:Recursos3D){
 const agua=texturaAgua(r);
 for(const c of CAUCES){
  const vertices:number[]=[],uv:number[]=[],indices:number[]=[];
  const n=Math.ceil(c.extension*2/4),cos=Math.cos(c.ang),sin=Math.sin(c.ang);
  for(let i=0;i<=n;i++){
   const v=-c.extension+2*c.extension*i/n;
   for(const l of [-1,1]){
    const u=centro(c,v)+l*ancho(c,v);
    vertices.push(c.x+u*cos-v*sin,-1.52,c.z+u*sin+v*cos);uv.push(v/12,u/10);
   }
   if(i<n){const j=i*2;indices.push(j,j+2,j+1,j+1,j+2,j+3);}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
  const mat=r.material(c.tono,.41,.13,agua);mat.side=T.DoubleSide;
  const rio=new T.Mesh(geo,mat);rio.name='rio-tena';rio.receiveShadow=true;escena.add(rio);
 }
 // Canoa visible en el sector de la playa de Misahuallí.
 const canoas:T.Group[]=[];
 for(let i=0;i<3;i++){
  const c=CAUCES[4]!,v=(i-1)*35,u=centro(c,v)+9+i*1.8;
  const g=new T.Group(),cos=Math.cos(c.ang),sin=Math.sin(c.ang);
  g.position.set(c.x+u*cos-v*sin,-1.43,c.z+u*sin+v*cos);g.rotation.y=-c.ang;escena.add(g);canoas.push(g);
  r.esfera(g,0,.07,0,.58,.21,2.4,r.material(i===0?'#a35e27':'#836148',.9));
  r.esfera(g,0,.16,0,.48,.08,2.14,r.material('#493c30'));
  for(const z of [-1,0,1])r.caja(g,0,.26,z,.83,.07,.20,r.material('#c69a63'));
 }
 return (tiempo:number)=>{
   agua.offset.x=(tiempo*.017)%1;agua.offset.y=(tiempo*.005)%1;
   canoas.forEach((g,i)=>{g.position.y=-1.43+Math.sin(tiempo*1.2+i)*.046;g.rotation.z=Math.sin(tiempo+i)*.024;});
 };
}
function puente(escena:T.Scene,r:Recursos3D,p:PuenteTena){
 const q=pose(p.distancia),g=new T.Group();g.position.set(q.x,0,q.z);g.rotation.y=-q.ang;
 const b=r.caja.bind(r),gris=r.material('#9da7a4',.82),metal=r.material(p.tipo==='metal'?'#376c70':'#d7ded7',.44,.38),cable=r.material('#354c54',.54,.42),base=r.material('#69736e',.94);
 const len=p.longitud,mitad=len/2;
 // La carretera común queda a y=0. El tablero y los apoyos quedan por debajo.
 b(g,0,-.57,0,len,.81,24.55,base);
 for(const l of [-1,1]){
   b(g,0,-.08,l*11.95,len,.47,.35,gris);
   b(g,0,1.05,l*11.4,len,.16,.16,metal);
   b(g,0,.47,l*11.4,len,.11,.12,metal);
   for(let x=-mitad+1;x<mitad;x+=3.2)b(g,x,.61,l*11.4,.13,1.22,.14,metal);
   for(const x of [-mitad+2,mitad-2])b(g,x,-1.7,l*7,3.0,3.1,3.1,gris);
   if(p.tipo==='arco'){
     const puntos:T.Vector3[]=[];
     for(let i=0;i<=20;i++){const x=-mitad+len*i/20,y=1.15+5.8*Math.sin(i*Math.PI/20);puntos.push(new T.Vector3(x,y,l*11.5));}
     for(let i=1;i<puntos.length;i++)r.barra(g,puntos[i-1]!,puntos[i]!,.20,metal);
     for(let i=2;i<20;i+=2){const v=puntos[i]!;r.barra(g,new T.Vector3(v.x,1.1,v.z),v,.07,cable);}
   }
   if(p.tipo==='metal'){
     b(g,0,4.2,l*11.6,len,.25,.25,metal);
     for(let x=-mitad;x<mitad-1;x+=6){
       const fin=Math.min(x+6,mitad);
       r.barra(g,new T.Vector3(x,1.0,l*11.6),new T.Vector3(fin,4.2,l*11.6),.13,metal);
       r.barra(g,new T.Vector3(x,4.2,l*11.6),new T.Vector3(fin,1.0,l*11.6),.13,metal);
     }
   }
   if(p.tipo==='atirantado'){
     for(const x of [-len*.24,len*.24]){
       b(g,x,7.4,l*11.7,1.15,15.0,1.15,gris);
       for(let i=1;i<=5;i++)for(const dir of [-1,1]){
        const fin=x+dir*i*len*.047;
        if(Math.abs(fin)>mitad-.7)continue;
        r.barra(g,new T.Vector3(x,14.4-i*.7,l*11.7),new T.Vector3(fin,1.0,l*11.7),.055,cable);
       }
     }
   }
 }
 if(p.tipo==='metal')for(let x=-mitad;x<=mitad;x+=9)b(g,x,4.3,0,.24,.23,23.0,metal);
 if(p.tipo==='atirantado')for(const x of [-len*.24,len*.24])b(g,x,14.0,0,.9,.65,23.9,gris);
 // Cartel en el puente orientado hacia quienes se aproximan.
 const placa=new T.Group();placa.position.set(-mitad+4,2.25,-10.7);placa.rotation.y=-Math.PI/2;g.add(placa);
 letrero(r,placa,p.nombre,0,0,0,4.9,.90,'#1e5e73');
 escena.add(agruparEstaticos(g));
}
export function crearPuentesTena(escena:T.Scene,r:Recursos3D){PUENTES_TENA.forEach(p=>puente(escena,r,p));}
