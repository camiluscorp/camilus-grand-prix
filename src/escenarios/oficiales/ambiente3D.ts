import * as T from 'three';
import {Recursos3D,agruparEstaticos,aleatorio,lienzo,letrero} from '../../motor/tresD/visual';
import type {TexturasUrbanas} from '../../motor/tresD/texturas';
import type {TrazadoOficial} from './trazado';
import type {ConfiguracionPits} from '../ContratoEscenario';
import {MobiliarioRiobamba as Mobiliario} from '../riobamba/mobiliario3D';
import {crearPaisajeRiobamba} from '../riobamba/paisaje3D';

export function crearPaisajeYahuarcocha(escena:T.Scene,r:Recursos3D,t:TexturasUrbanas){
 const {c,g}=lienzo(2048,1024),rng=aleatorio(1039);
 const grad=g.createLinearGradient(0,0,0,1024);grad.addColorStop(0,'#2979bd');grad.addColorStop(.43,'#9dcce6');grad.addColorStop(.56,'#d7e2dc');grad.addColorStop(1,'#b2c2a3');g.fillStyle=grad;g.fillRect(0,0,2048,1024);
 for(let i=0;i<36;i++){const x=rng()*2048,y=190+rng()*260;for(let j=0;j<10;j++){const cx=x+(rng()-.5)*160,cy=y+(rng()-.5)*40,rr=30+rng()*65;for(const dx of [-2048,0,2048]){g.save();g.translate(cx+dx,cy);g.scale(1,.28);const n=g.createRadialGradient(0,0,2,0,0,rr);n.addColorStop(0,'#ffffffaa');n.addColorStop(1,'#ffffff00');g.fillStyle=n;g.fillRect(-rr,-rr,rr*2,rr*2);g.restore();}}}
 const sky=r.textura(c,false);sky.mapping=T.EquirectangularReflectionMapping;escena.background=sky;
 const tierra=new T.Mesh(new T.PlaneGeometry(8000,8000,50,50),r.material('#829858',1,0,t.hierba));tierra.rotation.x=-Math.PI/2;tierra.position.y=-.65;tierra.receiveShadow=true;escena.add(tierra);
 const uv=tierra.geometry.getAttribute('uv');for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*400,uv.getY(i)*400);
 // Laguna situada al interior del paisaje oriental de la pista. Orilla suavemente irregular.
 const cx=485,cz=-675,rx=680,rz=480,n=128;
 function orilla(escala:number,altura:number,material:T.Material){
  const v=[cx,altura,cz],uv=[.5,.5],idx:number[]=[];
  for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,onda=1+.035*Math.sin(a*5)+.025*Math.cos(a*9);v.push(cx+Math.cos(a)*rx*escala*onda,altura,cz+Math.sin(a)*rz*escala*onda);uv.push(.5+.5*Math.cos(a)*onda,.5+.5*Math.sin(a)*onda);if(i<n)idx.push(0,i+2,i+1);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();material.side=T.DoubleSide;material.polygonOffset=true;material.polygonOffsetFactor=escala===1?-5:-2;material.polygonOffsetUnits=escala===1?-12:-6;const m=new T.Mesh(geo,material);escena.add(m);
 }
 orilla(1.025,-.28,r.material('#c6b58b',.98));
 const {c:agua,g:ga}=lienzo(512,256);ga.fillStyle='#5a969e';ga.fillRect(0,0,512,256);for(let i=0;i<1600;i++){ga.fillStyle=i%2?'#d2e4db2a':'#305b6e25';ga.fillRect(rng()*512,rng()*256,5+rng()*40,1+rng()*1.3);}
 const tex=r.textura(agua);tex.repeat.set(6,6);orilla(1,-.02,r.material('#8ab6be',.72,0,tex));
 // Laderas de Imbabura y colinas secas, originales y estilizadas.
 for(let capa=2;capa>=0;capa--){
  const v:number[]=[],col:number[]=[],ind:number[]=[],radio=2100+capa*720,N=140,base=new T.Color(['#718f59','#77998a','#a0bdba'][capa]!);
  for(let i=0;i<=N;i++){
   const a=i/N*Math.PI*2,h=100+55*Math.sin(a*4+capa)+39*Math.cos(a*9-capa)+24*Math.cos(a*15)+ Math.max(0,Math.cos(a-4.2))**9*(340+capa*35);
   for(const yy of [-.5,Math.max(25,h)]){v.push(cx*.22+Math.cos(a)*radio,yy,cz*.25+Math.sin(a)*radio);const c=base.clone().multiplyScalar(yy<0?.68:1.12);col.push(c.r,c.g,c.b);}
   if(i<N){const j=i*2;ind.push(j,j+1,j+2,j+1,j+3,j+2);}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(ind);
  escena.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.DoubleSide})));
 }
 return (tiempo:number)=>{tex.offset.set(tiempo*.007%1,tiempo*.003%1);};
}

export function crearAmbienteOficial(escena:T.Scene,r:Recursos3D,t:TexturasUrbanas,tr:TrazadoOficial,p:ConfiguracionPits,urbano:boolean){
 const ambiente=urbano?(crearPaisajeRiobamba(escena,r,t,-.65),(_t:number)=>{}):crearPaisajeYahuarcocha(escena,r,t);
 const mob=new Mobiliario(r,t),rng=aleatorio(urbano?611:443),b=r.caja.bind(r),manzanas=new T.Group(),techos=['#687a80','#8a5c49','#b7b9b1'].map(c=>r.material(c,.91,0,t.tejado)),fachadas=['#d6d1b9','#e0d2ba','#bec8c2','#c8b7a4'].map(c=>r.material(c,.92,0,t.estuco)),vidrio=r.material('#3e5660',.45,.12);
 function local(d:number,l:number,radio:number,fn:(g:T.Group)=>void,forzar=false){
  const q=tr.pose(d,l);
  if(!forzar&&(tr.distanciaPista(q.x,q.z)<11+radio||!urbano&&(Math.hypot((q.x-485)/680,(q.z+675)/480)<1.065)))return;
  const g=new T.Group();g.position.set(q.x,0,q.z);g.rotation.y=-q.ang+(l>0?Math.PI:0);manzanas.add(g);fn(g);
 }
 function nave(g:T.Group,semilla:number,w=23,d=14,nombre?:string){
  const z=aleatorio(semilla),h=5.3+z()*4.5,mat=fachadas[semilla%fachadas.length]!;
  b(g,0,h/2,0,w,h,d,mat);
  for(const l of [-1,1]){const techo=b(g,0,h+.61,l*d*.25,w+.4,.23,d*.57,techos[semilla%3]!);techo.rotation.x=l*.24;}
  for(let i=-w/2+3;i<w/2-1;i+=5.3){b(g,i,2.08,d/2+.05,3.2,4.15,.18,vidrio);for(const l of [-1,1])b(g,i+l*1.58,2.1,d/2+.17,.15,4.2,.18,mat);}
  b(g,0,h-.8,d/2+.10,w*.86,.65,.24,r.material('#819396'));
  if(nombre)letrero(r,g,nombre,0,h-1.15,d/2+.26,w*.82,1.25,'#234e64',false);
 }
 if(urbano){
  // Pista temporal: mercado, galpones industriales y barrios vistos desde detrás de los muros.
  local(1800,-32,14,g=>nave(g,42,37,16,'MERCADO MAYORISTA'),true);
  local(236000,-28,11,g=>nave(g,51,24,15,'EMPROVIT'));
  local(109000,-29,10,g=>nave(g,51,21,13,'DISPENSARIO IESS'));
  const carteles:[number,string][]=[[39000,'LA HABANA'],[95500,'AV. BOLÍVAR BONILLA'],[136000,'AV. ANTONIO SANTILLÁN'],[167000,'AV. CIRCUNVALACIÓN'],[225000,'SANTA MARTA']];
  for(const [d,txt] of carteles)local(d,-11.8,0,g=>{const sub=new T.Group();sub.rotation.y=-Math.PI/2;g.add(sub);mob.senal(sub,[txt]);},true);
  for(let d=800;d<tr.longitud;d+=3100)for(const l of [-1,1]){
   if(d>p.entrada-2800&&d<p.salida+2800)continue;
   if([1800,236000,109000].some(m=>Math.abs(d-m)<6500))continue;
   local(d,l*(28+rng()*10),10,g=>nave(g,Math.floor(rng()*1000),17+rng()*9,12+rng()*6));
   if(rng()>.65)local(d+900,l*48,11,g=>nave(g,Math.floor(rng()*1000),24,17));
  }
  for(let d=3300;d<tr.longitud;d+=4500)for(const l of [-1,1]){
   if(d>p.entrada-2600&&d<p.salida+2600)continue;
   local(d,l*12.7,0,g=>mob.farol(g),true);
   if(rng()>.55)local(d+800,l*18,3,g=>mob.arbol(g,0,0,d),false);
  }
  for(const d of [61000,146000,193000])local(d,-24,6,g=>mob.tribuna(g,false));
 }else{
  // Circuito permanente: amplias zonas de escape verdes, eucaliptos dispersos y tribunas.
  for(let d=1000;d<tr.longitud;d+=2200)for(const l of [-1,1]){
   if(d>p.entrada-3500&&d<p.salida+3500)continue;
   local(d,l*(25+rng()*21),5,g=>{const h=new T.Group();h.scale.setScalar(1.6+rng()*.8);g.add(h);mob.arbol(h,0,0,d+l);});
   if(rng()>.40)local(d+800,l*(58+rng()*28),6,g=>{const h=new T.Group();h.scale.setScalar(1.8+rng()*.9);g.add(h);mob.arbol(h,0,0,d+77);});
  }
  local(101000,-26,5,g=>mob.tribuna(g,false));
  local(288000,-25,6,g=>mob.tribuna(g,false));
  local(67000,-14,0,g=>{letrero(r,g,'BIENVENIDOS A YAHUARCOCHA',0,3.45,0,14,1.22,'#1d6d65',false);for(const x of [-6,6])b(g,x,1.5,0,.15,3,.15,r.material('#687e80'));},true);
  local(12000,-31,7,g=>nave(g,82,22,12,'CONTROL DE CARRERA'));
  // Marcadores de frenada, fuera del asfalto, sin colisiones.
  for(const d of [53000,107000,156000,211000,270000,321000])for(const m of [100,50])local(d-m*100,-12.5,0,g=>{const sub=new T.Group();sub.rotation.y=-Math.PI/2;g.add(sub);b(sub,0,.6,0,.09,1.2,.09,r.material('#637079'));letrero(r,sub,String(m),0,1.42,.04,1.2,.75,'#45515b');},true);
 }
 escena.add(agruparEstaticos(manzanas));return ambiente;
}
