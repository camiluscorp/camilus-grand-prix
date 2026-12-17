import type { TipoObstaculo } from '../modelos/Obstaculo';

export const OBSTACULOS = {
  maximoImpactos: 3 as number,
  segundosAviso: 3.5,
  distanciaAviso: 26000,
  velocidadMinimaImpacto: 4,
  longitudMonoplaza: 240,
  lateralMonoplaza: .16,
  // Dimensiones de colisión: semilongitud longitudinal cm; ancho lateral normalizado.
  tipos: {
    peaton: { nombre: 'Peatón', longitud: 35, ancho: .06, velocidad: .33, factor: .55, dano: 8, inicio: 1.18 },
    perro: { nombre: 'Perro', longitud: 35, ancho: .11, velocidad: .44, factor: .65, dano: 6, inicio: 1.18 },
    vaca: { nombre: 'Vaca', longitud: 65, ancho: .18, velocidad: .26, factor: .42, dano: 14, inicio: 1.32 },
    auto: { nombre: 'Auto particular', longitud: 100, ancho: .34, velocidad: .72, factor: .45, dano: 16, inicio: 2.5 },
    bus: { nombre: 'Bus Puruhá', longitud: 135, ancho: .68, velocidad: .65, factor: .32, dano: 22, inicio: 2.9 },
    bache: { nombre: 'Bache', longitud: 95, ancho: .14, velocidad: 0, factor: .74, dano: 5, inicio: 0 },
  },
};

export function nombreObstaculo(tipo: TipoObstaculo): string {
  return OBSTACULOS.tipos[tipo].nombre;
}
