import type { ContratoEscenario } from './ContratoEscenario';
import { escenarioRiobamba } from './riobamba';

export const ESCENARIOS = {
  riobamba: escenarioRiobamba,
} as const satisfies Record<string, ContratoEscenario>;

export type IdEscenario = keyof typeof ESCENARIOS;

// Cuando existan más circuitos se podrá seleccionar el ID al comenzar una partida.
const ID_ESCENARIO_ACTIVO: IdEscenario = 'riobamba';

export function obtenerEscenarioActivo(): ContratoEscenario {
  return ESCENARIOS[ID_ESCENARIO_ACTIVO];
}

/** Punto de entrada para la física, independiente de la ciudad. */
export function obtenerCurvaturaCircuito(posicion: number): number {
  return obtenerEscenarioActivo().obtenerCurvatura(posicion);
}
