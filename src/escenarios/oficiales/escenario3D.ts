import type {ConstructorEscenario3D} from '../ContratoEscenario3D';
import type {ConfiguracionPits} from '../ContratoEscenario';
import type {TrazadoOficial} from './trazado';
import {crearPistaOficial,crearInstalacionesPits} from './pista3D';
import {crearAmbienteOficial} from './ambiente3D';

export const crearOficial3D=(tr:TrazadoOficial,p:ConfiguracionPits,nombre:string,urbano:boolean):ConstructorEscenario3D=>(escena,r,t)=>{
 const ambiente=crearAmbienteOficial(escena,r,t,tr,p,urbano);
 crearPistaOficial(escena,r,t,tr,p,urbano);
 const luces=crearInstalacionesPits(escena,r,t,tr,p,nombre,urbano);
 return {pose:tr.pose,actualizar(_d,cantidad){luces(cantidad);ambiente(performance.now()/1000);}};
};
