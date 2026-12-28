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

/** Valoración arcade orientativa: trazado, longitud, obstáculos y desnivel.
 * Independiente de DIFICULTADES (que ajusta las penalizaciones de una carrera).
 */
export const CATALOGO_CIRCUITOS = [
  {id:'ambato',nivel:'Fácil'},
  {id:'riobambaUrbano',nivel:'Media'},
  {id:'yahuarcocha',nivel:'Media'},
  {id:'riobamba',nivel:'Media'},
  {id:'quito',nivel:'Difícil'},
  {id:'guayaquil',nivel:'Difícil'},
  {id:'tena',nivel:'Difícil'},
  {id:'picoPlaca',nivel:'Experto'},
] as const satisfies readonly {id:IdEscenario; nivel:'Fácil'|'Media'|'Difícil'|'Experto'}[];

export const CIRCUITO_INICIAL: IdEscenario = CATALOGO_CIRCUITOS[0].id;
let ID_ESCENARIO_ACTIVO: IdEscenario = CIRCUITO_INICIAL;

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
