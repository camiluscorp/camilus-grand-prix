import {lateralMarcaParrilla} from '../../constantes/rivales';
import { dibujarTribuna, dibujarPortico } from '../riobamba/competicionVisual';
import {
  CIRCUITO_GUAYAQUIL as C, ELEMENTOS_GUAYAQUIL, enPuente,
} from './configuracion';

import { crearPerfilCarretera, posicionCircuito, obtenerSector, altura, CRUCE_INFERIOR } from './trazado';

import type { ProyectorVehiculo } from '../ContratoEscenario';
import { CONDUCCION } from '../../constantes/conduccion';

type PerfilCarretera = (distancia: number) => number;
type Contexto = CanvasRenderingContext2D;
type Punto = { x: number; y: number; mitad: number; escala: number };
type Vertice = readonly [number, number];
const modulo = (valor: number, base: number) => ((valor % base) + base) % base;
const profundidad = (distancia: number) => 1 / (1 + distancia / C.distanciaCercana);
const distanciaVirtual = (escala: number) =>
  C.distanciaCercana * (1 / Math.max(escala, .001) - 1);

function proyectar(escala: number, perfil: PerfilCarretera, ancho: number, alto: number): Punto {
  return {
    escala,
    x: ancho / 2 + perfil(distanciaVirtual(escala)) * ancho,
    y: alto * (C.horizonte + escala * (1 - C.horizonte)),
    mitad: ancho * (.008 + escala ** 1.25 * .49),
  };
}

function poligono(ctx: Contexto, color: string, puntos: readonly Vertice[]): void {
  if (!puntos.length) return;
  ctx.fillStyle = color;
  ctx.beginPath();
  puntos.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.fill();
}

function banda(ctx: Contexto, lejos: Punto, cerca: Punto, izquierda: number,
  derecha: number, color: string): void {
  poligono(ctx, color, [
    [lejos.x + lejos.mitad * izquierda, lejos.y],
    [lejos.x + lejos.mitad * derecha, lejos.y],
    [cerca.x + cerca.mitad * derecha, cerca.y + 1],
    [cerca.x + cerca.mitad * izquierda, cerca.y + 1],
  ]);
}

function fondo(ctx: Contexto, curva: number, ancho: number, alto: number): void {
  const h = alto * C.horizonte;
  const cielo = ctx.createLinearGradient(0, 0, 0, h);
  cielo.addColorStop(0, '#356ba7');
  cielo.addColorStop(1, '#c4d7df');
  ctx.fillStyle = cielo;
  ctx.fillRect(0, 0, ancho, h);
  ctx.fillStyle='#8aa5b5';for(let i=0;i<32;i++){const w=ancho/30,x=i*w-(curva*ancho*.2)%w,hb=alto*(.06+.09*Math.abs(Math.sin(i*4.41)));ctx.fillRect(x,h-hb,w*.85,hb);}
  ctx.fillStyle='#8b9f71';ctx.fillRect(0,h,ancho,alto-h);
}

function carretera(ctx: Contexto, posicion: number, perfil: PerfilCarretera, ancho: number, alto: number): void {
  const pasos = 180;
  for (let i = 0; i < pasos; i++) {
    const lejos = proyectar(i / pasos, perfil, ancho, alto);
    const cerca = proyectar((i + 1) / pasos, perfil, ancho, alto);
    const distancia = distanciaVirtual((i + .5) / pasos);
    const fase = Math.floor((posicion + distancia) / C.segmento);
    const par = modulo(fase, 2) === 0;
    const puente=altura(posicion+distancia)>.1;
    const sector=obtenerSector(posicion+distancia);
    ctx.fillStyle = puente ? '#9ca7a4' : sector===3 ? '#91a6a8' : '#a9ab95';
    ctx.fillRect(0, lejos.y, ancho, cerca.y - lejos.y + 1);
    banda(ctx, lejos, cerca, -1.35, 1.35, puente?'#b2b7b4':'#c2bcb0');
    banda(ctx, lejos, cerca, -1.13, 1.13, '#d6d0c4');
    banda(ctx, lejos, cerca, -1.055, 1.055, par ? '#be3037' : '#eeede6');
    banda(ctx, lejos, cerca, -1, 1, '#343a42');
    banda(ctx, lejos, cerca, -.97, -.956, '#e5e5dc');
    banda(ctx, lejos, cerca, .956, .97, '#e5e5dc');
    if(puente){
      for(const lado of [-1,1]){banda(ctx,lejos,cerca,lado*1.37-.035,lado*1.37+.035,'#eeeeeb');if(par){ctx.fillStyle='#f3f4e8';ctx.fillRect(cerca.x+cerca.mitad*lado*1.37-2,cerca.y-alto*.07*cerca.escala,4,alto*.07*cerca.escala);}}
    }
    if (modulo(fase, 6) < 3) {
      banda(ctx, lejos, cerca, -.34, -.325, '#deded8');
      banda(ctx, lejos, cerca, .325, .34, '#deded8');
    }
    const d = posicionCircuito(posicion + distancia - C.posicionMeta);
    // La línea de meta ocupa los primeros 3 m de la vuelta.
    if (d < 300) {
      const fila = Math.floor(d / 100);
      for (let col = 0; col < 12; col++) {
        const izq = -1 + col / 6;
        banda(ctx, lejos, cerca, izq, izq + 1 / 6,
          (col + fila) % 2 === 0 ? '#f7f7f4' : '#20242a');
      }
    } else {
      const lateral=lateralMarcaParrilla(C.longitud-d);
      if(lateral!==undefined)banda(ctx,lejos,cerca,lateral-.17,lateral+.17,'#eeeeea');
    }
  }
}

function sombra(ctx: Contexto, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = 'rgba(15,22,24,.23)';
  ctx.beginPath();
  ctx.ellipse(x, y, w * .55, Math.max(1, h * .065), 0, 0, Math.PI * 2);
  ctx.fill();
}

function vegetacion(ctx: Contexto, x: number, y: number, h: number, palmera: boolean) {
  sombra(ctx, x, y, h * .5, h);
  ctx.fillStyle = '#72624c';
  ctx.fillRect(x - h * .027, y - h * .75, h * .054, h * .75);
  if (palmera) {
    for (let i = 0; i < 8; i++) {
      const a = Math.PI * 2 * i / 8;
      const dx = Math.cos(a) * h * .39;
      const dy = Math.sin(a) * h * .19;
      ctx.fillStyle = i % 2 ? '#3b6749' : '#527c45';
      ctx.beginPath();
      ctx.moveTo(x, y - h * .78);
      ctx.quadraticCurveTo(x + dx * .8, y - h * .95 + dy, x + dx, y - h * .69 + dy);
      ctx.quadraticCurveTo(x + dx * .35, y - h * .75, x, y - h * .78);
      ctx.fill();
    }
  } else {
    [[-.21,.61,.25],[.20,.65,.25],[0,.81,.27],[0,.52,.30]].forEach(([dx,dy,r], i) => {
      ctx.fillStyle = i % 2 ? '#55734a' : '#456840';
      ctx.beginPath();
      ctx.arc(x + dx*h, y - dy*h, r*h, 0, Math.PI*2);
      ctx.fill();
    });
  }
}

function cartel(ctx: Contexto, x: number, y: number, h: number, texto: string, detalle = '') {
  const w = h * 2.4;
  ctx.fillStyle = '#626a70';
  ctx.fillRect(x - h*.025, y-h, h*.05, h);
  ctx.fillStyle = '#17634e';
  ctx.fillRect(x-w/2, y-h, w, h*.38);
  ctx.strokeStyle = '#e0e6e3';
  ctx.lineWidth = Math.max(.5,h*.015);
  ctx.strokeRect(x-w/2, y-h, w, h*.38);
  if (h > 30) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold ' + Math.max(6, h*.11) + 'px sans-serif';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.fillText(texto, x, y-h*.89, w*.93);
    ctx.font = Math.max(5,h*.085) + 'px sans-serif';
    ctx.fillText(detalle,x,y-h*.72,w*.93);
  }
}

// Respaldo Canvas 2D: conserva el trazado y los hitos de la ciudad en perspectiva arcade.
const fondoUrbano=Array.from({length:Math.floor(C.longitud/2100)},(_,i)=>({distancia:900+i*2100,lado:i%2?1:-1,tipo:i%3===0?'arbol':'casa',texto:'',detalle:''})).filter(e=>!enPuente(e.distancia,15)&&!ELEMENTOS_GUAYAQUIL.some(a=>a.lado===e.lado&&a.tipo!=='cartel'&&Math.abs(a.distancia-e.distancia)<5200));
function objetos(ctx:Contexto,posicion:number,perfil:PerfilCarretera,ancho:number,alto:number,tiempo:number,luces:number){
 const visibles=[...fondoUrbano,...ELEMENTOS_GUAYAQUIL].map(elemento=>({elemento,distancia:modulo(elemento.distancia-posicion,C.longitud)})).filter(e=>e.distancia<=C.distanciaVisible).sort((a,b)=>b.distancia-a.distancia);
 for(const {elemento:e,distancia} of visibles){
  const p=proyectar(profundidad(distancia),perfil,ancho,alto),h=alto*.54*p.escala**1.17;
  if(e.tipo==='portico'){dibujarPortico(ctx,p.x,p.y,p.mitad,h*2,luces,'GUAYAQUIL EIGHT GP');continue;}
  const anchoObj=h*(['monumental','capwell','aeropuerto','malecon','parque','centenario','penas','puerto'].includes(e.tipo)?2.1:.9);
  const x=p.x+e.lado*(p.mitad*1.35+anchoObj/2);
  if(x+anchoObj<0||x-anchoObj>ancho||h<2)continue;
  if(e.tipo==='cartel'){cartel(ctx,x,p.y,h*.65,e.texto??'',e.detalle);continue;}
  if(e.tipo==='tribuna'){dibujarTribuna(ctx,x,p.y,h*2.2,h*.8,tiempo);ctx.fillStyle='#eac333';ctx.fillRect(x-h*.95,p.y-h*.2,h*1.9,h*.12);if(h>26){ctx.fillStyle='#211f1b';ctx.textAlign='center';ctx.font='bold '+Math.max(6,h*.09)+'px sans-serif';ctx.fillText('SUR OSCURA',x,p.y-h*.12);}continue;}
  if(e.tipo==='arbol'){vegetacion(ctx,x,p.y,h,true);continue;}
  if(e.tipo==='monumental'||e.tipo==='capwell'){
   const bsc=e.tipo==='monumental',w=anchoObj*1.13;ctx.fillStyle=bsc?'#d6b82c':'#255dac';ctx.fillRect(x-w/2,p.y-h*.67,w,h*.67);
   ctx.fillStyle='#b1bbc0';for(let i=0;i<4;i++)ctx.fillRect(x-w/2,p.y-h*.62+i*h*.15,w,h*.05);
   for(let i=0;i<7;i++){ctx.fillStyle=bsc?'#984638':'#d6dce1';ctx.fillRect(x-w*.47+i*w*.15,p.y-h*.64,w*.045,h*.64);}
   cartel(ctx,x,p.y,h*.55,bsc?'ESTADIO MONUMENTAL':'ESTADIO CAPWELL',bsc?'BARCELONA SC':'EMELEC');continue;
  }
  if(e.tipo==='perla'){ctx.strokeStyle='#e9eced';ctx.lineWidth=Math.max(1,h*.025);ctx.beginPath();ctx.arc(x,p.y-h*.72,h*.57,0,Math.PI*2);ctx.stroke();for(let i=0;i<16;i++){const a=i*Math.PI/8+tiempo*.036;ctx.beginPath();ctx.moveTo(x,p.y-h*.72);ctx.lineTo(x+Math.cos(a)*h*.57,p.y-h*.72+Math.sin(a)*h*.57);ctx.stroke();}cartel(ctx,x,p.y,h*.5,'LA PERLA');continue;}
  if(e.tipo==='parque'||e.tipo==='centenario'||e.tipo==='malecon'||e.tipo==='rotonda'){
   ctx.fillStyle=e.tipo==='malecon'?'#bdad8c':'#7b9b55';ctx.fillRect(x-anchoObj/2,p.y-h*.16,anchoObj,h*.16);
   vegetacion(ctx,x-anchoObj*.34,p.y,h*.85,true);vegetacion(ctx,x+anchoObj*.34,p.y,h*.85,true);
   cartel(ctx,x,p.y,h*.55,e.tipo==='parque'?'PARQUE SEMINARIO':e.tipo==='centenario'?'PARQUE CENTENARIO':e.tipo==='rotonda'?'HEMICICLO LA ROTONDA':'MALECÓN 2000');continue;
  }
  if(e.tipo==='morisca'||e.tipo==='catedral'){
   const w=h*.48;for(const l of (e.tipo==='catedral'?[-1,1]:[0])){ctx.fillStyle='#e5d9bf';ctx.fillRect(x+l*w*.7-w/2,p.y-h,w,h);poligono(ctx,'#a89768',[[x+l*w*.7-w/2,p.y-h],[x+l*w*.7,p.y-h*1.22],[x+l*w*.7+w/2,p.y-h]]);ctx.fillStyle='#3f5863';ctx.fillRect(x+l*w*.7-w*.1,p.y-h*.72,w*.2,h*.36);}cartel(ctx,x,p.y,h*.47,e.tipo==='catedral'?'CATEDRAL':'TORRE MORISCA');continue;
  }
  const w=anchoObj,altura=h*(e.tipo==='puerto'?1.2:.69);ctx.fillStyle=e.tipo==='aeropuerto'?'#42849b':['#c5c8b8','#e9d9bb','#b1c7ce','#e1a891'][Math.floor(e.distancia/1000)%4]!;ctx.fillRect(x-w/2,p.y-altura,w,altura);
  ctx.fillStyle='#365768';for(let f=0;f<4;f++)for(let j=0;j<4;j++)ctx.fillRect(x-w*.44+j*w*.23,p.y-altura*.93+f*altura*.23,w*.18,altura*.13);
  if(e.tipo==='aeropuerto'||e.tipo==='penas'||e.tipo==='puerto')cartel(ctx,x,p.y,h*.48,e.tipo==='aeropuerto'?'AEROPUERTO J. J. DE OLMEDO':e.tipo==='penas'?'LAS PEÑAS':'PUERTO SANTA ANA');
 }
}

/** Dibuja el escenario completo; llamar una vez por frame, antes del monoplaza. */
export function dibujarCircuitoGuayaquil(
  ctx: Contexto, posicion: number, curvatura: number,
  ancho = ctx.canvas.width, alto = ctx.canvas.height, tiempo = 0, luces = 0,
): void {
  const p = modulo(posicion, C.longitud);
  const curva = Math.max(-.65, Math.min(.65, curvatura));
  const perfil = crearPerfilCarretera(p, C.distanciaVisible);
  ctx.save();
  fondo(ctx, curva, ancho, alto);
  carretera(ctx, p, perfil, ancho, alto);
  objetos(ctx, p, perfil, ancho, alto, tiempo, luces);
  const alCruce=modulo(CRUCE_INFERIOR-p,C.longitud);
  if(alCruce>1200&&alCruce<22000){
    const q=proyectar(profundidad(alCruce),perfil,ancho,alto),e=q.escala,h=alto*.52*e,w=q.mitad*4;
    ctx.fillStyle='#9d9d95';ctx.fillRect(q.x-w/2,q.y-h,w,alto*.07*e);
    for(const l of [-1,1])ctx.fillRect(q.x+l*q.mitad*1.52-w*.023,q.y-h,w*.046,h);
  }
  ctx.restore();
}

/** Proyección compartida con coches rivales. La distancia cero corresponde
 * a la profundidad .78 del monoplaza local; escala 1 en ese plano. */
export function crearProyectorVehiculosGuayaquil(
  posicion: number, ancho: number, alto: number,
): ProyectorVehiculo {
  const perfil = crearPerfilCarretera(modulo(posicion, C.longitud), C.distanciaVisible);
  const profundidadJugador = CONDUCCION.profundidadMonoplaza;
  const planoJugador = distanciaVirtual(profundidadJugador);
  return (distancia, lateral) => {
    const desdeCamara = distancia + planoJugador;
    if (distancia < 0 || desdeCamara > C.distanciaVisible) return undefined;
    const p = proyectar(profundidad(desdeCamara), perfil, ancho, alto);
    return {
      x: p.x + p.mitad * lateral, y: p.y,
      escala: (p.escala / profundidadJugador) ** 1.25,
    };
  };
}
