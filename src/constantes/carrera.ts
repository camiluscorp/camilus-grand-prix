import {crearParrillaPilotos, type Piloto} from './equipos';

const parrillaInicial=crearParrillaPilotos(0,'');
export const CARRERA = {
  vueltas: 3,
  segundosSalida: 5,
  segundosDesaceleracion: 10,
  jugador: {...parrillaInicial[0]!} as Piloto,
  parrilla: parrillaInicial,
};
