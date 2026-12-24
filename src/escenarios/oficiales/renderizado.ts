import {lateralMarcaParrilla} from '../../constantes/rivales';
import type {ConfiguracionPits,ProyectorVehiculo} from '../ContratoEscenario';
import {CONDUCCION} from '../../constantes/conduccion';
import {dibujarPortico,dibujarTribuna} from '../riobamba/competicionVisual';
import {lateralPits,type TrazadoOficial} from './trazado';
import {dibujarTungurahua2D} from '../ambato/erupcion2D';
const cerca=1800,alcance=36000,horizonte=.42;
const profundidad=(d:number)=>1/(1+d/cerca),distanciaVirtual=(e:number)=>cerca*(1/Math.max(e,.001)-1);
type Perfil=(d:number)=>number;
type P={x:number;y:number;mitad:number;escala:number;peralte?:number};
function proy(e:number,p:Perfil,w:number,h:number,camL:number):P{
 const m=w*(.008+e**1.25*.49);return {x:w/2+p(distanciaVirtual(e))*w-camL*m,y:h*(horizonte+e*(1-horizonte)),mitad:m,escala:e};
}
function poligono(ctx:CanvasRenderingContext2D,color:string,pts:readonly (readonly [number,number])[]){ctx.fillStyle=color;ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();}
function banda(ctx:CanvasRenderingContext2D,a:P,b:P,l1:number,u1:number,l2:number,u2:number,color:string){
 const y=(p:P,l:number)=>p.y-(p.peralte??0)*p.mitad*l*.48;
 poligono(ctx,color,[[a.x+a.mitad*l1,y(a,l1)],[a.x+a.mitad*u1,y(a,u1)],[b.x+b.mitad*u2,y(b,u2)+1],[b.x+b.mitad*l2,y(b,l2)+1]]);
}
export function crearRenderizadoOficial(tr:TrazadoOficial,p:ConfiguracionPits,nombre:string,urbano:boolean){
 function dibujar(ctx:CanvasRenderingContext2D,pos:number,curva:number,w:number,h:number,tiempo=0,luces=0,camL=0){
  const perfil=tr.perfil(pos,alcance),H=h*horizonte,grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#338ac9');grad.addColorStop(1,'#c9e2e7');ctx.fillStyle=grad;ctx.fillRect(0,0,w,H);
  poligono(ctx,urbano?'#849da4':'#75966d',[[0,H],...Array.from({length:31},(_,i)=>[i*w/30,H*(.70-.18*Math.sin(i*.47+curva)-.09*Math.cos(i*.92))] as const),[w,H]]);
  if(nombre==='Ambato Oval GP')dibujarTungurahua2D(ctx,tr.pose(pos),w,h,H,tiempo);
  if(!urbano&&!tr.peralte){ctx.fillStyle='#548f9a';ctx.fillRect(w*.53,H-h*.042,w*.47,h*.047);}
  ctx.fillStyle=urbano?'#acac96':'#74964e';ctx.fillRect(0,H,w,h-H);
  const pasos=180,planoJugador=distanciaVirtual(CONDUCCION.profundidadMonoplaza);
  for(let i=0;i<pasos;i++){
   const a=proy(i/pasos,perfil,w,h,camL),b=proy((i+1)/pasos,perfil,w,h,camL),d1=pos+distanciaVirtual(i/pasos)-planoJugador,d2=pos+distanciaVirtual((i+1)/pasos)-planoJugador;
   a.peralte=tr.peralte?.(d1);b.peralte=tr.peralte?.(d2);
   const d=tr.posicionCircuito((d1+d2)/2),f=Math.floor(d/150),par=f%2===0;
   ctx.fillStyle=urbano?'#a5a79a':par?'#779b55':'#71974f';ctx.fillRect(0,a.y,w,b.y-a.y+1);
   banda(ctx,a,b,-1.30,1.30,-1.30,1.30,urbano?'#b7b9b0':'#b4b4a2');
   banda(ctx,a,b,-1.07,1.07,-1.07,1.07,tr.peralte?'#b2b5b5':par?'#c8443c':'#ece9de');
   banda(ctx,a,b,-1,1,-1,1,'#3f4549');
   banda(ctx,a,b,-.98,-.96,-.98,-.96,tr.peralte?'#f0d44d':'#f1eee3');
   banda(ctx,a,b,.96,.98,.96,.98,'#f1eee3');
   if(tr.peralte){banda(ctx,a,b,1.30,1.39,1.30,1.39,'#d9d8d5');}
   if(d>=p.entrada&&d<=p.salida){
    const ca=lateralPits(tr.posicionCircuito(d1),p)/7,cb=lateralPits(tr.posicionCircuito(d2),p)/7;
    banda(ctx,a,b,ca-.4,ca+.4,cb-.4,cb+.4,'#44494d');
    banda(ctx,a,b,ca-.40,ca-.38,cb-.4,cb-.38,'#eee9ca');banda(ctx,a,b,ca+.38,ca+.4,cb+.38,cb+.4,'#eee9ca');
    if(Math.abs(d-p.box)<300)banda(ctx,a,b,ca-.3,ca+.3,cb-.3,cb+.3,'#d9bd47');
   }
   if(d>=tr.meta&&d<tr.meta+140){for(let col=0;col<12;col++)banda(ctx,a,b,-1+col/6,-1+(col+1)/6,-1+col/6,-1+(col+1)/6,(col+f)%2?'#eaece8':'#171e23');}
   else {const l=lateralMarcaParrilla(tr.posicionCircuito(tr.meta-d));if(l!==undefined)banda(ctx,a,b,l-.17,l+.17,l-.17,l+.17,'#eeeae0');}
  }
  const objetos:{d:number;l:number;tipo:'tribuna'|'portico'|'box'|'arbol'|'edificio'|'cartel'}[]=[
    {d:tr.meta,l:0,tipo:'portico'},{d:(p.entrada+p.salida)/2,l:-Math.sign(p.lateral),tipo:'tribuna'},{d:p.entrada-2200,l:Math.sign(p.lateral),tipo:'cartel'}
  ];
  for(let d=p.entrada+p.transicion;d<p.salida-p.transicion;d+=950)objetos.push({d,l:Math.sign(p.lateral),tipo:'box'});
  if(tr.peralte)for(let d=10000;d<tr.longitud;d+=10000)objetos.push({d,l:1,tipo:'tribuna'});
  for(let d=1500;d<tr.longitud;d+=3500)for(const l of [-1,1])if(d<p.entrada-3500||d>p.salida+3500)objetos.push({d,l,tipo:urbano?'edificio':'arbol'});
  const visibles=objetos.map(o=>({...o,distancia:tr.posicionCircuito(o.d-pos)})).filter(o=>o.distancia<alcance).sort((a,b)=>b.distancia-a.distancia);
  for(const o of visibles){
   const q=proy(profundidad(o.distancia+planoJugador),perfil,w,h,camL),s=h*.58*q.escala**1.22;
   if(o.tipo==='portico'){dibujarPortico(ctx,q.x,q.y,q.mitad,s*2,luces,nombre);continue;}
   const x=q.x+o.l*q.mitad*(o.tipo==='box'?3.6:1.52)+o.l*s*.3;
   if(o.tipo==='tribuna'){dibujarTribuna(ctx,x,q.y,s*1.8,s,tiempo);continue;}
   if(o.tipo==='arbol'){ctx.fillStyle='#756c4a';ctx.fillRect(x-s*.035,q.y-s*.62,s*.07,s*.62);ctx.fillStyle='#416d3c';ctx.beginPath();ctx.ellipse(x,q.y-s*.73,s*.26,s*.25,0,0,Math.PI*2);ctx.fill();continue;}
   if(o.tipo==='cartel'){ctx.fillStyle='#145568';ctx.fillRect(x-s*.45,q.y-s*.70,s*.9,s*.30);ctx.fillStyle='white';ctx.textAlign='center';ctx.font='bold '+Math.max(5,s*.11)+'px sans-serif';ctx.fillText('PIT IN · 80',x,q.y-s*.51,s*.85);continue;}
   ctx.fillStyle=o.tipo==='box'?'#d6d4cc':'#d0c6ae';ctx.fillRect(x-s*.7,q.y-s*.64,s*1.4,s*.64);
   ctx.fillStyle=o.tipo==='box'?'#b33a38':'#737d81';ctx.fillRect(x-s*.73,q.y-s*.69,s*1.46,s*.14);
   for(const dx of [-.43,.16]){ctx.fillStyle='#354856';ctx.fillRect(x+s*dx,q.y-s*.42,s*.34,s*.42);}
  }
 }
 function proyector(pos:number,w:number,h:number,camL=0):ProyectorVehiculo{
  const perfil=tr.perfil(pos,alcance),p0=distanciaVirtual(CONDUCCION.profundidadMonoplaza);
  return (d,l)=>{const desde=d+p0;if(d<0||desde>alcance)return;const q=proy(profundidad(desde),perfil,w,h,camL);return {x:q.x+q.mitad*l,y:q.y-(tr.peralte?.(pos+d)??0)*q.mitad*l*.48,escala:(q.escala/CONDUCCION.profundidadMonoplaza)**1.25};};
 }
 return {dibujar,proyector};
}
