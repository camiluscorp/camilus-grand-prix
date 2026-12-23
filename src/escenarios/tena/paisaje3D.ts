import * as T from 'three';
import { Recursos3D, aleatorio, lienzo } from '../../motor/tresD/visual';
import type { TexturasUrbanas } from '../../motor/tresD/texturas';
import { PUNTOS_MAPA } from './trazado';
import { alturaSuelo, distanciaRio } from './rios3D';
export function crearPaisajeTena(escena:T.Scene,r:Recursos3D,t:TexturasUrbanas){
 const {c,g}=lienzo(2048,1024),rng=aleatorio(5521);
 const cielo=g.createLinearGradient(0,0,0,1024);
 cielo.addColorStop(0,'#4397cc');cielo.addColorStop(.46,'#bcdce9');cielo.addColorStop(.55,'#d0e7e3');cielo.addColorStop(1,'#b7c9a2');
 g.fillStyle=cielo;g.fillRect(0,0,c.width,c.height);
 for(let i=0;i<30;i++){const cx=rng()*2048,cy=200+rng()*190;
  for(let j=0;j<13;j++){const x=cx+(rng()-.5)*150,y=cy+(rng()-.5)*45,rx=25+rng()*65;
   for(const dx of [-2048,0,2048]){g.save();g.translate(x+dx,y);g.scale(1,.30);const n=g.createRadialGradient(0,0,1,0,0,rx);n.addColorStop(0,'#fff9');n.addColorStop(1,'#fff0');g.fillStyle=n;g.fillRect(-rx,-rx,rx*2,rx*2);g.restore();}
  }
 }
 const sky=r.textura(c,false);sky.mapping=T.EquirectangularReflectionMapping;escena.background=sky;
 const xs=PUNTOS_MAPA.map(p=>p.x/100),zs=PUNTOS_MAPA.map(p=>p.y/100);
 const minX=Math.min(...xs)-420,maxX=Math.max(...xs)+420,minZ=Math.min(...zs)-420,maxZ=Math.max(...zs)+420;
 const cx=(minX+maxX)/2,cz=(minZ+maxZ)/2,w=maxX-minX,h=maxZ-minZ;
 // Terreno teselado para evitar problemas de precisión del plano y excavar los cauces.
 const sueloGeo=new T.PlaneGeometry(w,h,Math.ceil(w/7),Math.ceil(h/7));sueloGeo.rotateX(-Math.PI/2);
 const pos=sueloGeo.getAttribute('position'),uv=sueloGeo.getAttribute('uv'),colors:number[]=[];
 const hierba=new T.Color('#87a26d'),arena=new T.Color('#c9bb8e'),agua=new T.Color('#887d62');
 for(let i=0;i<pos.count;i++){
  const x=cx+pos.getX(i),z=cz+pos.getZ(i),d=distanciaRio(x,z);
  pos.setY(i,alturaSuelo(x,z));
  uv.setXY(i,x/9,z/9);
  const color=d<0?arena.clone().lerp(agua,Math.min(1,-d/12)):hierba.clone().lerp(arena,Math.max(0,1-d/15));
  colors.push(color.r,color.g,color.b);
 }
 sueloGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));sueloGeo.computeVertexNormals();
 const suelo=new T.Mesh(sueloGeo,new T.MeshStandardMaterial({color:'#fff',vertexColors:true,map:t.hierba,roughness:1}));
 suelo.position.set(cx,0,cz);suelo.receiveShadow=true;escena.add(suelo);
 const lejano=new T.Mesh(new T.PlaneGeometry(9000,9000,48,48),r.material('#718d59',1,0,t.hierba));
 lejano.rotation.x=-Math.PI/2;lejano.position.set(cx,-4.5,cz);escena.add(lejano);
 // Capas de colinas cubiertas de selva tropical alrededor de la ciudad.
 for(let j=2;j>=0;j--){
  const n=160,radio=2600+j*720,v:number[]=[],color:number[]=[],idx:number[]=[];
  const base=new T.Color(['#527c53','#759b7d','#a6bdae'][j]!);
  for(let i=0;i<=n;i++){
   const a=i/n*Math.PI*2,altura=100+j*55+55*Math.sin(a*5+j)+34*Math.sin(a*11-j)+18*Math.cos(a*19);
   for(const y of [-14,Math.max(30,altura)]){v.push(cx+Math.cos(a)*radio,y,cz+Math.sin(a)*radio);const co=base.clone().multiplyScalar(y<0?.76:1.08);color.push(co.r,co.g,co.b);}
   if(i<n){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2);}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(color,3));geo.setIndex(idx);
  escena.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false})));
 }
}
