import * as T from 'three';
import { aleatorio,lienzo,Recursos3D } from '../../motor/tresD/visual';
import type { TexturasUrbanas } from '../../motor/tresD/texturas';

export function crearPaisajeRiobamba(escena:T.Scene,r:Recursos3D,t:TexturasUrbanas,alturaTerreno=-.14){
  // Cúpula de cielo con gradiente y nubes procedurales suaves.
  const {c,g}=lienzo(2048,1024),rng=aleatorio(91);
  const cielo=g.createLinearGradient(0,0,0,1024);cielo.addColorStop(0,'#2779d8');cielo.addColorStop(.45,'#74baef');cielo.addColorStop(.53,'#c2dff0');cielo.addColorStop(1,'#b8c9be');
  g.fillStyle=cielo;g.fillRect(0,0,2048,1024);
  for(let i=0;i<25;i++){const cx=rng()*2048,cy=255+rng()*190;
    for(let j=0;j<14;j++){const x=cx+(rng()-.5)*145,y=cy+(rng()-.5)*28,rx=18+rng()*46;for(const desplazamiento of [-2048,0,2048]){g.save();g.translate(x+desplazamiento,y);g.scale(1,.28);const n=g.createRadialGradient(0,0,1,0,0,rx);n.addColorStop(0,'rgba(255,255,255,.43)');n.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=n;g.fillRect(-rx,-rx,rx*2,rx*2);g.restore();}}
  }
  const textura=r.textura(c,false);textura.mapping=T.EquirectangularReflectionMapping;escena.background=textura;
  const terreno=new T.Mesh(new T.PlaneGeometry(8000,8000),r.material('#87966a',1,0,t.hierba));terreno.rotation.x=-Math.PI/2;terreno.position.y=alturaTerreno;terreno.receiveShadow=true;
  // UV de terreno repetido (no una imagen estirada de varios kilómetros).
  const uv=terreno.geometry.getAttribute('uv');for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*300,uv.getY(i)*300);
  escena.add(terreno);
  // Relieve distante: fotografía CC BY-SA ya incluida en el prototipo,
  // recortada al volcán y proyectada sobre una malla curvada con profundidad.
  // Los objetos urbanos, incluidos los monumentos, son geometría 3D.
  const tex=new T.TextureLoader().load(import.meta.env.BASE_URL+'imagenes/circuitos/riobamba/3d/chimborazo-relieve.webp');
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const geo=new T.PlaneGeometry(3800,750,80,18);const pos=geo.getAttribute('position');
  for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i);pos.setZ(i,90*Math.cos(x/1900*Math.PI)*Math.max(0,(y+375)/750));}
  geo.computeVertexNormals();
  const montana=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.025,depthWrite:false,side:T.DoubleSide,fog:false,toneMapped:false}));
  montana.rotation.y=-Math.PI/2;montana.position.set(3650,300,100);escena.add(montana);
  // Cordillera baja geométrica alrededor de la ciudad. Colores por altitud.
  for(let j=0;j<3;j++){
    const n=128,radio=4200+j*380,v:number[]=[],col:number[]=[],idx:number[]=[];
    const base=new T.Color(['#8fa6ba','#a1b4c2','#b3c4d0'][j]!);
    for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;const h=90+j*30+44*Math.sin(a*7+j)+20*Math.sin(a*17+j*3)+13*rng();
      for(const yy of [-20,Math.max(18,h)]){v.push(Math.cos(a)*radio,yy,Math.sin(a)*radio);const c=base.clone().multiplyScalar(yy<0?.85:1.02);col.push(c.r,c.g,c.b);}
      if(i<n){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2);}
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
    escena.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false})));
  }
}
