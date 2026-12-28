import { esDispositivoTactil } from '../../utilidades/dispositivo';
import * as T from 'three';
import { ajustesGraficos } from '../../constantes/configuracionPartida';
import { Recursos3D } from './visual';
import { texturasUrbanas } from './texturas';
import { crearMonoplaza, compactarMonoplaza } from './monoplaza3D';
import { crearEscenario3DActivo } from '../../escenarios/escenario3DActivo';
import { obtenerRivales } from '../rivales/estadoRivales';
import { obtenerEscenarioActivo } from '../../escenarios/escenarioActivo';
import type { EstadoRenderizado } from '../../modelos/MotorGrafico';
import { obtenerObstaculos,obtenerPenalizaciones,peligrosHabilitados } from '../obstaculos/estadoObstaculos';
import { OBSTACULOS } from '../../constantes/obstaculos';
import { dibujarIndicadoresObstaculos, esObstaculoSenalizable, VISUAL_OBSTACULOS, type PuntoIndicadorObstaculo } from '../obstaculos/visibilidadObstaculos';
import { enCarrilPits } from "../pits/pits";
import { lateralPits } from "../../escenarios/oficiales/trazado";
import { CARRERA } from '../../constantes/carrera';
import {distanciaRelativa} from '../rivales/inteligenciaArtificial';

export function crearMotor3D(canvas:HTMLCanvasElement){
  const tactil=esDispositivoTactil();
  const calidad=ajustesGraficos.calidad;
  const escala=calidad === 'bajo' ? .60 : calidad === 'medio' ? (tactil ? .75 : .85) : 1;
  const renderer=new T.WebGLRenderer({antialias:calidad==='alto'||(!tactil&&calidad==='medio'),powerPreference:tactil&&calidad!=='alto'?'low-power':'high-performance'});
  // Reducir la resolución 3D, conservando el canvas HUD a 1280×720.
  renderer.setPixelRatio(1);renderer.setSize(Math.round(canvas.width*escala),Math.round(canvas.height*escala),false);
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
  renderer.shadowMap.enabled=ajustesGraficos.calidad!=='bajo';renderer.shadowMap.type=T.PCFSoftShadowMap;
  const escena=new T.Scene(),recursos=new Recursos3D(),texturas=texturasUrbanas(recursos);
  escena.fog=obtenerEscenarioActivo().obtenerPendiente||obtenerEscenarioActivo().id==='ambato' ? new T.Fog('#b7d1e4',170,950) : new T.Fog('#b7d1e4',110,600);
  escena.add(new T.HemisphereLight('#d7eaff','#a99c84',2.0));
  const sol=new T.DirectionalLight('#fff0d3',3.0);escena.add(sol,sol.target);sol.castShadow=true;
  sol.shadow.mapSize.set(ajustesGraficos.calidad==='alto'?2048:1024,ajustesGraficos.calidad==='alto'?2048:1024);sol.shadow.camera.left=-35;sol.shadow.camera.right=35;sol.shadow.camera.top=35;sol.shadow.camera.bottom=-35;
  sol.shadow.camera.near=1;sol.shadow.camera.far=160;sol.shadow.normalBias=.035;sol.shadow.bias=-.00035;sol.shadow.radius=2;
  const cam=new T.PerspectiveCamera(53,canvas.width/canvas.height,.08,8500);
  const escenario=crearEscenario3DActivo(escena,recursos,texturas);
  const montanoso=obtenerEscenarioActivo().id==='picoPlaca';
  const ovalo=obtenerEscenarioActivo().id==='ambato';
  const jugador=crearMonoplaza(recursos,CARRERA.jugador,texturas.contacto);escena.add(jugador);
  const autos=new Map<number,T.Group>();
  function colocar(g:T.Group,d:number,l:number){const p=escenario.pose(d,l*7);g.position.set(p.x,(p.y??0)+.005,p.z);g.rotation.set(p.pendiente??0,-p.ang-Math.PI/2,p.peralte??0,"YXZ");
    for(const rueda of g.children)if(rueda.name==="rueda")rueda.rotation.x=-(d/40)%(Math.PI*2);
    return p;}
  const destino=new T.Vector3(),foco=new T.Vector3(),proyectado=new T.Vector3(),enCamara=new T.Vector3();
  return {
    dibujar(ctx:CanvasRenderingContext2D,estado:EstadoRenderizado,luces=0,incluirMinimapa=true){
      if(renderer.getContext().isContextLost()) throw new Error('Contexto WebGL perdido');
      const p=colocar(jugador,estado.posicion,estado.posicionLateral);
      const pit=obtenerEscenarioActivo().pits;
      let poseCamaraPits:((d:number)=>ReturnType<typeof escenario.pose>)|undefined;
      if(pit&&estado.pits&&enCarrilPits(estado)){
        const origen=estado.pits.entradaAbsoluta;
        poseCamaraPits=(d:number)=>escenario.pose(d,lateralPits(pit.entrada+d-origen,pit));
        const a=poseCamaraPits(estado.posicion-100),b=poseCamaraPits(estado.posicion+100);
        p.ang=Math.atan2(b.z-a.z,b.x-a.x);jugador.rotation.y=-p.ang-Math.PI/2;
      }
      const obstaculos=obtenerObstaculos(estado);
      escenario.actualizar(estado.posicion,luces,obstaculos);
      const rivales=obtenerRivales(estado);
      // Los 19 coches se simulan siempre; la visibilidad solo afecta al dibujo.
      const circuito=obtenerEscenarioActivo();
      const alcance=montanoso||ovalo?98_000:62_000;
      for(const rival of rivales){
        const distancia=distanciaRelativa(estado.posicion,rival.posicion,circuito.longitud);
        const q=escenario.pose(rival.posicion,rival.posicionLateral*7);
        const cerca=(q.x-p.x)**2+(q.z-p.z)**2 < (montanoso||ovalo?500:320)**2;
        const visible=cerca || (distancia>=-18_000&&distancia<=alcance);
        let g=autos.get(rival.id);
        if(!g&&visible){
          g=compactarMonoplaza(crearMonoplaza(recursos,rival,texturas.contacto));
          autos.set(rival.id,g);escena.add(g);
        }
        if(g){g.visible=visible;if(visible)colocar(g,rival.posicion,rival.posicionLateral);}
      }
      // Cámara de persecución baja, cercana al auto: perspectiva real, sin
      // sustituir las coordenadas ni la dirección del modelo de conducción.
      const camA=montanoso?escenario.pose(estado.posicion-400,0):p,camB=montanoso?escenario.pose(estado.posicion+400,0):p;
      const angCam=montanoso?Math.atan2(camB.z-camA.z,camB.x-camA.x):p.ang;
      const dx=Math.cos(angCam),dz=Math.sin(angCam);
      const penalizacion=obtenerPenalizaciones(estado);
      const tiempoImpacto=OBSTACULOS.segundosAviso-penalizacion.aviso;
      const sacudida=penalizacion.ultimo==='bache'&&tiempoImpacto<.45?Math.sin(tiempoImpacto*38)*.19*(1-tiempoImpacto/.45):0;
      const camPose=poseCamaraPits?poseCamaraPits(estado.posicion-720):escenario.pose(estado.posicion-720,estado.posicionLateral*7);
      const frentePose=poseCamaraPits?poseCamaraPits(estado.posicion+2000):escenario.pose(estado.posicion+2000,estado.posicionLateral*7);
      destino.set(poseCamaraPits?camPose.x:p.x-dx*7.2,(camPose.y??0)+2.75+sacudida,poseCamaraPits?camPose.z:p.z-dz*7.2);
      // Mirar hacia la pendiente sin cancelar todo el relieve en pantalla.
      const yFoco=montanoso?(p.y??0)+((frentePose.y??0)-(p.y??0))*.72+1.65:(frentePose.y??0)+1.65;
      foco.set(poseCamaraPits?frentePose.x:p.x+dx*20,yFoco,poseCamaraPits?frentePose.z:p.z+dz*20);
      // La cámara acompaña la posición sin retraso longitudinal: el auto no
      // encoge al acelerar ni al bajar la frecuencia de renderizado.
      cam.position.copy(destino);cam.lookAt(foco);
      if(ovalo)cam.rotateZ((p.peralte??0)*.18);
      sol.target.position.set(p.x+dx*10,p.y??0,p.z+dz*10);
      sol.position.copy(sol.target.position).add(new T.Vector3(-35,65,-27));sol.target.updateMatrixWorld();
      renderer.render(escena,cam);ctx.drawImage(renderer.domElement,0,0,canvas.width,canvas.height);
      // HUD nítido a resolución completa: proyectar posición y altura reales
      // de cada peligro, después de actualizar la cámara. Aviso anticipado
      // incluso si el modelo es aún diminuto o queda oculto por el entorno.
      const indicadores:PuntoIndicadorObstaculo[]=[];
      if(!circuito.oficial&&peligrosHabilitados(estado))for(const o of obstaculos){
        if(!esObstaculoSenalizable(o,estado.posicion))continue;
        const q=escenario.pose(o.posicion,o.lateral*7);
        const vereda=Math.abs(o.lateral)>1.05&&o.tipo!=='auto'&&o.tipo!=='bus'?.11:0;
        const altura=VISUAL_OBSTACULOS.altura3D[o.tipo]*VISUAL_OBSTACULOS.escala[o.tipo];
        proyectado.set(q.x,(q.y??0)+vereda+altura,q.z);
        enCamara.copy(proyectado).applyMatrix4(cam.matrixWorldInverse);
        if(enCamara.z>=-cam.near)continue;
        proyectado.project(cam);
        if(proyectado.z < -1 || proyectado.z > 1 || Math.abs(proyectado.x)>1 || Math.abs(proyectado.y)>1)continue;
        indicadores.push({x:(proyectado.x+1)*canvas.width/2,y:(1-proyectado.y)*canvas.height/2,distancia:o.posicion-estado.posicion});
      }

      if(indicadores.length)dibujarIndicadoresObstaculos(ctx,indicadores,canvas.width,canvas.height);
      if(incluirMinimapa)obtenerEscenarioActivo().dibujarMinimapa(ctx,estado.posicion,canvas.width,canvas.height,rivales);
    },
    cerrar(){
      const geometrias=new Set<T.BufferGeometry>(),materiales=new Set<T.Material>(),mapas=new Set<T.Texture>();
      escena.traverse(o=>{if(o instanceof T.Mesh||o instanceof T.Sprite){if(o instanceof T.Mesh)geometrias.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material]){materiales.add(m);const mat=m as T.MeshStandardMaterial;if(mat.map)mapas.add(mat.map);}}});
      mapas.forEach(t=>t.dispose());materiales.forEach(m=>m.dispose());geometrias.forEach(g=>g.dispose());recursos.liberar();renderer.dispose();renderer.forceContextLoss();
    }
  };
}
