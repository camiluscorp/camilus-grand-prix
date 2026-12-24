import {PERFILES_RIVALES, type PerfilPiloto} from './perfilesPilotos';
import {normalizarNombrePiloto} from '../utilidades/nombrePiloto';

export type NivelCompetitivo = 'Puntero' | 'Media parrilla' | 'En desarrollo';

/** Escuderías ficticias de Camilus GP. Los dos coches comparten paquete mecánico. */
export const EQUIPOS = [
  {id: 'camilus', nombre: 'Camilus Racing', color: '#dc2626', colorSecundario: '#f8fafc', nivel: 'Puntero', velocidadMaxima: 340, aceleracion: 65, frenado: 160, agarre: 1.02},
  {id: 'chimborazo', nombre: 'Chimborazo GP', color: '#2563eb', colorSecundario: '#c7e8ff', nivel: 'Media parrilla', velocidadMaxima: 322, aceleracion: 62, frenado: 158, agarre: 1.00},
  {id: 'ecuador', nombre: 'Ecuador Motorsport', color: '#eab308', colorSecundario: '#17212e', nivel: 'Media parrilla', velocidadMaxima: 320, aceleracion: 61, frenado: 154, agarre: .98},
  {id: 'andes', nombre: 'Andes Racing', color: '#153e88', colorSecundario: '#efeee8', nivel: 'Puntero', velocidadMaxima: 335, aceleracion: 64, frenado: 165, agarre: 1.04},
  {id: 'condor', nombre: 'Cóndor GP', color: '#f69016', colorSecundario: '#22252c', nivel: 'En desarrollo', velocidadMaxima: 307, aceleracion: 58, frenado: 147, agarre: .95},
  {id: 'volcan', nombre: 'Volcán Motorsport', color: '#188359', colorSecundario: '#e6f7ef', nivel: 'Media parrilla', velocidadMaxima: 325, aceleracion: 60, frenado: 162, agarre: 1.03},
  {id: 'sierra', nombre: 'Sierra Speed', color: '#8b53d7', colorSecundario: '#f3eafc', nivel: 'En desarrollo', velocidadMaxima: 298, aceleracion: 56, frenado: 145, agarre: .93},
  {id: 'elite', nombre: 'Élite Racing', color: '#d5dbe2', colorSecundario: '#303e55', nivel: 'Media parrilla', velocidadMaxima: 316, aceleracion: 60, frenado: 151, agarre: .98},
  {id: 'pacifico', nombre: 'Pacífico GP', color: '#00b9be', colorSecundario: '#102e38', nivel: 'En desarrollo', velocidadMaxima: 304, aceleracion: 57, frenado: 150, agarre: .96},
  {id: 'apex', nombre: 'Apex Ecuador', color: '#ea602c', colorSecundario: '#fff0da', nivel: 'Puntero', velocidadMaxima: 337, aceleracion: 66, frenado: 158, agarre: 1.01},
] as const satisfies readonly {id:string; nombre:string; color:string; colorSecundario:string; nivel:NivelCompetitivo; velocidadMaxima:number; aceleracion:number; frenado:number; agarre:number}[];

export type Equipo = typeof EQUIPOS[number];
export interface PlazaPiloto {
  id:number; equipoId:Equipo['id']; nombre:string; color:string; colorSecundario:string;
  nivel:NivelCompetitivo; velocidadMaxima:number; aceleracion:number; frenado:number; agarre:number;
  /** Diferencia de conducción entre compañeros, no de paquete mecánico. */
  ritmo:number;
  agresividad:number;
}
export interface Piloto extends PlazaPiloto {perfil:PerfilPiloto}
export const PILOTOS: readonly PlazaPiloto[] = EQUIPOS.flatMap((e,i) =>
  [0,1].map(j => ({
    ...e, equipoId:e.id, id:i*2+j+1, ritmo: j===0 ? 1.008-(i%3)*.004 : .986+(i%4)*.005, agresividad:1,
  }))
);
export const TOTAL_PARTICIPANTES = PILOTOS.length;

/** Una plaza libre inicial (#1), 19 identidades permanentes. Si el usuario elige
 * otra escudería, su primer piloto pasa al asiento libre de Camilus Racing.
 * El dorsal y el paquete mecánico pertenecen a la plaza; el perfil al piloto. */
export function crearParrillaPilotos(indiceEquipo:number,nombreJugador:string):Piloto[] {
  const equipo=EQUIPOS[indiceEquipo]??EQUIPOS[0];
  const dorsal=PILOTOS.find(p=>p.equipoId===equipo.id)!.id;
  return PILOTOS.map(plaza=>{
    if(plaza.id===dorsal)return {...plaza,perfil:{tipo:'jugador',id:'jugador',nombre:normalizarNombrePiloto(nombreJugador)||'Tu piloto'}};
    const habitual=plaza.id===1?dorsal:plaza.id;
    const perfil=PERFILES_RIVALES[habitual-2]!;
    return {...plaza,perfil,ritmo:perfil.ritmo,agresividad:perfil.agresividad};
  });
}
