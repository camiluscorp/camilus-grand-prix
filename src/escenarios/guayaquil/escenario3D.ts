import type {ConstructorEscenario3D} from '../ContratoEscenario3D';
import {crearPistaRiobamba as crearPista} from '../riobamba/pista3D';
import {crearVidaUrbana3D} from '../riobamba/vidaUrbana3D';
import {crearCiudadGuayaquil} from './ciudad3D';
import {crearPaisajeGuayaquil} from './paisaje3D';
import {crearViaducto} from './viaducto3D';
import {pose} from './trazado';
import {CIRCUITO_GUAYAQUIL} from './configuracion';
import {BOCACALLES_GUAYAQUIL,CRUCES_GUAYAQUIL} from './obstaculos';
export const crearEscenarioGuayaquil3D:ConstructorEscenario3D=(escena,r,t)=>{
 const agua=crearPaisajeGuayaquil(escena,r,t);
 crearPista(escena,r,t,{pose,circuito:CIRCUITO_GUAYAQUIL,bocacalles:BOCACALLES_GUAYAQUIL,cruces:CRUCES_GUAYAQUIL});
 crearViaducto(escena,r);
 const ciudad=crearCiudadGuayaquil(escena,r,t),vida=crearVidaUrbana3D(escena,r,pose,'METROVÍA');
 return {pose,actualizar(d,luces,obstaculos=[]){const tiempo=performance.now()/1000;ciudad.actualizar(d,luces,tiempo);vida(d,obstaculos);agua(tiempo);}};
};
