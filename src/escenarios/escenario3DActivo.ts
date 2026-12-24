import type { ConstructorEscenario3D } from './ContratoEscenario3D';
import { crearEscenarioRiobamba3D } from './riobamba/escenario3D';
import { crearEscenarioQuito3D } from './quito/escenario3D';
import { crearEscenarioTena3D } from './tena/escenario3D';
import { crearEscenarioGuayaquil3D } from './guayaquil/escenario3D';
import { crearEscenarioYahuarcocha3D } from './yahuarcocha/escenario3D';
import { crearEscenarioRiobambaUrbano3D } from './riobambaUrbano/escenario3D';
import { crearEscenarioPicoPlaca3D } from './picoPlaca/escenario3D';
import { obtenerEscenarioActivo } from './escenarioActivo';
import type { IdEscenario } from './escenarioActivo';

import { crearEscenarioAmbato3D } from './ambato/escenario3D';
const constructores:Record<IdEscenario,ConstructorEscenario3D>={riobamba:crearEscenarioRiobamba3D,quito:crearEscenarioQuito3D,tena:crearEscenarioTena3D,guayaquil:crearEscenarioGuayaquil3D,yahuarcocha:crearEscenarioYahuarcocha3D,riobambaUrbano:crearEscenarioRiobambaUrbano3D,picoPlaca:crearEscenarioPicoPlaca3D,ambato:crearEscenarioAmbato3D};
export const crearEscenario3DActivo:ConstructorEscenario3D=(escena,recursos,texturas)=>{
  const constructor=constructores[obtenerEscenarioActivo().id as IdEscenario];
  if(!constructor)throw new Error('Escenario 3D no registrado');
  return constructor(escena,recursos,texturas);
};
