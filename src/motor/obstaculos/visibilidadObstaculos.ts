// Escalas exclusivamente gráficas: no alteran hitboxes ni reglas de penalización.
import type { Obstaculo, TipoObstaculo } from '../../modelos/Obstaculo';

export const VISUAL_OBSTACULOS = {
  alcance: 40_000, // 400 m; en Canvas también se respeta el alcance del proyector.
  escala: {peaton:1.45,perro:1.65,vaca:1.28,auto:1.18,bus:1.12,bache:1.55},
  // Alturas antes de aplicar el aumento gráfico. En 3D, metros; en 2D, píxeles a escala 1.
  altura3D: {peaton:1.83,perro:.75,vaca:1.92,auto:1.55,bus:3.15,bache:.08},
  altura2D: {peaton:100,perro:40,vaca:85,auto:65,bus:111,bache:15},
} as const satisfies {alcance:number;escala:Record<TipoObstaculo,number>;altura3D:Record<TipoObstaculo,number>;altura2D:Record<TipoObstaculo,number>};

/** Solo peligros futuros de la carrera: nunca público, fauna ni tráfico decorativo. */
export function esObstaculoSenalizable(o:Obstaculo, posicion:number):boolean {
  const distancia=o.posicion-posicion;
  return !o.retirado&&!o.impactado&&distancia>0&&distancia<=VISUAL_OBSTACULOS.alcance;
}

/**
 * Indicador HUD sobre la proyección del obstáculo. Su tamaño mínimo en pantalla
 * evita que desaparezca con la perspectiva, incluso al bajar la calidad 3D.
 * La punta señala al modelo (no el centro de la carretera).
 */
function dimensionesIndicador(distancia:number,ancho:number) {
  const k=ancho/1280;
  const cercania=1-Math.min(1,Math.max(0,distancia/VISUAL_OBSTACULOS.alcance));
  const base=(44+16*cercania)*k;
  return {k,base,altura:base*.70};
}
export function dibujarIndicadorObstaculo(ctx:CanvasRenderingContext2D,x:number,y:number,distancia:number,ancho:number,alto:number):void {
  if(!Number.isFinite(x)||!Number.isFinite(y)||distancia<=0||distancia>VISUAL_OBSTACULOS.alcance)return;
  const {k,base,altura}=dimensionesIndicador(distancia,ancho);
  // No colocar indicadores engañosos en un borde si el obstáculo no está en pantalla.
  if(x<0||x>ancho||y<0||y>alto)return;
  const punta=y-7*k;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x-base/2,punta-altura);ctx.lineTo(x+base/2,punta-altura);ctx.lineTo(x,punta);ctx.closePath();
  ctx.lineJoin='round';ctx.strokeStyle='#20131b';ctx.lineWidth=6*k;ctx.stroke();
  ctx.fillStyle='#ed2034';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2.5*k;ctx.stroke();
  ctx.restore();
}

export interface PuntoIndicadorObstaculo {x:number;y:number;distancia:number}

/** Si la perspectiva agrupa varios peligros, priorizar el más cercano y
 * separar verticalmente los demás, conservando una línea hacia su anclaje. */
export function organizarIndicadoresObstaculos(puntos:readonly PuntoIndicadorObstaculo[],ancho:number,alto:number) {
  const colocados:(PuntoIndicadorObstaculo & {anclaje:number;izq:number;der:number;arriba:number;abajo:number})[]=[];
  for(const p of [...puntos].sort((a,b)=>a.distancia-b.distancia)){
    if(!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<0||p.x>ancho||p.y<0||p.y>alto||p.distancia<=0||p.distancia>VISUAL_OBSTACULOS.alcance)continue;
    const {k,base,altura}=dimensionesIndicador(p.distancia,ancho),margen=7*k;
    const izq=p.x-base/2-margen/2,der=p.x+base/2+margen/2;
    let y=p.y,arriba=y-7*k-altura,abajo=y-7*k;
    // Una colisión desplaza siempre hacia arriba. Al colocar primero el más
    // próximo, la alerta que exige la reacción inmediata nunca se mueve.
    for(let i=0;i<=colocados.length;i++){
      const solapado=colocados.find(q=>izq<q.der&&der>q.izq&&arriba<q.abajo+margen&&abajo>q.arriba-margen);
      if(!solapado)break;
      y=solapado.arriba-margen+7*k;arriba=y-7*k-altura;abajo=y-7*k;
    }
    if(arriba<3*k&&y!==p.y)continue;
    colocados.push({...p,y,anclaje:p.y,izq,der,arriba,abajo});
  }
  return colocados;
}

export function dibujarIndicadoresObstaculos(ctx:CanvasRenderingContext2D,puntos:readonly PuntoIndicadorObstaculo[],ancho:number,alto:number) {
  const colocados=organizarIndicadoresObstaculos(puntos,ancho,alto),k=ancho/1280;
  // Las guías van detrás de todos los triángulos, sin desplazar su anclaje real.
  ctx.save();
  for(const p of colocados)if(p.y!==p.anclaje){
    ctx.beginPath();ctx.moveTo(p.x,p.y-7*k);ctx.lineTo(p.x,p.anclaje-7*k);
    ctx.lineWidth=4*k;ctx.strokeStyle='#20131b';ctx.stroke();
    ctx.lineWidth=1.5*k;ctx.strokeStyle='#fff';ctx.stroke();
  }
  ctx.restore();
  for(const p of colocados.reverse())dibujarIndicadorObstaculo(ctx,p.x,p.y,p.distancia,ancho,alto);
}
