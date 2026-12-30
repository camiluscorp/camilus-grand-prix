import type {PerfilPiloto} from '../constantes/perfilesPilotos';

export interface FilaClasificacion {
  id: number;
  nombre: string;
  perfil:PerfilPiloto;
  equipoId: string;
  colorSecundario: string;
  color: string;
  puesto: number;
  jugador: boolean;
  vueltas: number;
  mejorVuelta: number | null;
  ultimaVuelta: number | null;
  tiempoFinal: number | null;
  diferenciaMetros: number;
}

export interface EstadisticasCarrera {
  tiempo: number;
  tiempoVuelta: number | null;
  vueltasTotales: number;
  vueltasCompletadas: number;
  vueltaActual: number;
  puesto: number;
  participantes: number;
  mejorVuelta: number | null;
  /** Fecha real del cruce de meta que marcó la mejor vuelta del jugador. */
  mejorVueltaFecha: number | null;
  ultimaVuelta: number | null;
  finalizada: boolean;
  descalificada: boolean;
  clasificacion: FilaClasificacion[];
}
