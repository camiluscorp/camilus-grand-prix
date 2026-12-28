import type {ContratoEscenario,MarcadorCircuito} from '../../escenarios/ContratoEscenario';
import {MOTOR} from '../../constantes/motor';

/** Los trazados existentes usan coordenadas HUD de 1280×720. Quito Pico y
 * Placa reserva unos píxeles adicionales para el indicador de pendiente. */
export function dimensionesMinimapaHUD(escenario:Pick<ContratoEscenario,'id'>){
  return escenario.id==='picoPlaca'?{ancho:230,alto:156}:{ancho:214,alto:150};
}

/** Reutiliza exactamente el trazado y los marcadores del motor, en un lienzo
 * independiente de la escena. No crea otro renderer Three.js. */
export function dibujarMinimapaHUD(ctx:CanvasRenderingContext2D,escenario:ContratoEscenario,posicion:number,rivales:readonly MarcadorCircuito[]){
  const {ancho,alto}=dimensionesMinimapaHUD(escenario);
  ctx.save();
  try{
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,ancho,alto);
    ctx.translate(-(MOTOR.ancho-ancho-16),-16);
    escenario.dibujarMinimapa(ctx,posicion,MOTOR.ancho,MOTOR.alto,rivales);
  }finally{ctx.restore();}
}
