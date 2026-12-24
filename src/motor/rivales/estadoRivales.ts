import type { EstadoRenderizado } from '../../modelos/MotorGrafico';
import type { Rival } from '../../modelos/Rival';
import { obtenerPilotosRivales, plazaParrilla, IA_RIVALES } from '../../constantes/rivales';
import { obtenerEscenarioActivo } from '../../escenarios/escenarioActivo';
import { obtenerObstaculos } from '../obstaculos/estadoObstaculos';
import { OBSTACULOS } from '../../constantes/obstaculos';
import type { Trafico } from './inteligenciaArtificial';
import { simularRivales } from './inteligenciaArtificial';

interface PartidaRivales {
  idEscenario: string;
  rivales: Rival[];
}

// Cada objeto de estado pertenece a una partida. Al reiniciar el jugador,
// el hook de la fase 4 crea otro objeto y se genera una parrilla nueva.
const partidas = new WeakMap<EstadoRenderizado, PartidaRivales>();

function nuevaParrilla(): Rival[] {
  const meta=obtenerEscenarioActivo().posicionMeta;
  return obtenerPilotosRivales().map((piloto, i) => {
    const plaza=plazaParrilla(i);
    return {
      ...piloto, posicion:meta-plaza.distanciaMeta, velocidad:0,
      posicionLateral:plaza.lateral, carrilObjetivo:plaza.lateral,
    };
  });
}

function obtenerPartida(estado: EstadoRenderizado): PartidaRivales {
  const idEscenario = obtenerEscenarioActivo().id;
  let partida = partidas.get(estado);
  if (!partida || partida.idEscenario !== idEscenario) {
    partida = { idEscenario, rivales: nuevaParrilla() };
    partidas.set(estado, partida);
  }
  return partida;
}

export function obtenerRivales(estado: EstadoRenderizado): readonly Rival[] {
  return obtenerPartida(estado).rivales;
}

export function actualizarRivales(estado: EstadoRenderizado, delta: number): void {
  const partida = obtenerPartida(estado);
  const trafico: Trafico[] = [];
  // Obstáculos como ocupación de carriles para la IA; no reciben penalizaciones del jugador.
  for (const o of obtenerObstaculos(estado)) {
    if (!o.iniciado || o.retirado || Math.abs(o.posicion-estado.posicion)>45000) continue;
    const ancho = OBSTACULOS.tipos[o.tipo].ancho;
    for (const carril of IA_RIVALES.carriles) {
      if (Math.abs(carril-o.lateral) > ancho+.24) continue;
      trafico.push({id:-2-trafico.length,posicion:o.posicion,velocidad:0,posicionLateral:carril,carrilObjetivo:carril});
    }
  }
  simularRivales(partida.rivales, estado, delta, obtenerEscenarioActivo(),trafico);
}

export function reiniciarRivales(estado: EstadoRenderizado): void {
  partidas.delete(estado);
}
