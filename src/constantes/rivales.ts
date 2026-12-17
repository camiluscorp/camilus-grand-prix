export const PILOTOS_RIVALES = [
  { id: 7, nombre: 'Andes Racing', color: '#1765d7', colorSecundario: '#e4ecff', velocidadMaxima: 310, aceleracion: 61, frenado: 150 },
  { id: 12, nombre: 'Cóndor GP', color: '#ffaf18', colorSecundario: '#221c14', velocidadMaxima: 298, aceleracion: 63, frenado: 155 },
  { id: 16, nombre: 'Volcán Motorsport', color: '#188359', colorSecundario: '#e6f7ef', velocidadMaxima: 304, aceleracion: 59, frenado: 160 },
  { id: 23, nombre: 'Sierra Speed', color: '#8b53d7', colorSecundario: '#f3eafc', velocidadMaxima: 286, aceleracion: 57, frenado: 145 },
  { id: 29, nombre: 'Élite Racing', color: '#d5dbe2', colorSecundario: '#303e55', velocidadMaxima: 302, aceleracion: 60, frenado: 153 },
  { id: 34, nombre: 'Pacífico GP', color: '#00b9be', colorSecundario: '#102e38', velocidadMaxima: 292, aceleracion: 58, frenado: 147 },
  { id: 51, nombre: 'Apex Ecuador', color: '#e35d25', colorSecundario: '#25252a', velocidadMaxima: 315, aceleracion: 62, frenado: 158 },
] as const;

export const IA_RIVALES = {
  carriles: [-.62, 0, .62] as const,
  distanciaSalida: 1_300,
  separacionSalida: 1_300,
  sensibilidadLateral: 1.35,
  distanciaSeguridad: 1_500,
} as const;
