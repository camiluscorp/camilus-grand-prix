import {PLAZAS_PARRILLA} from '../../constantes/rivales';
import * as T from 'three';
import {Recursos3D,agruparEstaticos,lienzo,letrero} from '../../motor/tresD/visual';
import type {TexturasUrbanas} from '../../motor/tresD/texturas';
import {dividirMallaEstatica} from '../../motor/tresD/lotesEspaciales';
import {MobiliarioRiobamba} from '../riobamba/mobiliario3D';
import {lateralPits} from '../oficiales/trazado';
import {TRAZADO as tr,PITS as p,META,LONGITUD,CURVAS} from './trazado';
type L=number|((d:number)=>number);
const val=(l:L,d:number)=>typeof l==='number'?l:l(d);
type Datos={v:number[];uv:number[]};
const datos=():Datos=>({v:[],uv:[]});
export function crearPistaAmbato(escena:T.Scene,r:Recursos3D,t:TexturasUrbanas){
 const g=new T.Group();g.name='Óvalo peraltado';escena.add(g);
 const asfalto=r.material('#92969a',.96,0,t.asfalto),apron=r.material('#b6b6ad',.94,0,t.asfalto),blanco=r.material('#f6f5e9'),amarillo=r.material('#f0c640'),negro=r.material('#171b21'),muroMat=r.material('#e4e0d8'),metal=r.material('#7b8990',.62,.4),rojo=r.material('#c22e42');
 function quad(a:Datos,d:number,f:number,l:L,u:L,h1=0,h2=h1,uvV1?:number,uvV2?:number,h2fin=h2){
  const a1=val(l,d),a2=val(u,d),b1=val(l,f),b2=val(u,f);
  const q1=tr.pose(d,a1),q2=tr.pose(d,a2),q3=tr.pose(f,b1),q4=tr.pose(f,b2);
  a.v.push(q1.x,q1.y+h1,q1.z,q2.x,q2.y+h2,q2.z,q3.x,q3.y+h1,q3.z,q2.x,q2.y+h2,q2.z,q4.x,q4.y+h2fin,q4.z,q3.x,q3.y+h1,q3.z);
  a.uv.push(d/150,uvV1??a1/2,d/150,uvV2??a2/2,f/150,uvV1??b1/2,d/150,uvV2??a2/2,f/150,uvV2??b2/2,f/150,uvV1??b1/2);
 }
 function mesh(a:Datos,m:T.Material,nombre:string,shadow=true){
  if(!a.v.length)return;const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(a.v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(a.uv,2));geo.computeVertexNormals();
  m.side=T.DoubleSide;
  for(const lote of dividirMallaEstatica(geo,300)){const obj=new T.Mesh(lote,m);obj.name=nombre;obj.receiveShadow=shadow;g.add(obj);}
 }
 function banda(l:L,u:L,h:number,m:T.Material,nombre:string,inicio=0,fin=LONGITUD){
  const a=datos();for(let d=inicio;d<fin;d+=125)quad(a,d,Math.min(d+125,fin),l,u,h);mesh(a,m,nombre);
 }
 banda(-10.1,-7,0,apron,'Escapatoria interior');banda(7,10.1,0,apron,'Escapatoria exterior');banda(-7,7,0,asfalto,'Asfalto Ambato');
 banda(-6.91,-6.71,.012,amarillo,'Línea interior');banda(6.71,6.91,.012,blanco,'Línea exterior');
 // Terraplén bajo la cara exterior del peralte; evita un tablero suspendido.
 const base=datos();for(let d=0;d<LONGITUD;d+=125){const f=Math.min(d+125,LONGITUD);quad(base,d,f,10.1,15,0,-tr.pose(d,15).y-.13,undefined,undefined,-tr.pose(f,15).y-.13);}
 mesh(base,r.material('#8b996a',.98,0,t.hierba),'Talud exterior');
 const carril=(d:number)=>lateralPits(d,p);
 banda(d=>carril(d)-2.8,d=>carril(d)+2.8,.019,asfalto,'Asfalto pits',p.entrada,p.salida);
 for(const lado of [-1,1])banda(d=>carril(d)+lado*2.62,d=>carril(d)+lado*2.75,.036,blanco,'Límite pits',p.entrada,p.salida);
 banda(-24.5,-21.3,.015,apron,'Área de boxes',p.entrada+p.transicion,p.salida-p.transicion);
 const grid=datos(),dark=datos(),box=datos();
 for(let i=0;i<2;i++)for(let j=0;j<20;j++)quad((i+j)%2?grid:dark,META+i*70,META+(i+1)*70,-7+j*.7,-7+(j+1)*.7,.025);
 for(const plaza of PLAZAS_PARRILLA){const d=META-plaza.distanciaMeta,l=plaza.lateral*7;quad(grid,d-245,d-225,l-1.1,l+1.1,.027);quad(grid,d-245,d+235,l-1.1,l-1.02,.026);quad(grid,d-245,d+235,l+1.02,l+1.1,.026);}
 for(const l of [-2.1,2.1])quad(box,p.box-320,p.box+280,p.lateral+l-.09,p.lateral+l+.09,.045);
 for(const d of [p.box-320,p.box+260])quad(box,d,d+20,p.lateral-2.1,p.lateral+2.1,.045);
 for(const d of [p.entrada+p.transicion,p.salida-p.transicion])quad(box,d,d+35,p.lateral-2.7,p.lateral+2.7,.045);
 mesh(grid,blanco,'Parrilla y meta');mesh(dark,negro,'Damero');mesh(box,amarillo,'Box servicio');
 const muro=datos(),tope=datos(),malla=datos(),pasamanos=datos(),stripe=datos(),postes=new T.Group();
 const {c,g:ctx}=lienzo(128,128);
 ctx.clearRect(0,0,128,128);ctx.lineWidth=3;ctx.strokeStyle='#52636b';
 for(let j=-128;j<=256;j+=32){ctx.beginPath();ctx.moveTo(j,0);ctx.lineTo(j+128,128);ctx.stroke();ctx.beginPath();ctx.moveTo(j,0);ctx.lineTo(j-128,128);ctx.stroke();}
 const tex=r.textura(c);const mallamat=new T.MeshBasicMaterial({map:tex,alphaTest:.25,side:T.DoubleSide,color:'#c4d2d9',toneMapped:false});
 function pared(d:number,f:number,l:number,alto:number,fence:boolean){
  quad(muro,d,f,l,l,0,alto);quad(muro,d,f,l+.35,l+.35,0,alto);quad(tope,d,f,l,l+.35,alto);
  if(fence){quad(malla,d,f,l+.12,l+.12,alto,alto+3.3,0,4);quad(pasamanos,d,f,l+.12,l+.12,alto+3.25,alto+3.31);quad(stripe,d,f,l-.008,l-.008,.65,.83);}
 }
 for(let d=0;d<LONGITUD;d+=200){
  const f=Math.min(d+200,LONGITUD);pared(d,f,10.05,1.08,true);
  if(f<=p.entrada||d>=p.salida)pared(d,f,-10.4,.84,false);
  if(d%600===0){const q=tr.pose(d,10.18);r.caja(postes,q.x,q.y+2.18,q.z,.13,4.36,.13,metal);}
 }
 // Separador únicamente cuando carril y pista están completamente separados.
 for(let d=p.entrada+p.transicion;d<p.salida-p.transicion;d+=200)pared(d,Math.min(d+200,p.salida-p.transicion),-11.2,.96,false);
 mesh(muro,muroMat,'Muros de seguridad');mesh(tope,muroMat,'Coronación');mesh(malla,mallamat,'Malla atrapadesperdicios',false);mesh(pasamanos,metal,'Tensores superiores');mesh(stripe,rojo,'Franja roja muro');
 escena.add(agruparEstaticos(postes));
}
export function crearPitsAmbato(escena:T.Scene,r:Recursos3D,t:TexturasUrbanas){
 const mob=new MobiliarioRiobamba(r,t),b=r.caja.bind(r),claro=r.material('#e1e3e0'),oscuro=r.material('#203746'),rojo=r.material('#bb3048'),vidrio=r.material('#4a7889',.38,.2),metal=r.material('#65737d',.65,.2);
 function local(d:number,l:number,rot:number,fn:(g:T.Group)=>void){const q=tr.pose(d,l),g=new T.Group();g.position.set(q.x,.035,q.z);g.rotation.y=-q.ang+rot;fn(g);escena.add(agruparEstaticos(g));}
 // Garajes: fachada hacia el carril interior, boxes a lo largo de la recta.
 const centros=[...Array.from({length:10},(_,i)=>p.box+(i-4)*1200)];
 for(const [i,d] of centros.entries())local(d,-28.5,0,g=>{
  b(g,0,3,-4.5,11.8,6,.35,claro);
  for(const x of [-5.75,5.75])b(g,x,3,0,.3,6,9.5,claro);
  b(g,0,4.0,0,11.8,.4,10,rojo);b(g,0,5.1,0,11.75,1.85,9.5,claro);b(g,0,5.05,4.8,10,1.2,.15,vidrio);b(g,0,6.15,0,12.1,.25,10.2,metal);
  b(g,0,1.65,-4.28,8.8,3.3,.12,oscuro);b(g,-3,.65,-1,1.7,1.3,1.1,rojo);b(g,3,.58,-1,1.6,1.16,1.1,metal);
  letrero(r,g,d===p.box?'BOX JUGADOR':'BOX '+String(i+1).padStart(2,'0'),0,3.94,5.1,10.6,.78,'#8f1934',false);
 });
 local(p.entrada-4000,-12,-Math.PI/2,g=>mob.senal(g,['← PITS','80 km/h']));
 local(p.salida-1400,-22,-Math.PI/2,g=>mob.senal(g,['PIT OUT','REINCORPORACIÓN']));
 local(p.box,-23.2,-Math.PI/2,g=>mob.senal(g,['BOX JUGADOR','SERVICIO']));
 let luces:T.MeshStandardMaterial[]=[];
 local(META,0,-Math.PI/2,g=>{luces=mob.portico(g,'AMBATO OVAL GP');});
 for(const [i,c] of CURVAS.entries())local(c.inicio-1800,12,-Math.PI/2,g=>mob.senal(g,['CURVA '+(i+1),'PERALTE 14°']));
 return (n:number)=>luces.forEach((m,i)=>{m.color.set(i<n?'#ff301e':'#441b1d');m.emissiveIntensity=i<n?1.1:0;});
}
