import type { ContratoEscenario } from './ContratoEscenario';
import { escenarioRiobamba } from './riobamba';
import { escenarioQuito } from './quito';
import { escenarioTena } from './tena';
import { escenarioGuayaquil } from './guayaquil';
import { escenarioYahuarcocha } from './yahuarcocha';
import { escenarioRiobambaUrbano } from './riobambaUrbano';
import { escenarioPicoPlaca } from './picoPlaca';

import { escenarioAmbato } from './ambato';

export const ESCENARIOS = {
  riobamba: escenarioRiobamba,
  quito: escenarioQuito,
  tena: escenarioTena,
  guayaquil: escenarioGuayaquil,
  yahuarcocha: escenarioYahuarcocha,
  riobambaUrbano: escenarioRiobambaUrbano,
  picoPlaca: escenarioPicoPlaca,
  ambato: escenarioAmbato,
} as const satisfies Record<string, ContratoEscenario>;

export type IdEscenario = keyof typeof ESCENARIOS;

let ID_ESCENARIO_ACTIVO: IdEscenario = 'riobamba';

export function seleccionarEscenario(id: IdEscenario): void {
  ID_ESCENARIO_ACTIVO = id;
}

export function obtenerEscenarioActivo(): ContratoEscenario {
  return ESCENARIOS[ID_ESCENARIO_ACTIVO];
}

/** Punto de entrada para la física, independiente de la ciudad. */
export function obtenerCurvaturaCircuito(posicion: number): number {
  return obtenerEscenarioActivo().obtenerCurvatura(posicion);
}
