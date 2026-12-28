import type { EstadoRenderizado } from '../../modelos/MotorGrafico';
import type { TipoObstaculo } from '../../modelos/Obstaculo';
import type { ContratoEscenario,ProyectorVehiculo } from '../../escenarios/ContratoEscenario';
import {busQuitoPorId,type EstiloBus} from '../../escenarios/quito/busesQuito';
import { obtenerObstaculos, peligrosHabilitados } from './estadoObstaculos';
import { dibujarIndicadoresObstaculos, esObstaculoSenalizable, VISUAL_OBSTACULOS, type PuntoIndicadorObstaculo } from './visibilidadObstaculos';

type Ctx=CanvasRenderingContext2D;
function rect(ctx:Ctx,color:string,x:number,y:number,w:number,h:number){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
function elipse(ctx:Ctx,color:string,x:number,y:number,rx:number,ry:number){
  ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();
}
function figura(ctx:Ctx,tipo:TipoObstaculo,t:number,ropa='#6484a3',estilo?:EstiloBus){
  if(tipo==='bache'){
    elipse(ctx,'#988779',0,0,44,15);elipse(ctx,'#181a1e',0,0,36,10);
    return;
  }
  if(tipo==='peaton'){
    elipse(ctx,'rgba(0,0,0,.25)',0,0,18,5);
    const paso=Math.sin(t*8)*5;
    rect(ctx,'#28374a',-12+paso,-42,9,40);rect(ctx,'#28374a',3-paso,-42,9,40);
    rect(ctx,'#161d21',-13+paso,-5,13,5);rect(ctx,'#161d21',2-paso,-5,13,5);
    rect(ctx,ropa,-17,-78,34,40);rect(ctx,ropa,-24,-75,7,31);rect(ctx,ropa,17,-75,7,31);
    elipse(ctx,'#d5a07a',0,-87,10,12);elipse(ctx,'#322820',0,-94,11,5);
    return;
  }
  if(tipo==='perro'||tipo==='vaca'){
    const vaca=tipo==='vaca',f=vaca?'#e9e4d9':'#a77642';ctx.save();if(!vaca)ctx.scale(.55,.48);
    elipse(ctx,'rgba(0,0,0,.25)',0,0,47,7);
    for(const x of [-30,-11,15,33])rect(ctx,'#40362c',x+Math.sin(t*8+x)*4,-33,8,33);
    elipse(ctx,f,0,-44,43,24);elipse(ctx,f,44,-60,15,17);elipse(ctx,'#875e53',55,-55,10,8);
    if(vaca){elipse(ctx,'#272726',-20,-44,15,17);elipse(ctx,'#272726',16,-38,13,13);rect(ctx,'#dfd6bb',40,-81,4,10);}
    else elipse(ctx,'#60432e',39,-70,8,8);
    ctx.restore();return;
  }
  const bus=tipo==='bus',w=bus?285:145,h=bus?111:65;
  elipse(ctx,'rgba(0,0,0,.25)',0,0,w*.5,8);
  rect(ctx,bus?(estilo?.color??'#e7e7dc'):'#a7b3bf',-w/2,-h,w,h-13);
  rect(ctx,bus?(estilo?.color??'#245b90'):'#586b80',-w/2,-36,w,15);
  for(let i=0;i<(bus?6:3);i++)rect(ctx,'#263c50',-w/2+9+i*(bus?44:43),-h+12,bus?38:32,bus?32:20);
  for(const x of [-w*.32,w*.32]){elipse(ctx,'#171b21',x,-11,bus?15:12,bus?15:12);elipse(ctx,'#a8a7a3',x,-11,6,6);}
  if(bus){ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText(estilo?.rotulo??'COOP. PURUHÁ',0,-24,w*.92);}
}

/** Alternativa Canvas: las mismas posiciones y penalizaciones que en Three.js. */
export function dibujarObstaculos2D(ctx:Ctx,estado:EstadoRenderizado,escenario:ContratoEscenario,proyectar:ProyectorVehiculo,ancho:number){
  if(!escenario.obstaculos?.length)return;
  const visibles:{d:number,l:number,tipo:TipoObstaculo,t:number,ropa?:string;estilo?:EstiloBus;obstaculo?:boolean;senalizar?:boolean}[]=[];
  const avisar=peligrosHabilitados(estado);
  for(const o of obtenerObstaculos(estado)){
    const d=o.posicion-estado.posicion;
    if(o.retirado||d<0||d>VISUAL_OBSTACULOS.alcance)continue;
    visibles.push({d,l:o.lateral,tipo:o.tipo,t:o.tiempo,obstaculo:true,senalizar:avisar&&esObstaculoSenalizable(o,estado.posicion),estilo:o.tipo==='bus'&&(escenario.id==='quito'||escenario.id==='picoPlaca')?busQuitoPorId(o.id):undefined});
  }
  const colores=['#c7a043','#42676c','#a84444','#4f6191','#d8d0bc'];
  for(let d=Math.ceil(estado.posicion/1800)*1800;d<estado.posicion+26000;d+=1800){
    for(const lado of [-1,1])for(let j=0;j<3;j++)visibles.push({d:d+j*130-estado.posicion,l:lado*(1.2+j*.035),tipo:'peaton',t:0,ropa:colores[(Math.floor(d/1800)+j)%colores.length]});
  }
  const indicadores:PuntoIndicadorObstaculo[]=[];
  for(const o of visibles.sort((a,b)=>b.d-a.d)){
    const p=proyectar(o.d,o.l);if(!p)continue;
    const escala=p.escala*ancho/1280*(o.obstaculo?VISUAL_OBSTACULOS.escala[o.tipo]:1);
    if(o.senalizar)indicadores.push({x:p.x,y:p.y-VISUAL_OBSTACULOS.altura2D[o.tipo]*escala,distancia:o.d});
    if(p.escala<.018)continue;
    ctx.save();ctx.translate(p.x,p.y);ctx.scale(escala,escala);
    if(o.l>0&&(o.tipo==='auto'||(o.tipo==='bus'&&!o.estilo)||o.tipo==='perro'||o.tipo==='vaca'))ctx.scale(-1,1);
    figura(ctx,o.tipo,o.t,o.ropa,o.estilo);ctx.restore();
  }
  // Segunda pasada para que una figura más cercana no oculte la alerta de otra.
  dibujarIndicadoresObstaculos(ctx,indicadores,ancho,ctx.canvas.height);
}
