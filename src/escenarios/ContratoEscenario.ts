import type { PuntoObstaculo } from '../modelos/Obstaculo';
export interface ProyeccionVehiculo { x: number; y: number; escala: number }
export type ProyectorVehiculo = (distancia: number, lateral: number) => ProyeccionVehiculo | undefined;
export interface MarcadorCircuito { posicion: number; color: string }

export interface PuntoVistaCircuito { x: number; y: number; distancia: number }
export interface SectorVistaCircuito { nombre: string; inicio: number; fin: number; color: string }
export interface VistaCircuito {
  ubicacion: string;
  tipo: string;
  puntos: readonly PuntoVistaCircuito[];
  sectores: readonly SectorVistaCircuito[];
  meta: PuntoVistaCircuito;
  direccionMeta: { x: number; y: number };
}

/** API común de los circuitos. Distancias longitudinales expresadas en cm. */
export interface ContratoEscenario {
  readonly id: string;
  readonly nombre: string;
  readonly longitud: number;
  readonly posicionMeta: number;
  readonly vistaCircuito: VistaCircuito;
  readonly obstaculos?: readonly PuntoObstaculo[];

  obtenerCurvatura(posicion: number): number;

  dibujar(
    contexto: CanvasRenderingContext2D,
    posicion: number,
    curvatura: number,
    ancho: number,
    alto: number,
    tiempo?: number,
    luces?: number,
  ): void;

  crearProyectorVehiculos(posicion: number, ancho: number, alto: number): ProyectorVehiculo;

  dibujarMinimapa(
    contexto: CanvasRenderingContext2D,
    posicion: number,
    ancho: number,
    alto: number,
    marcadores?: readonly MarcadorCircuito[],
  ): void;
}
