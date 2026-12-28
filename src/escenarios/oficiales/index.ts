import type {ContratoEscenario,ConfiguracionPits,SectorVistaCircuito,MarcadorCircuito} from '../ContratoEscenario';
import {mapaPits,type TrazadoOficial} from './trazado';
import {crearRenderizadoOficial} from './renderizado';
export function crearEscenarioOficial(id:string,nombre:string,ubicacion:string,urbano:boolean,tr:TrazadoOficial,pits:ConfiguracionPits,sectores:readonly SectorVistaCircuito[]):ContratoEscenario{
 const carrilPits=mapaPits(tr,pits),meta=tr.puntoMapa(tr.meta),antes=tr.puntoMapa(tr.meta-100),despues=tr.puntoMapa(tr.meta+100);
 const minX=Math.min(...tr.puntos.map(p=>p.x)),maxX=Math.max(...tr.puntos.map(p=>p.x)),minY=Math.min(...tr.puntos.map(p=>p.y)),maxY=Math.max(...tr.puntos.map(p=>p.y));
 const render=crearRenderizadoOficial(tr,pits,nombre,urbano);
 let mapaEstatico:HTMLCanvasElement|undefined;
 function dibujarMinimapa(ctx:CanvasRenderingContext2D,pos:number,ancho:number,alto:number,marcadores:readonly MarcadorCircuito[]=[]){
  const escala=Math.min(ancho/1280,alto/720);if(escala<.35)return;
  const W=214,H=150,k=Math.min((W-25)/(maxX-minX),83/(maxY-minY)),ox=(W-(maxX-minX)*k)/2,oy=43+(83-(maxY-minY)*k)/2;
  const X=(x:number)=>ox+(x-minX)*k,Y=(y:number)=>oy+(y-minY)*k;
  const posicion=tr.posicionCircuito(pos),i=sectores.findIndex(s=>posicion>=s.inicio&&posicion<s.fin),s=sectores[Math.max(0,i)]!;
  ctx.save();ctx.translate(ancho-(W+16)*escala,16*escala);ctx.scale(escala,escala);ctx.fillStyle='rgba(12,19,24,.88)';ctx.fillRect(0,0,W,H);ctx.strokeStyle='#647682';ctx.strokeRect(.5,.5,W-1,H-1);
  ctx.font='bold 12px sans-serif';ctx.fillStyle='#f6f8f9';ctx.fillText(nombre.toUpperCase(),10,19,W-20);ctx.font='10px sans-serif';ctx.fillStyle=s.color;ctx.fillText('S'+(i+1)+' · '+s.nombre,10,34);
  if(!mapaEstatico){
   mapaEstatico=document.createElement('canvas');mapaEstatico.width=W;mapaEstatico.height=H;const mapa=mapaEstatico.getContext('2d')!;
  mapa.lineWidth=3.3;mapa.lineCap='round';
  for(let j=1;j<tr.puntos.length;j++){const a=tr.puntos[j-1]!,b=tr.puntos[j]!,d=(a.distancia+b.distancia)/2;mapa.strokeStyle=sectores.find(s=>d>=s.inicio&&d<s.fin)?.color??'#eee';mapa.beginPath();mapa.moveTo(X(a.x),Y(a.y));mapa.lineTo(X(b.x),Y(b.y));mapa.stroke();}
  mapa.strokeStyle='#e4f8ff';mapa.lineWidth=1.4;mapa.setLineDash([2,2]);mapa.beginPath();carrilPits.forEach((q,j)=>j?mapa.lineTo(X(q.x),Y(q.y)):mapa.moveTo(X(q.x),Y(q.y)));mapa.stroke();mapa.setLineDash([]);
  mapa.strokeStyle='#fff';mapa.lineWidth=2;mapa.beginPath();mapa.moveTo(X(meta.x),Y(meta.y)-5);mapa.lineTo(X(meta.x),Y(meta.y)+5);mapa.stroke();
  }
  ctx.drawImage(mapaEstatico,0,0);
  for(const m of marcadores){const q=tr.puntoMapa(m.posicion);ctx.fillStyle=m.color;ctx.beginPath();ctx.arc(X(q.x),Y(q.y),2.6,0,Math.PI*2);ctx.fill();}
  const q=tr.puntoMapa(pos);ctx.fillStyle='#ff414d';ctx.strokeStyle='#fff';ctx.lineWidth=1.25;ctx.beginPath();ctx.arc(X(q.x),Y(q.y),4.1,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle='#e2e7eb';ctx.font='11px monospace';ctx.fillText((pos<tr.meta?0:tr.posicionCircuito(pos-tr.meta)/100000).toFixed(2)+' / '+(tr.longitud/100000).toFixed(2)+' km',10,138);if(tr.peralte){ctx.textAlign='right';ctx.fillStyle='#f3d073';ctx.fillText((tr.peralte(pos)*180/Math.PI).toFixed(0)+'° peralte',W-9,138);}ctx.restore();
 }
 return {id,nombre,longitud:tr.longitud,posicionMeta:tr.meta,oficial:true,pits,obstaculos:[],zonasAficion:[(pits.entrada+pits.salida)/2],
  vistaCircuito:{ubicacion,tipo:urbano?'Semipermanente · Competición':'Autódromo · Competición',puntos:tr.puntos,sectores,meta,direccionMeta:{x:despues.x-antes.x,y:despues.y-antes.y},carrilPits},
  obtenerCurvatura:tr.obtenerCurvatura,dibujar:render.dibujar,crearProyectorVehiculos:render.proyector,dibujarMinimapa};
}
