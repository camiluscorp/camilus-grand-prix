import type {ConstructorEscenario3D} from '../ContratoEscenario3D';
import {crearAmbienteAmbato} from './ambiente3D';
import {crearPistaAmbato,crearPitsAmbato} from './pista3D';
import {pose} from './trazado';
export const crearEscenarioAmbato3D:ConstructorEscenario3D=(escena,r,t)=>{
 const actualizarErupcion=crearAmbienteAmbato(escena,r,t);
 crearPistaAmbato(escena,r,t);
 const luces=crearPitsAmbato(escena,r,t);
 return {pose,actualizar(_d,cantidad){luces(cantidad);actualizarErupcion();}};
};
