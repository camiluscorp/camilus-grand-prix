import type {EstadisticasCarrera,FilaClasificacion} from '../../modelos/Carrera';
import type {EstadoMotor} from '../../modelos/MotorGrafico';

export const DURACION_PODIO=7000;
export type ResultadoPodio=readonly [FilaClasificacion,FilaClasificacion,FilaClasificacion];

/** La premiación utiliza exclusivamente la clasificación registrada al cruzar
 * la meta. No se modifica la posición ni se inventan tiempos de otros pilotos. */
export function obtenerPodio(estado:EstadoMotor,carrera:EstadisticasCarrera):ResultadoPodio|null{
 if(estado!=='finalizado'||!carrera.finalizada||carrera.descalificada||carrera.puesto<1||carrera.puesto>3)return null;
 const orden=[1,2,3].map(puesto=>carrera.clasificacion.find(f=>f.puesto===puesto));
 const [primero,segundo,tercero]=orden;
 if(!primero||!segundo||!tercero||new Set(orden.map(f=>f?.id)).size!==3)return null;
 const jugador=orden.find(f=>f?.jugador);
 if(!jugador||jugador.puesto!==carrera.puesto||jugador.tiempoFinal===null)return null;
 return [primero,segundo,tercero];
}
