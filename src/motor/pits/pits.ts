import {obtenerEscenarioActivo} from '../../escenarios/escenarioActivo';
import {CARRERA} from '../../constantes/carrera';
import type {EstadoRenderizado,FasePits} from '../../modelos/MotorGrafico';
import {lateralPits} from '../../escenarios/oficiales/trazado';
import {calcularMarcha} from '../fisica';
import {repararMonoplaza} from '../colisiones/impactos';
import {obtenerRivales} from '../rivales/estadoRivales';
import {distanciaRelativa} from '../rivales/inteligenciaArtificial';

const modulo=(n:number,l:number)=>((n%l)+l)%l;
const acercar=(a:number,b:number,paso:number)=>a+Math.max(-paso,Math.min(paso,b-a));
export const esPitsAsistido=(e:EstadoRenderizado)=>!!e.pits&&['aproximacion','entrada','servicio','salida'].includes(e.pits.fase);
export const enCarrilPits=(e:EstadoRenderizado)=>!!e.pits&&['entrada','servicio','salida'].includes(e.pits.fase);
export function proximaEntrada(e:EstadoRenderizado){const c=obtenerEscenarioActivo();if(!c.pits)return null;return e.posicion+modulo(c.pits.entrada-e.posicion,c.longitud);}

export function solicitarPits(e:EstadoRenderizado){
 const c=obtenerEscenarioActivo(),p=c.pits;if(!p)return false;
 if(e.pits?.fase==='solicitado'){e.pits={...e.pits,fase:'libre'};return true;}
 if(esPitsAsistido(e))return false;
 const entrada=proximaEntrada(e)!;
 // No iniciar una parada después de la última meta.
 if(entrada+p.salida-p.entrada>=c.posicionMeta+CARRERA.vueltas*c.longitud)return false;
 e.pits={fase:'solicitado',entradaAbsoluta:entrada,segundos:0,paradas:e.pits?.paradas??0};return true;
}
export interface VistaPits {fase:FasePits;distancia:number;segundos:number;paradas:number;disponible:boolean}
export function obtenerVistaPits(e:EstadoRenderizado):VistaPits|null{
 const c=obtenerEscenarioActivo(),p=c.pits;if(!p)return null;
 const fase=e.pits?.fase??'libre',d=e.pits&&fase!=='libre'?e.pits.entradaAbsoluta:proximaEntrada(e)!;
 return {fase,distancia:Math.max(0,Math.ceil((d-e.posicion)/100)),segundos:Math.max(0,e.pits?.segundos??0),paradas:e.pits?.paradas??0,
 disponible:fase==='solicitado'||(fase==='libre'&&d+p.salida-p.entrada<c.posicionMeta+CARRERA.vueltas*c.longitud)};
}
/** Asistencia optativa. El progreso permanece longitudinal y el coche toma el
 * carril físicamente separado. La competición y los rivales siguen su reloj. */
export function actualizarPits(e:EstadoRenderizado,dt:number):boolean{
 const c=obtenerEscenarioActivo(),p=c.pits,b=e.pits;
 if(!p||!b||b.fase==='libre')return false;
 const entrada=b.entradaAbsoluta,box=entrada+p.box-p.entrada,salida=entrada+p.salida-p.entrada;
 if(b.fase==='solicitado'){
  const distancia=entrada-e.posicion;
  // Anticipación según distancia de frenado, como mínimo 115 m.
  const freno=Math.max(115,(Math.max(0,(e.velocidad/3.6)**2-(p.limite/3.6)**2)/(2*35))+30)*100;
  if(distancia>freno)return false;
  b.fase='aproximacion';
 }
 const v0=e.velocidad;
 if(b.fase==='aproximacion'){
  const distancia=Math.max(0,(entrada-e.posicion)/100);
  // Frenado progresivo desde la velocidad actual. Alineamiento a la lado de entrada.
  const admisible=Math.sqrt((p.limite/3.6)**2+2*30*distancia)*3.6;
  const objetivo=Math.min(Math.max(p.limite,e.velocidad),admisible);
  e.velocidad=acercar(e.velocidad,objetivo,(objetivo<e.velocidad?180:65)*dt);
  e.posicionLateral=acercar(e.posicionLateral,Math.sign(p.lateral)*4.25/7,1.35*dt);
  e.posicion=Math.min(entrada,e.posicion+e.velocidad/3.6*dt*100);
  if(e.posicion>=entrada-.001){e.posicion=entrada;e.velocidad=Math.min(e.velocidad,p.limite);e.posicionLateral=Math.sign(p.lateral)*4.25/7;b.fase='entrada';}
 }else if(b.fase==='entrada'){
  const restante=Math.max(0,(box-e.posicion)/100);
  const objetivo=Math.min(p.limite,Math.sqrt(2*18*restante)*3.6);
  e.velocidad=acercar(e.velocidad,objetivo,(objetivo<e.velocidad?180:65)*dt);
  // Garantizar contacto exacto con la marca de parada antes de comenzar el servicio.
  const paso=e.velocidad/3.6*dt*100;
  e.posicion=Math.min(box,e.posicion+paso);
  if(restante<=.15||e.posicion>=box-.1){e.posicion=box;e.velocidad=0;b.fase='servicio';b.segundos=p.servicio;}
  e.posicionLateral=lateralPits(p.entrada+e.posicion-entrada,p)/7;
 }else if(b.fase==='servicio'){
  e.velocidad=0;b.segundos=Math.max(0,b.segundos-dt);
  if(b.segundos<=1e-8){repararMonoplaza(e,100);b.paradas++;b.fase='salida';}
 }else if(b.fase==='salida'){
  const inicioUnion=salida-p.transicion;
  const enEspera=e.posicion>=inicioUnion-100&&e.posicion<inicioUnion+.1;
  const trafico=enEspera&&obtenerRivales(e).some(r=>Math.abs(distanciaRelativa(inicioUnion,r.posicion,c.longitud))<2600&&r.posicionLateral*Math.sign(p.lateral)>.1);
  if(trafico){e.velocidad=0;}
  else{
   e.velocidad=acercar(e.velocidad,p.limite,65*dt);
   let siguiente=Math.min(salida,e.posicion+e.velocidad/3.6*dt*100);
   // Muestra de seguridad al inicio de la incorporación.
   if(e.posicion<inicioUnion&&siguiente>inicioUnion)siguiente=inicioUnion;
   e.posicion=siguiente;
  }
  e.posicionLateral=lateralPits(p.entrada+e.posicion-entrada,p)/7;
  if(e.posicion>=salida-.001){e.posicion=salida;e.posicionLateral=Math.sign(p.lateral)*4.25/7;b.fase='libre';}
 }
 e.curvatura=c.obtenerCurvatura(e.posicion);e.inclinacion*=Math.exp(-dt*6);e.marcha=calcularMarcha(e.velocidad);e.frenando=e.velocidad<v0-.1;e.fueraPista=false;
 return true;
}
