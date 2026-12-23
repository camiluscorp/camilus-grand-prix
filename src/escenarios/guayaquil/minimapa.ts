import { SECTORES_GUAYAQUIL, LONGITUD_GUAYAQUIL, CRUCE_SUPERIOR } from './trazado';
import { obtenerSector, posicionCircuito, PUNTOS_MAPA, puntoMapa } from './trazado';

import { CIRCUITO_GUAYAQUIL } from './configuracion';
import type { MarcadorCircuito } from '../ContratoEscenario';

const minX = Math.min(...PUNTOS_MAPA.map(p => p.x));
const maxX = Math.max(...PUNTOS_MAPA.map(p => p.x));
const minY = Math.min(...PUNTOS_MAPA.map(p => p.y));
const maxY = Math.max(...PUNTOS_MAPA.map(p => p.y));

export function dibujarMinimapaGuayaquil(
  ctx: CanvasRenderingContext2D, posicion: number, ancho: number, alto: number,
  marcadores: readonly MarcadorCircuito[] = [],
): void {
  const escalaUI = Math.min(ancho / 1280, alto / 720);
  if (escalaUI < .35) return;
  const w = 214, h = 150;
  const sector = obtenerSector(posicion);
  const datos = SECTORES_GUAYAQUIL[sector] ?? SECTORES_GUAYAQUIL[0];
  ctx.save();
  ctx.translate(ancho - (w + 16) * escalaUI, 16 * escalaUI);
  ctx.scale(escalaUI, escalaUI);
  ctx.fillStyle = 'rgba(12,19,24,.88)';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#627682';
  ctx.lineWidth = 1;
  ctx.strokeRect(.5, .5, w - 1, h - 1);

  ctx.font = 'bold 12px sans-serif';
  ctx.fillStyle = '#f4f5f5';
  ctx.textBaseline = 'top';
  ctx.fillText('GUAYAQUIL EIGHT GP', 10, 9);
  ctx.font = '11px sans-serif';
  ctx.fillStyle = datos.color;
  ctx.fillText('S' + (sector + 1) + ' · ' + datos.nombre, 10, 27);

  const mapaW = w - 24, mapaH = 83;
  const k = Math.min(mapaW / (maxX - minX), mapaH / (maxY - minY));
  const ox = (w - (maxX - minX) * k) / 2;
  const oy = 43 + (mapaH - (maxY - minY) * k) / 2;
  const X = (x: number) => ox + (x - minX) * k;
  const Y = (y: number) => oy + (y - minY) * k;
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  for (let i = 1; i < PUNTOS_MAPA.length; i++) {
    const a = PUNTOS_MAPA[i - 1]!, b = PUNTOS_MAPA[i]!;
    const s = obtenerSector((a.distancia + b.distancia) / 2);
    ctx.strokeStyle = SECTORES_GUAYAQUIL[s]?.color ?? '#dce3e6';
    ctx.beginPath();
    ctx.moveTo(X(a.x), Y(a.y));
    ctx.lineTo(X(b.x), Y(b.y));
    ctx.stroke();
  }
  const pasos=PUNTOS_MAPA.filter(p=>Math.abs(p.distancia-CRUCE_SUPERIOR)<12500);
  for(const [color,grosor] of [['#0b1421',7],['#bfc3ff',3.6]] as const){
   ctx.beginPath();ctx.lineWidth=grosor;ctx.strokeStyle=color;pasos.forEach((p,i)=>i?ctx.lineTo(X(p.x),Y(p.y)):ctx.moveTo(X(p.x),Y(p.y)));ctx.stroke();
  }
  const meta = puntoMapa(CIRCUITO_GUAYAQUIL.posicionMeta);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(X(meta.x), Y(meta.y) - 5);
  ctx.lineTo(X(meta.x), Y(meta.y) + 5);
  ctx.stroke();
  for (const marcador of marcadores) {
    const punto = puntoMapa(marcador.posicion);
    ctx.fillStyle = marcador.color;
    ctx.strokeStyle = '#101820';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(X(punto.x), Y(punto.y), 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  const actual = puntoMapa(posicion);
  ctx.fillStyle = '#ff414d';
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(X(actual.x), Y(actual.y), 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const metros = posicion < CIRCUITO_GUAYAQUIL.posicionMeta ? 0 : posicionCircuito(posicion - CIRCUITO_GUAYAQUIL.posicionMeta) / 100;
  ctx.font = '11px monospace';
  ctx.fillStyle = '#dce3e6';
  ctx.fillText((metros / 1000).toFixed(2) + ' / ' +
    (LONGITUD_GUAYAQUIL / 100_000).toFixed(2) + ' km', 10, 131);
  ctx.restore();
}
