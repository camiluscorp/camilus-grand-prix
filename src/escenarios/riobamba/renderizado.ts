import {lateralMarcaParrilla} from '../../constantes/rivales';
import { dibujarTribuna, dibujarPortico } from './competicionVisual';
import {
  CIRCUITO_RIOBAMBA as C, ELEMENTOS_RIOBAMBA,
} from './configuracion';
import { DIMENSIONES_URBANAS, dibujarArquitectura } from './arquitectura';
import { obtenerImagenRiobamba, precargarRecursosRiobamba } from './recursos';

import { crearPerfilCarretera, posicionCircuito } from './trazado';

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
  const im = obtenerImagenRiobamba('chimborazo');
  if (im) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, ancho, h);
    ctx.clip();
    const extra = ancho * .10;
    const desplazamiento = Math.max(-extra, Math.min(extra, curva * ancho * .14));
    ctx.drawImage(im, -extra + desplazamiento, -h * .42, ancho + extra * 2, h * 1.42);
    ctx.restore();
  } else {
    poligono(ctx, '#667b92', [[0,h],[ancho*.28,h*.49],[ancho*.51,h*.19],
      [ancho*.73,h*.56],[ancho,h*.70],[ancho,h]]);
    poligono(ctx, '#f3f4f0', [[ancho*.39,h*.34],[ancho*.51,h*.19],
      [ancho*.60,h*.42],[ancho*.52,h*.34],[ancho*.47,h*.40]]);
  }
  ctx.fillStyle = '#8a8d78';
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
    ctx.fillStyle = '#a8a79c';
    ctx.fillRect(0, lejos.y, ancho, cerca.y - lejos.y + 1);
    banda(ctx, lejos, cerca, -1.35, 1.35, '#c2bcb0');
    banda(ctx, lejos, cerca, -1.13, 1.13, '#d6d0c4');
    banda(ctx, lejos, cerca, -1.055, 1.055, par ? '#be3037' : '#eeede6');
    banda(ctx, lejos, cerca, -1, 1, '#343a42');
    banda(ctx, lejos, cerca, -.97, -.956, '#e5e5dc');
    banda(ctx, lejos, cerca, .956, .97, '#e5e5dc');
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

function farol(ctx: Contexto, x: number, y: number, h: number) {
  ctx.strokeStyle = '#343e42';
  ctx.lineWidth = Math.max(.5, h * .025);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - h);
  ctx.lineTo(x + h * .18, y - h);
  ctx.stroke();
  ctx.fillStyle = '#e4dbba';
  ctx.fillRect(x + h*.15, y - h, h*.12, h*.07);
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

function objetos(ctx: Contexto, posicion: number, perfil: PerfilCarretera, ancho: number, alto: number, tiempo: number, luces: number) {
  const visibles = ELEMENTOS_RIOBAMBA.map(elemento => ({
    elemento, distancia: modulo(elemento.distancia - posicion, C.longitud),
  })).filter(o => o.distancia <= C.distanciaVisible).sort((a,b) => b.distancia-a.distancia);
  for (const {elemento, distancia} of visibles) {
    const p = proyectar(profundidad(distancia), perfil, ancho, alto);
    const escala = p.escala ** 1.2;
    if(elemento.tipo === 'portico') { dibujarPortico(ctx,p.x,p.y,p.mitad,alto*.46*escala*2,luces); continue; }
    const t = elemento.tipo === 'tribuna' ? [.42, 2.6] : DIMENSIONES_URBANAS[elemento.tipo];
    const h = alto * (t?.[0] ?? .24) * escala * 2;
    const w = t ? h*t[1] : h * (elemento.tipo === 'cartel' ? 2.4 : .6);
    const x = p.x + elemento.lado * (p.mitad * 1.20 + w/2);
    if (x + w/2 < 0 || x - w/2 > ancho || h < 2) continue;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (C.distanciaVisible-distancia)/3000);
    if (elemento.tipo === 'tribuna') {
      dibujarTribuna(ctx,x,p.y,w,h,tiempo);
    } else if (t) {
      sombra(ctx,x,p.y,w,h);
      dibujarArquitectura(ctx,elemento.tipo,x,p.y,w,h,elemento.lado,Math.floor(elemento.distancia/1000));
    } else if (elemento.tipo === 'cartel') {
      cartel(ctx,x,p.y,h,elemento.texto ?? '', elemento.detalle);
    } else if (elemento.tipo === 'farol') {
      farol(ctx,x,p.y,h);
    } else {
      vegetacion(ctx,x,p.y,h,elemento.tipo === 'palmera');
    }
    ctx.restore();
  }
}

/** Dibuja el escenario completo; llamar una vez por frame, antes del monoplaza. */
export function dibujarCircuitoRiobamba(
  ctx: Contexto, posicion: number, curvatura: number,
  ancho = ctx.canvas.width, alto = ctx.canvas.height, tiempo = 0, luces = 0,
): void {
  precargarRecursosRiobamba();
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
export function crearProyectorVehiculosRiobamba(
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
