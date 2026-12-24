import { COLISIONES as C } from '../../constantes/colisiones';
import { CONDUCCION } from '../../constantes/conduccion';
import { COMODINES, cantidadComodines } from '../../constantes/comodines';
import { obtenerEscenarioActivo } from '../../escenarios/escenarioActivo';
import type { EstadoRenderizado } from '../../modelos/MotorGrafico';
import { calcularMarcha } from '../fisica';
import { obtenerRivales } from '../rivales/estadoRivales';
import { distanciaRelativa } from '../rivales/inteligenciaArtificial';

interface Vehiculo { posicion: number; posicionLateral: number; velocidad: number; }
interface Salud { danos: number; espera: number; }
const salud = new WeakMap<Vehiculo, Salud>();
function obtenerSalud(v: Vehiculo): Salud {
  let s = salud.get(v);
  if (!s) { s = { danos: 0, espera: 0 }; salud.set(v, s); }
  return s;
}
function impacto(v: Vehiculo, danos: number, factor: number): void {
  const s = obtenerSalud(v);
  s.danos = Math.min(100, s.danos + danos);
  s.espera = C.intervaloImpacto;
  v.velocidad *= factor;
}
/** Impacto con obstáculos urbanos, cada objeto se registra una sola vez en su módulo. */
export function aplicarImpactoUrbano(v: Vehiculo, danos: number, factor: number) {
  impacto(v, danos, factor);
}
export function obtenerDanos(v: Vehiculo): number { return obtenerSalud(v).danos; }
export function aplicarLimiteDanos(v: Vehiculo, maxima: number): void {
  const factor = 1 - (1 - C.velocidadMinimaDanada) * obtenerDanos(v) / 100;
  v.velocidad = Math.min(v.velocidad, maxima * factor);
}
export function actualizarColisiones(estado: EstadoRenderizado, delta: number): void {
  const asistido=!!estado.pits&&["aproximacion","entrada","servicio","salida"].includes(estado.pits.fase);
  const rivales = obtenerRivales(estado);
  const vehiculos: Vehiculo[] = [estado, ...rivales];
  const longitud = obtenerEscenarioActivo().longitud;
  for (const v of vehiculos) {
    const s = obtenerSalud(v);
    s.espera = Math.max(0, s.espera - delta);
  }
  for (let i = 0; i < vehiculos.length; i++) {
    const a = vehiculos[i]!;
    for (let j = i + 1; j < vehiculos.length; j++) {
      const b = vehiculos[j]!;
      if(asistido&&a===estado&&Math.abs(estado.posicionLateral)>1.1)continue;
      if (Math.abs(distanciaRelativa(a.posicion, b.posicion, longitud)) >= C.longitudVehiculo ||
          Math.abs(a.posicionLateral - b.posicionLateral) >= C.anchoLateral) continue;
      if (obtenerSalud(a).espera > 0 || obtenerSalud(b).espera > 0) continue;
      const diferencia = Math.abs(a.velocidad - b.velocidad);
      if (Math.max(a.velocidad, b.velocidad) < 5) continue;
      const danos = Math.round(Math.min(22, 3 + diferencia * .12));
      impacto(a, danos, .72); impacto(b, danos, .82);
      // Separación lateral sin retroceder el progreso de carrera.
      const signo = a.posicionLateral <= b.posicionLateral ? -1 : 1;
      a.posicionLateral = Math.max(-1.25, Math.min(1.25, a.posicionLateral + signo * .15));
      b.posicionLateral = Math.max(-.85, Math.min(.85, b.posicionLateral - signo * .15));
    }
  }
  if (!asistido && Math.abs(estado.posicionLateral) >= CONDUCCION.limiteDesplazamiento &&
      estado.velocidad >= C.velocidadMinimaBarrera && obtenerSalud(estado).espera === 0) {
    impacto(estado, Math.round(Math.min(25, 4 + estado.velocidad * .09)), .55);
    estado.posicionLateral = Math.sign(estado.posicionLateral) * 1.05;
  }
  aplicarLimiteDanos(estado, CONDUCCION.velocidadMaxima);
  for (const r of rivales) aplicarLimiteDanos(r, r.velocidadMaxima);
  estado.fueraPista = !asistido && Math.abs(estado.posicionLateral) > CONDUCCION.limitePista;
  estado.marcha = calcularMarcha(estado.velocidad);
}

/** Recupera puntos de integridad sin alterar penalizaciones ni velocidad. */
export function repararMonoplaza(v: Vehiculo, puntos: number): boolean {
 const s = obtenerSalud(v);
 if (s.danos <= 0 || puntos <= 0) return false;
 s.danos = Math.max(0, s.danos - puntos);
 return true;
}

/** Reparación instantánea: a diferencia del servicio de pits, solo se permite
 * en los circuitos ficticios y con un comodín disponible. */
export function repararConComodin(v: Vehiculo, disponibles: number): boolean {
  if (cantidadComodines(obtenerEscenarioActivo()) === 0 || disponibles <= 0) return false;
  return repararMonoplaza(v, COMODINES.recuperacion);
}
