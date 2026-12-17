import {
  LONGITUD_RIOBAMBA, TRAMOS_RIOBAMBA, SECTORES_RIOBAMBA,
} from './definicionTrazado';

export function posicionCircuito(posicion: number): number {
  return ((posicion % LONGITUD_RIOBAMBA) + LONGITUD_RIOBAMBA) % LONGITUD_RIOBAMBA;
}

export function obtenerTramo(posicion: number) {
  const p = posicionCircuito(posicion);
  return TRAMOS_RIOBAMBA.find(t => p >= t.inicio && p < t.fin) ?? TRAMOS_RIOBAMBA[0]!;
}

export function obtenerSector(posicion: number) {
  const p = posicionCircuito(posicion);
  return SECTORES_RIOBAMBA.findIndex(s => p >= s.inicio && p < s.fin);
}

/** Radianes por centímetro. */
export function obtenerCurvaturaGeometrica(posicion: number): number {
  const t = obtenerTramo(posicion);
  return t.giro / t.longitud;
}

/** Curvatura arcade compatible con el estado de la fase 4.
 * Se suaviza al entrar y salir de cada curva mediante un promedio espacial.
 */
export function obtenerCurvaturaCircuito(posicion: number): number {
  let suma = 0;
  const muestras = 9;
  for (let i = 0; i < muestras; i++) {
    suma += obtenerCurvaturaGeometrica(posicion + (i - 4) * 250);
  }
  return Math.max(-.65, Math.min(.65, suma / muestras * 4_000));
}

export interface PuntoTrazado { x: number; y: number; distancia: number }

function crearMapa(): PuntoTrazado[] {
  let x = 0, y = 0, angulo = 0;
  const puntos: PuntoTrazado[] = [{ x, y, distancia: 0 }];
  for (const tramo of TRAMOS_RIOBAMBA) {
    const pasos = Math.ceil(tramo.longitud / 500);
    const ds = tramo.longitud / pasos;
    const da = tramo.giro / pasos;
    for (let i = 1; i <= pasos; i++) {
      if (Math.abs(da) < 1e-9) {
        x += Math.cos(angulo) * ds;
        y += Math.sin(angulo) * ds;
      } else {
        const radio = ds / da;
        x += radio * (Math.sin(angulo + da) - Math.sin(angulo));
        y += radio * (Math.cos(angulo) - Math.cos(angulo + da));
      }
      angulo += da;
      puntos.push({ x, y, distancia: tramo.inicio + i * ds });
    }
  }
  return puntos;
}

export const PUNTOS_MAPA = crearMapa();

export function puntoMapa(posicion: number): PuntoTrazado {
  const d = posicionCircuito(posicion);
  let izquierda = 0, derecha = PUNTOS_MAPA.length - 1;
  while (derecha - izquierda > 1) {
    const medio = (izquierda + derecha) >> 1;
    if (PUNTOS_MAPA[medio]!.distancia <= d) izquierda = medio;
    else derecha = medio;
  }
  const a = PUNTOS_MAPA[izquierda]!, b = PUNTOS_MAPA[derecha]!;
  const t = (d - a.distancia) / (b.distancia - a.distancia);
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, distancia: d };
}

/** Perfil de desplazamiento en pantalla de la carretera, por delante del jugador.
 * Se integra el rumbo de las curvas; se limita el campo visual para conservar
 * la lectura de la pista en perspectiva arcade.
 */
export function crearPerfilCarretera(posicion: number, alcance: number) {
  const paso = 200;
  const cantidad = Math.ceil(alcance / paso);
  const desplazamientos = new Float64Array(cantidad + 1);
  let angulo = 0, lateral = 0;
  for (let i = 1; i <= cantidad; i++) {
    const distancia = i * paso;
    angulo += obtenerCurvaturaGeometrica(posicion + distancia - paso / 2) * paso;
    lateral += Math.sin(Math.max(-1.2, Math.min(1.2, angulo))) * paso;
    desplazamientos[i] = Math.max(-.60, Math.min(.60, lateral / (distancia + 6_000) * .85));
  }
  return (distancia: number): number => {
    const indice = Math.max(0, Math.min(cantidad, distancia / paso));
    const i = Math.floor(indice);
    if (i >= cantidad) return desplazamientos[cantidad]!;
    return desplazamientos[i]! + (desplazamientos[i + 1]! - desplazamientos[i]!) * (indice - i);
  };
}
