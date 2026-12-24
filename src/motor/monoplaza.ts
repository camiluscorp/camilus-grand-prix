import {CARRERA} from '../constantes/carrera';
import { CONDUCCION } from "../constantes/conduccion";

import type { ProyeccionVehiculo } from "../escenarios/ContratoEscenario";
import { obtenerEscenarioActivo } from "../escenarios/escenarioActivo";

import type {
  EstadoRenderizado,
} from "../modelos/MotorGrafico";

type Punto = [number, number];

function dibujarPoligono(
  contexto: CanvasRenderingContext2D,
  puntos: Punto[],
  color: string,
): void {

  contexto.fillStyle = color;

  contexto.beginPath();

  puntos.forEach(([x, y], indice) => {

    if (indice === 0) {
      contexto.moveTo(x, y);
    } else {
      contexto.lineTo(x, y);
    }
  });

  contexto.closePath();
  contexto.fill();
}

export function dibujarMonoplaza(
  contexto: CanvasRenderingContext2D,
  anchoPantalla: number,
  altoPantalla: number,
  estado: EstadoRenderizado,
  proyeccion?: ProyeccionVehiculo,
): void {

  const colores = CONDUCCION.colores;

  const punto = proyeccion ?? obtenerEscenarioActivo()
    .crearProyectorVehiculos(estado.posicion, anchoPantalla, altoPantalla)(0, estado.posicionLateral);

  if (!punto) return;
  const { x, y } = punto;
  const escala = anchoPantalla / 1280 * 1.35 * punto.escala;

  contexto.save();

  contexto.translate(x, y);

  contexto.scale(escala, escala);

  contexto.rotate(estado.inclinacion);

  // Sombra.

  contexto.fillStyle =
    "rgba(0, 0, 0, 0.35)";

  contexto.beginPath();

  contexto.ellipse(
    0, 40, 83, 15, 0,
    0, Math.PI * 2,
  );

  contexto.fill();

  // Neumáticos delanteros.

  contexto.fillStyle = colores.neumaticos;

  contexto.fillRect(-54, -54, 24, 35);
  contexto.fillRect(30, -54, 24, 35);

  // Suspensión delantera.

  contexto.strokeStyle = "#475569";
  contexto.lineWidth = 5;

  contexto.beginPath();

  contexto.moveTo(-42, -34);
  contexto.lineTo(0, -24);
  contexto.lineTo(42, -34);

  contexto.stroke();

  // Alerón delantero.

  dibujarPoligono(
    contexto,
    [
      [-58, -65],
      [-20, -59],
      [20, -59],
      [58, -65],
      [58, -56],
      [20, -48],
      [-20, -48],
      [-58, -56],
    ],
    colores.alerones,
  );

  // Carrocería principal.

  dibujarPoligono(
    contexto,
    [
      [-7, -73],
      [7, -73],
      [13, -40],
      [30, -14],
      [43, 7],
      [32, 44],
      [-32, 44],
      [-43, 7],
      [-30, -14],
      [-13, -40],
    ],
    colores.carroceria,
  );

  // Laterales de la carrocería.

  dibujarPoligono(
    contexto,
    [
      [-15, -25],
      [-38, -8],
      [-46, 22],
      [-27, 37],
      [-13, 8],
    ],
    colores.carroceriaOscura,
  );

  dibujarPoligono(
    contexto,
    [
      [15, -25],
      [38, -8],
      [46, 22],
      [27, 37],
      [13, 8],
    ],
    colores.carroceriaOscura,
  );

  // Detalle blanco en el morro.

  contexto.fillStyle = colores.detalles;

  contexto.fillRect(-3, -68, 6, 27);

  // Cabina del piloto.

  contexto.fillStyle = colores.cabina;

  contexto.beginPath();

  contexto.ellipse(
    0, -14, 14, 21,
    0, 0, Math.PI * 2,
  );

  contexto.fill();

  // Casco.

  contexto.fillStyle = "#F1F5F9";

  contexto.beginPath();

  contexto.arc(
    0, -20, 9,
    0, Math.PI * 2,
  );

  contexto.fill();

  contexto.fillStyle = "#334155";
  contexto.fillRect(-7, -21, 14, 4);

  // Cubierta del motor.

  dibujarPoligono(
    contexto,
    [
      [-9, 0],
      [9, 0],
      [17, 35],
      [-17, 35],
    ],
    colores.carroceriaClara,
  );

  // Neumáticos traseros.

  contexto.fillStyle = colores.neumaticos;

  contexto.fillRect(-67, 12, 31, 46);
  contexto.fillRect(36, 12, 31, 46);

  // Detalles de neumáticos.

  contexto.fillStyle = "#374151";

  contexto.fillRect(-62, 17, 4, 36);
  contexto.fillRect(58, 17, 4, 36);

  // Soportes del alerón trasero.

  contexto.fillStyle = "#1F2937";

  contexto.fillRect(-25, 19, 8, 29);
  contexto.fillRect(17, 19, 8, 29);

  // Alerón trasero.

  contexto.fillStyle = colores.alerones;

  contexto.fillRect(-73, 7, 146, 12);

  contexto.fillStyle =
    colores.carroceriaClara;

  contexto.fillRect(-69, 3, 138, 5);

  // Extremos del alerón.

  contexto.fillStyle = "#991B1B";

  contexto.fillRect(-74, 2, 7, 27);
  contexto.fillRect(67, 2, 7, 27);

  // Inscripción del equipo.

  contexto.fillStyle = "#FFFFFF";

  contexto.font = "bold 9px Arial";

  contexto.textAlign = "center";

  contexto.fillText(
    "#"+CARRERA.jugador.id,
    0,
    16,
  );

  // Difusor trasero.

  contexto.fillStyle = "#1F2937";

  contexto.fillRect(-31, 44, 62, 12);

  // Luz trasera.

  contexto.fillStyle = estado.frenando
    ? "#FF3333"
    : "#7F1D1D";

  if (estado.frenando) {

    contexto.shadowColor = "#FF3333";
    contexto.shadowBlur = 12;
  }

  contexto.fillRect(-5, 44, 10, 7);

  contexto.shadowBlur = 0;

  contexto.restore();
}