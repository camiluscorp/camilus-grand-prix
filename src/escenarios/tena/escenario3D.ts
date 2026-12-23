import type { ConstructorEscenario3D } from '../ContratoEscenario3D';
import { crearPistaRiobamba as crearPista } from '../riobamba/pista3D';
import { crearVidaUrbana3D } from '../riobamba/vidaUrbana3D';
import { crearCiudadTena, pose } from './ciudad3D';
import { crearPaisajeTena } from './paisaje3D';
import { crearRiosTena, crearPuentesTena } from './rios3D';
import { crearFaunaTena } from './fauna3D';
import { CIRCUITO_TENA } from './configuracion';
import { BOCACALLES_TENA, CRUCES_TENA } from './obstaculos';
export const crearEscenarioTena3D:ConstructorEscenario3D=(escena,recursos,texturas)=>{
 crearPaisajeTena(escena,recursos,texturas);
 const rios=crearRiosTena(escena,recursos);
 crearPista(escena,recursos,texturas,{pose,circuito:CIRCUITO_TENA,bocacalles:BOCACALLES_TENA,cruces:CRUCES_TENA});
 crearPuentesTena(escena,recursos);
 const ciudad=crearCiudadTena(escena,recursos,texturas);
 const vida=crearVidaUrbana3D(escena,recursos,pose,'TENA BUS');
 const fauna=crearFaunaTena(escena,recursos);
 return {pose,actualizar(distancia,luces,obstaculos=[]){
   const tiempo=performance.now()/1000;
   ciudad.actualizar(distancia,luces);vida(distancia,obstaculos);fauna(distancia,tiempo);rios(tiempo);
 }};
};
