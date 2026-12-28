import { seleccionarEscenario, CIRCUITO_INICIAL, type IdEscenario } from '../escenarios/escenarioActivo';
import { esDispositivoTactil } from '../utilidades/dispositivo';
import { CARRERA } from './carrera';
import { OBSTACULOS } from './obstaculos';
import { CONDUCCION } from './conduccion';
import { EQUIPOS, crearParrillaPilotos } from './equipos';
import {nombrePilotoValido,normalizarNombrePiloto} from '../utilidades/nombrePiloto';
export { EQUIPOS } from './equipos';
export const DIFICULTADES = { Principiante: 10, Fácil: 7, Normal: 5, Difícil: 3, Experto: 1 } as const;
export type ConfiguracionPartida = { circuito: IdEscenario; vueltas: number; equipo: number; nombrePiloto:string; dificultad: keyof typeof DIFICULTADES; penalizaciones: number; graficos: 'bajo' | 'medio' | 'alto'; volumen: number; silencio: boolean };
export const CONFIGURACION_INICIAL: ConfiguracionPartida = { circuito: CIRCUITO_INICIAL, vueltas: CARRERA.vueltas, equipo: 0, nombrePiloto:'', dificultad: 'Difícil', penalizaciones: OBSTACULOS.maximoImpactos, graficos: esDispositivoTactil() ? 'medio' : 'alto', volumen: .55, silencio: false };
export const ajustesGraficos = { calidad: 'alto' as ConfiguracionPartida['graficos'] };
// Se aplica exclusivamente antes de montar una nueva carrera.
export function aplicarConfiguracion(c: ConfiguracionPartida) {
 if(!nombrePilotoValido(c.nombrePiloto))throw new Error('El nombre del piloto no es válido.');
 seleccionarEscenario(c.circuito);
 const equipo = EQUIPOS[c.equipo] ?? EQUIPOS[0];
 CARRERA.vueltas = c.vueltas;
 CARRERA.parrilla=crearParrillaPilotos(c.equipo,normalizarNombrePiloto(c.nombrePiloto));
 const piloto=CARRERA.parrilla.find(p=>p.perfil.tipo==='jugador')!;
 Object.assign(CARRERA.jugador,piloto);
 CONDUCCION.velocidadMaxima=equipo.velocidadMaxima;
 CONDUCCION.aceleracion=equipo.aceleracion;
 CONDUCCION.frenado=equipo.frenado;
 CONDUCCION.fuerzaCentrifuga=.85/equipo.agarre;
 CONDUCCION.marchas=[45,85,125,165,205,250,295,340].map(v=>Math.round(v*equipo.velocidadMaxima/340));
 OBSTACULOS.maximoImpactos = c.penalizaciones;
 CONDUCCION.colores.carroceria = equipo.color;
 CONDUCCION.colores.carroceriaOscura = equipo.color;
 CONDUCCION.colores.carroceriaClara = equipo.color;
 CONDUCCION.colores.detalles = equipo.colorSecundario;
 CONDUCCION.colores.alerones = equipo.color;
 ajustesGraficos.calidad = c.graficos;
}
