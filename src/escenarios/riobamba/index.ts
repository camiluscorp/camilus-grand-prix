import type { ContratoEscenario } from '../ContratoEscenario';
import { CIRCUITO_RIOBAMBA } from './configuracion';
import { SECTORES_RIOBAMBA } from './definicionTrazado';
import { PUNTOS_MAPA, puntoMapa, obtenerCurvaturaCircuito } from './trazado';
import { dibujarCircuitoRiobamba, crearProyectorVehiculosRiobamba } from './renderizado';
import { OBSTACULOS_RIOBAMBA } from './obstaculos';
import { dibujarMinimapaRiobamba } from './minimapa';

const antesMeta = puntoMapa(CIRCUITO_RIOBAMBA.posicionMeta - 100);
const despuesMeta = puntoMapa(CIRCUITO_RIOBAMBA.posicionMeta + 100);

export const escenarioRiobamba: ContratoEscenario = {
  id: 'riobamba',
  nombre: CIRCUITO_RIOBAMBA.nombre,
  longitud: CIRCUITO_RIOBAMBA.longitud,
  posicionMeta: CIRCUITO_RIOBAMBA.posicionMeta,
  vistaCircuito: {
    ubicacion: 'Riobamba, Ecuador',
    tipo: 'Callejero',
    puntos: PUNTOS_MAPA,
    sectores: SECTORES_RIOBAMBA,
    meta: puntoMapa(CIRCUITO_RIOBAMBA.posicionMeta),
    direccionMeta: { x: despuesMeta.x - antesMeta.x, y: despuesMeta.y - antesMeta.y },
  },
  obstaculos: OBSTACULOS_RIOBAMBA,
  obtenerCurvatura: obtenerCurvaturaCircuito,
  dibujar: dibujarCircuitoRiobamba,
  crearProyectorVehiculos: crearProyectorVehiculosRiobamba,
  dibujarMinimapa: dibujarMinimapaRiobamba,
};
