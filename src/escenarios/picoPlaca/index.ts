import type {ContratoEscenario,MarcadorCircuito,PuntoVistaCircuito} from '../ContratoEscenario';
import {LONGITUD,META,NOMBRE,PUNTOS_MAPA,puntoMapa,posicionCircuito,obtenerSector,SECTORES,TUNELES,obtenerCurvaturaCircuito,pendiente} from './trazado';
import {OBSTACULOS} from './obstaculos';
import {dibujar,proyector} from './renderizado';
// Mapa horizontal como la referencia aportada: el norte queda hacia la derecha.
function rotar(p:PuntoVistaCircuito){return {x:-p.y,y:p.x,distancia:p.distancia};}
const mapa=PUNTOS_MAPA.filter((_,i)=>i%3===0||i===PUNTOS_MAPA.length-1).map(rotar);
const meta=rotar(puntoMapa(META)),a=rotar(puntoMapa(META-100)),b=rotar(puntoMapa(META+100));
const minX=Math.min(...mapa.map(p=>p.x)),maxX=Math.max(...mapa.map(p=>p.x)),minY=Math.min(...mapa.map(p=>p.y)),maxY=Math.max(...mapa.map(p=>p.y));
const W=230,H=156,k=Math.min((W-23)/(maxX-minX),84/(maxY-minY)),ox=(W-(maxX-minX)*k)/2,oy=44+(84-(maxY-minY)*k)/2;
const X=(x:number)=>ox+(x-minX)*k,Y=(y:number)=>oy+(y-minY)*k;
let base:HTMLCanvasElement|undefined;
function mapaEstatico(){
 if(base)return base;
 base=document.createElement('canvas');base.width=W*2;base.height=H*2;
 const ctx=base.getContext('2d')!;ctx.scale(2,2);ctx.lineWidth=3.5;ctx.lineCap='round';
 for(const sector of SECTORES){
  ctx.strokeStyle=sector.color;ctx.beginPath();
  let movido=false;for(const p of mapa){if(p.distancia>=sector.inicio-750&&p.distancia<=sector.fin+750){if(movido)ctx.lineTo(X(p.x),Y(p.y));else{ctx.moveTo(X(p.x),Y(p.y));movido=true;}}}ctx.stroke();
 }
 ctx.strokeStyle='#f9f5eb';ctx.lineWidth=1.55;ctx.setLineDash([2,2]);
 for(const t of TUNELES){ctx.beginPath();let inicio=true;for(const p of mapa)if(p.distancia>=t.inicio&&p.distancia<=t.fin){if(inicio){ctx.moveTo(X(p.x),Y(p.y));inicio=false;}else ctx.lineTo(X(p.x),Y(p.y));}ctx.stroke();}
 return base;
}
function dibujarMinimapa(ctx:CanvasRenderingContext2D,pos:number,w:number,h:number,marcadores:readonly MarcadorCircuito[]=[]){
 const escala=Math.min(w/1280,h/720);if(escala<.35)return;
 const i=obtenerSector(pos),s=SECTORES[i]!;
 ctx.save();ctx.translate(w-(W+16)*escala,16*escala);ctx.scale(escala,escala);ctx.fillStyle='rgba(12,19,24,.88)';ctx.fillRect(0,0,W,H);ctx.strokeStyle='#647682';ctx.strokeRect(.5,.5,W-1,H-1);
 ctx.font='bold 12px sans-serif';ctx.fillStyle='#f6f8f9';ctx.fillText('QUITO PICO Y PLACA GP',10,18);ctx.font='10px sans-serif';ctx.fillStyle=s.color;ctx.fillText('S'+(i+1)+' · '+s.nombre,10,33,W-20);
 ctx.drawImage(mapaEstatico(),0,0,W,H);
 ctx.font='bold 10px sans-serif';ctx.fillStyle='#c4dde8';ctx.fillText('N →',W-29,50);
 ctx.strokeStyle='white';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(X(meta.x),Y(meta.y)-5);ctx.lineTo(X(meta.x),Y(meta.y)+5);ctx.stroke();
 for(const m of marcadores){const p=rotar(puntoMapa(m.posicion));ctx.fillStyle=m.color;ctx.beginPath();ctx.arc(X(p.x),Y(p.y),2.6,0,Math.PI*2);ctx.fill();}
 const p=rotar(puntoMapa(pos));ctx.fillStyle='#ff4651';ctx.strokeStyle='#fff';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(X(p.x),Y(p.y),4.2,0,Math.PI*2);ctx.fill();ctx.stroke();
 ctx.font='11px monospace';ctx.fillStyle='#e2e7e8';ctx.fillText((pos<META?0:posicionCircuito(pos-META)/100000).toFixed(2)+' / 14.20 km',10,145);
 ctx.fillStyle='#f6df9b';ctx.textAlign='right';ctx.fillText((pendiente(pos)*100>=0?'+':'')+(pendiente(pos)*100).toFixed(1)+'%',W-10,145);ctx.restore();
}
export const escenarioPicoPlaca:ContratoEscenario={
 id:'picoPlaca',nombre:NOMBRE,longitud:LONGITUD,posicionMeta:META,oficial:false,
 vistaCircuito:{ubicacion:'Quito, Pichincha',tipo:'Callejero · Montañoso',puntos:mapa,sectores:SECTORES,meta,direccionMeta:{x:b.x-a.x,y:b.y-a.y},tuneles:TUNELES.map(t=>({inicio:t.inicio,fin:t.fin}))},
 obstaculos:OBSTACULOS,zonasAficion:[META+1700],obtenerCurvatura:obtenerCurvaturaCircuito,obtenerPendiente:pendiente,dibujar,crearProyectorVehiculos:proyector,dibujarMinimapa
};
