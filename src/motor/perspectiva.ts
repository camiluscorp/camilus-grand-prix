import { MOTOR } from "../constantes/motor";

import type {
  PuntoProyectado,
} from "../modelos/MotorGrafico";

export function proyectarPunto(
  profundidad: number,
  curvatura: number,
  anchoPantalla: number,
  altoPantalla: number,
): PuntoProyectado {

  const escala = Math.max(
    0,
    Math.min(1, profundidad),
  );

  const horizonte =
    altoPantalla * MOTOR.horizonte;

  const y =
    horizonte +
    escala * (altoPantalla - horizonte);

  const ancho =
    anchoPantalla *
    (0.008 + Math.pow(escala, 1.25) * 0.49);

  const desplazamiento =
    curvatura *
    anchoPantalla *
    Math.pow(1 - escala, 2);

  const x =
    anchoPantalla / 2 + desplazamiento;

  return {
    x,
    y,
    ancho,
    escala,
  };
}