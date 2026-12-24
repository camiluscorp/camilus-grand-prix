import type { ConstructorEscenario3D } from '../ContratoEscenario3D';
import { crearPistaRiobamba as crearPista } from '../riobamba/pista3D';
import {busQuitoPorId} from './busesQuito';
import { crearVidaUrbana3D } from '../riobamba/vidaUrbana3D';
import { crearCiudadQuito, pose } from './ciudad3D';
import { crearPaisajeQuito } from './paisaje3D';
import { CIRCUITO_QUITO } from './configuracion';
import { BOCACALLES_QUITO, CRUCES_QUITO } from './obstaculos';

export const crearEscenarioQuito3D:ConstructorEscenario3D=(escena,recursos,texturas)=>{
 crearPaisajeQuito(escena,recursos,texturas);
 crearPista(escena,recursos,texturas,{pose,circuito:CIRCUITO_QUITO,bocacalles:BOCACALLES_QUITO,cruces:CRUCES_QUITO});
 const ciudad=crearCiudadQuito(escena,recursos,texturas);
 const vida=crearVidaUrbana3D(escena,recursos,pose,busQuitoPorId);
 return {pose,actualizar(distancia,luces,obstaculos=[]){ciudad.actualizar(distancia,luces);vida(distancia,obstaculos);}};
};
