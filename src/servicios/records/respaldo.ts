import { campeonatoValido, combinarPendientes, type RecordCampeonato, type RegistroPendiente } from './modelos';

export const PREFIJO_RESPALDO_PODIO='camilus-gp.records.podio.v2.';
interface RespaldoPodio {dato:RecordCampeonato;estado:'pendiente'|'publicado'}

/** Una clave por campeonato, independiente de la cola compartida entre pestañas.
 * Conserva los datos originales incluso después de recibir la confirmación del servidor.
 * Un respaldo ya publicado nunca se reenvía automáticamente desde otra identidad. */
export function conservarPodio(dato:RecordCampeonato,estado:RespaldoPodio['estado'],almacen?:Storage):boolean {
 if(!campeonatoValido(dato))return false;
 try{
  const storage=almacen??localStorage;
  const clave=PREFIJO_RESPALDO_PODIO+dato.campeonatoId;
  if(estado==='pendiente'){
   const anterior=JSON.parse(storage.getItem(clave)??'null') as RespaldoPodio|null;
   if(anterior?.estado==='publicado'&&campeonatoValido(anterior.dato))return true;
  }
  storage.setItem(clave,JSON.stringify({dato,estado} satisfies RespaldoPodio));
  return true;
 }catch{return false;}
}

/** Recupera resultados pendientes que otra pestaña o una recarga pudo retirar de la cola.
 * No genera nuevos campeonatos ni altera puntos, equipo, ID o fecha de los originales. */
export function restaurarPendientesPodio(lista:readonly RegistroPendiente[],almacen?:Storage):RegistroPendiente[]{
 let resultado=[...lista];
 try{
  const storage=almacen??localStorage;
  for(let i=0;i<storage.length;i++){
   const clave=storage.key(i);
   if(!clave?.startsWith(PREFIJO_RESPALDO_PODIO))continue;
   try{
    const r=JSON.parse(storage.getItem(clave)??'null') as RespaldoPodio|null;
    if(!r||!r.dato||!campeonatoValido(r.dato)||clave!==PREFIJO_RESPALDO_PODIO+r.dato.campeonatoId)continue;
    if(r.estado==='pendiente')resultado=combinarPendientes(resultado,{tipo:'campeonato',dato:r.dato});
    // Si ya se confirmó en el servidor, una copia antigua de la cola no se reenvía.
    if(r.estado==='publicado')resultado=resultado.filter(p=>p.tipo!=='campeonato'||p.dato.campeonatoId!==r.dato.campeonatoId);
   }catch{/* Ignorar solo la copia local dañada, sin borrar datos. */}
  }
 }catch{/* Sin almacenamiento local la sesión y la cola en memoria siguen funcionando. */}
 return resultado;
}
