import * as T from 'three';
import {Recursos3D,lienzo} from './visual';
import {crearMonoplaza} from './monoplaza3D';
import type {FilaClasificacion} from '../../modelos/Carrera';

const vect=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
/** Piloto de competición original y trofeo. No se reutiliza ninguna identidad real. */
function crearPiloto(r:Recursos3D,fila:FilaClasificacion){
 const g=new T.Group(),b=r.caja.bind(r),traje=r.material(fila.color,.78),blanco=r.material('#e9eef4',.72),negro=r.material('#171d28',.82),visor=r.material('#153144',.21,.65);
 for(const l of [-1,1]){
  r.cilindro(g,l*.135,.50,0,.135,.115,.84,traje,12);
  b(g,l*.135,.09,-.07,.24,.18,.38,negro);
 }
 r.cilindro(g,0,1.10,0,.30,.23,.57,traje,14);
 r.esfera(g,0,1.34,0,.32,.16,.21,traje);
 b(g,0,1.39,-.19,.12,.21,.055,blanco);
 b(g,0,1.13,-.225,.055,.42,.04,negro);
 b(g,0,.90,-.21,.42,.07,.06,blanco);
 r.cilindro(g,0,1.50,0,.12,.13,.16,negro,12);
 r.esfera(g,0,1.69,0,.215,.245,.22,blanco);
 const raya=r.malla(g,r.geometria('casco-podio-banda',()=>new T.SphereGeometry(1,18,10,0,Math.PI*2,Math.PI*.30,Math.PI*.25)),traje,0,1.69,0,.221,.25,.225);raya.rotation.y=.14;
 r.esfera(g,0,1.72,-.158,.189,.095,.083,visor);
 // El ganador levanta el trofeo; los demás saludan con un brazo.
 for(const l of [-1,1]){
  const hombro=vect(l*.27,1.38,0),codo=vect(l*.43,1.61,-.012);
  const alta=fila.puesto===1||l===1;
  const mano=alta?vect(l*.31,1.97,-.05):vect(l*.33,1.07,-.055);
  const medio=alta?codo:vect(l*.38,1.22,-.025);
  r.barra(g,hombro,medio,.103,traje);r.barra(g,medio,mano,.09,traje);r.esfera(g,mano.x,mano.y,mano.z,.10,.12,.10,negro);
 }
 if(fila.puesto===1){
  const oro=r.material('#eabc4c',.26,.65),oscuro=r.material('#483826',.65);
  b(g,0,2.01,-.05,.35,.10,.26,oscuro);
  r.cilindro(g,0,2.19,-.05,.07,.08,.28,oro,14);
  r.cilindro(g,0,2.38,-.05,.22,.10,.29,oro,20);
  r.cilindro(g,0,2.54,-.05,.23,.23,.035,oro,20);
  for(const l of [-1,1]){
   const asa=r.malla(g,r.geometria('asa-trofeo',()=>new T.TorusGeometry(.12,.026,8,18)),oro,l*.205,2.40,-.05,1,.88,1);
   asa.rotation.y=0;
  }
 }
 return g;
}

/** Genera una única imagen transparente por puesto, usando un solo renderer
 * temporal. Las fotografías estáticas no requieren un segundo bucle WebGL. */
export function renderizarGanadores(pilotos:readonly FilaClasificacion[],destinos:readonly HTMLCanvasElement[]){
 if(pilotos.length!==destinos.length)return false;
 let renderer:T.WebGLRenderer|undefined;
 const r=new Recursos3D(),escena=new T.Scene();
 const materiales=new Set<T.Material>(),geometrias=new Set<T.BufferGeometry>(),mapas=new Set<T.Texture>();
 function liberar(g:T.Object3D){
  g.traverse(o=>{if(o instanceof T.Mesh){geometrias.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material]){materiales.add(m);const mapa=(m as T.MeshStandardMaterial).map;if(mapa)mapas.add(mapa);}}});
 }
 try{
  renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});
  renderer.setSize(600,340,false);renderer.setPixelRatio(1);renderer.setClearColor(0x000000,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.14;
  escena.add(new T.HemisphereLight('#d9e8ff','#6f7896',2.4));
  const key=new T.DirectionalLight('#fff3d4',4.1);key.position.set(4,7,-6);escena.add(key);
  const fill=new T.DirectionalLight('#87beff',2.0);fill.position.set(-5,3,5);escena.add(fill);
  const cam=new T.PerspectiveCamera(35,600/340,.1,100);cam.position.set(7.3,4.2,-8.4);cam.lookAt(.18,1.08,.0);
  const {c,g}=lienzo(128,128),grad=g.createRadialGradient(64,64,1,64,64,64);grad.addColorStop(0,'#000000aa');grad.addColorStop(.50,'#00000066');grad.addColorStop(1,'#00000000');g.fillStyle=grad;g.fillRect(0,0,128,128);const contacto=r.textura(c,false);
  pilotos.forEach((f,i)=>{
   const contenedor=new T.Group();
   const secundario=f.colorSecundario;
   const auto=crearMonoplaza(r,f.color,secundario,'#'+String(f.id),contacto);auto.position.set(-.84,0,0);auto.rotation.y=-.14;contenedor.add(auto);
   const piloto=crearPiloto(r,f);piloto.position.set(1.0,0,-.28);piloto.rotation.y=-.20;contenedor.add(piloto);
   escena.add(contenedor);
   renderer!.render(escena,cam);
   const c=destinos[i]!;c.width=600;c.height=340;const ctx=c.getContext('2d');if(!ctx)throw new Error('Canvas no disponible');
   ctx.clearRect(0,0,c.width,c.height);ctx.drawImage(renderer!.domElement,0,0,c.width,c.height);
   liberar(contenedor);escena.remove(contenedor);
  });
  return true;
 }catch(error){console.warn('Podio: se usa presentación 2D',error);return false;}
 finally{
  liberar(escena);mapas.forEach(m=>m.dispose());materiales.forEach(m=>m.dispose());geometrias.forEach(g=>g.dispose());r.liberar();renderer?.dispose();renderer?.forceContextLoss();
 }
}
