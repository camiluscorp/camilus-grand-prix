import {CARRERA} from './carrera';
import {TOTAL_PARTICIPANTES} from './equipos';

export const IA_RIVALES = {
  carriles: [-.62, 0, .62] as const,
  carrilesSalida: [-.42, .42] as const,
  distanciaSalida: 1_300,
  separacionSalida: 550,
  sensibilidadLateral: 1.35,
  distanciaSeguridad: 850,
} as const;

/** Parrilla escalonada de 20; el jugador conserva la salida desde la última plaza. */
export function plazaParrilla(indice:number) {
  return {
    distanciaMeta: IA_RIVALES.distanciaSalida + indice * IA_RIVALES.separacionSalida,
    lateral: IA_RIVALES.carrilesSalida[indice % IA_RIVALES.carrilesSalida.length]!,
  };
}
export const PLAZAS_PARRILLA = Array.from({length:TOTAL_PARTICIPANTES},(_,i)=>plazaParrilla(i));

export function obtenerPilotosRivales() {
  // La escudería elegida sigue teniendo dos coches: el usuario ocupa el primero.
  return CARRERA.parrilla.filter(p=>p.perfil.tipo==='ia').sort((a,b)=>
    b.velocidadMaxima*b.ritmo-a.velocidadMaxima*a.ritmo || a.id-b.id);
}

/** Marca transversal posterior de cada cajón en el renderizado 2D. */
export function lateralMarcaParrilla(distanciaAntesMeta:number):number|undefined {
  const i=Math.round((distanciaAntesMeta-IA_RIVALES.distanciaSalida-230)/IA_RIVALES.separacionSalida);
  const plaza=PLAZAS_PARRILLA[i];
  return plaza && Math.abs(distanciaAntesMeta-plaza.distanciaMeta-230)<100 ? plaza.lateral : undefined;
}
