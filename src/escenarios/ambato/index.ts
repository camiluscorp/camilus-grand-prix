import {crearEscenarioOficial} from '../oficiales';
import {TRAZADO,PITS,NOMBRE,SECTORES,peralte} from './trazado';
const base=crearEscenarioOficial('ambato',NOMBRE,'Ambato, Tungurahua',false,TRAZADO,PITS,SECTORES);
export const escenarioAmbato={...base,obtenerPeralte:peralte,vistaCircuito:{...base.vistaCircuito,tipo:'Óvalo · Competición'}};
