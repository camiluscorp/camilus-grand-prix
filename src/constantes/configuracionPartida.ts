import { seleccionarEscenario, type IdEscenario } from '../escenarios/escenarioActivo';
import { esDispositivoTactil } from '../utilidades/dispositivo';
import { CARRERA } from './carrera';
import { OBSTACULOS } from './obstaculos';
import { CONDUCCION } from './conduccion';
export const EQUIPOS = [
 { nombre: 'Camilus Racing', color: '#dc2626' },
 { nombre: 'Chimborazo GP', color: '#2563eb' },
 { nombre: 'Ecuador Motorsport', color: '#eab308' },
] as const;
export const DIFICULTADES = { Principiante: 10, Fácil: 7, Normal: 5, Difícil: 3, Experto: 1 } as const;
export type ConfiguracionPartida = { circuito: IdEscenario; vueltas: number; equipo: number; dificultad: keyof typeof DIFICULTADES; penalizaciones: number; graficos: 'bajo' | 'medio' | 'alto'; volumen: number; silencio: boolean };
export const CONFIGURACION_INICIAL: ConfiguracionPartida = { circuito: 'riobamba', vueltas: CARRERA.vueltas, equipo: 0, dificultad: 'Difícil', penalizaciones: OBSTACULOS.maximoImpactos, graficos: esDispositivoTactil() ? 'medio' : 'alto', volumen: .55, silencio: false };
export const ajustesGraficos = { calidad: 'alto' as ConfiguracionPartida['graficos'] };
// Se aplica exclusivamente antes de montar una nueva carrera.
export function aplicarConfiguracion(c: ConfiguracionPartida) {
 seleccionarEscenario(c.circuito);
 const equipo = EQUIPOS[c.equipo] ?? EQUIPOS[0];
 CARRERA.vueltas = c.vueltas;
 CARRERA.jugador.nombre = equipo.nombre;
 CARRERA.jugador.color = equipo.color;
 OBSTACULOS.maximoImpactos = c.penalizaciones;
 CONDUCCION.colores.carroceria = equipo.color;
 CONDUCCION.colores.carroceriaOscura = equipo.color;
 CONDUCCION.colores.carroceriaClara = equipo.color;
 CONDUCCION.colores.alerones = equipo.color;
 ajustesGraficos.calidad = c.graficos;
}
