import type { EstadoRenderizado } from '../modelos/MotorGrafico';
import { obtenerEscenarioActivo } from '../escenarios/escenarioActivo';
import { dibujarMonoplaza } from './monoplaza';
import { obtenerRivales } from './rivales/estadoRivales';
import { dibujarObstaculos2D } from './obstaculos/renderizarObstaculos';
import { enCarrilPits } from './pits/pits';
import { dibujarRivales } from './rivales/renderizarRivales';

export function renderizarEscena(
  contexto: CanvasRenderingContext2D,
  ancho: number,
  alto: number,
  estado: EstadoRenderizado,
  tiempo = 0, luces = 0, incluirMinimapa = true,
): void {
  const escenario = obtenerEscenarioActivo();
  const rivales = obtenerRivales(estado);

  contexto.clearRect(0, 0, ancho, alto);
  const camL=enCarrilPits(estado)?estado.posicionLateral:0;
  escenario.dibujar(contexto, estado.posicion, estado.curvatura, ancho, alto, tiempo, luces,camL);

  const proyectar = escenario.crearProyectorVehiculos(estado.posicion, ancho, alto,camL);

  // Orden de dibujo: escenario, oponentes lejanos/cercanos, jugador y minimapa.
  dibujarRivales(contexto, ancho, alto, estado, rivales, escenario, proyectar);
  dibujarObstaculos2D(contexto,estado,escenario,proyectar,ancho);
  dibujarMonoplaza(contexto, ancho, alto, escenario.obtenerPeralte ? {...estado,inclinacion:estado.inclinacion-(escenario.obtenerPeralte(estado.posicion)??0)} : estado, proyectar(0, estado.posicionLateral));
  if(incluirMinimapa)escenario.dibujarMinimapa(contexto, estado.posicion, ancho, alto, rivales);
}
