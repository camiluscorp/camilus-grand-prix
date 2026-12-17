import type { ConstructorEscenario3D } from '../ContratoEscenario3D';
import { crearCiudadRiobamba,pose } from './ciudad3D';
import { crearPistaRiobamba } from './pista3D';
import { crearVidaUrbana3D } from './vidaUrbana3D';
import { crearPaisajeRiobamba } from './paisaje3D';

export const crearEscenarioRiobamba3D:ConstructorEscenario3D=(escena,recursos,texturas)=>{
  crearPaisajeRiobamba(escena,recursos,texturas);
  crearPistaRiobamba(escena,recursos,texturas);
  const ciudad=crearCiudadRiobamba(escena,recursos,texturas);
  const vida=crearVidaUrbana3D(escena,recursos);
  return {pose,actualizar(distancia,luces,obstaculos=[]){ciudad.actualizar(distancia,luces);vida(distancia,obstaculos);}};
};
