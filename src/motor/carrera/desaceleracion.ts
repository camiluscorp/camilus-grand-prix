import { CARRERA } from '../../constantes/carrera';
import { CONDUCCION } from '../../constantes/conduccion';
import { obtenerCurvaturaCircuito } from '../../escenarios/escenarioActivo';
import type { EstadoRenderizado } from '../../modelos/MotorGrafico';
import { calcularMarcha } from '../fisica';
import { actualizarRivales } from '../rivales/estadoRivales';

export interface Desaceleracion {
  transcurrido: number;
  velocidadInicial: number;
  carril: number;
}

/** El resultado oficial ya está registrado al crear esta fase de conducción. */
export function iniciarDesaceleracion(estado: EstadoRenderizado): Desaceleracion {
  const carriles = [-.62, 0, .62];
  const carril = carriles.reduce((a, b) =>
    Math.abs(a - estado.posicionLateral) <= Math.abs(b - estado.posicionLateral) ? a : b);
  return { transcurrido: 0, velocidadInicial: Math.max(0, estado.velocidad), carril };
}

/**
 * Fase visual posterior a la meta. Integra el tiempo activo real en pasos
 * pequeños para que los diez segundos no dependan de los FPS.
 * No actualiza cronómetro, clasificación, vueltas ni daños oficiales.
 */
export function actualizarDesaceleracion(
  estado: EstadoRenderizado, fase: Desaceleracion, delta: number,
): boolean {
  const duracion = CARRERA.segundosDesaceleracion;
  let restante = Math.min(Math.max(0, delta), duracion - fase.transcurrido);
  while (restante > 1e-8) {
    const dt = Math.min(.05, restante);
    const velocidadAnterior = estado.velocidad;
    fase.transcurrido = Math.min(duracion, fase.transcurrido + dt);
    const progreso = fase.transcurrido / duracion;

    // Frenada progresiva hasta detenerse, con orientación a la geometría de pista.
    estado.velocidad = fase.velocidadInicial * Math.max(0, 1 - progreso);
    estado.posicion += (velocidadAnterior + estado.velocidad) / 2 / 3.6 * dt * 100;
    estado.posicionLateral += (fase.carril - estado.posicionLateral) * (1 - Math.exp(-1.5 * dt));
    estado.curvatura = obtenerCurvaturaCircuito(estado.posicion);
    estado.fueraPista = Math.abs(estado.posicionLateral) > CONDUCCION.limitePista;
    estado.inclinacion *= Math.exp(-8 * dt);
    estado.marcha = calcularMarcha(estado.velocidad);
    estado.frenando = estado.velocidad > 0;

    // Los demás monoplazas mantienen su IA de tráfico para evitar que se
    // congelen visualmente, sin modificar los resultados ya registrados.
    actualizarRivales(estado, dt);
    restante -= dt;
  }
  if (duracion - fase.transcurrido <= 1e-8) {
    fase.transcurrido = duracion;
    estado.velocidad = 0;
    estado.marcha = calcularMarcha(0);
    estado.frenando = false;
    return true;
  }
  return false;
}
