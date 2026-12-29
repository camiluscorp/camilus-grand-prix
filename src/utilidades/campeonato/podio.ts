import {clasificarCampeonato,TOTAL_GP,type Campeonato,type ClasificadoPiloto} from './temporada';

export const METALES={
  1:{nombre:'Oro',claro:'#ffe5a3',medio:'#d6a142',oscuro:'#80601f'},
  2:{nombre:'Plata',claro:'#e5efff',medio:'#a1b1c7',oscuro:'#586b80'},
  3:{nombre:'Bronce',claro:'#ffd2a8',medio:'#c17c4a',oscuro:'#75442d'},
} as const;
export type PuestoMedalla=keyof typeof METALES;
export interface EscalonCampeonato {puesto:PuestoMedalla;pilotos:readonly ClasificadoPiloto[]}
export interface ResultadoPodioCampeonato {
 jugador:ClasificadoPiloto;
 escalones:readonly EscalonCampeonato[];
}

/** Se premia la tabla acumulada, no el último GP ni los constructores.
 * Los empates exactos conservan el mismo puesto y metal de la tabla.
 * Las posiciones omitidas por un empate quedan vacías. */
export function obtenerPodioCampeonato(c:Campeonato,pilotos=clasificarCampeonato(c).pilotos):ResultadoPodioCampeonato|null{
 if(c.resultados.length!==TOTAL_GP||c.resultados.every(r=>r.estado==='cancelado'))return null;
 const jugador=pilotos.find(f=>f.piloto.perfil.tipo==='jugador');
 if(!jugador||jugador.puesto<1||jugador.puesto>3)return null;
 return {jugador,escalones:([2,1,3] as const).map(puesto=>({puesto,pilotos:pilotos.filter(f=>f.puesto===puesto)}))};
}
