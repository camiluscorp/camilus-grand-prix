import { CARRERA } from '../../constantes/carrera';
import { plazaParrilla } from '../../constantes/rivales';
import { TOTAL_PARTICIPANTES, type Piloto } from '../../constantes/equipos';
import { obtenerEscenarioActivo } from '../../escenarios/escenarioActivo';
import type { EstadoRenderizado } from '../../modelos/MotorGrafico';
import type { EstadisticasCarrera, FilaClasificacion } from '../../modelos/Carrera';
import { obtenerRivales } from '../rivales/estadoRivales';

interface PilotoCronometrado {
  id: number;
  nombre: string;
  perfil:Piloto['perfil'];
  equipoId:string;
  color:string;
  colorSecundario:string;
  posicion: number;
  jugador: boolean;
  vueltas: number;
  inicioVuelta: number | null;
  ultimaVuelta: number | null;
  mejorVuelta: number | null;
  mejorVueltaFecha: number | null;
  tiempoFinal: number | null;
}
interface Partida {
  tiempo: number;
  longitud: number;
  meta: number;
  pilotos: PilotoCronometrado[];
  finalizada: boolean;
  descalificada: boolean;
}

const partidas = new WeakMap<EstadoRenderizado, Partida>();

export function posicionSalidaJugador(): number {
  return obtenerEscenarioActivo().posicionMeta - plazaParrilla(TOTAL_PARTICIPANTES-1).distanciaMeta;
}
export function lateralSalidaJugador():number {
  return plazaParrilla(TOTAL_PARTICIPANTES-1).lateral;
}
function piloto(p: Pick<Piloto,'id'|'nombre'|'equipoId'|'color'|'colorSecundario'|'perfil'>, posicion: number, jugador: boolean): PilotoCronometrado {
  const {id,nombre,equipoId,color,colorSecundario,perfil}=p;
  return { id,nombre,equipoId,color,colorSecundario,perfil,posicion,jugador,
    vueltas: 0, inicioVuelta: null, ultimaVuelta: null, mejorVuelta: null, mejorVueltaFecha: null, tiempoFinal: null };
}

function obtenerPartida(estado: EstadoRenderizado): Partida {
  let partida = partidas.get(estado);
  if (!partida) {
    const escenario = obtenerEscenarioActivo();
    partida = {
      tiempo: 0, longitud: escenario.longitud, meta: escenario.posicionMeta, finalizada: false, descalificada: false,
      pilotos: [
        piloto(CARRERA.jugador, estado.posicion, true),
        ...obtenerRivales(estado).map(r => piloto(r, r.posicion, false)),
      ],
    };
    partidas.set(estado, partida);
  }
  return partida;
}

export function prepararCarrera(estado: EstadoRenderizado): void {
  obtenerPartida(estado);
}

function registrarPaso(p: PilotoCronometrado, nuevaPosicion: number, partida: Partida, desde: number, delta: number): void {
  if (p.tiempoFinal !== null) return;
  const anterior = p.posicion;
  const avance = nuevaPosicion - anterior;
  if (avance <= 0) return;
  // El primer cruce de meta inicia la vuelta 1; no cuenta como vuelta completada.
  let indice = Math.max(0, Math.floor((anterior - partida.meta) / partida.longitud) + 1);
  let linea = partida.meta + indice * partida.longitud;
  while (linea <= nuevaPosicion) {
    const instante = desde + delta * Math.max(0, Math.min(1, (linea - anterior) / avance));
    if (p.inicioVuelta !== null) {
      p.ultimaVuelta = instante - p.inicioVuelta;
      if (p.mejorVuelta === null || p.ultimaVuelta < p.mejorVuelta) {
        p.mejorVuelta = p.ultimaVuelta;
        if (p.jugador) p.mejorVueltaFecha = Date.now();
      }
      p.vueltas += 1;
    }
    p.inicioVuelta = instante;
    if (p.vueltas >= CARRERA.vueltas) {
      p.tiempoFinal = instante;
      p.posicion = linea;
      return;
    }
    indice++;
    linea = partida.meta + indice * partida.longitud;
  }
  p.posicion = nuevaPosicion;
}

/** Llamar inmediatamente después del paso de física de todos los participantes. */
export function actualizarCompeticion(estado: EstadoRenderizado, delta: number): boolean {
  const partida = obtenerPartida(estado);
  if (partida.finalizada) return true;
  if (!Number.isFinite(delta) || delta <= 0) return false;
  const rivales = obtenerRivales(estado);
  const desde = partida.tiempo;
  const jugador = partida.pilotos[0]!;
  const metaFinal = partida.meta + CARRERA.vueltas * partida.longitud;
  const avanceJugador = estado.posicion - jugador.posicion;
  const fraccion = avanceJugador > 0 && estado.posicion >= metaFinal
    ? Math.max(0, Math.min(1, (metaFinal - jugador.posicion) / avanceJugador))
    : 1;
  const paso = delta * fraccion;

  for (const p of partida.pilotos) {
    const rival = p.jugador ? undefined : rivales.find(r => r.id === p.id);
    const posicion = p.jugador ? estado.posicion : rival?.posicion ?? p.posicion;
    const hasta = fraccion === 1 ? posicion : p.jugador ? metaFinal : p.posicion + (posicion - p.posicion) * fraccion;
    registrarPaso(p, hasta, partida, desde, paso);
    if (rival && fraccion < 1 && p.tiempoFinal === null) rival.posicion = hasta;
  }
  partida.tiempo += paso;
  if (jugador.tiempoFinal !== null) {
    partida.finalizada = true;
    partida.tiempo = jugador.tiempoFinal;
    estado.posicion = jugador.posicion;
    // La velocidad de llegada se conserva para la fase visual de desaceleración.
  }
  return partida.finalizada;
}

export function descalificarCompeticion(estado: EstadoRenderizado): void {
  const partida = obtenerPartida(estado);
  partida.finalizada = true;
  partida.descalificada = true;
  partida.pilotos[0]!.tiempoFinal = null;
  estado.velocidad = 0;
  estado.marcha = 1;
  estado.frenando = false;
}

export function obtenerEstadisticasCarrera(estado: EstadoRenderizado): EstadisticasCarrera {
  const partida = obtenerPartida(estado);
  const orden = [...partida.pilotos].sort((a,b) => {
    if (partida.descalificada && a.jugador !== b.jugador) return a.jugador ? 1 : -1;
    if (a.tiempoFinal !== null && b.tiempoFinal !== null) return a.tiempoFinal - b.tiempoFinal || a.id-b.id;
    if (a.tiempoFinal !== null) return -1;
    if (b.tiempoFinal !== null) return 1;
    return b.posicion-a.posicion || a.id-b.id;
  });
  const lider = orden[0]!;
  const clasificacion: FilaClasificacion[] = orden.map((p,i) => ({
    id: p.id, nombre: p.nombre, perfil:p.perfil, equipoId:p.equipoId, color: p.color, colorSecundario:p.colorSecundario, puesto: i+1, jugador: p.jugador,
    vueltas: p.vueltas, mejorVuelta: p.mejorVuelta, ultimaVuelta: p.ultimaVuelta,
    tiempoFinal: p.tiempoFinal,
    diferenciaMetros: Math.max(0, lider.posicion-p.posicion)/100,
  }));
  const j = partida.pilotos[0]!;
  return {
    tiempo: partida.tiempo,
    tiempoVuelta: partida.descalificada || j.inicioVuelta === null || j.tiempoFinal !== null ? null : Math.max(0, partida.tiempo-j.inicioVuelta),
    vueltasTotales: CARRERA.vueltas, vueltasCompletadas: j.vueltas,
    vueltaActual: Math.min(CARRERA.vueltas, j.vueltas + 1),
    puesto: clasificacion.find(p => p.jugador)?.puesto ?? 1,
    participantes: clasificacion.length,
    mejorVuelta: j.mejorVuelta, mejorVueltaFecha: j.mejorVueltaFecha, ultimaVuelta: j.ultimaVuelta,
    finalizada: partida.finalizada, descalificada: partida.descalificada, clasificacion,
  };
}
