/** Posiciones longitudinales en cm; velocidades en km/h. */
export interface Rival {
  readonly id: number;
  readonly nombre: string;
  readonly color: string;
  readonly colorSecundario: string;
  readonly velocidadMaxima: number;
  readonly aceleracion: number;
  readonly frenado: number;
  posicion: number;
  velocidad: number;
  posicionLateral: number;
  carrilObjetivo: number;
}
