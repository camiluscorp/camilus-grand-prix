import {lateralMarcaParrilla} from '../../constantes/rivales';
import { dibujarTribuna, dibujarPortico } from '../riobamba/competicionVisual';
import {
  CIRCUITO_TENA as C, ELEMENTOS_TENA, enPuente,
} from './configuracion';

import { crearPerfilCarretera, posicionCircuito, obtenerSector } from './trazado';

import type { ProyectorVehiculo } from '../ContratoEscenario';
import { ANIMALES_TENA } from './fauna3D';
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
  for(let capa=0;capa<3;capa++){
    const vertices:Vertice[]=[[0,h]];
    for(let i=0;i<=35;i++){const x=ancho*i/35;vertices.push([x,h*(.65-.10*capa+.15*Math.sin(i*.39+capa+curva)+.07*Math.sin(i*1.7))]);}
    vertices.push([ancho,h]);poligono(ctx,['#aac5bc','#80a78f','#426d48'][capa]!,vertices);
  }
  ctx.fillStyle = '#628b4b';
  ctx.fillRect(0, h, ancho, alto - h);
}

function carretera(ctx: Contexto, posicion: number, perfil: PerfilCarretera, ancho: number, alto: number): void {
  const pasos = 180;
  for (let i = 0; i < pasos; i++) {
    const lejos = proyectar(i / pasos, perfil, ancho, alto);
    const cerca = proyectar((i + 1) / pasos, perfil, ancho, alto);
    const distancia = distanciaVirtual((i + .5) / pasos);
    const fase = Math.floor((posicion + distancia) / C.segmento);
    const par = modulo(fase, 2) === 0;
    const puente=enPuente(posicion+distancia);
    const sector=obtenerSector(posicion+distancia);
    ctx.fillStyle = puente ? '#4f8f94' : [0,1,2,5].includes(sector) ? '#aaa995' : '#649345';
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

// Respaldo Canvas 2D: vegetación, puentes, casas y fauna estilizados.
const fondoUrbano=Array.from({length:Math.floor(C.longitud/1600)},(_,i)=>{
 const distancia=900+i*1600,s=obtenerSector(distancia),lado=i%2?1:-1;
 return {distancia,lado,tipo:![0,1,2,5].includes(s)||i%3===0?'arbol':'casa',texto:'',detalle:''};
}).filter(e=>!enPuente(e.distancia,15)&&!ELEMENTOS_TENA.some(a=>a.lado===e.lado&&a.tipo!=='cartel'&&Math.abs(a.distancia-e.distancia)<4300));
function objetos(ctx: Contexto, posicion: number, perfil: PerfilCarretera, ancho: number, alto: number, tiempo: number, luces: number) {
  const visibles=[...fondoUrbano,...ELEMENTOS_TENA].map(elemento=>({elemento,distancia:modulo(elemento.distancia-posicion,C.longitud)})).filter(e=>e.distancia<=C.distanciaVisible).sort((a,b)=>b.distancia-a.distancia);
  for(const {elemento:e,distancia} of visibles){
    const p=proyectar(profundidad(distancia),perfil,ancho,alto), escala=p.escala**1.2;
    if(e.tipo==='portico'){dibujarPortico(ctx,p.x,p.y,p.mitad,alto*.46*escala*2,luces,'TENA AMAZON GP');continue;}
    const h=alto*.45*escala, w=h*(['playa','parque','plaza','malecon','isla','mercado'].includes(e.tipo)?2.1:.85);
    const x=p.x+e.lado*(p.mitad*1.35+w/2);
    if(x+w<0||x-w>ancho||h<2)continue;
    if(e.tipo==='cartel'){cartel(ctx,x,p.y,h*.65,e.texto??'',e.detalle);continue;}
    if(e.tipo==='tribuna'){dibujarTribuna(ctx,x,p.y,w*2,h,tiempo);continue;}
    if(e.tipo==='arbol'){vegetacion(ctx,x,p.y,h,Math.floor(e.distancia/1600)%3===0);continue;}
    if(['parque','plaza','isla','malecon','playa'].includes(e.tipo)){
      ctx.fillStyle=e.tipo==='playa'?'#d8bf87':e.tipo==='malecon'?'#c0bba8':'#7b9c40';ctx.fillRect(x-w/2,p.y-h*.23,w,h*.23);
      if(e.tipo==='playa'){ctx.fillStyle='#4a8b8c';ctx.fillRect(x-w*.5,p.y-h*.37,w,h*.16);}
      vegetacion(ctx,x-w*.32,p.y,h*.88,e.tipo==='playa'||e.tipo==='malecon');vegetacion(ctx,x+w*.32,p.y,h*.87,true);
      const nombres:Record<string,string>={parque:'PARQUE CENTRAL TENA',plaza:'PUERTO MISAHUALLÍ',isla:'PARQUE AMAZÓNICO LA ISLA',malecon:'MALECÓN DE TENA',playa:'PLAYA DE LOS MONOS'};
      cartel(ctx,x,p.y,h*.60,nombres[e.tipo]??'');continue;
    }
    sombra(ctx,x,p.y,w,h);
    const altura=e.tipo==='mercado'?h*.65:h*.53,base=e.tipo==='palafito'?altura*.13:0;
    ctx.fillStyle=['#dcbd96','#b3c4ad','#dfd4ad','#cc9f90'][Math.floor(e.distancia/1000)%4]!;
    ctx.fillRect(x-w/2,p.y-altura-base,w,altura);
    poligono(ctx,'#8a5442',[[x-w*.56,p.y-altura-base],[x,p.y-altura*1.25-base],[x+w*.56,p.y-altura-base]]);
    ctx.fillStyle='#36534d';
    for(let f=0;f<2;f++)for(let j=0;j<3;j++)ctx.fillRect(x-w*.4+j*w*.29,p.y-altura*.89-base+f*altura*.32,w*.20,altura*.16);
    if(base>0){ctx.fillStyle='#5d4839';ctx.fillRect(x-w*.32,p.y-base,w*.05,base);ctx.fillRect(x+w*.27,p.y-base,w*.05,base);}
    if(e.tipo==='mercado')cartel(ctx,x,p.y,altura*.7,'MERCADO / ARTESANÍAS');
  }
  for(const a of ANIMALES_TENA){
    const d=modulo(a.d-posicion,C.longitud);if(d>20000)continue;
    const p=proyectar(profundidad(d),perfil,ancho,alto),h=alto*.085*p.escala,x=p.x+Math.sign(a.l)*p.mitad*1.48,y=p.y-a.altura*h*.5;
    if(h<2)continue;
    const elipse=(xx:number,yy:number,rx:number,ry:number,c:string)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(xx,yy,rx,ry,0,0,2*Math.PI);ctx.fill();};
    if(a.tipo==='guacamayo'||a.tipo==='tucan'||a.tipo==='mariposa'){
      const c=a.tipo==='guacamayo'?'#eab83f':a.tipo==='tucan'?'#202d2c':'#3686e8';elipse(x,y,h*.3,h*.18,c);
      const ala=h*(.13+.05*Math.sin(tiempo*8+a.fase));elipse(x-h*.39,y,h*.36,ala,a.tipo==='guacamayo'?'#2879bc':c);elipse(x+h*.39,y,h*.36,ala,a.tipo==='guacamayo'?'#d6493c':c);
      if(a.tipo==='tucan')elipse(x+h*.37,y,h*.31,h*.1,'#f1a22e');
    }else if(a.tipo==='mono'){elipse(x,y-h*.45,h*.25,h*.41,'#6c4b34');elipse(x,y-h*.86,h*.27,h*.27,'#b78c69');}
    else {elipse(x,y-h*.32,h*.63,h*.34,a.tipo==='tapir'?'#55564c':'#9b7854');elipse(x+h*.52,y-h*.31,h*.3,h*.24,'#6f5d4b');}
  }
}

/** Dibuja el escenario completo; llamar una vez por frame, antes del monoplaza. */
export function dibujarCircuitoTena(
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
  ctx.restore();
}

/** Proyección compartida con coches rivales. La distancia cero corresponde
 * a la profundidad .78 del monoplaza local; escala 1 en ese plano. */
export function crearProyectorVehiculosTena(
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
