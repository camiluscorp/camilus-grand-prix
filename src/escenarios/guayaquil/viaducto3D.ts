import * as T from 'three';
import {Recursos3D,letrero} from '../../motor/tresD/visual';
import {pose,CRUCE_SUPERIOR,CRUCE_INFERIOR,altura} from './trazado';

export function crearViaducto(escena:T.Scene,r:Recursos3D){
 const g=new T.Group();escena.add(g);const cemento=r.material('#b0b1a9',.83),metal=r.material('#697f8b',.52,.48),b=r.caja.bind(r);
 // Tablero con intradós; el asfalto compartido sigue el perfil vertical.
 const inicio=CRUCE_SUPERIOR-14500,fin=CRUCE_SUPERIOR+14500,v:number[]=[],indices:number[]=[];
 for(let d=inicio;d<=fin+1;d+=200){
  const a=pose(d,-12.18),b=pose(d,12.18),h=altura(d),k=v.length/3;
  v.push(a.x,h-.65,a.z,b.x,h-.65,b.z,a.x,h+.09,a.z,b.x,h+.09,b.z);
  if(k>=4){const i=k-4;indices.push(i,i+1,k,i+1,k+1,k,i,i+2,k,i+2,k+2,k,i+1,k+1,i+3,i+3,k+1,k+3);}
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(indices);geo.computeVertexNormals();cemento.side=T.DoubleSide;
 const tablero=new T.Mesh(geo,cemento);tablero.castShadow=true;tablero.receiveShadow=true;g.add(tablero);
 // Pilares fuera de la rama inferior, cuyo cruce permanece libre.
 for(const delta of [-105,-73,-39,39,73,105]){
  const d=CRUCE_SUPERIOR+delta*100,q=pose(d),h=q.y-.68;if(h<.5)continue;
  for(const l of [-8.8,8.8]){const p=pose(d,l);const col=b(g,p.x,h/2-.22,p.z,1.7,h+.44,1.7,cemento);col.rotation.y=-q.ang;}
  const cap=b(g,q.x,h-.22,q.z,1.95,.64,21.6,cemento);cap.rotation.y=-q.ang;
 }
 for(const l of [-11.8,11.8]){
  for(let d=inicio;d<=fin;d+=400){const p=pose(d,l);b(g,p.x,p.y+.57,p.z,.12,1.12,.12,metal);}
  for(let d=inicio;d<fin;d+=400){const a=pose(d,l),b=pose(Math.min(d+400,fin),l);
   for(const h of [.42,1.13])r.barra(g,new T.Vector3(a.x,a.y+h,a.z),new T.Vector3(b.x,b.y+h,b.z),.065,metal);
  }
 }
 const inferior=pose(CRUCE_INFERIOR),superior=pose(CRUCE_SUPERIOR);
 const q=new T.Group();q.position.set(inferior.x,0,inferior.z);q.rotation.y=-inferior.ang-Math.PI/2;g.add(q);
 letrero(r,q,'GUAYAQUIL · PASO ELEVADO',0,7.45,-12,11,1.0,'#1b567b',false);
 const p=new T.Group();p.position.set(superior.x,superior.y,superior.z);p.rotation.y=-superior.ang-Math.PI/2;g.add(p);
 letrero(r,p,'8 · VIADUCTO',-10.5,2.3,0,3.4,.62,'#1c5c7c');
}
