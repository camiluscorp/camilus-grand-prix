import type { ContratoEscenario } from '../ContratoEscenario';
import { CIRCUITO_QUITO } from './configuracion';
import { SECTORES_QUITO } from './definicionTrazado';
import { PUNTOS_MAPA, puntoMapa, obtenerCurvaturaCircuito } from './trazado';
import { dibujarCircuitoQuito, crearProyectorVehiculosQuito } from './renderizado';
import { OBSTACULOS_QUITO } from './obstaculos';
import { dibujarMinimapaQuito } from './minimapa';

const antesMeta = puntoMapa(CIRCUITO_QUITO.posicionMeta - 100);
const despuesMeta = puntoMapa(CIRCUITO_QUITO.posicionMeta + 100);

export const escenarioQuito: ContratoEscenario = {
  id: 'quito',
  nombre: CIRCUITO_QUITO.nombre,
  longitud: CIRCUITO_QUITO.longitud,
  posicionMeta: CIRCUITO_QUITO.posicionMeta,
  vistaCircuito: {
    ubicacion: 'Quito, Ecuador',
    tipo: 'Callejero',
    puntos: PUNTOS_MAPA,
    sectores: SECTORES_QUITO,
    meta: puntoMapa(CIRCUITO_QUITO.posicionMeta),
    direccionMeta: { x: despuesMeta.x - antesMeta.x, y: despuesMeta.y - antesMeta.y },
  },
  obstaculos: OBSTACULOS_QUITO,
  obtenerCurvatura: obtenerCurvaturaCircuito,
  dibujar: dibujarCircuitoQuito,
  crearProyectorVehiculos: crearProyectorVehiculosQuito,
  dibujarMinimapa: dibujarMinimapaQuito,
};
