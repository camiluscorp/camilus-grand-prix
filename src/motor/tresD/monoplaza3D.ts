import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import { Recursos3D } from './visual';
import {crearRotuloMonoplaza,type IdentidadMonoplaza} from '../rotuloMonoplaza';

// Carrocería original: secciones elípticas de ancho y altura variables,
// interpoladas en la dirección longitudinal; sin modelos de escuderías reales.
function fuselaje(secciones:number[][]) {
  const v:number[]=[],idx:number[]=[],n=16;
  for(const [z,y,w,h] of secciones)for(let i=0;i<n;i++){const a=i*Math.PI*2/n;v.push(Math.cos(a)*w,y+Math.sin(a)*h,z);}
  for(let j=0;j<secciones.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;idx.push(a,b,a+n,b,b+n,a+n);}
  for(let i=1;i<n-1;i++){idx.push(0,i+1,i);const a=(secciones.length-1)*n;idx.push(a,a+i,a+i+1);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
export function crearMonoplaza(r:Recursos3D,piloto:IdentidadMonoplaza,contacto:T.Texture) {
  const {color,colorSecundario:secundario}=piloto;
  const g=new T.Group(),b=r.caja.bind(r),car=r.material(color,.27,.18),claro=r.material(secundario,.32,.16),carbon=r.material('#161b22',.62,.15),goma=r.material('#181b21',.95),metal=r.material('#8b929c',.28,.75),negro=r.material('#080c12',.65);
  const forma=(s:number[][],mat:T.Material,x=0)=>r.malla(g,r.geometria("fuselaje:"+JSON.stringify(s),()=>fuselaje(s)),mat,x,0,0);
  // Piso, difusor, nariz, pontones y cubierta del motor.
  b(g,0,.20,.15,1.62,.12,3.75,carbon);
  forma([[-2.35,.32,.12,.10],[-2.06,.38,.23,.15],[-1.35,.55,.28,.24],[-.65,.65,.36,.29],[.0,.64,.45,.30],[.85,.64,.48,.32],[1.65,.45,.24,.21],[2.05,.35,.09,.09]],car);
  for(const lado of [-1,1]){
    forma([[-.82,.42,.12,.14],[-.5,.48,.36,.25],[.30,.50,.37,.25],[.93,.43,.25,.16],[1.30,.36,.12,.09],[1.55,.29,.035,.035]],car,lado*.49);
    b(g,lado*.58,.48,-.59,.43,.25,.025,negro);
    b(g,lado*.45,.23,1.64,.10,.19,.72,carbon);
    b(g,lado*.71,.29,.45,.14,.12,1.6,claro);
    for(const z of [-1.57,1.36]){
      for(const dz of [-.25,.24])r.barra(g,new T.Vector3(lado*.25,.36,z+dz),new T.Vector3(lado*.99,.36,z),.032,metal);
      const rueda=new T.Group();rueda.name="rueda";rueda.position.set(lado*1.01,.40,z);g.add(rueda);
      const ancho=z>0?.45:.33;
      const perfil=[new T.Vector2(.28,-ancho/2),new T.Vector2(.34,-ancho/2),new T.Vector2(.385,-ancho/2+.035),new T.Vector2(.405,-ancho/2+.07),new T.Vector2(.407,-ancho/2+.13),new T.Vector2(.407,ancho/2-.13),new T.Vector2(.405,ancho/2-.07),new T.Vector2(.385,ancho/2-.035),new T.Vector2(.34,ancho/2),new T.Vector2(.28,ancho/2)];
      const neumatico=r.malla(rueda,r.geometria('neumatico'+ancho,()=>new T.LatheGeometry(perfil,40)),goma,0,0,0);neumatico.rotation.z=Math.PI/2;
      const flanco=r.cilindro(rueda,lado*(ancho/2+.008),0,0,.32,.32,.025,negro,32);flanco.rotation.z=Math.PI/2;
      const llanta=r.cilindro(rueda,lado*(ancho/2+.024),0,0,.235,.235,.035,metal,24);llanta.rotation.z=Math.PI/2;
      const cubo=r.cilindro(rueda,lado*(ancho/2+.05),0,0,.095,.095,.045,carbon,16);cubo.rotation.z=Math.PI/2;
      for(let i=0;i<8;i++){const a=i*Math.PI/4;r.barra(rueda,new T.Vector3(lado*(ancho/2+.046),Math.cos(a)*.085,Math.sin(a)*.085),new T.Vector3(lado*(ancho/2+.046),Math.cos(a)*.205,Math.sin(a)*.205),.024,carbon);}
    }
    b(g,lado*1.08,.43,-2.08,.10,.34,.68,car);
    b(g,lado*1.08,.98,1.82,.09,.48,.60,car);
    b(g,lado*.25,.74,1.53,.10,.92,.20,carbon);
    b(g,lado*.5,.80,-.35,.20,.075,.16,claro);
  }
  // Alerones de varias láminas.
  for(let i=0;i<3;i++){const ala=b(g,0,.25+i*.07,-2.21+i*.16,2.15-i*.06,.075,.25,i===1?claro:car);ala.rotation.x=-.13;}
  b(g,0,1.10,1.84,2.16,.23,.48,car);b(g,0,.94,1.63,2.0,.08,.29,carbon);
  const placa=new T.Mesh(new T.PlaneGeometry(2.04,.205),new T.MeshBasicMaterial({
    map:r.textura(crearRotuloMonoplaza(piloto),false),toneMapped:false
  }));
  placa.name='identidad-aleron';placa.position.set(0,1.10,2.088);g.add(placa);
  b(g,0,.33,2.04,.20,.13,.04,r.material('#ff2c26',.35));
  const escape=r.cilindro(g,0,.64,1.76,.115,.115,.23,metal,24);escape.rotation.x=Math.PI/2;
  const orificio=r.cilindro(g,0,.64,1.89,.080,.080,.026,negro,24);orificio.rotation.x=Math.PI/2;
  for(const x of [-.55,-.27,.27,.55]){const a=b(g,x,.25,1.87,.045,.28,.48,carbon);a.rotation.x=.16;}
  const franja=b(g,0,1.00,.85,.09,.045,.39,claro);franja.rotation.x=-.27;
  r.esfera(g,0,.73,-.15,.31,.13,.49,negro);
  r.esfera(g,0,.88,.00,.175,.187,.19,claro);
  r.esfera(g,0,.91,-.08,.167,.075,.151,r.material('#243344',.12,.55));
  const halo=r.malla(g,r.geometria('halo',()=>new T.TorusGeometry(.32,.033,8,24)),carbon,0,.91,-.12,1,1.45,1);halo.rotation.x=Math.PI/2;
  r.barra(g,new T.Vector3(0,.7,-.63),new T.Vector3(0,.91,-.51),.04,carbon);
  forma([[.25,.82,.13,.12],[.6,1.02,.17,.22],[.9,.88,.14,.17],[1.43,.54,.08,.06]],car);
  const toma=r.cilindro(g,0,1.15,.51,.10,.10,.045,negro,16);toma.rotation.x=Math.PI/2;
  b(g,0,.83,1.04,.09,.055,.65,claro);
  const sombra=new T.Mesh(new T.PlaneGeometry(3.4,5.8),new T.MeshBasicMaterial({map:contacto,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
  sombra.rotation.x=-Math.PI/2;sombra.position.y=.012;g.add(sombra);
  return g;
}


/** Reduce las llamadas de dibujo de los 19 rivales sin perder la forma de cada
 * coche. Conserva las ruedas como grupos independientes y sus sombras/placas. */
export function compactarMonoplaza(auto:T.Group) {
 function compactar(g:T.Group) {
  for(const o of [...g.children])if(o instanceof T.Group)compactar(o);
  const lotes=new Map<string,T.Mesh[]>();
  for(const o of g.children){
   if(!(o instanceof T.Mesh)||Array.isArray(o.material)||!(o.material instanceof T.MeshStandardMaterial)||o.material.map)continue;
   const k=o.material.uuid+':'+Number(o.castShadow)+':'+Number(o.receiveShadow);
   const lista=lotes.get(k)??[];lista.push(o);lotes.set(k,lista);
  }
  for(const partes of lotes.values()){
   if(partes.length<2)continue;
   const geos=partes.map(o=>{
    o.updateMatrix();
    const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
    // Los materiales de estas piezas no usan texturas.
    for(const k of Object.keys(geo.attributes))if(k!=='position'&&k!=='normal')geo.deleteAttribute(k);
    geo.applyMatrix4(o.matrix);return geo;
   });
   const combinada=mergeGeometries(geos);
   geos.forEach(geo=>geo.dispose());
   if(!combinada)continue;
   const m=new T.Mesh(combinada,partes[0]!.material);
   m.castShadow=partes[0]!.castShadow;m.receiveShadow=partes[0]!.receiveShadow;
   combinada.computeBoundingSphere();
   g.remove(...partes);g.add(m);
  }
 }
 compactar(auto);return auto;
}
