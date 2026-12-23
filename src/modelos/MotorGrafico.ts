export type EstadoMotor =
  | "detenido"
  | "ejecutando"
  | "desacelerando"
  | "pausado"
  | "finalizado";

export type AccionConduccion =
  | "acelerar"
  | "frenar"
  | "izquierda"
  | "derecha";

export type ControlesConduccion = Record<
  AccionConduccion,
  boolean
>;

export interface PuntoProyectado {
  x: number;
  y: number;
  ancho: number;
  escala: number;
}

export type FasePits = "solicitado" | "aproximacion" | "entrada" | "servicio" | "salida" | "libre";
export interface EstadoPits {
  fase:FasePits;
  entradaAbsoluta:number;
  segundos:number;
  paradas:number;
}
export interface EstadoRenderizado {
  pits?:EstadoPits;
  posicion: number;
  velocidad: number;
  curvatura: number;

  posicionLateral: number;
  inclinacion: number;

  marcha: number;
  fueraPista: boolean;
  frenando: boolean;
}

export interface EstadisticasMotor {
  danos: number;
  fps: number;
  velocidad: number;
  distancia: number;

  marcha: number;
  fueraPista: boolean;
}