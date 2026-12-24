import * as T from 'three';
import {Recursos3D,aleatorio,lienzo} from '../../motor/tresD/visual';
import {VOLCAN} from './volcan';

const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const smooth=(a:number,b:number,x:number)=>{const f=clamp((x-a)/(b-a));return f*f*(3-2*f);};
const fract=(x:number)=>x-Math.floor(x);
// Textura original de ceniza turbulenta. El ruido multiescala modula la silueta,
// la densidad y el sombreado: la nube evita los bordes rígidos o esferas opacas.
function texturaCeniza(r:Recursos3D,seed:number){
 const rng=aleatorio(seed),n=256,{c,g}=lienzo(n,n);
 const grids=[5,10,20,40,80].map(s=>({s,a:Float32Array.from({length:(s+1)*(s+1)},()=>rng())}));
 const sample=(k:number,x:number,y:number)=>{
  const {s,a}=grids[k]!,u=clamp(x)*s,v=clamp(y)*s,i=Math.min(s-1,Math.floor(u)),j=Math.min(s-1,Math.floor(v)),fx=smooth(0,1,u-i),fy=smooth(0,1,v-j);
  const a0=a[j*(s+1)+i]!,b0=a[j*(s+1)+i+1]!,a1=a[(j+1)*(s+1)+i]!,b1=a[(j+1)*(s+1)+i+1]!;
  return (a0+(b0-a0)*fx)*(1-fy)+(a1+(b1-a1)*fx)*fy;
 };
 const img=g.createImageData(n,n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/(n-1),v=y/(n-1),xx=(u-.5)*2,yy=(v-.5)*2;
  const f=sample(0,u,v)*.46+sample(1,u,v)*.25+sample(2,u,v)*.15+sample(3,u,v)*.09+sample(4,u,v)*.05;
  const dist=Math.hypot(xx,yy),density=1-dist+(f-.5)*.68;
  const alpha=smooth(.0,.28,density)*smooth(.08,.26,1-dist)*(.70+.30*f);
  const light=clamp(.38+f*.57-.17*yy-.06*xx);
  const gray=Math.round(86+light*146),i=(y*n+x)*4;
  img.data[i]=gray;img.data[i+1]=Math.round(gray*.98);img.data[i+2]=Math.round(gray*.955);img.data[i+3]=Math.round(alpha*255);
 }
 g.putImageData(img,0,0);return r.textura(c,false);
}

type Particula={sprite:T.Sprite;fase:number;angulo:number;semilla:number;tam:number;op:number;tipo:'columna'|'copa'|'corona'|'base';radio:number};
/** Erupción continua con partículas reutilizadas: columna, expansión lateral
 * y copete de ceniza. No crea mallas, materiales ni texturas por fotograma. */
export function crearErupcionTungurahua(escena:T.Scene,r:Recursos3D){
 const grupo=new T.Group();grupo.name='Tungurahua · fumarola en hongo';grupo.position.set(VOLCAN.x,VOLCAN.altura-5,VOLCAN.z);escena.add(grupo);
 const rng=aleatorio(12079),tex=[texturaCeniza(r,19),texturaCeniza(r,73),texturaCeniza(r,181)];
 const ps:Particula[]=[];
 function crear(tipo:Particula['tipo'],n:number){
  for(let i=0;i<n;i++){
   const material=new T.SpriteMaterial({map:tex[i%3]!,transparent:true,depthWrite:false,depthTest:true,alphaTest:.012,fog:false,toneMapped:false,color:'#ffffff'});
   const sprite=new T.Sprite(material);sprite.name='Ceniza '+tipo;grupo.add(sprite);
   ps.push({sprite,tipo,fase:(i+.17*rng())/n,angulo:2*Math.PI*(i/n+rng()*.075),semilla:rng()*10,tam:.8+rng()*.4,op:.79+rng()*.2,radio:.8+rng()*.28});
  }
 }
 crear('columna',21);crear('copa',22);crear('corona',9);crear('base',5);
 // Cráter oscuro e incandescencia discreta bajo la ceniza (solo elemento visual).
 const crater=new T.Mesh(new T.CylinderGeometry(49,45,12,32),new T.MeshBasicMaterial({color:'#57473f',fog:false}));
 crater.position.y=-8;grupo.add(crater);
 const {c,g}=lienzo(96,96),grad=g.createRadialGradient(48,48,0,48,48,48);
 grad.addColorStop(0,'rgba(255,225,120,.94)');grad.addColorStop(.22,'rgba(255,119,35,.78)');grad.addColorStop(.53,'rgba(194,57,26,.3)');grad.addColorStop(1,'rgba(194,57,26,0)');g.fillStyle=grad;g.fillRect(0,0,96,96);
 const brillo=new T.Sprite(new T.SpriteMaterial({map:r.textura(c,false),transparent:true,depthWrite:false,fog:false,toneMapped:false,blending:T.AdditiveBlending}));brillo.name='Resplandor del cráter';brillo.position.set(0,5,0);brillo.scale.set(116,88,1);grupo.add(brillo);
 const inicio=performance.now()/1000;
 function actualizar(ahora=performance.now()/1000){
  const t=ahora-inicio,impulso=1+.058*Math.sin(t*.67)+.027*Math.sin(t*1.82);
  for(const p of ps){
   const {sprite:s,semilla:k,angulo:a,tam}=p;
   const mat=s.material;
   if(p.tipo==='columna'){
    const f=fract(p.fase+t/22),h=22+f*355;
    const deriva=22+f*f*73,radio=(18+f*43)*p.radio;
    s.position.set(deriva+Math.cos(a+t*.16)*radio+16*Math.sin(f*11+t*.7+k),h*impulso,Math.sin(a+t*.16)*radio+20*f*Math.sin(t*.3+k));
    const w=(119+f*113)*tam*impulso;s.scale.set(w,w*1.19,1);
    mat.opacity=p.op*(.6+.4*smooth(0,.08,f))*(1-.34*smooth(.84,1,f));
    mat.color.setRGB(.44+f*.22,.41+f*.21,.39+f*.21);
    mat.rotation=.18*Math.sin(t*.2+k)+f*.35;
   }else if(p.tipo==='copa'){
    const f=fract(p.fase+t/31),angle=a+t*.036,radio=(125+f*226)*p.radio*impulso;
    s.position.set(99+Math.cos(angle)*radio+15*Math.sin(t*.23+k),((347+Math.sin(f*Math.PI)*45+18*Math.sin(a*3+k))*impulso)+7*Math.sin(t*.55+k),Math.sin(angle)*radio*.91+20*Math.sin(a*2));
    const w=(258+f*106)*tam*impulso;s.scale.set(w,w*(.60+.10*Math.sin(a+k)),1);
    mat.opacity=p.op*(.55+.45*smooth(0,.12,f))*(1-.44*smooth(.81,1,f));mat.color.setRGB(.64+.09*f,.61+.09*f,.58+.09*f);
    mat.rotation=.28*Math.sin(t*.17+k);
   }else if(p.tipo==='corona'){
    const f=fract(p.fase+t/40),angle=a+t*.027,radio=(64+f*142)*p.radio*impulso;
    s.position.set(100+Math.cos(angle)*radio,(422+35*Math.sin(a+k)+17*Math.sin(t*.35+k))*impulso,Math.sin(angle)*radio);
    const w=(259+39*f)*tam*impulso;s.scale.set(w,w*.76,1);
    mat.opacity=p.op*.84*(1-.30*smooth(.84,1,f));mat.color.setRGB(.76,.73,.70);
    mat.rotation=.23*Math.sin(t*.16+k);
   }else{
    const f=fract(p.fase+t/7),radio=17+f*57;
    s.position.set(Math.cos(a+k)*radio,10+f*84,Math.sin(a+k)*radio);
    const w=(86+f*71)*tam;s.scale.set(w,w*1.15,1);
    mat.opacity=p.op*(1-.71*smooth(.6,1,f));mat.color.setRGB(.37,.33,.30);
    mat.rotation=.2*Math.sin(t*.36+k);
   }
  }
  brillo.material.opacity=.39+.21*Math.sin(t*4)+.13*Math.sin(t*7.2);
 }
 actualizar(inicio);
 return actualizar;
}
