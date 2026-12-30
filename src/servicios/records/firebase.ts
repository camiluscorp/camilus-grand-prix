import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, signInAnonymously, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator, doc, collection, collectionGroup, query, orderBy, limit, startAfter, getDocsFromServer, getDocFromServer, runTransaction, serverTimestamp, Timestamp,
 type DocumentData, type QueryDocumentSnapshot } from 'firebase/firestore';
import { firebaseConfig, firebaseConfigurado, usarEmuladores } from './configuracion';
import { mejoraVuelta, mejoraCampeonato, vueltaValida, campeonatoValido, type RecordVuelta, type RecordCampeonato, type RegistroPendiente, type Publicado } from './modelos';
import type { IdEscenario } from '../../escenarios/escenarioActivo';

let conexion:Promise<{uid:string;db:ReturnType<typeof getFirestore>}>|null=null;
async function conectar(){
 if(!firebaseConfigurado)throw new Error('firebase-no-configurado');
 if(!conexion)conexion=(async()=>{
  const app=getApps().length?getApp():initializeApp(firebaseConfig);
  const auth=getAuth(app);
  const db=getFirestore(app);
  if(usarEmuladores&&!auth.emulatorConfig){
   connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});
   connectFirestoreEmulator(db,'127.0.0.1',8089);
  }
  await auth.authStateReady();
  const user=auth.currentUser??(await signInAnonymously(auth)).user;
  return {uid:user.uid,db};
 })().catch(e=>{conexion=null;throw e;});
 return conexion;
}
function datos<T extends RecordVuelta|RecordCampeonato>(d:T,uid:string){
 return {...d,uid,fechaHora:Timestamp.fromMillis(d.fechaHora),registradoEn:serverTimestamp()};
}
export async function publicar(registro:RegistroPendiente):Promise<'nuevo'|'podio'|'sin-mejora'> {
 const {db,uid}=await conectar();
 if(registro.tipo==='vuelta'){
  const d=registro.dato;
  if(!vueltaValida(d))throw new Error('registro-invalido');
  const ref=doc(db,'records_vueltas',d.circuitoId,'pilotos',uid);
  return runTransaction(db,async tx=>{
   const anterior=await tx.get(ref);
   if(!mejoraVuelta(d,anterior.exists()?anterior.data() as RecordVuelta:undefined))return 'sin-mejora';
   tx.set(ref,datos(d,uid));return 'nuevo';
  });
 }
 const d=registro.dato;
 if(!campeonatoValido(d))throw new Error('registro-invalido');
 const historial=doc(db,'historial_campeonatos',uid,'podios',d.campeonatoId);
 const ranking=doc(db,'ranking_campeonatos',uid);
 return runTransaction(db,async tx=>{
  const h=await tx.get(historial),r=await tx.get(ranking);
  if(h.exists())return 'sin-mejora'; // La misma temporada nunca se duplica.
  const mejor=mejoraCampeonato(d,r.exists()?r.data() as RecordCampeonato:undefined);
  const payload=datos(d,uid);
  tx.set(historial,payload);
  if(mejor)tx.set(ranking,payload);
  return mejor?'nuevo':'podio';
 });
}
function leer<T extends RecordVuelta|RecordCampeonato>(d:DocumentData|undefined,validar:(d:T)=>boolean):Publicado<T>|null {
 if(!d||typeof d.uid!=='string'||!(d.fechaHora instanceof Timestamp)||!(d.registradoEn instanceof Timestamp))return null;
 const r={...d,fechaHora:d.fechaHora.toMillis(),registradoEn:d.registradoEn.toMillis()} as unknown as Publicado<T>;
 return validar(r)?r:null;
}
function filas<T extends RecordVuelta|RecordCampeonato>(docs:readonly QueryDocumentSnapshot[],validar:(d:T)=>boolean):Publicado<T>[] {
 return docs.map(d=>leer(d.data(),validar)).filter((d):d is Publicado<T>=>d!==null);
}
export async function consultarVueltas(circuito:IdEscenario){
 const {db,uid}=await conectar();
 const ruta=collection(db,'records_vueltas',circuito,'pilotos');
 const [ranking,propio]=await Promise.all([
  getDocsFromServer(query(ruta,orderBy('tiempoMs','asc'),orderBy('registradoEn','asc'),limit(10))),
  getDocFromServer(doc(ruta,uid)),
 ]);
 return {uid,filas:filas(ranking.docs,vueltaValida),propio:leer(propio.data(),vueltaValida)};
}
export async function consultarCampeonatos(){
 const {db,uid}=await conectar();
 // Los historiales ya contienen un documento inmutable por campeonato desde 2.20.0.
 // Una consulta de grupo incorpora todos esos resultados sin copiar, migrar ni sobrescribir.
 const [ranking,propio]=await Promise.all([
  getDocsFromServer(query(collectionGroup(db,'podios'),orderBy('puntos','desc'),orderBy('posicion','asc'),orderBy('victorias','desc'),orderBy('registradoEn','asc'),limit(10))),
  getDocFromServer(doc(db,'ranking_campeonatos',uid)),
 ]);
 const registros=filas(ranking.docs,campeonatoValido);
 return {uid,filas:registros,propio:leer(propio.data(),campeonatoValido),omitidos:ranking.size-registros.length};
}
export type CursorHistorial=QueryDocumentSnapshot<DocumentData,DocumentData>;
export async function consultarHistorial(cursor?:CursorHistorial){
 const {db,uid}=await conectar();
 const ruta=collection(db,'historial_campeonatos',uid,'podios');
 const orden=orderBy('fechaHora','desc');
 const respuesta=await getDocsFromServer(cursor?query(ruta,orden,startAfter(cursor),limit(25)):query(ruta,orden,limit(25)));
 const registros=filas(respuesta.docs,campeonatoValido);
 return {uid,filas:registros,omitidos:respuesta.size-registros.length,cursor:respuesta.docs.length===25?respuesta.docs.at(-1):undefined};
}
