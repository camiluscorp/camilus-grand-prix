import { OBSTACULOS as C } from '../../constantes/obstaculos';
import { aplicarImpactoUrbano } from '../colisiones/impactos';
import { calcularMarcha } from '../fisica';
import type { EstadoRenderizado } from '../../modelos/MotorGrafico';
import { obtenerObstaculos, registrarPenalizacion, obtenerPenalizaciones } from './estadoObstaculos';

/** Intervalo de contacto en un eje durante el fotograma; detecta cruces a alta velocidad. */
function intervalo(a: number,b: number,radio: number): [number,number] | null {
  const v=b-a;
  if(Math.abs(v)<1e-9) return Math.abs(a)<=radio?[0,1]:null;
  const t0=(-radio-a)/v,t1=(radio-a)/v;
  const entrada=Math.max(0,Math.min(t0,t1)),salida=Math.min(1,Math.max(t0,t1));
  return entrada<=salida?[entrada,salida]:null;
}

export function comprobarObstaculos(estado: EstadoRenderizado, anterior: Pick<EstadoRenderizado,'posicion'|'posicionLateral'|'velocidad'>): boolean {
  if(Math.max(anterior.velocidad,estado.velocidad)<C.velocidadMinimaImpacto) return false;
  for(const o of obtenerObstaculos(estado)){
    if(o.impactado||o.retirado||!o.iniciado)continue;
    const d=C.tipos[o.tipo];
    const x=intervalo(anterior.posicion-o.posicion,estado.posicion-o.posicion,C.longitudMonoplaza+d.longitud);
    if(!x)continue;
    const y=intervalo(anterior.posicionLateral-o.desde,estado.posicionLateral-o.lateral,C.lateralMonoplaza+d.ancho);
    if(!y||Math.max(x[0],y[0])>Math.min(x[1],y[1]))continue;
    if(registrarPenalizacion(estado,o)){
      aplicarImpactoUrbano(estado,d.dano,d.factor);
      estado.marcha=calcularMarcha(estado.velocidad);
    }
    if(obtenerPenalizaciones(estado).restantes===0)return true;
  }
  return false;
}
