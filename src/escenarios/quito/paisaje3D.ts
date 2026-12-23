import * as T from 'three';
import { aleatorio,lienzo,Recursos3D } from '../../motor/tresD/visual';
import type { TexturasUrbanas } from '../../motor/tresD/texturas';
import { PUNTOS_MAPA } from './trazado';

export function crearPaisajeQuito(escena:T.Scene,r:Recursos3D,t:TexturasUrbanas){
 const {c,g}=lienzo(2048,1024),rng=aleatorio(11570);
 const grad=g.createLinearGradient(0,0,0,1024);
 grad.addColorStop(0,'#2575b8');grad.addColorStop(.46,'#9dc8e8');grad.addColorStop(.55,'#c5dbe4');grad.addColorStop(1,'#aebfb0');
 g.fillStyle=grad;g.fillRect(0,0,c.width,c.height);
 for(let i=0;i<32;i++){
   const cx=rng()*2048,cy=225+rng()*210;
   for(let j=0;j<12;j++){const x=cx+(rng()-.5)*120,y=cy+(rng()-.5)*24,rx=25+rng()*52;
     for(const dx of [-2048,0,2048]){g.save();g.translate(x+dx,y);g.scale(1,.23);const n=g.createRadialGradient(0,0,1,0,0,rx);n.addColorStop(0,'#ffffff70');n.addColorStop(1,'#ffffff00');g.fillStyle=n;g.fillRect(-rx,-rx,2*rx,2*rx);g.restore();}}
 }
 const textura=r.textura(c,false);textura.mapping=T.EquirectangularReflectionMapping;escena.background=textura;
 const xs=PUNTOS_MAPA.map(p=>p.x/100),ys=PUNTOS_MAPA.map(p=>p.y/100);
 const cx=(Math.min(...xs)+Math.max(...xs))/2,cz=(Math.min(...ys)+Math.max(...ys))/2;
 const terreno=new T.Mesh(new T.PlaneGeometry(9500,9500,96,96),r.material('#83966c',1,0,t.hierba));
 terreno.rotation.x=-Math.PI/2;terreno.position.set(cx,-.28,cz);terreno.receiveShadow=true;
 const uv=terreno.geometry.getAttribute('uv');for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*380,uv.getY(i)*380);
 escena.add(terreno);
 // Cordillera andina estilizada: silueta de laderas altas al oeste, valles al este.
 for(let j=2;j>=0;j--){
  const n=180,radio=2500+j*700,v:number[]=[],color:number[]=[],idx:number[]=[];
  const base=new T.Color(['#63836c','#8a9c9d','#a9bbc6'][j]!);
  for(let i=0;i<=n;i++){
   const a=i/n*Math.PI*2,altura=140+90*Math.sin(a*3+.2+j)+65*Math.sin(a*9-j)+25*Math.cos(a*17)+185*Math.max(0,Math.cos(a-2.6))**4+j*75;
   for(const yy of [-25,Math.max(35,altura)]){v.push(cx+Math.cos(a)*radio,yy,cz+Math.sin(a)*radio);const co=base.clone().multiplyScalar(yy<0?.63:1.05);color.push(co.r,co.g,co.b);}
   if(i<n){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2);}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(color,3));geo.setIndex(idx);
  escena.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false})));
 }
}
