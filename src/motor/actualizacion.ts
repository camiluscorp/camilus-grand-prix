import { actualizarColisiones } from './colisiones/impactos';
import type { ControlesConduccion, EstadoRenderizado } from '../modelos/MotorGrafico';
import { actualizarFisica as actualizarFisicaJugador } from './fisica';
import { prepararCarrera, actualizarCompeticion, descalificarCompeticion } from './carrera/competicion';
import { moverObstaculos, cerrarObstaculos } from './obstaculos/estadoObstaculos';
import { comprobarObstaculos } from './obstaculos/impactosObstaculos';
import { actualizarPits } from './pits/pits';
import { actualizarRivales } from './rivales/estadoRivales';

/** Actualización de toda la carrera. Mantiene intacta la física existente. */
export function actualizarFisica(
  estado: EstadoRenderizado,
  controles: ControlesConduccion,
  delta: number,
): boolean {
  prepararCarrera(estado);
  const anterior = {posicion:estado.posicion,posicionLateral:estado.posicionLateral,velocidad:estado.velocidad};
  moverObstaculos(estado, delta);
  if(!actualizarPits(estado,delta)) actualizarFisicaJugador(estado, controles, delta);
  actualizarRivales(estado, delta);
  actualizarColisiones(estado, delta);
  const descalificada = comprobarObstaculos(estado, anterior);
  const finalizada = actualizarCompeticion(estado, delta);
  if (descalificada) {
    descalificarCompeticion(estado);
    cerrarObstaculos(estado);
    return true;
  }
  if (finalizada) cerrarObstaculos(estado);
  return finalizada;
}
