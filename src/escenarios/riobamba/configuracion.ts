import { LONGITUD_RIOBAMBA } from './definicionTrazado';

export const CIRCUITO_RIOBAMBA = {
  nombre: 'Riobamba Street GP',
  posicionMeta: 12_000, // dentro de la recta principal
  longitud: LONGITUD_RIOBAMBA, // centímetros
  horizonte: 0.42,
  distanciaCercana: 1_800,
  distanciaVisible: 36_000,
  segmento: 200,
} as const;

export type RecursoRiobamba =
  | 'chimborazo' | 'catedral' | 'colegio' | 'estacion'
  | 'monumento' | 'fachada' | 'parque' | 'avenida';

export type ObjetoRiobamba =
  | 'catedral' | 'colegio' | 'estacion' | 'monumento'
  | 'fachada' | 'avenida' | 'parque' | 'palmera' | 'arbol' | 'farol'
  | 'tribuna' | 'portico' | 'cartel' | 'parqueMaldonado' | 'parqueSucre' | 'parqueGuayaquil' | 'estadio';

export interface ElementoRiobamba {
  distancia: number;
  lado: -1 | 1;
  tipo: ObjetoRiobamba;
  texto?: string;
  detalle?: string;
}

const elementos: ElementoRiobamba[] = [];

// Distribución ficticia de elementos por distancia.
for (let d = 1500; d < CIRCUITO_RIOBAMBA.longitud; d += 1600) {
  const i = Math.floor(d / 1600);
  for (const lado of [-1, 1] as const) {
    elementos.push({ distancia: d, lado, tipo: i % 5 === 0 ? 'avenida' : 'fachada' });
    if (i % 3 === 0) elementos.push({ distancia: d + 650, lado, tipo: 'arbol' });
    if (i % 4 === 0) elementos.push({ distancia: d + 950, lado, tipo: 'farol' });
  }
}
elementos.push(
  { distancia: 5_000, lado: 1, tipo: 'cartel', texto: 'AV. DANIEL LEÓN BORJA', detalle: 'RECTA PRINCIPAL' },
  { distancia: 12_000, lado: 1, tipo: 'portico' },
  { distancia: 12_000, lado: -1, tipo: 'tribuna' },
  { distancia: 16_000, lado: -1, tipo: 'tribuna' },
  { distancia: 76_000, lado: -1, tipo: 'cartel', texto: 'ESTACIÓN DEL FERROCARRIL', detalle: 'A 60 m →' },
  { distancia: 135_000, lado: 1, tipo: 'cartel', texto: 'CENTRO HISTÓRICO', detalle: 'CATEDRAL / PARQUE MALDONADO' },
  { distancia: 240_000, lado: -1, tipo: 'cartel', texto: 'PARQUE SUCRE', detalle: 'COLEGIO MALDONADO →' },
  { distancia: 340_000, lado: -1, tipo: 'cartel', texto: 'PARQUE GUAYAQUIL', detalle: 'ESTADIO OLÍMPICO →' },
  { distancia: 405_000, lado: 1, tipo: 'cartel', texto: 'AV. DANIEL LEÓN BORJA', detalle: 'META ↑' },
  { distancia: 82_000, lado: 1, tipo: 'estacion' },
  { distancia: 145_000, lado: 1, tipo: 'cartel', texto: 'CENTRO HISTÓRICO' },
  { distancia: 152_000, lado: -1, tipo: 'catedral' },
  { distancia: 152_000, lado: 1, tipo: 'parqueMaldonado' },
  { distancia: 250_000, lado: 1, tipo: 'colegio' },
  { distancia: 250_000, lado: -1, tipo: 'parqueSucre' },
  { distancia: 350_000, lado: -1, tipo: 'parqueGuayaquil' },
  { distancia: 350_000, lado: 1, tipo: 'estadio' },
  { distancia: 338_000, lado: 1, tipo: 'cartel', texto: 'RIOBAMBA STREET GP' },
);
const especiales: ObjetoRiobamba[] = ['tribuna','portico','catedral','colegio','estacion','parqueMaldonado','parqueSucre','parqueGuayaquil','estadio'];
export const ELEMENTOS_RIOBAMBA = elementos.filter(elemento =>
  elemento.tipo === 'cartel' || especiales.includes(elemento.tipo) || !elementos.some(otro =>
    otro.lado === elemento.lado && especiales.includes(otro.tipo) &&
    Math.abs(otro.distancia - elemento.distancia) < 6500),
);
