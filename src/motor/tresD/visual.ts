import * as T from 'three';

// Materiales y mallas reutilizables por sesión. No dependen de ningún circuito.
export class Recursos3D {
  private materiales = new Map<string, T.MeshStandardMaterial>();
  private geometrias = new Map<string,T.BufferGeometry>();
  private texturas = new Set<T.Texture>();
  material(color:string, rugosidad=.85, metal=0, mapa?:T.Texture) {
    const clave = [color,rugosidad,metal,mapa?.uuid].join('|');
    let m=this.materiales.get(clave);
    if(!m){m=new T.MeshStandardMaterial({color,roughness:rugosidad,metalness:metal,map:mapa??null});this.materiales.set(clave,m);}
    return m;
  }
  textura(c:HTMLCanvasElement, repetir=true) {
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
    if(repetir)t.wrapS=t.wrapT=T.RepeatWrapping;
    this.texturas.add(t);return t;
  }
  geometria(clave:string, crear:()=>T.BufferGeometry) {
    let g=this.geometrias.get(clave);if(!g){g=crear();this.geometrias.set(clave,g);}return g;
  }
  malla(p:T.Object3D,g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number,sx=1,sy=1,sz=1) {
    const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;p.add(o);return o;
  }
  caja(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,m:T.Material) {
    return this.malla(p,this.geometria('cubo',()=>new T.BoxGeometry(1,1,1)),m,x,y,z,w,h,d);
  }
  esfera(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,m:T.Material) {
    return this.malla(p,this.geometria('esfera',()=>new T.SphereGeometry(1,12,8)),m,x,y,z,w,h,d);
  }
  cilindro(p:T.Object3D,x:number,y:number,z:number,r1:number,r2:number,h:number,m:T.Material,n=12) {
    return this.malla(p,this.geometria('cil'+r1+'|'+r2+'|'+n,()=>new T.CylinderGeometry(r1,r2,1,n)),m,x,y,z,1,h,1);
  }
  barra(p:T.Object3D,a:T.Vector3,b:T.Vector3,r:number,m:T.Material) {
    const d=b.clone().sub(a),o=this.cilindro(p,0,0,0,1,1,d.length(),m,8);
    o.scale.x=o.scale.z=r;o.position.copy(a).add(b).multiplyScalar(.5);
    o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o;
  }
  liberar() { this.geometrias.forEach(g=>g.dispose());this.materiales.forEach(m=>m.dispose());this.texturas.forEach(t=>t.dispose()); }
}
export function aleatorio(semilla:number) {
  let s=semilla>>>0;return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296;};
}
export function lienzo(w:number,h:number) {
  const c=document.createElement('canvas');c.width=w;c.height=h;return {c,g:c.getContext('2d')!};
}
export function letrero(r:Recursos3D,p:T.Object3D,texto:string,x:number,y:number,z:number,w:number,h:number,fondo='#075438',borde=true) {
  const {c,g}=lienzo(1024,Math.max(borde?96:192,Math.round(1024*h/w)));
  g.fillStyle=fondo;g.fillRect(0,0,c.width,c.height);
  if(borde){g.strokeStyle='#f6f4e9';g.lineWidth=8;g.beginPath();g.roundRect(10,10,c.width-20,c.height-20,12);g.stroke();}
  g.fillStyle='#fff';g.font='bold '+Math.round(c.height*(borde?.62:.82))+'px "Arial Narrow",Arial,sans-serif';
  g.textAlign='center';g.textBaseline='middle';g.fillText(texto,c.width/2,c.height/2,c.width-42);
  const t=r.textura(c,false);
  const m=new T.MeshBasicMaterial({map:t,side:T.DoubleSide,toneMapped:false});
  const o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);p.add(o);return o;
}

// Agrupa las piezas repetidas por geometría/material, manteniendo el relieve real.
export function agruparEstaticos(origen:T.Group) {
  origen.updateMatrixWorld(true);
  const lotes=new Map<string,{m:T.Mesh,matrices:T.Matrix4[]}>();
  const sueltos:T.Mesh[]=[];
  origen.traverse(o=>{
    if(!(o instanceof T.Mesh))return;
    if(Array.isArray(o.material)||o.material instanceof T.MeshBasicMaterial){sueltos.push(o);return;}
    const k=o.geometry.uuid+o.material.uuid;
    let l=lotes.get(k);if(!l){l={m:o,matrices:[]};lotes.set(k,l);}
    l.matrices.push(o.matrixWorld.clone());
  });
  const grupo=new T.Group();
  for(const {m,matrices} of lotes.values()){
    const i=new T.InstancedMesh(m.geometry,m.material,matrices.length);matrices.forEach((mat,j)=>i.setMatrixAt(j,mat));
    i.instanceMatrix.needsUpdate=true;i.castShadow=true;i.receiveShadow=true;i.computeBoundingSphere();grupo.add(i);
  }
  for(const o of sueltos){const m=o.clone();m.matrixAutoUpdate=false;m.matrix.copy(o.matrixWorld);grupo.add(m);}
  return grupo;
}
