import type { ContratoEscenario } from '../ContratoEscenario';
import { CIRCUITO_GUAYAQUIL, ELEMENTOS_GUAYAQUIL } from './configuracion';
import { SECTORES_GUAYAQUIL, CRUCE_SUPERIOR } from './trazado';
import { PUNTOS_MAPA, puntoMapa, obtenerCurvaturaCircuito } from './trazado';
import { dibujarCircuitoGuayaquil, crearProyectorVehiculosGuayaquil } from './renderizado';
import { OBSTACULOS_GUAYAQUIL } from './obstaculos';
import { dibujarMinimapaGuayaquil } from './minimapa';

const antesMeta = puntoMapa(CIRCUITO_GUAYAQUIL.posicionMeta - 100);
const despuesMeta = puntoMapa(CIRCUITO_GUAYAQUIL.posicionMeta + 100);

export const escenarioGuayaquil: ContratoEscenario = {
  id: 'guayaquil',
  nombre: CIRCUITO_GUAYAQUIL.nombre,
  longitud: CIRCUITO_GUAYAQUIL.longitud,
  posicionMeta: CIRCUITO_GUAYAQUIL.posicionMeta,
  vistaCircuito: {
    ubicacion: 'Guayaquil, Guayas',
    tipo: 'Urbano · Figura ocho',
    puntos: PUNTOS_MAPA,
    sectores: SECTORES_GUAYAQUIL,
    pasoElevado:{inicio:CRUCE_SUPERIOR-12500,fin:CRUCE_SUPERIOR+12500},
    meta: puntoMapa(CIRCUITO_GUAYAQUIL.posicionMeta),
    direccionMeta: { x: despuesMeta.x - antesMeta.x, y: despuesMeta.y - antesMeta.y },
  },
  obstaculos: OBSTACULOS_GUAYAQUIL,
  zonasAficion:ELEMENTOS_GUAYAQUIL.filter(e=>e.tipo==="tribuna"||e.tipo==="monumental").map(e=>e.distancia),
  obtenerCurvatura: obtenerCurvaturaCircuito,
  dibujar: dibujarCircuitoGuayaquil,
  crearProyectorVehiculos: crearProyectorVehiculosGuayaquil,
  dibujarMinimapa: dibujarMinimapaGuayaquil,
};
