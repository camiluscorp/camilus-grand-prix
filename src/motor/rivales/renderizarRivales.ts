import type { EstadoRenderizado } from '../../modelos/MotorGrafico';
import type { Rival } from '../../modelos/Rival';
import type { ContratoEscenario, ProyectorVehiculo } from '../../escenarios/ContratoEscenario';
import { distanciaRelativa } from './inteligenciaArtificial';

type Contexto = CanvasRenderingContext2D;
type Vertice = readonly [number, number];

function poligono(ctx: Contexto, color: string, puntos: readonly Vertice[]): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  puntos.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
  ctx.closePath();
  ctx.fill();
}

/** Monoplaza original dibujado en coordenadas locales, visto desde atrás. */
function carro(ctx: Contexto, rival: Rival, x: number, y: number, escala: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(escala, escala);
  const color = rival.color, acento = rival.colorSecundario;

  // Sombra sobre la pista.
  ctx.fillStyle = 'rgba(12,16,19,.28)';
  ctx.beginPath();
  ctx.ellipse(0, 32, 72, 21, 0, 0, Math.PI * 2);
  ctx.fill();

  // Neumáticos, suspensión y alerón delantero.
  ctx.fillStyle = '#151820';
  ctx.fillRect(-55, -45, 25, 36);
  ctx.fillRect(30, -45, 25, 36);
  ctx.fillRect(-65, 9, 33, 47);
  ctx.fillRect(32, 9, 33, 47);
  ctx.fillStyle = '#343941';
  ctx.fillRect(-50, -39, 7, 24);
  ctx.fillRect(43, -39, 7, 24);
  ctx.fillRect(-59, 15, 8, 35);
  ctx.fillRect(51, 15, 8, 35);
  poligono(ctx, '#292d34', [[-42,-16],[-10,-38],[10,-38],[42,-16],[42,-8],[-42,-8]]);
  ctx.fillStyle = color;
  ctx.fillRect(-54, -58, 108, 10);
  ctx.fillStyle = acento;
  ctx.fillRect(-52, -61, 104, 4);

  // Carrocería y pontones.
  poligono(ctx, color, [[-9,-73],[9,-73],[15,-39],[35,-14],[39,22],
    [21,43],[-21,43],[-39,22],[-35,-14],[-15,-39]]);
  poligono(ctx, acento, [[-4,-70],[4,-70],[7,-40],[13,-14],[-13,-14],[-7,-40]]);
  poligono(ctx, '#252c37', [[-18,-17],[18,-17],[22,4],[12,20],[-12,20],[-22,4]]);
  ctx.fillStyle = '#b9c5d2';
  ctx.beginPath();
  ctx.ellipse(0,-2,10,12,0,0,Math.PI*2);
  ctx.fill();
  ctx.fillStyle = '#354453';
  ctx.fillRect(-9,-3,18,5);
  poligono(ctx, color, [[-10,16],[10,16],[16,42],[-16,42]]);

  // Alerón trasero y luz de lluvia.
  ctx.fillStyle = '#171b21';
  ctx.fillRect(-67, 34, 134, 16);
  ctx.fillStyle = color;
  ctx.fillRect(-74, 30, 148, 11);
  ctx.fillStyle = acento;
  ctx.fillRect(-69, 33, 138, 3);
  ctx.fillStyle = '#ff4747';
  ctx.fillRect(-6, 45, 12, 6);

  if (escala > .25) {
    ctx.fillStyle = acento;
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(rival.id), 0, 26);
  }
  ctx.restore();
}

export function dibujarRivales(
  ctx: Contexto, ancho: number, alto: number, jugador: EstadoRenderizado,
  rivales: readonly Rival[], escenario: ContratoEscenario,
  proyectar: ProyectorVehiculo = escenario.crearProyectorVehiculos(jugador.posicion, ancho, alto),
): void {
  const visibles = rivales
    .map(rival => ({
      rival,
      distancia: distanciaRelativa(jugador.posicion, rival.posicion, escenario.longitud),
    }))
    .filter(o => o.distancia >= 0)
    .sort((a,b) => b.distancia - a.distancia);
  for (const {rival, distancia} of visibles) {
    const punto = proyectar(distancia, rival.posicionLateral);
    if (!punto) continue;
    const escala = ancho / 1280 * 1.35 * punto.escala;
    if (escala < .025 || punto.x < -100 || punto.x > ancho + 100) continue;
    carro(ctx, rival, punto.x, punto.y, escala);
  }
}
