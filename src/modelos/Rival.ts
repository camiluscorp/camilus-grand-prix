/** Posiciones longitudinales en cm; velocidades en km/h. */
export interface Rival {
  readonly id: number;
  readonly equipoId: import('../constantes/equipos').Equipo['id'];
  readonly nivel: import('../constantes/equipos').NivelCompetitivo;
  readonly agarre:number;
  readonly ritmo:number;
  readonly agresividad:number;
  readonly perfil:import('../constantes/perfilesPilotos').PerfilPiloto;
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
