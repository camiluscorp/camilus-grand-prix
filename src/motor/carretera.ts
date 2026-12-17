import { MOTOR } from "../constantes/motor";

import { proyectarPunto } from "./perspectiva";

import type {
  PuntoProyectado,
  EstadoRenderizado,
} from "../modelos/MotorGrafico";

export function dibujarCarretera(
  contexto: CanvasRenderingContext2D,
  ancho: number,
  alto: number,
  estado: EstadoRenderizado,
): void {

  const cantidadSegmentos =
    MOTOR.distanciaDibujo;

  for (
    let indice = 0;
    indice < cantidadSegmentos;
    indice++
  ) {

    const profundidadActual =
      indice / cantidadSegmentos;

    const profundidadSiguiente =
      (indice + 1) / cantidadSegmentos;

    const puntoActual = proyectarPunto(
      profundidadActual,
      estado.curvatura,
      ancho,
      alto,
    );

    const puntoSiguiente = proyectarPunto(
      profundidadSiguiente,
      estado.curvatura,
      ancho,
      alto,
    );

    const distanciaVirtual =
      MOTOR.longitudSegmento /
      (profundidadActual + 0.02);

    const segmento = Math.floor(
      (distanciaVirtual + estado.posicion) /
      MOTOR.longitudSegmento,
    );

    const alternar = segmento % 2 === 0;

    dibujarSegmento(
      contexto,
      ancho,
      puntoActual,
      puntoSiguiente,
      alternar,
    );
  }
}

function dibujarSegmento(
  contexto: CanvasRenderingContext2D,
  anchoPantalla: number,
  puntoActual: PuntoProyectado,
  puntoSiguiente: PuntoProyectado,
  alternar: boolean,
): void {

  const colores = MOTOR.colores;

  // Césped.

  contexto.fillStyle = alternar
    ? colores.cespedClaro
    : colores.cespedOscuro;

  contexto.fillRect(
    0,
    puntoActual.y,
    anchoPantalla,
    puntoSiguiente.y - puntoActual.y + 1,
  );

  // Bordillos.

  dibujarTrapecio(
    contexto,
    puntoActual,
    puntoSiguiente,
    1.06,
    alternar
      ? colores.bordilloRojo
      : colores.bordilloBlanco,
  );

  // Asfalto.

  dibujarTrapecio(
    contexto,
    puntoActual,
    puntoSiguiente,
    1,
    alternar
      ? colores.carreteraClara
      : colores.carreteraOscura,
  );

  // Líneas laterales.

  dibujarLinea(
    contexto,
    puntoActual,
    puntoSiguiente,
    -0.96,
    0.008,
    colores.lineaCarril,
  );

  dibujarLinea(
    contexto,
    puntoActual,
    puntoSiguiente,
    0.96,
    0.008,
    colores.lineaCarril,
  );

  // Líneas centrales discontinuas.

  if (alternar) {

    dibujarLinea(
      contexto,
      puntoActual,
      puntoSiguiente,
      -0.33,
      0.006,
      colores.lineaCarril,
    );

    dibujarLinea(
      contexto,
      puntoActual,
      puntoSiguiente,
      0.33,
      0.006,
      colores.lineaCarril,
    );
  }
}

function dibujarTrapecio(
  contexto: CanvasRenderingContext2D,
  actual: PuntoProyectado,
  siguiente: PuntoProyectado,
  multiplicador: number,
  color: string,
): void {

  const anchoActual =
    actual.ancho * multiplicador;

  const anchoSiguiente =
    siguiente.ancho * multiplicador;

  contexto.fillStyle = color;

  contexto.beginPath();

  contexto.moveTo(
    actual.x - anchoActual,
    actual.y,
  );

  contexto.lineTo(
    actual.x + anchoActual,
    actual.y,
  );

  contexto.lineTo(
    siguiente.x + anchoSiguiente,
    siguiente.y + 1,
  );

  contexto.lineTo(
    siguiente.x - anchoSiguiente,
    siguiente.y + 1,
  );

  contexto.closePath();
  contexto.fill();
}

function dibujarLinea(
  contexto: CanvasRenderingContext2D,
  actual: PuntoProyectado,
  siguiente: PuntoProyectado,
  desplazamiento: number,
  grosor: number,
  color: string,
): void {

  const centroActual =
    actual.x +
    actual.ancho * desplazamiento;

  const centroSiguiente =
    siguiente.x +
    siguiente.ancho * desplazamiento;

  const grosorActual =
    actual.ancho * grosor;

  const grosorSiguiente =
    siguiente.ancho * grosor;

  contexto.fillStyle = color;

  contexto.beginPath();

  contexto.moveTo(
    centroActual - grosorActual,
    actual.y,
  );

  contexto.lineTo(
    centroActual + grosorActual,
    actual.y,
  );

  contexto.lineTo(
    centroSiguiente + grosorSiguiente,
    siguiente.y + 1,
  );

  contexto.lineTo(
    centroSiguiente - grosorSiguiente,
    siguiente.y + 1,
  );

  contexto.closePath();
  contexto.fill();
}