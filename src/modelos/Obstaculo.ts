/** Unidades de la simulación: distancia longitudinal en cm, lateral en fracciones de 7 m. */
export type TipoObstaculo = 'peaton' | 'perro' | 'vaca' | 'auto' | 'bus' | 'bache';
export interface PuntoObstaculo {
  id: string;
  tipo: TipoObstaculo;
  distancia: number;
  lado: -1 | 1;
  carril?: number;
  /** Vueltas numeradas desde 1; omitir para repetir en todas. */
  vueltas?: readonly number[];
}
export interface Obstaculo {
  id: string;
  tipo: TipoObstaculo;
  posicion: number;
  lateral: number;
  desde: number;
  lado: -1 | 1;
  iniciado: boolean;
  retirado: boolean;
  impactado: boolean;
  tiempo: number;
}
export interface PenalizacionesCarrera {
  impactos: number;
  restantes: number;
  ultimo: TipoObstaculo | null;
  aviso: number;
  peligro: TipoObstaculo | null;
  distanciaPeligro: number | null;
}
