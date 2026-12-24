import { CONDUCCION } from "../constantes/conduccion";
import { obtenerCurvaturaCircuito, obtenerEscenarioActivo } from "../escenarios/escenarioActivo";

import type {
  ControlesConduccion,
  EstadoRenderizado,
} from "../modelos/MotorGrafico";

function limitar(
  valor: number,
  minimo: number,
  maximo: number,
): number {
  return Math.max(
    minimo,
    Math.min(maximo, valor),
  );
}

export function calcularMarcha(
  velocidad: number,
): number {

  if (velocidad <= 0) {
    return 1;
  }

  const indice =
    CONDUCCION.marchas.findIndex(
      (limite) => velocidad <= limite,
    );

  return indice === -1
    ? CONDUCCION.marchas.length
    : indice + 1;
}

export function actualizarFisica(
  estado: EstadoRenderizado,
  controles: ControlesConduccion,
  delta: number,
): void {

  // 1. Aceleración y frenado.

  if (controles.frenar) {

    estado.velocidad -=
      CONDUCCION.frenado * delta;

  } else if (controles.acelerar) {

    const resistencia =
      1 -
      (estado.velocidad /
        CONDUCCION.velocidadMaxima) * 0.7;

    estado.velocidad +=
      CONDUCCION.aceleracion *
      resistencia *
      delta;

  } else {

    estado.velocidad -=
      CONDUCCION.desaceleracion * delta;
  }

  const pendiente = obtenerEscenarioActivo().obtenerPendiente?.(estado.posicion) ?? 0;
  if (estado.velocidad > 0) estado.velocidad -= 22 * pendiente * delta;

  estado.velocidad = limitar(
    estado.velocidad,
    0,
    CONDUCCION.velocidadMaxima,
  );

  // 2. Dirección del monoplaza.

  const direccion =
    Number(controles.derecha) -
    Number(controles.izquierda);

  const proporcionVelocidad =
    estado.velocidad /
    CONDUCCION.velocidadMaxima;

  const factorDireccion =
    proporcionVelocidad *
    (1.3 - proporcionVelocidad * 0.5);

  estado.posicionLateral +=
    direccion *
    CONDUCCION.sensibilidadDireccion *
    factorDireccion *
    delta;

  // 3. Efecto de las curvas.

  estado.posicionLateral -=
    estado.curvatura *
    CONDUCCION.fuerzaCentrifuga *
    (1 - Math.min(.52, Math.abs(obtenerEscenarioActivo().obtenerPeralte?.(estado.posicion) ?? 0)*2.1)) *
    Math.pow(proporcionVelocidad, 2) *
    delta;

  estado.posicionLateral = limitar(
    estado.posicionLateral,
    -CONDUCCION.limiteDesplazamiento,
    CONDUCCION.limiteDesplazamiento,
  );

  // 4. Detectar si salimos del asfalto.

  estado.fueraPista =
    Math.abs(estado.posicionLateral) >
    CONDUCCION.limitePista;

  // 5. Reducir velocidad fuera de pista.

  if (
    estado.fueraPista &&
    estado.velocidad >
      CONDUCCION.velocidadMaximaFueraPista
  ) {

    estado.velocidad = Math.max(
      CONDUCCION.velocidadMaximaFueraPista,
      estado.velocidad -
        CONDUCCION.desaceleracionFueraPista *
        delta,
    );
  }

  // 6. Inclinación visual al girar.

  const inclinacionObjetivo =
    direccion * 0.12 *
    Math.min(1, proporcionVelocidad * 3);

  estado.inclinacion +=
    (inclinacionObjetivo -
      estado.inclinacion) *
    Math.min(1, delta * 8);

  // 7. Calcular marcha automática.

  estado.marcha =
    calcularMarcha(estado.velocidad);

  estado.frenando =
    controles.frenar &&
    estado.velocidad > 0;

  // 8. Distancia recorrida en centímetros.

  estado.posicion +=
    (estado.velocidad / 3.6) *
    delta *
    100;

  // 9. Curvatura del escenario activo.

  estado.curvatura = obtenerCurvaturaCircuito(
    estado.posicion
  );
}