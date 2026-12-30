import { APLICACION } from '../../constantes/aplicacion';
import { EQUIPOS } from '../../constantes/equipos';
import { CATALOGO_CIRCUITOS, type IdEscenario } from '../../escenarios/escenarioActivo';
import type { EstadisticasCarrera } from '../../modelos/Carrera';
import { nombrePilotoValido, normalizarNombrePiloto } from '../../utilidades/nombrePiloto';
import { obtenerPodioCampeonato } from '../../utilidades/campeonato/podio';
import type { Campeonato, ModoJuego } from '../../utilidades/campeonato/temporada';

interface Identidad {
 piloto:string;
 equipoId:string;
 fechaHora:number; // Milisegundos Unix del evento, no del envío posterior.
 version:string;
}
export interface RecordVuelta extends Identidad {
 circuitoId:IdEscenario;
 tiempoMs:number;
 modo:ModoJuego;
}
export interface RecordCampeonato extends Identidad {
 campeonatoId:string;
 posicion:1|2|3;
 puntos:number;
 victorias:number;
 calendario:readonly IdEscenario[];
}
export type RegistroPendiente={tipo:'vuelta';dato:RecordVuelta}|{tipo:'campeonato';dato:RecordCampeonato};
export type Publicado<T> = T & {uid:string;registradoEn:number};
export const MAX_TIEMPO_MS=86_400_000;
const circuitoValido=(id:unknown):id is IdEscenario=>CATALOGO_CIRCUITOS.some(c=>c.id===id);
const equipoValido=(id:unknown)=>EQUIPOS.some(e=>e.id===id);
function identidadValida(d:Identidad) {
 return typeof d.piloto==='string' && nombrePilotoValido(d.piloto) && equipoValido(d.equipoId) &&
  Number.isSafeInteger(d.fechaHora)&&d.fechaHora>0 && typeof d.version==='string' && /^\d+\.\d+\.\d+$/.test(d.version);
}
export function vueltaValida(d:RecordVuelta) {
 return identidadValida(d)&&circuitoValido(d.circuitoId)&&Number.isInteger(d.tiempoMs)&&d.tiempoMs>0&&d.tiempoMs<=MAX_TIEMPO_MS&&(d.modo==='simple'||d.modo==='campeonato');
}
export function campeonatoValido(d:RecordCampeonato) {
 return identidadValida(d)&&typeof d.campeonatoId==='string'&&/^[a-zA-Z0-9-]{1,80}$/.test(d.campeonatoId)&&[1,2,3].includes(d.posicion)&&
  Number.isInteger(d.puntos)&&d.puntos>0&&d.puntos<=100&&Number.isInteger(d.victorias)&&d.victorias>=0&&d.victorias<=4&&d.victorias*25<=d.puntos&&
  Array.isArray(d.calendario)&&d.calendario.length===4&&new Set(d.calendario).size===4&&d.calendario.every(circuitoValido);
}
export function extraerVuelta(carrera:EstadisticasCarrera,circuitoId:IdEscenario,modo:ModoJuego):RecordVuelta|null {
 if(!carrera.finalizada||carrera.descalificada||carrera.vueltasCompletadas<carrera.vueltasTotales||carrera.mejorVuelta===null||!carrera.mejorVueltaFecha)return null;
 const jugador=carrera.clasificacion.find(p=>p.jugador);
 if(!jugador||jugador.tiempoFinal===null)return null;
 const dato:RecordVuelta={circuitoId,modo,piloto:normalizarNombrePiloto(jugador.perfil.nombre),equipoId:jugador.equipoId,
  tiempoMs:Math.floor(carrera.mejorVuelta*1000),fechaHora:carrera.mejorVueltaFecha,version:APLICACION.version};
 return vueltaValida(dato)?dato:null;
}
export function extraerCampeonato(c:Campeonato,fechaHora=Date.now()):RecordCampeonato|null {
 const podio=obtenerPodioCampeonato(c);
 if(!podio)return null;
 const p=podio.jugador;
 const dato:RecordCampeonato={campeonatoId:c.id,piloto:normalizarNombrePiloto(p.piloto.perfil.nombre),equipoId:p.piloto.equipoId,
   posicion:p.puesto as 1|2|3,puntos:p.puntos,victorias:p.llegadas[0]??0,calendario:[...c.calendario],fechaHora,version:APLICACION.version};
 return campeonatoValido(dato)?dato:null;
}
/** Un empate exacto conserva el récord publicado antes; no se reemplaza por otro nombre/modo. */
export function mejoraVuelta(nueva:Pick<RecordVuelta,'tiempoMs'>,actual?:Pick<RecordVuelta,'tiempoMs'>):boolean {
 return !actual||nueva.tiempoMs<actual.tiempoMs;
}
export function mejoraCampeonato(nuevo:Pick<RecordCampeonato,'puntos'|'posicion'|'victorias'>,actual?:Pick<RecordCampeonato,'puntos'|'posicion'|'victorias'>):boolean {
 return !actual||nuevo.puntos>actual.puntos||nuevo.puntos===actual.puntos&&(nuevo.posicion<actual.posicion||nuevo.posicion===actual.posicion&&nuevo.victorias>actual.victorias);
}
export function clavePendiente(r:RegistroPendiente):string {
 return r.tipo==='vuelta'?'v:'+r.dato.circuitoId:'c:'+r.dato.campeonatoId;
}
export function combinarPendientes(lista:readonly RegistroPendiente[],nuevo:RegistroPendiente):RegistroPendiente[] {
 const i=lista.findIndex(r=>clavePendiente(r)===clavePendiente(nuevo));
 if(i<0)return [...lista,nuevo];
 const previo=lista[i];
 if(nuevo.tipo==='vuelta'&&previo.tipo==='vuelta'&&mejoraVuelta(nuevo.dato,previo.dato))return lista.map((r,j)=>j===i?nuevo:r);
 return [...lista];
}
export function formatearMilisegundos(ms:number):string {
 return String(Math.floor(ms/60000)).padStart(2,'0')+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+'.'+String(ms%1000).padStart(3,'0');
}
