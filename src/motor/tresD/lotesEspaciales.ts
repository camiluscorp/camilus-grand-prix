import * as T from 'three';

/** Partición de una malla estática no indexada por celdas espaciales.
 * Conserva todos los atributos y triángulos; permite culling real de
 * carretera/relieve en vez de reenviar los 14 km en cada fotograma. */
export function dividirMallaEstatica(geometria:T.BufferGeometry,tamano=480):T.BufferGeometry[]{
 const g=geometria.index?geometria.toNonIndexed():geometria;
 const pos=g.getAttribute('position'),attrs=Object.entries(g.attributes);
 const celdas=new Map<string,number[]>();
 for(let i=0;i<pos.count;i+=3){
  const x=(pos.getX(i)+pos.getX(i+1)+pos.getX(i+2))/3,z=(pos.getZ(i)+pos.getZ(i+1)+pos.getZ(i+2))/3;
  const k=Math.floor(x/tamano)+','+Math.floor(z/tamano);
  let a=celdas.get(k);if(!a){a=[];celdas.set(k,a);}a.push(i,i+1,i+2);
 }
 const lotes:T.BufferGeometry[]=[];
 for(const indices of celdas.values()){
  const lote=new T.BufferGeometry();
  for(const [nombre,a] of attrs){
   const valores=new Float32Array(indices.length*a.itemSize);
   for(let j=0;j<indices.length;j++)for(let k=0;k<a.itemSize;k++)valores[j*a.itemSize+k]=a.getComponent(indices[j]!,k);
   lote.setAttribute(nombre,new T.BufferAttribute(valores,a.itemSize,a.normalized));
  }
  lote.computeBoundingSphere();lotes.push(lote);
 }
 if(g!==geometria)g.dispose();geometria.dispose();return lotes;
}
