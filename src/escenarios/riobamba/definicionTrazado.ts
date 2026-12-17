// Las distancias del motor se expresan en centímetros.
// Los ángulos positivos corresponden a curvas a la derecha.
export interface TramoCircuito {
  nombre: string;
  longitud: number;
  giro: number;
  inicio: number;
  fin: number;
}

const mitad = [
  { nombre: 'Recta', metros: 560, giro: 0 },
  { nombre: 'Curva a la derecha', metros: 100, giro: 45 },
  { nombre: 'Recta', metros: 340, giro: 0 },
  { nombre: 'Curva a la izquierda', metros: 90, giro: -45 },
  { nombre: 'Recta', metros: 380, giro: 0 },
  { nombre: 'Curva a la derecha', metros: 120, giro: 90 },
  { nombre: 'Recta', metros: 370, giro: 0 },
  { nombre: 'Curva a la derecha', metros: 140, giro: 90 },
];

// La segunda mitad rota 180° la primera: el trazado se cierra geométricamente.
let inicio = 0;
export const TRAMOS_RIOBAMBA: readonly TramoCircuito[] = [...mitad, ...mitad].map(t => {
  const longitud = t.metros * 100;
  const tramo: TramoCircuito = {
    nombre: t.nombre, longitud, giro: t.giro * Math.PI / 180,
    inicio, fin: inicio + longitud,
  };
  inicio += longitud;
  return tramo;
});

export const LONGITUD_RIOBAMBA = inicio; // 420000 cm

export const SECTORES_RIOBAMBA = [
  { nombre: 'Daniel León Borja', inicio: 0, fin: 140_000, color: '#62c9e8' },
  { nombre: 'Centro histórico', inicio: 140_000, fin: 280_000, color: '#ffcf65' },
  { nombre: 'Retorno a meta', inicio: 280_000, fin: LONGITUD_RIOBAMBA, color: '#a9dc88' },
] as const;
