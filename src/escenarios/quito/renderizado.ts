import {lateralMarcaParrilla} from '../../constantes/rivales';
import { dibujarTribuna, dibujarPortico } from '../riobamba/competicionVisual';
import {
  CIRCUITO_QUITO as C, ELEMENTOS_QUITO,
} from './configuracion';

import { crearPerfilCarretera, posicionCircuito, obtenerSector } from './trazado';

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
  for(let capa=0;capa<3;capa++){
    const vertices:Vertice[]=[[0,h]];
    for(let i=0;i<=35;i++){const x=ancho*i/35;vertices.push([x,h*(.65-.10*capa+.15*Math.sin(i*.39+capa+curva)+.07*Math.sin(i*1.7))]);}
    vertices.push([ancho,h]);poligono(ctx,['#a0b5c0','#7b9d9d','#607e6e'][capa]!,vertices);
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

// Respaldo sin WebGL: siluetas y letreros propios de Quito, sin recursos de Riobamba.
const fondoUrbano=Array.from({length:Math.floor(C.longitud/2200)},(_,i)=>{
  const distancia=1000+i*2200,s=obtenerSector(distancia),lado=i%2?1:-1;
  return {distancia,lado,tipo:s>=5||(s===1&&lado<0)||i%4===0?'arbol':s>=3?'barrio':'torres',texto:'',detalle:''};
}).filter(e=>!ELEMENTOS_QUITO.some(a=>a.lado===e.lado&&a.tipo!=='cartel'&&Math.abs(a.distancia-e.distancia)<4200));
function objetos(ctx: Contexto, posicion: number, perfil: PerfilCarretera, ancho: number, alto: number, tiempo: number, luces: number) {
  const visibles=[...fondoUrbano,...ELEMENTOS_QUITO].map(elemento=>({elemento,distancia:modulo(elemento.distancia-posicion,C.longitud)})).filter(e=>e.distancia<=C.distanciaVisible).sort((a,b)=>b.distancia-a.distancia);
  for(const {elemento:e,distancia} of visibles){
    const p=proyectar(profundidad(distancia),perfil,ancho,alto), escala=p.escala**1.2;
    if(e.tipo==='portico'){dibujarPortico(ctx,p.x,p.y,p.mitad,alto*.46*escala*2,luces,'QUITO CAPITAL GP');continue;}
    const h=alto*.45*escala, w=h*(e.tipo==='recreo'?2.4:e.tipo==='carolina'||e.tipo==='metropolitano'?1.8:.75);
    const x=p.x+e.lado*(p.mitad*1.3+w/2);
    if(x+w<0||x-w>ancho||h<2)continue;
    if(e.tipo==='cartel'){cartel(ctx,x,p.y,h*.65,e.texto??'',e.detalle);continue;}
    if(e.tipo==='tribuna'){dibujarTribuna(ctx,x,p.y,w*2,h,tiempo);continue;}
    if(e.tipo==='arbol'){vegetacion(ctx,x,p.y,h,false);continue;}
    if(e.tipo==='carolina'||e.tipo==='metropolitano'){
      ctx.fillStyle='#7a9d46';ctx.fillRect(x-w/2,p.y-h*.29,w,h*.29);
      if(e.tipo==='carolina'){ctx.fillStyle='#398b9f';ctx.beginPath();ctx.ellipse(x,p.y-h*.12,w*.29,h*.08,0,0,Math.PI*2);ctx.fill();}
      vegetacion(ctx,x-w*.36,p.y,h*.72,false);vegetacion(ctx,x+w*.36,p.y,h*.8,false);
      cartel(ctx,x,p.y,h*.50,e.tipo==='carolina'?'PARQUE LA CAROLINA':'PARQUE METROPOLITANO');continue;
    }
    sombra(ctx,x,p.y,w,h);
    if(e.tipo==='ecuador'){
      ctx.fillStyle='#bdaf91';for(let i=0;i<4;i++)ctx.fillRect(x-w*.7+i*w*.1,p.y-h*.08*(i+1),w*(1.4-i*.2),h*.08);
      ctx.fillRect(x-w*.28,p.y-h*.88,w*.56,h*.57);
      ctx.fillRect(x-w*.38,p.y-h*.92,w*.76,h*.05);
      ctx.fillStyle='#747c76';ctx.beginPath();ctx.arc(x,p.y-h*1.06,h*.15,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='#e8d7a1';ctx.stroke();cartel(ctx,x,p.y,h*.55,'MITAD DEL MUNDO');continue;
    }
    const altura=e.tipo==='metro'?h*.35:e.tipo==='recreo'?h*.65:e.tipo==='barrio'?h*.53:h;
    ctx.fillStyle=e.tipo==='recreo'?'#d4d7d5':e.tipo==='metro'?'#326da0':'#b9bfc1';
    ctx.fillRect(x-w/2,p.y-altura,w,altura);
    ctx.fillStyle='#365b73';
    for(let f=0;f<5;f++)for(let j=0;j<3;j++)ctx.fillRect(x-w*.4+j*w*.29,p.y-altura*.89+f*altura*.16,w*.21,altura*.10);
    if(e.tipo==='recreo'||e.tipo==='metro')cartel(ctx,x,p.y,altura*.8,e.tipo==='recreo'?'C.C. EL RECREO':'METRO DE QUITO',e.detalle);
  }
}

/** Dibuja el escenario completo; llamar una vez por frame, antes del monoplaza. */
export function dibujarCircuitoQuito(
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
export function crearProyectorVehiculosQuito(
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
