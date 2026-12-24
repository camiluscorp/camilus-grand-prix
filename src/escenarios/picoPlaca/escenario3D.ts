import type {ConstructorEscenario3D} from '../ContratoEscenario3D';
import {crearPistaRiobamba} from '../riobamba/pista3D';
import {busQuitoPorId} from '../quito/busesQuito';
import {crearVidaUrbana3D} from '../riobamba/vidaUrbana3D';
import {crearPaisajePicoPlaca} from './paisaje3D';
import {crearCiudadPicoPlaca} from './ciudad3D';
import {crearHitosPicoPlaca} from './hitos3D';
import {crearInfraestructuraPicoPlaca} from './infraestructura3D';
import {crearTuneles} from './tuneles3D';
import {pose,CIRCUITO} from './trazado';
import {BOCACALLES,CRUCES} from './obstaculos';
export const crearEscenarioPicoPlaca3D:ConstructorEscenario3D=(escena,r,t)=>{
 crearPaisajePicoPlaca(escena,r,t);
 crearPistaRiobamba(escena,r,t,{pose,circuito:CIRCUITO,bocacalles:BOCACALLES,cruces:CRUCES,lotesEspaciales:true});
 crearTuneles(escena,r,t);crearHitosPicoPlaca(escena,r,t);crearInfraestructuraPicoPlaca(escena,r,t);
 // Limitar los lotes al radio realmente visible; las montañas de fondo
 // conservan su extensión. La niebla oculta el límite de las mallas.
 const lotes=escena.children.flatMap(o=>{
  const info=o.userData.distanciaVisibilidad as {x:number;z:number;radio:number}|undefined;
  if(info)return [{o,...info}];
  if(!o.userData.lotePicoPlaca||!('geometry' in o))return [];
  const g=(o as import('three').Mesh).geometry;g.computeBoundingSphere();const b=g.boundingSphere!;
  return [{o,x:b.center.x,z:b.center.z,radio:o.userData.lotePicoPlaca+b.radius as number}];
 });
 let ultimoX=Infinity,ultimoZ=Infinity;
 const ciudad=crearCiudadPicoPlaca(escena,r,t),vida=crearVidaUrbana3D(escena,r,pose,busQuitoPorId);
 return {pose,actualizar(d,luces,obstaculos=[]){
  const q=pose(d);if(Math.hypot(q.x-ultimoX,q.z-ultimoZ)>35){ultimoX=q.x;ultimoZ=q.z;for(const l of lotes)l.o.visible=Math.hypot(q.x-l.x,q.z-l.z)<l.radio+50;}
  ciudad.actualizar(d,luces);vida(d,obstaculos);
 }};
};
