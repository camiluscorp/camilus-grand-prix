import { CARRERA } from '../../constantes/carrera';

export interface SenalSalida {
  luces: number;
  visible: boolean;
  salida: boolean;
  iniciada: boolean;
}

export function obtenerSenalSalida(
  tiempoPreparacion: number, tiempoActivo: number, iniciada: boolean,
): SenalSalida {
  const salida = tiempoPreparacion >= CARRERA.segundosSalida;
  return {
    luces: iniciada && !salida
      ? Math.min(5, 1 + Math.floor(tiempoPreparacion * 5 / CARRERA.segundosSalida))
      : 0,
    visible: !salida || tiempoActivo - CARRERA.segundosSalida < 2,
    salida,
    iniciada,
  };
}

/** HUD compartido por Canvas 2D y Three.js. El minimapa permanece a su derecha. */
export function dibujarSemaforoSalida(
  ctx: CanvasRenderingContext2D, ancho: number, alto: number, senal: SenalSalida,
): void {
  if (!senal.visible) return;
  const escala = Math.min(ancho / 1280, alto / 720);
  const w = 190, h = 85;
  ctx.save();
  ctx.translate(ancho - (214 + 16 + 10 + w) * escala, 16 * escala);
  ctx.scale(escala, escala);
  ctx.fillStyle = 'rgba(12,19,24,.92)';
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, 7);
  ctx.fill();
  ctx.strokeStyle = '#627682';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#e6edf2';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('SEMÁFORO DE SALIDA', w / 2, 15);
  for (let i = 0; i < 5; i++) {
    const x = 25 + 35 * i, activa = i < senal.luces;
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#090e15';
    ctx.beginPath();
    ctx.roundRect(x - 14, 26, 28, 35, 4);
    ctx.fill();
    for (const y of [36, 51]) {
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fillStyle = activa ? '#ff343f' : '#4b2429';
      ctx.shadowColor = activa ? '#ff283c' : 'transparent';
      ctx.shadowBlur = activa ? 7 : 0;
      ctx.fill();
    }
  }
  ctx.shadowBlur = 0;
  ctx.fillStyle = senal.salida ? '#68f1a0' : '#d1dbe4';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(senal.salida ? '¡SALIDA!' : senal.iniciada ? 'ESPERA LAS LUCES' : 'EN PARRILLA', w / 2, 73);
  ctx.restore();
}
