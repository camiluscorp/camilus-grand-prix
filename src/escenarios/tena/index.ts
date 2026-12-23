import type { ContratoEscenario } from '../ContratoEscenario';
import { CIRCUITO_TENA } from './configuracion';
import { SECTORES_TENA } from './definicionTrazado';
import { PUNTOS_MAPA, puntoMapa, obtenerCurvaturaCircuito } from './trazado';
import { dibujarCircuitoTena, crearProyectorVehiculosTena } from './renderizado';
import { OBSTACULOS_TENA } from './obstaculos';
import { dibujarMinimapaTena } from './minimapa';

const antesMeta = puntoMapa(CIRCUITO_TENA.posicionMeta - 100);
const despuesMeta = puntoMapa(CIRCUITO_TENA.posicionMeta + 100);

export const escenarioTena: ContratoEscenario = {
  id: 'tena',
  nombre: CIRCUITO_TENA.nombre,
  longitud: CIRCUITO_TENA.longitud,
  posicionMeta: CIRCUITO_TENA.posicionMeta,
  vistaCircuito: {
    ubicacion: 'Tena · Puerto Misahuallí, Napo',
    tipo: 'Urbano y selvático',
    puntos: PUNTOS_MAPA,
    sectores: SECTORES_TENA,
    meta: puntoMapa(CIRCUITO_TENA.posicionMeta),
    direccionMeta: { x: despuesMeta.x - antesMeta.x, y: despuesMeta.y - antesMeta.y },
  },
  obstaculos: OBSTACULOS_TENA,
  obtenerCurvatura: obtenerCurvaturaCircuito,
  dibujar: dibujarCircuitoTena,
  crearProyectorVehiculos: crearProyectorVehiculosTena,
  dibujarMinimapa: dibujarMinimapaTena,
};
