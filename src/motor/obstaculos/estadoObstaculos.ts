import { CARRERA } from '../../constantes/carrera';
import { OBSTACULOS as C } from '../../constantes/obstaculos';
import { obtenerEscenarioActivo } from '../../escenarios/escenarioActivo';
import type { EstadoRenderizado } from '../../modelos/MotorGrafico';
import type { Obstaculo, PenalizacionesCarrera, TipoObstaculo } from '../../modelos/Obstaculo';

interface Partida {
  obstaculos: Obstaculo[];
  impactos: number;
  ultimo: TipoObstaculo | null;
  aviso: number;
  cerrada: boolean;
}

const partidas = new WeakMap<EstadoRenderizado, Partida>();
function partida(estado: EstadoRenderizado): Partida {
  let p = partidas.get(estado);
  if (!p) {
    const escenario = obtenerEscenarioActivo();
    const obstaculos: Obstaculo[] = [];
    for (let vuelta = 0; vuelta < CARRERA.vueltas; vuelta++) {
      for (const o of escenario.obstaculos ?? []) {
        if (o.vueltas && !o.vueltas.includes(vuelta + 1)) continue;
        const relativo = ((o.distancia - escenario.posicionMeta) % escenario.longitud + escenario.longitud) % escenario.longitud;
        const lado = (vuelta % 2 ? -o.lado : o.lado) as -1 | 1;
        const lateral = o.tipo === 'bache' ? (o.carril ?? 0) * (vuelta % 2 ? -1 : 1) : lado * C.tipos[o.tipo].inicio;
        obstaculos.push({
          id: o.id + ':' + vuelta, tipo: o.tipo, posicion: escenario.posicionMeta + relativo + vuelta * escenario.longitud,
          lateral, desde: lateral, lado, iniciado: o.tipo === 'bache', retirado: false, impactado: false, tiempo: 0,
        });
      }
    }
    p = { obstaculos, impactos: 0, ultimo: null, aviso: 0, cerrada: false };
    partidas.set(estado,p);
  }
  return p;
}

export function obtenerObstaculos(estado: EstadoRenderizado): readonly Obstaculo[] {
  return partida(estado).obstaculos;
}

/** Los indicadores visuales dejan de advertir cuando se cierran los cruces. */
export function peligrosHabilitados(estado:EstadoRenderizado):boolean {
  return !partida(estado).cerrada;
}

export function moverObstaculos(estado: EstadoRenderizado, delta: number): void {
  const p = partida(estado);
  if (p.cerrada) return;
  p.aviso = Math.max(0, p.aviso - delta);
  for (const o of p.obstaculos) {
    o.desde = o.lateral;
    if (o.retirado || o.tipo === 'bache') continue;
    const distancia = o.posicion - estado.posicion;
    // La anticipación se adapta a la velocidad. No aparecen delante del coche de improviso.
    const anticipacion = Math.max(6500, Math.min(25000, estado.velocidad / 3.6 * 290));
    if (!o.iniciado && distancia <= anticipacion && distancia > 0) o.iniciado = true;
    if (distancia < -2500) { o.retirado = true; continue; }
    if (!o.iniciado) continue;
    o.tiempo += delta;
    o.lateral -= o.lado * C.tipos[o.tipo].velocidad * delta;
    if (o.lateral * o.lado < -C.tipos[o.tipo].inicio) o.retirado = true;
  }
}

export function registrarPenalizacion(estado: EstadoRenderizado, o: Obstaculo): boolean {
  const p = partida(estado);
  if (p.cerrada || o.impactado || p.impactos >= C.maximoImpactos) return false;
  o.impactado = true;
  if (o.tipo !== 'bache') o.retirado = true;
  p.impactos++;
  p.ultimo = o.tipo;
  p.aviso = C.segundosAviso;
  return true;
}

export function obtenerPenalizaciones(estado: EstadoRenderizado): PenalizacionesCarrera {
  const p = partida(estado);
  const siguiente = p.cerrada ? undefined : p.obstaculos.filter(o =>
    !o.retirado && !o.impactado && o.posicion > estado.posicion &&
    o.posicion - estado.posicion <= C.distanciaAviso).sort((a,b)=>a.posicion-b.posicion)[0];
  return { impactos: p.impactos, restantes: Math.max(0,C.maximoImpactos-p.impactos),
    ultimo: p.ultimo, aviso: p.aviso,
    peligro: siguiente?.tipo ?? null,
    distanciaPeligro: siguiente ? Math.ceil((siguiente.posicion-estado.posicion)/100) : null };
}

/** Al terminar se despejan los cruces, sin alterar los resultados oficiales. */
export function cerrarObstaculos(estado: EstadoRenderizado) {
  const p = partida(estado);
  p.cerrada = true;
  for (const o of p.obstaculos) if (o.tipo !== 'bache') o.retirado = true;
}
