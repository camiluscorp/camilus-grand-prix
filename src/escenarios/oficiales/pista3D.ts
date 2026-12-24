import {PLAZAS_PARRILLA} from '../../constantes/rivales';
import * as T from 'three';
import {Recursos3D,agruparEstaticos,letrero} from '../../motor/tresD/visual';
import type {TexturasUrbanas} from '../../motor/tresD/texturas';
import type {ConfiguracionPits} from '../ContratoEscenario';
import {lateralPits,type TrazadoOficial} from './trazado';
import {MobiliarioRiobamba as Mobiliario} from '../riobamba/mobiliario3D';
import {persona} from '../riobamba/vidaUrbana3D';
type Datos={v:number[];uv:number[]};
const datos=():Datos=>({v:[],uv:[]});
type Lateral=number|((d:number)=>number);
const valor=(l:Lateral,d:number)=>typeof l==='number'?l:l(d);
export function crearPistaOficial(escena:T.Scene,r:Recursos3D,t:TexturasUrbanas,tr:TrazadoOficial,p:ConfiguracionPits,urbano:boolean){
 const asfalto=r.material('#969b9f',.96,0,t.asfalto),blanco=r.material('#eeeee8',.77),rojo=r.material('#c9433d',.78),amarillo=r.material('#ead453',.78),cemento=r.material('#c1c4bd',.92,0,t.estuco),metal=r.material('#82939b',.61,.42);
 const g=new T.Group();escena.add(g);
 function seg(ar:Datos,d:number,f:number,l:Lateral,u:Lateral,y1:number,y2=y1){
  const a=tr.pose(d,valor(l,d)),b=tr.pose(d,valor(u,d)),c=tr.pose(f,valor(l,f)),e=tr.pose(f,valor(u,f));
  ar.v.push(a.x,y1,a.z,b.x,y2,b.z,c.x,y1,c.z,b.x,y2,b.z,e.x,y2,e.z,c.x,y1,c.z);
  ar.uv.push(valor(l,d)/3,d/300,valor(u,d)/3,d/300,valor(l,f)/3,f/300,valor(u,d)/3,d/300,valor(u,f)/3,f/300,valor(l,f)/3,f/300);
 }
 function mesh(ar:Datos,mat:T.MeshStandardMaterial,top=true){
  if(!ar.v.length)return;const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(ar.v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(ar.uv,2));geo.computeVertexNormals();
  if(top){const a=geo.getAttribute('normal');for(let i=0;i<a.count;i++)a.setXYZ(i,0,1,0);}
  mat.side=T.DoubleSide;const m=new T.Mesh(geo,mat);m.receiveShadow=true;if(!top)m.castShadow=true;g.add(m);
 }
 function banda(l:Lateral,u:Lateral,y:number,m:T.MeshStandardMaterial,inicio=0,fin=tr.longitud){
  const a=datos();for(let d=inicio;d<fin;d+=150)seg(a,d,Math.min(d+150,fin),l,u,y);mesh(a,m);
 }
 banda(-7,7,0,asfalto);
 const centro=(d:number)=>lateralPits(d,p);
 banda(d=>centro(d)-2.8,d=>centro(d)+2.8,.018,asfalto,p.entrada,p.salida);
 banda(d=>centro(d)-2.72,d=>centro(d)-2.60,.034,blanco,p.entrada,p.salida);
 banda(d=>centro(d)+2.60,d=>centro(d)+2.72,.034,blanco,p.entrada,p.salida);
 const curbs=[datos(),datos()];
 for(let d=0;d<tr.longitud;d+=150){
  if(Math.abs(tr.curvatura(d))<.000012)continue;
  const fin=Math.min(d+150,tr.longitud),c=tr.curvatura(d),l=c>0?1:-1;
  if(l===1&&d>=p.entrada-500&&d<=p.salida+500)continue;
  seg(curbs[Math.floor(d/150)%2]!,d,fin,Math.min(l*7,l*7.6),Math.max(l*7,l*7.6),.05);
 }
 mesh(curbs[0]!,rojo);mesh(curbs[1]!,blanco);
 banda(-6.94,-6.78,.012,blanco);banda(6.77,6.93,.014,blanco);
 const grid=datos(),negros=datos();
 for(let fila=0;fila<2;fila++)for(let col=0;col<20;col++){const d=tr.meta+fila*70;seg((fila+col)%2?grid:negros,d,d+70,-7+col*.7,-7+(col+1)*.7,.025);}
 for(const plaza of PLAZAS_PARRILLA){const d=tr.meta-plaza.distanciaMeta,l=plaza.lateral*7;seg(grid,d-245,d-225,l-1.1,l+1.1,.027);seg(grid,d-245,d+235,l-1.1,l-1.02,.026);seg(grid,d-245,d+235,l+1.02,l+1.1,.026);}
 mesh(grid,blanco);mesh(negros,r.material('#20242a'));
 // Marca de box de servicio y línea de velocidad.
 const marca=datos();for(const l of [-2.1,2.1])seg(marca,p.box-320,p.box+280,p.lateral+l-.09,p.lateral+l+.09,.038);
 seg(marca,p.box-320,p.box-300,p.lateral-2.1,p.lateral+2.1,.038);seg(marca,p.box+260,p.box+280,p.lateral-2.1,p.lateral+2.1,.038);
 for(const d of [p.entrada+p.transicion,p.salida-p.transicion])seg(marca,d,d+32,centro(d)-2.7,centro(d)+2.7,.038);
 mesh(marca,amarillo);
 // Guardarraíles / muros temporales. La abertura real de pits permanece libre.
 const muro=datos(),cara=datos(),fence=datos(),postes=new T.Group();
 function pared(d:number,f:number,l:number,alto:number){
  seg(muro,d,f,l-.12,l+.12,alto);seg(cara,d,f,l,l,0,alto);
  if(urbano)seg(fence,d,f,l,l,alto+1.25,alto+1.31);
 }
 for(let d=0;d<tr.longitud;d+=200){
  const f=Math.min(d+200,tr.longitud);
  for(const lado of [-1,1]){
   if(lado===1&&d>=p.entrada-1200&&d<=p.salida+1200)continue;
   // El guardarraíl del autódromo queda fuera de la escapatoria contigua.
   const l=lado*(urbano?8.9:10.6),alto=urbano?.86:.63;
   pared(d,f,l,alto);
   if(d%800===0){const q=tr.pose(d,l);r.caja(postes,q.x,urbano?1.06:.38,q.z,.12,urbano?2.12:.76,.12,metal);}
  }
 }
 // Muro de boxes solamente en la sección paralela; no corta las rampas de entrada/salida.
 for(let d=p.entrada+p.transicion;d<p.salida-p.transicion;d+=200){const f=Math.min(d+200,p.salida-p.transicion);pared(d,f,9.65,.94);}
 mesh(muro,urbano?cemento:metal);mesh(cara,urbano?cemento:metal,false);mesh(fence,metal,false);g.add(agruparEstaticos(postes));
}
export function crearInstalacionesPits(escena:T.Scene,r:Recursos3D,t:TexturasUrbanas,tr:TrazadoOficial,p:ConfiguracionPits,nombre:string,urbano:boolean){
 const bruto=new T.Group(),mob=new Mobiliario(r,t),b=r.caja.bind(r),pared=r.material(urbano?'#e0dfd0':'#cccfc6',.9,0,t.estuco),rojo=r.material('#af3835'),gris=r.material('#6f828d',.65,.22),oscuro=r.material('#28323a'),vidrio=r.material('#3e6476',.38,.15);
 function local(d:number,l:number,fn:(g:T.Group)=>void,transversal=false){
  const q=tr.pose(d,l),g=new T.Group();g.position.set(q.x,0,q.z);g.rotation.y=transversal?-q.ang-Math.PI/2:-q.ang+(l>0?Math.PI:0);bruto.add(g);fn(g);
 }
 const inicio=p.entrada+p.transicion+400,fin=p.salida-p.transicion-500;
 for(let d=inicio,i=1;d<fin;d+=950,i++){
  local(d,p.lateral+8.5,g=>{
   b(g,0,.025,0,9.25,.05,10,r.material('#969da0',.88,0,t.acera));
   if(urbano){
    b(g,0,2.2,-3.8,9.0,4.4,.22,pared);
    for(const x of [-4.3,4.3])for(const z of [-4.5,4.5])b(g,x,2.2,z,.12,4.4,.12,gris);
    for(const lado of [-1,1]){const te=b(g,0,4.6,lado*2.45,9.3,.2,5.15,i%2?rojo:gris);te.rotation.x=lado*.21;}
   }else{
    b(g,0,3.1,-4.8,9,6.2,.32,pared);for(const x of [-4.4,4.4])b(g,x,3.1,0,.35,6.2,9.6,pared);
    b(g,0,4.1,0,9.3,.42,10.5,rojo);b(g,0,5.2,0,9.1,2.05,9.6,pared);
    b(g,0,5.24,4.86,7.6,1.24,.14,vidrio);b(g,0,6.32,0,9.7,.24,10.2,gris);
    b(g,0,1.7,-4.55,6.9,3.2,.10,oscuro);
   }
   b(g,0,.75,-2,2.8,1.5,1.0,rojo);b(g,0,1.56,-2,2.9,.16,1.1,gris);
   const cuerpo=b(g,0,3.65,5.25,8.45,.83,.23,rojo);cuerpo.castShadow=false;
   letrero(r,g,Math.abs(d-p.box)<1000?'BOX JUGADOR':'BOX '+String(i).padStart(2,'0'),0,3.65,5.39,8.0,.73,'#182b3d',false);
   mob.farol(g,-3.7,4.0);
  });
 }
 // Pórtico y señales visibles antes del desvío.
 let luces:T.MeshStandardMaterial[]=[];
 local(tr.meta,0,g=>{luces=mob.portico(g,nombre.toUpperCase());},true);
 local(p.entrada-2300,9.3,g=>mob.senal(g,['PIT IN  →','80 km/h']),true);
 local(p.salida-1200,p.lateral+3.6,g=>mob.senal(g,['PIT OUT','REINCORPORACIÓN']),true);
 local(p.box,p.lateral+4.1,g=>{letrero(r,g,'BOX JUGADOR',0,2.25,.0,6.2,.8,'#075b70');g.add(persona(r,573,true).grupo);},true);
 // Tribuna opuesta a los boxes, decorativa y separada del asfalto.
 local((p.entrada+p.salida)/2,-23,g=>{mob.tribuna(g,false);});
 escena.add(agruparEstaticos(bruto));
 return (cantidad:number)=>luces.forEach((m,i)=>{const activo=i<cantidad;m.color.set(activo?'#ff301e':'#441b1d');m.emissiveIntensity=activo?1.1:0;});
}
