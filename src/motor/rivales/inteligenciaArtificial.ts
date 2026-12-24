import type { EstadoRenderizado } from '../../modelos/MotorGrafico';
import type { Rival } from '../../modelos/Rival';
import type { ContratoEscenario } from '../../escenarios/ContratoEscenario';
import { IA_RIVALES as IA } from '../../constantes/rivales';

export type Trafico = { id: number; posicion: number; velocidad: number; posicionLateral: number; carrilObjetivo: number };

const limitar = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
const avanzarHacia = (a: number, b: number, paso: number) => a + limitar(b - a, -paso, paso);
const distanciaAdelante = (desde: number, hasta: number, longitud: number) =>
  ((hasta - desde) % longitud + longitud) % longitud;

/** Distancia relativa con signo en un circuito cerrado, aunque cambie la vuelta. */
export function distanciaRelativa(desde: number, hasta: number, longitud: number): number {
  return distanciaAdelante(desde - longitud / 2, hasta, longitud) - longitud / 2;
}

function limiteCurva(rival: Rival, escenario: ContratoEscenario): number {
  let velocidad = rival.velocidadMaxima;
  // Anticipa las curvas hasta 80 m. La curva más exigente limita la velocidad.
  for (let distancia = 0; distancia <= 8_000; distancia += 2_000) {
    const intensidad = limitar(
      Math.abs(escenario.obtenerCurvatura(rival.posicion + distancia)) / .65, 0, 1,
    );
    const peralte = Math.abs(escenario.obtenerPeralte?.(rival.posicion + distancia) ?? 0);
    const objetivo = rival.velocidadMaxima * (1 - intensidad * .46 / (rival.agarre*rival.ritmo) * (1 - Math.min(.60, peralte * 2.4)));
    const metros = distancia / 100;
    // Velocidad máxima desde la que todavía se puede frenar antes de la curva.
    const admisible = Math.sqrt((objetivo / 3.6) ** 2 + 2 * (rival.frenado / 3.6) * metros) * 3.6;
    velocidad = Math.min(velocidad, admisible);
  }
  return velocidad;
}

function carrilSeguro(rival: Rival, carril: number, trafico: Trafico[], longitud: number) {
  return !trafico.some(otro => otro.id !== rival.id &&
    Math.min(Math.abs(otro.posicionLateral - carril), Math.abs(otro.carrilObjetivo - carril)) < .40 &&
    Math.abs(distanciaRelativa(rival.posicion, otro.posicion, longitud)) < 1_800);
}

export function simularRivales(
  rivales: Rival[], jugador: EstadoRenderizado, delta: number, escenario: ContratoEscenario,
  obstaculos: readonly Trafico[] = [],
): void {
  if (!Number.isFinite(delta) || delta <= 0) return;
  // Mismo tiempo de simulación que la física del jugador.
  const dt = Math.min(delta, .1);
  const longitud = escenario.longitud;
  const trafico: Trafico[] = [
    ...obstaculos,
    ...rivales.map(r => ({
      id:r.id,posicion:r.posicion,velocidad:r.velocidad,
      posicionLateral:r.posicionLateral,carrilObjetivo:r.carrilObjetivo,
    })),
    { id:-1,posicion:jugador.posicion,velocidad:jugador.velocidad,
      posicionLateral:jugador.posicionLateral,carrilObjetivo:jugador.posicionLateral },
  ];
  const registros=new Map(trafico.map(t=>[t.id,t]));

  for (const rival of rivales) {
    let objetivo = limiteCurva(rival, escenario);
    // Los atacantes buscan huecos con más decisión; los calculadores anticipan el tráfico.
    const seguridad = Math.max(IA.distanciaSeguridad, (650+rival.velocidad * 11)/rival.agresividad);
    // Buscar tráfico que interfiera con el carril actual o con el carril de destino.
    // Un único recorrido por piloto en lugar de filtrar/ordenar 19 adversarios.
    let frontal: {otro:Trafico;distancia:number}|undefined;
    for(const otro of trafico){
      if(otro.id===rival.id||Math.min(Math.abs(otro.posicionLateral-rival.carrilObjetivo),
        Math.abs(otro.posicionLateral-rival.posicionLateral))>=.38)continue;
      const distancia=distanciaAdelante(rival.posicion,otro.posicion,longitud);
      if(distancia<seguridad&&(!frontal||distancia<frontal.distancia))frontal={otro,distancia};
    }

    if (frontal) {
      const alternativa = IA.carriles
        .filter(c => Math.abs(c - rival.carrilObjetivo) > .15)
        .sort((a,b) => Math.abs(a-rival.posicionLateral)-Math.abs(b-rival.posicionLateral))
        .find(c => carrilSeguro(rival, c, trafico, longitud));
      if (alternativa !== undefined && rival.velocidad + 8*rival.agresividad >= frontal.otro.velocidad) {
        rival.carrilObjetivo = alternativa;
      }
      // Incluso si hay un carril libre, frenar durante la maniobra si es necesario.
      if (frontal.distancia < seguridad * .85) {
        objetivo = Math.min(objetivo, Math.max(0, frontal.otro.velocidad +
          (frontal.distancia - 700) / 75));
      }
    }

    rival.posicionLateral = avanzarHacia(rival.posicionLateral, rival.carrilObjetivo, IA.sensibilidadLateral * rival.agresividad * dt);
    rival.velocidad = avanzarHacia(rival.velocidad, objetivo,
      (objetivo < rival.velocidad ? rival.frenado : rival.aceleracion*rival.ritmo*(1-.70*rival.velocidad/rival.velocidadMaxima)) * dt);
    const pendiente = escenario.obtenerPendiente?.(rival.posicion) ?? 0;
    if (rival.velocidad > 0) rival.velocidad = limitar(rival.velocidad - 22 * pendiente * dt, 0, rival.velocidadMaxima);
    rival.posicion += rival.velocidad / 3.6 * dt * 100;

    // Reservar inmediatamente espacio de maniobra para los demás pilotos.
    const registro = registros.get(rival.id);
    if (registro) {
      registro.carrilObjetivo = rival.carrilObjetivo;
    }
  }
}
