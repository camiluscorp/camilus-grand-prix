import type { ContratoEscenario } from '../escenarios/ContratoEscenario';

export const COMODINES = { cantidad: 3, recuperacion: 50 };

/** Las pistas oficiales solo permiten reparaciones en pits. */
export function cantidadComodines(escenario: Pick<ContratoEscenario, 'oficial'>): number {
  return escenario.oficial ? 0 : COMODINES.cantidad;
}
