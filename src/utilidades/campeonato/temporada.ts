import { EQUIPOS, crearParrillaPilotos, type Piloto } from '../../constantes/equipos';
import type { ConfiguracionPartida } from '../../constantes/configuracionPartida';
import { CATALOGO_CIRCUITOS, type IdEscenario } from '../../escenarios/escenarioActivo';
import type { EstadisticasCarrera, FilaClasificacion } from '../../modelos/Carrera';

export const TOTAL_GP = 4;
export const PUNTOS_GP = [25,18,15,12,10,8,6,4,2,1] as const;
export type ModoJuego = 'simple' | 'campeonato';

export interface FilaResultadoGP extends FilaClasificacion {
  puntos: number;
  descalificado: boolean;
  abandonado?: boolean;
  sinSalida?: boolean;
}
export interface ResultadoGP {
  circuito: IdEscenario;
  tiempo: number;
  estado: "finalizado"|"descalificado"|"abandonado"|"cancelado";
  filas: readonly FilaResultadoGP[];
}
export interface Campeonato {
  readonly id: string;
  readonly configuracion: Readonly<ConfiguracionPartida>;
  readonly calendario: readonly IdEscenario[];
  readonly parrilla: readonly Piloto[];
  readonly resultados: readonly ResultadoGP[];
}

/** Sorteo uniforme sin reemplazo; la temporada conserva este orden. */
export function sortearCalendario(aleatorio = Math.random): IdEscenario[] {
  const disponibles: IdEscenario[] = CATALOGO_CIRCUITOS.map(c => c.id);
  for (let i = disponibles.length-1; i>0; i--) {
    const j = Math.floor(aleatorio() * (i+1));
    [disponibles[i], disponibles[j]] = [disponibles[j], disponibles[i]];
  }
  return disponibles.slice(0,TOTAL_GP);
}

export function crearCampeonato(configuracion: ConfiguracionPartida, calendario: readonly IdEscenario[]): Campeonato {
  const ids = new Set(CATALOGO_CIRCUITOS.map(c => c.id));
  if (calendario.length !== TOTAL_GP || new Set(calendario).size !== TOTAL_GP || calendario.some(id => !ids.has(id))) {
    throw new Error('El calendario necesita cuatro circuitos distintos.');
  }
  return {
    id: globalThis.crypto?.randomUUID?.() ?? ('gp-'+Date.now()+'-'+Math.random().toString(36).slice(2)),
    configuracion: {...configuracion, circuito: calendario[0]},
    calendario: [...calendario],
    parrilla: crearParrillaPilotos(configuracion.equipo, configuracion.nombrePiloto),
    resultados: [],
  };
}

export function puntosGP(puesto: number, descalificado = false): number {
  return !descalificado && Number.isInteger(puesto) && puesto >= 1 ? PUNTOS_GP[puesto-1] ?? 0 : 0;
}

/** Un GP se registra una sola vez y únicamente en el orden del calendario.
 * Se verifica la parrilla efectiva para no mezclar dorsales, equipos o perfiles.
 * Las posiciones proceden del motor; no se simulan resultados independientes. */
function validarGP(c: Campeonato, indice: number, circuito: IdEscenario, carrera: EstadisticasCarrera): boolean {
  if (indice !== c.resultados.length || indice >= TOTAL_GP || c.calendario[indice] !== circuito) return false;
  const filas = carrera.clasificacion;
  if (filas.length !== c.parrilla.length
      || new Set(filas.map(f => f.id)).size !== c.parrilla.length
      || new Set(filas.map(f => f.puesto)).size !== filas.length
      || filas.some(f => {
        const p = c.parrilla.find(p => p.id === f.id);
        return !p || p.equipoId !== f.equipoId || p.perfil.id !== f.perfil.id || p.perfil.nombre !== f.perfil.nombre
          || f.jugador !== (p.perfil.tipo === 'jugador') || !Number.isInteger(f.puesto) || f.puesto < 1 || f.puesto > filas.length;
      })) return false;
  const jugador = filas.find(f => f.jugador);
  return !!jugador && jugador.puesto === carrera.puesto;
}

export function registrarGP(c: Campeonato, indice: number, circuito: IdEscenario, carrera: EstadisticasCarrera): Campeonato {
  if(!carrera.finalizada || !validarGP(c,indice,circuito,carrera))return c;
  const filas=carrera.clasificacion;
  if(!carrera.descalificada && filas.find(f=>f.jugador)?.tiempoFinal===null)return c;
  const resultado: ResultadoGP = {
    circuito, tiempo: carrera.tiempo, estado: carrera.descalificada?"descalificado":"finalizado",
    filas: [...filas].sort((a,b)=>a.puesto-b.puesto).map(f => ({
      ...f,
      descalificado: f.jugador && carrera.descalificada,
      puntos: puntosGP(f.puesto, f.jugador && carrera.descalificada),
    })),
  };
  return {...c, resultados:[...c.resultados,resultado]};
}

/** El abandono no reinicia el torneo. El jugador queda sin puntos; los
 * rivales se ordenan según el estado real al salir. Antes de la largada
 * se consume esa fecha sin otorgar puntos ni posiciones de desempate. */
export function registrarAbandonoGP(c: Campeonato, indice: number, circuito: IdEscenario, carrera: EstadisticasCarrera): Campeonato {
  if(carrera.finalizada)return registrarGP(c,indice,circuito,carrera);
  if(!validarGP(c,indice,circuito,carrera))return c;
  const sinSalida=carrera.tiempo<=0;
  const orden=[...carrera.clasificacion].sort((a,b)=>Number(a.jugador)-Number(b.jugador)||a.puesto-b.puesto);
  const resultado:ResultadoGP={
    circuito,tiempo:carrera.tiempo,estado:sinSalida?'cancelado':'abandonado',
    filas:orden.map((f,i)=>({...f,puesto:i+1,abandonado:f.jugador,sinSalida,
      descalificado:false,puntos:sinSalida||f.jugador?0:puntosGP(i+1)})),
  };
  return {...c,resultados:[...c.resultados,resultado]};
}

export function etiquetaResultadoGP(r:ResultadoGP):string{
  const f=r.filas.find(f=>f.jugador);
  return r.estado==='cancelado'?'Cancelado':r.estado==='abandonado'?'Abandono (DNF)':r.estado==='descalificado'?'Descalificado (DSQ)':f?'P'+f.puesto:'Finalizado';
}

interface Registro {
  puntos: number;
  ultimoGP: number;
  llegadas: number[];
}
export interface ClasificadoPiloto extends Registro {
  piloto: Piloto;
  puesto: number;
}
export interface ClasificadoConstructor extends Registro {
  equipo: typeof EQUIPOS[number];
  pilotos: readonly Piloto[];
  puesto: number;
}

function registro(filas: readonly FilaResultadoGP[], ultima: readonly FilaResultadoGP[]): Registro {
  const sumar = (fs: readonly FilaResultadoGP[]) => fs.reduce((s,f)=>s+f.puntos,0);
  const llegadas = Array<number>(20).fill(0);
  for (const f of filas) if (!f.descalificado && !f.abandonado && !f.sinSalida) llegadas[f.puesto-1]++;
  return {puntos:sumar(filas), ultimoGP:sumar(ultima), llegadas};
}

/** Desempate FIA: cantidad de primeras posiciones, segundas, etc.
 * Si persiste la igualdad exacta, se comparte puesto: el juego no tiene
 * clasificación previa cronometrada para aplicar el último criterio FIA. */
export function compararPuntos(a: Pick<Registro,'puntos'|'llegadas'>, b: Pick<Registro,'puntos'|'llegadas'>): number {
  if (a.puntos !== b.puntos) return b.puntos-a.puntos;
  for (let i = 0; i < Math.max(a.llegadas.length,b.llegadas.length); i++) {
    const diferencia = (b.llegadas[i]??0)-(a.llegadas[i]??0);
    if (diferencia) return diferencia;
  }
  return 0;
}
function ordenar<T extends Registro>(filas: T[]): (T & {puesto:number})[] {
  filas.sort(compararPuntos);
  let puesto = 1;
  return filas.map((f,i) => {
    if (i && compararPuntos(filas[i-1],f)!==0) puesto=i+1;
    return {...f,puesto};
  });
}

export function clasificarCampeonato(c: Campeonato): {pilotos:ClasificadoPiloto[];constructores:ClasificadoConstructor[]} {
  const todas = c.resultados.flatMap(r=>r.filas);
  const ultima = c.resultados.at(-1)?.filas ?? [];
  const pilotos = ordenar(c.parrilla.map(piloto => ({
    piloto, ...registro(todas.filter(f=>f.id===piloto.id),ultima.filter(f=>f.id===piloto.id)),
  })));
  const constructores = ordenar(EQUIPOS.map(equipo => ({
    equipo, pilotos:c.parrilla.filter(p=>p.equipoId===equipo.id),
    ...registro(todas.filter(f=>f.equipoId===equipo.id),ultima.filter(f=>f.equipoId===equipo.id)),
  })));
  return {pilotos,constructores};
}
