import { firebaseConfigurado } from './configuracion';
import { campeonatoValido, vueltaValida, combinarPendientes, formatearMilisegundos, type RegistroPendiente } from './modelos';
import { conservarPodio, restaurarPendientesPodio } from './respaldo';
import { ESCENARIOS } from '../../escenarios/escenarioActivo';

const CLAVE='camilus-gp.records.pendientes.v1';
function cargar():RegistroPendiente[]{
 try {
  const raw:unknown=JSON.parse(localStorage.getItem(CLAVE)??'[]');
  if(!Array.isArray(raw))return [];
  return raw.filter((r):r is RegistroPendiente=>!!r?.dato&&(r.tipo==='vuelta'?vueltaValida(r.dato):r.tipo==='campeonato'&&campeonatoValido(r.dato)));
 }catch{return [];}
}
let pendientes=restaurarPendientesPodio(cargar());
type EstadoCola={cantidad:number;sincronizando:boolean;error:string|null;persistente:boolean};
let estado:EstadoCola={cantidad:pendientes.length,sincronizando:false,error:null,persistente:true};
const observadores=new Set<()=>void>();
const avisos=new Set<(texto:string)=>void>();
export const estadoRecords=()=>estado;
export function observarRecords(fn:()=>void){observadores.add(fn);return()=>{observadores.delete(fn);};}
export function observarAvisosRecords(fn:(s:string)=>void){avisos.add(fn);return()=>{avisos.delete(fn);};}
function emitir(cambio:Partial<EstadoCola>={}){
 estado={...estado,...cambio,cantidad:pendientes.length};observadores.forEach(fn=>fn());
}
function persistir(){
 try {localStorage.setItem(CLAVE,JSON.stringify(pendientes));emitir({persistente:true});}
 catch {emitir({persistente:false});}
}
export function mensajeErrorRecords(e:unknown):string {
 const code=(e as {code?:string})?.code??'',message=(e as {message?:string})?.message??'';
 if(!firebaseConfigurado||message==='firebase-no-configurado')return 'Firebase todavía no está configurado. Completa la API key del proyecto.';
 if(code.includes('permission-denied'))return 'Firebase rechazó el acceso. Revisa las reglas de Firestore y la autenticación anónima.';
 if(code.includes('operation-not-allowed'))return 'Habilita la autenticación anónima en Firebase.';
 if(code.includes('invalid-api-key')||code.includes('api-key-not-valid'))return 'La API key de Firebase no es válida. Revisa .env.local.';
 if(code.includes('failed-precondition'))return 'Firestore necesita un índice. Publica los índices incluidos y espera que estén habilitados.';
 return 'No se pudo conectar con Firebase. Intenta de nuevo cuando tengas conexión.';
}
let trabajo:Promise<void>|null=null;
export function sincronizarRecords():Promise<void> {
 if(trabajo)return trabajo;
 // Recuperar las claves independientes, incluso si otra pestaña modificó la cola.
 const recuperados=restaurarPendientesPodio(pendientes);
 if(recuperados.length!==pendientes.length||recuperados.some((r,i)=>r!==pendientes[i])){pendientes=recuperados;persistir();}
 if(!pendientes.length)return Promise.resolve();
 if(!firebaseConfigurado){emitir({error:mensajeErrorRecords(null)});return Promise.resolve();}
 trabajo=(async()=>{
  emitir({sincronizando:true,error:null});
  try {
   const {publicar}=await import('./firebase');
   while(pendientes.length){
    const actual=pendientes[0];
    const resultado=await publicar(actual);
    // Conservar una copia local confirmada, antes de retirar este resultado de la cola.
    if(actual.tipo==='campeonato')conservarPodio(actual.dato,'publicado');
    // No eliminar una mejora que llegó mientras estaba en curso la transacción.
    pendientes=pendientes.filter(r=>r!==actual);
    persistir();
    if(resultado!=='sin-mejora'){
     const texto=actual.tipo==='vuelta'
      ? '¡Nuevo récord personal! '+ESCENARIOS[actual.dato.circuitoId].nombre+' · '+formatearMilisegundos(actual.dato.tiempoMs)
      : (resultado==='nuevo'?'¡Nuevo récord de campeonato! ':'¡Podio registrado! ')+actual.dato.posicion+'.º · '+actual.dato.puntos+' puntos';
     avisos.forEach(fn=>fn(texto));
    }
   }
  }catch(e){emitir({error:mensajeErrorRecords(e)});}
  finally{emitir({sincronizando:false});}
 })().finally(()=>{trabajo=null;});
 return trabajo;
}
export function encolarRecord(r:RegistroPendiente){
 if(r.tipo==='vuelta'?!vueltaValida(r.dato):!campeonatoValido(r.dato))return;
 if(r.tipo==='campeonato')conservarPodio(r.dato,'pendiente');
 // Conservar la referencia del registro en curso si no lo supera otro.
 const nueva=combinarPendientes(pendientes,r);
 if(nueva.length===pendientes.length&&nueva.every((p,i)=>p===pendientes[i]))return;
 pendientes=nueva;
 persistir();
 void sincronizarRecords();
}
