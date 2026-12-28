import * as T from 'three';
import type {PosicionEscenario3D} from '../ContratoEscenario3D';
import { Recursos3D,letrero,aleatorio } from '../../motor/tresD/visual';
import type { TipoObstaculo,Obstaculo } from '../../modelos/Obstaculo';
import { pose } from './ciudad3D';
import type {EstiloBus} from '../quito/busesQuito';
import { VISUAL_OBSTACULOS } from '../../motor/obstaculos/visibilidadObstaculos';
import { OBSTACULOS as C } from '../../constantes/obstaculos';

const ropa=['#e1b33d','#ad3141','#355d95','#51795b','#ded7ca','#7a4a87','#c66930','#263744'];
const piel=['#cd9572','#9b6547','#e3b28e','#8c5942'];

export interface FiguraUrbana { grupo:T.Group; animar(t:number,movimiento:boolean):void }
const vector=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);

export function persona(r:Recursos3D,semilla:number,espectador=false):FiguraUrbana{
  const rand=aleatorio(semilla),g=new T.Group(),m=r.material(ropa[Math.floor(rand()*ropa.length)]!),
    p=r.material(piel[Math.floor(rand()*piel.length)]!),pantalon=r.material(rand()>.5?'#28374a':'#514a43'),
    zapato=r.material('#24272a'),pelo=r.material(rand()>.6?'#5c3e26':'#272421');
  const altura=.91+rand()*.13;g.scale.setScalar(altura);
  r.esfera(g,0,1.19,0,.23,.32,.15,m);r.cilindro(g,0,1.44,0,.075,.075,.13,p);
  r.esfera(g,0,1.58,0,.14,.17,.135,p);r.esfera(g,0,1.66,-.025,.142,.10,.14,pelo);
  for(const x of [-.045,.045])r.esfera(g,x,1.60,.122,.013,.013,.012,zapato);
  if(rand()>.72){r.esfera(g,0,1.68,0,.155,.075,.15,m);r.caja(g,0,1.64,.13,.23,.035,.14,m);}
  const piernas:T.Group[]=[],brazos:T.Group[]=[];
  for(const lado of [-1,1]){
    const pierna=new T.Group();pierna.position.set(lado*.11,.92,0);g.add(pierna);
    r.cilindro(pierna,0,-.37,0,.075,.065,.74,pantalon);
    r.caja(pierna,0,-.80,.035,.15,.14,.25,zapato);piernas.push(pierna);
    const brazo=new T.Group();brazo.position.set(lado*.22,1.37,0);g.add(brazo);
    r.cilindro(brazo,0,-.16,0,.055,.06,.30,m);r.cilindro(brazo,0,-.37,0,.047,.05,.20,p);
    r.esfera(brazo,0,-.50,0,.055,.065,.05,p);brazos.push(brazo);
    if(espectador)brazo.rotation.z=lado*(rand()>.45?2.35:.20);
  }
  if(espectador&&rand()>.67){ // bandera original del evento
    const brazo=brazos[1]!;
    r.barra(brazo,vector(0,-.50,0),vector(0,-1.18,0),.012,r.material('#717b83'));
    r.caja(brazo,.16,-1.05,0,.32,.23,.018,r.material('#f4cb48'));
    r.caja(brazo,.16,-1.11,.012,.32,.08,.02,r.material('#2b5ea5'));
    r.caja(brazo,.16,-1.18,.012,.32,.06,.02,r.material('#d64441'));
  }
  return {grupo:g,animar(t,movimiento){const paso=movimiento?Math.sin(t*9):0;
    piernas.forEach((l,i)=>l.rotation.x=paso*(i===0?.48:-.48));
    if(!espectador)brazos.forEach((l,i)=>l.rotation.x=paso*(i===0?-.42:.42));
  }};
}

function animal(r:Recursos3D,vaca:boolean):FiguraUrbana{
  const g=new T.Group(),cuerpo=r.material(vaca?'#eee9df':'#bd8048'),oscuro=r.material(vaca?'#272523':'#7a4628'),morro=r.material(vaca?'#e0b5ae':'#362a27'),pezuña=r.material('#332d27');
  const s=vaca?1:.43,ancho=vaca?.44:.31,alto=vaca?.47:.35;
  r.esfera(g,0,.95,0,ancho,alto,vaca?1.05:.91,cuerpo);
  r.esfera(g,0,1.17,.78,.31,.40,.37,cuerpo);
  r.esfera(g,0,1.35,1.01,.29,.30,.31,cuerpo);
  r.esfera(g,0,1.19,1.28,.25,.17,.19,morro);
  for(const lado of [-1,1]){
    const oreja=r.esfera(g,lado*.33,1.48,.98,.17,.085,.11,oscuro);oreja.rotation.z=lado*.32;
    r.esfera(g,lado*.23,1.41,1.22,.035,.035,.035,pezuña);
    if(vaca){
      const cuerno=r.cilindro(g,lado*.23,1.70,1.02,.018,.065,.33,r.material('#ded4b6'));cuerno.rotation.z=-lado*.48;
      r.esfera(g,lado*.38,.99,-.34,.09,.31,.36,oscuro);
      r.esfera(g,lado*.37,1.15,.33,.09,.24,.22,oscuro);
    }
  }
  r.barra(g,vector(0,1.18,-.90),vector(0,vaca?.55:1.55,-1.37),.045,oscuro);
  if(vaca)r.esfera(g,0,.57,-.32,.23,.12,.25,morro);
  const patas:T.Group[]=[];
  for(const x of [-.25,.25])for(const z of [-.64,.61]){
    const pata=new T.Group();pata.position.set(x,.72,z);g.add(pata);
    r.cilindro(pata,0,-.29,0,.068,.055,.58,cuerpo);
    r.caja(pata,0,-.62,.04,.14,.15,.21,pezuña);patas.push(pata);
  }
  g.scale.setScalar(s);
  if(!vaca){g.scale.set(.53,.44,.48);r.esfera(g,0,1.48,1.1,.17,.14,.22,oscuro);}
  return {grupo:g,animar(t,movimiento){patas.forEach((p,i)=>p.rotation.x=movimiento?Math.sin(t*9+(i===0||i===3?0:Math.PI))*.38:0);}};
}

function vehiculo(r:Recursos3D,bus:boolean,rotuloBus:string,colorBus?:string):FiguraUrbana{
  const g=new T.Group(),car=r.material(bus?(colorBus??'#e9e8db'):'#aeb6c0',.36,.1),azul=r.material(bus?(colorBus?'#e6eff9':'#245b90'):'#506579',.45,.05),
    cristal=r.material('#263c50',.25,.1),goma=r.material('#171a20'),metal=r.material('#a4a6aa',.45,.5),negro=r.material('#202832'),luz=r.material('#fff4d3',.35),rojo=r.material('#b62e29');
  const largo=bus?9.2:4.4,ancho=bus?2.5:1.85;
  r.caja(g,0,bus?1.75:.62,0,ancho,bus?2.55:.60,largo,car);
  if(bus){
    r.caja(g,0,.68,0,ancho+.03,.47,largo+.03,azul);
    r.caja(g,0,3.06,0,ancho-.10,.18,largo-.22,car);
    r.caja(g,0,2.32,largo/2+.025,ancho-.25,.97,.055,cristal);
    r.caja(g,0,2.32,largo/2+.062,.075,.98,.045,car);
    for(const lado of [-1,1]){
      for(let j=0;j<6;j++)r.caja(g,lado*(ancho/2+.025),2.30,-3.65+j*1.27,.05,.89,1.04,cristal);
      r.caja(g,lado*(ancho/2+.032),1.35,0,.065,colorBus?.53:.33,largo-.20,colorBus?car:azul);
      const rotulo=letrero(r,g,rotuloBus,lado*(ancho/2+.075),1.35,-.3,colorBus?7.2:3.15,colorBus?.45:.28,colorBus??'#245b90',false);rotulo.rotation.y=lado*Math.PI/2;
    }
    r.caja(g,ancho/2+.035,1.57,3.56,.07,1.88,.75,cristal);
    r.caja(g,ancho/2+.08,1.57,3.56,.06,1.88,.055,car);
    letrero(r,g,rotuloBus,0,2.95,largo/2+.065,2.18,.27,'#1d2834',false);
    if(colorBus){
      r.caja(g,0,2.35,-largo/2-.035,ancho-.22,.83,.06,cristal);
      const posterior=letrero(r,g,rotuloBus,0,1.5,-largo/2-.07,2.24,.43,colorBus,false);posterior.rotation.y=Math.PI;
    }
  }else{
    const techo=r.caja(g,0,1.13,-.12,ancho-.27,.64,2.25,cristal);techo.rotation.x=.03;
    r.caja(g,0,1.47,-.15,ancho-.23,.11,1.88,car);
    r.caja(g,0,.89,1.45,ancho-.10,.18,1.08,car);
    r.caja(g,0,.86,-1.63,ancho-.10,.13,.90,car);
    for(const lado of [-1,1]){
      r.caja(g,lado*(ancho/2-.08),1.15,-.12,.045,.51,.075,car);
      r.caja(g,lado*(ancho/2+.02),.79,-.2,.05,.055,.18,negro);
    }
  }
  for(const lado of [-1,1]){
    r.caja(g,lado*ancho*.34,bus?.94:.65,largo/2+.025,.35,.18,.075,luz);
    r.caja(g,lado*ancho*.34,bus?.94:.65,-largo/2-.025,.31,.23,.07,rojo);
    r.caja(g,lado*(ancho/2+.12),bus?2.2:1.13,largo/2-.55,.22,.16,.25,negro);
  }
  r.caja(g,0,bus?.59:.40,largo/2+.06,ancho,.14,.18,metal);
  r.caja(g,0,bus?.59:.40,-largo/2-.06,ancho,.14,.18,metal);
  const ruedas:T.Group[]=[];
  for(const x of [-ancho/2,ancho/2])for(const z of [-largo*.33,largo*.33]){
    const rueda=new T.Group();rueda.position.set(x*.96,bus?.47:.31,z);g.add(rueda);
    const radio=bus?.48:.32;
    const n=r.cilindro(rueda,0,0,0,radio,radio,bus?.27:.21,goma,20);n.rotation.z=Math.PI/2;
    const ll=r.cilindro(rueda,Math.sign(x)*.14,0,0,radio*.58,radio*.58,.035,metal,16);ll.rotation.z=Math.PI/2;
    ruedas.push(rueda);
  }
  return {grupo:g,animar(t,movimiento){if(movimiento)ruedas.forEach(v=>v.rotation.x=t*(bus?9:15));}};
}

function bache(r:Recursos3D):FiguraUrbana{
  const g=new T.Group(),rand=aleatorio(756);
  const puntos:T.Vector2[]=[];
  for(let i=0;i<14;i++){const a=i*Math.PI*2/14,rad=.77+rand()*.30;puntos.push(new T.Vector2(Math.cos(a)*rad,Math.sin(a)*rad));}
  const forma=new T.Shape(puntos);forma.closePath();
  const borde=new T.Mesh(new T.ShapeGeometry(forma),r.material('#988779',1));borde.rotation.x=-Math.PI/2;borde.scale.set(1.07,1.15,1);borde.position.y=.021;g.add(borde);
  const interior=new T.Mesh(new T.ShapeGeometry(forma),r.material('#181a1e',1));interior.rotation.x=-Math.PI/2;interior.scale.set(.85,.90,1);interior.position.y=.028;g.add(interior);
  for(let i=0;i<12;i++){const a=rand()*Math.PI*2,rr=.75+rand()*.25;
    r.esfera(g,Math.cos(a)*rr,.04,Math.sin(a)*rr,.10,.035,.075,r.material(i%2?'#6f6c67':'#37383b'));}
  for (let i=0;i<5;i++){const a=rand()*Math.PI*2;r.barra(g,vector(Math.cos(a)*.67,.025,Math.sin(a)*.67),vector(Math.cos(a)*1.35,.025,Math.sin(a)*1.35),.012,r.material('#24272a'));}
  return {grupo:g,animar(){}};
}

/** Modelo reutilizable de bus urbano para obstáculos y vehículos estacionados. */
export function crearBusUrbano(r:Recursos3D,estilo:EstiloBus){return vehiculo(r,true,estilo.rotulo,estilo.color);}

function crearFigura(r:Recursos3D,tipo:TipoObstaculo,id:string,rotuloBus:string|((id:string)=>EstiloBus)):FiguraUrbana{
  if(tipo==='peaton')return persona(r,id.split('').reduce((a,b)=>a+b.charCodeAt(0),0));
  if(tipo==='perro'||tipo==='vaca')return animal(r,tipo==='vaca');
  if(tipo==='bus'&&typeof rotuloBus==='function')return crearBusUrbano(r,rotuloBus(id));
  if(tipo==='auto'||tipo==='bus')return vehiculo(r,tipo==='bus',typeof rotuloBus==='string'?rotuloBus:'');
  return bache(r);
}

export function crearVidaUrbana3D(escena:T.Scene,r:Recursos3D,poseCircuito:(distancia:number,lateral:number)=>PosicionEscenario3D=pose,rotuloBus:string|((id:string)=>EstiloBus)="PURUHÁ"){
  const figuras=new Map<string,FiguraUrbana>();
  return (distancia:number,obstaculos:readonly Obstaculo[])=>{
    const visibles=new Set<string>();
    for(const o of obstaculos){
      const relativa=o.posicion-distancia;
      if(relativa < -1800 || relativa > VISUAL_OBSTACULOS.alcance || o.retirado)continue;
      // Modelos en espera, visibles desde la vereda; los vehículos emergen por las bocacalles.
      if(!o.iniciado&&(o.tipo==='auto'||o.tipo==='bus')&&relativa>22000)continue;
      let figura=figuras.get(o.id);
      if(!figura){figura=crearFigura(r,o.tipo,o.id,rotuloBus);figura.grupo.scale.multiplyScalar(VISUAL_OBSTACULOS.escala[o.tipo]);figuras.set(o.id,figura);escena.add(figura.grupo);}
      const p=poseCircuito(o.posicion,o.lateral*7);
      figura.grupo.position.set(p.x,(p.y??0)+(Math.abs(o.lateral)>1.05&&o.tipo!=='auto'&&o.tipo!=='bus'?.11:0),p.z);
      figura.grupo.rotation.y=o.tipo==='bache'?-p.ang-Math.PI/2:-p.ang+(o.lado>0?Math.PI:0);
      figura.animar(o.tiempo,o.iniciado&&C.tipos[o.tipo].velocidad>0);
      figura.grupo.visible=true;visibles.add(o.id);
    }
    for(const [id,figura] of figuras)if(!visibles.has(id))figura.grupo.visible=false;
  };
}
