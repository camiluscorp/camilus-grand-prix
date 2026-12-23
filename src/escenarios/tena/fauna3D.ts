import * as T from 'three';
import { Recursos3D } from '../../motor/tresD/visual';
import { pose } from './pose';
import { CIRCUITO_TENA } from './configuracion';
import { distanciaRio } from './rios3D';
type TipoFauna='guacamayo'|'tucan'|'mono'|'tapir'|'capibara'|'mariposa';
interface Modelo {grupo:T.Group;animar(t:number):void}
const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
function ave(r:Recursos3D,tucan:boolean):Modelo{
 const g=new T.Group(),osc=r.material('#25282b'),rojo=r.material('#be3830'),azul=r.material('#225d9d'),amarillo=r.material('#f1bf37'),blanco=r.material('#f2e9d4'),naran=r.material('#ee852a');
 const cuerpo=tucan?osc:azul,pecho=tucan?blanco:amarillo;
 r.esfera(g,0,0,0,.24,.26,.43,cuerpo);
 r.esfera(g,0,-.07,.17,.20,.23,.33,pecho);
 r.esfera(g,0,.22,.27,.188,.20,.21,tucan?osc:azul);
 r.esfera(g,0,.19,.44,.14,.12,tucan?.39:.15,tucan?naran:osc);
 if(tucan)r.esfera(g,0,.18,.73,.085,.075,.11,osc);else r.esfera(g,0,.29,.41,.11,.08,.065,blanco);
 for(const x of [-1,1]){r.esfera(g,x*.155,.25,.34,.035,.04,.034,blanco);r.esfera(g,x*.176,.25,.343,.018,.024,.020,osc);}
 for(let i=0;i<3;i++)r.esfera(g,(i-1)*.10,-.05,-.5,.07,.045,tucan?.25:.45,tucan?osc:azul);
 const alas:T.Group[]=[];
 for(const l of [-1,1]){
  const a=new T.Group();a.position.set(l*.17,0,.03);g.add(a);alas.push(a);
  r.esfera(a,l*.23,0,0,.32,.055,.28,tucan?osc:rojo);
  r.esfera(a,l*.48,-.018,-.04,.32,.052,.21,tucan?osc:amarillo);
  for(let i=0;i<4;i++){const f=r.esfera(a,l*(.61+i*.075),-.02,-.03-i*.08,.23,.034,.075,tucan?osc:azul);f.rotation.y=l*.23;}
  r.cilindro(g,l*.08,-.29,.08,.025,.03,.16,r.material('#91816e'),6);
 }
 return {grupo:g,animar(t){alas.forEach((a,i)=>a.rotation.z=(i===0?-1:1)*Math.sin(t*(tucan?4.4:6.3))*.55);}};
}
function mono(r:Recursos3D):Modelo{
 const g=new T.Group(),m=r.material('#654a37'),pelo=r.material('#3c3027'),crema=r.material('#e8d3b5'),cara=r.material('#c69773'),ojo=r.material('#272421');
 r.esfera(g,0,.5,0,.22,.30,.24,m);r.esfera(g,0,.63,.12,.17,.26,.15,crema);
 r.esfera(g,0,.93,.08,.22,.235,.215,pelo);r.esfera(g,0,.91,.24,.15,.154,.13,cara);
 for(const l of [-1,1]){r.esfera(g,l*.082,.955,.35,.025,.029,.021,ojo);r.esfera(g,l*.212,.92,.08,.06,.075,.055,cara);}
 r.esfera(g,0,.865,.345,.056,.03,.035,ojo);
 const brazos:T.Group[]=[];
 for(const l of [-1,1]){
  const a=new T.Group();a.position.set(l*.20,.68,.05);g.add(a);brazos.push(a);
  r.barra(a,v(0,0,0),v(l*.10,-.18,.05),.063,m);r.barra(a,v(l*.10,-.18,.05),v(l*.12,-.32,.19),.052,m);r.esfera(a,l*.12,-.32,.20,.069,.06,.062,cara);
  r.esfera(g,l*.14,.24,.14,.117,.18,.16,m);r.esfera(g,l*.15,.12,.26,.12,.08,.13,pelo);
 }
 const cola=new T.Group();cola.position.set(0,.43,-.14);g.add(cola);const puntos=[v(0,0,0),v(.05,.1,-.26),v(.16,.35,-.41),v(.32,.53,-.31),v(.35,.51,-.13),v(.18,.39,-.08)];
 for(let i=1;i<puntos.length;i++)r.barra(cola,puntos[i-1]!,puntos[i]!,.047,m);
 g.scale.setScalar(1.12);
 return {grupo:g,animar(t){cola.rotation.z=Math.sin(t*1.6)*.28;brazos[0]!.rotation.z=Math.sin(t*1.75)*.24;brazos[1]!.rotation.x=Math.cos(t*1.35)*.19;}};
}
function mamifero(r:Recursos3D,tapir:boolean):Modelo{
 const g=new T.Group(),c=r.material(tapir?'#56534d':'#9b774d'),cara=r.material(tapir?'#454643':'#80613f'),ojo=r.material('#211e1a'),patas:T.Group[]=[];
 r.esfera(g,0,.68,0,tapir?.32:.31,tapir?.50:.36,tapir?.84:.60,c);
 r.esfera(g,0,.72,tapir?.64:.49,.25,.30,.33,c);
 r.esfera(g,0,tapir?.54:.64,tapir?.89:.72,.18,.19,tapir?.28:.19,cara);
 if(tapir)r.esfera(g,0,.46,1.02,.12,.18,.13,cara);
 for(const l of [-1,1]){
  r.esfera(g,l*.15,.96,.57,.075,.12,.055,cara);
  r.esfera(g,l*.218,.80,.72,.034,.036,.025,ojo);
  r.esfera(g,l*.07,.69,tapir?1.02:.87,.025,.022,.022,ojo);
  for(const z of [-.42,.47]){const a=new T.Group();a.position.set(l*.20,.47,z);g.add(a);patas.push(a);r.cilindro(a,0,-.22,0,.07,.085,.44,c,8);r.esfera(a,0,-.42,.05,.09,.08,.12,cara);}
 }
 g.scale.setScalar(tapir?1.45:1.05);
 return {grupo:g,animar(t){patas.forEach((a,i)=>a.rotation.x=Math.sin(t*2+i*Math.PI/2)*.12);}};
}
function mariposa(r:Recursos3D):Modelo{
 const g=new T.Group(),c=r.material('#1e3d56'),azul=r.material('#4387dd',.4),osc=r.material('#203855'),alas:T.Group[]=[];
 r.esfera(g,0,0,0,.035,.035,.22,c);
 for(const l of [-1,1]){const a=new T.Group();a.position.x=l*.03;g.add(a);alas.push(a);r.esfera(a,l*.15,0,.08,.20,.023,.19,azul);r.esfera(a,l*.13,0,-.13,.15,.022,.16,azul);r.esfera(a,l*.27,0,.09,.068,.024,.16,osc);}
 return {grupo:g,animar(t){alas.forEach((a,i)=>a.rotation.z=(i===0?1:-1)*Math.cos(t*14)*.95);}};
}
interface Animal {d:number;l:number;tipo:TipoFauna;altura:number;fase:number}
export const ANIMALES_TENA:readonly Animal[]=[
 {d:103000,l:13,tipo:'tucan',altura:5,fase:0},
 {d:231000,l:14,tipo:'guacamayo',altura:5,fase:1},
 {d:233000,l:-13,tipo:'guacamayo',altura:6.6,fase:3},
 {d:248000,l:14,tipo:'tucan',altura:4.8,fase:7},
 {d:266000,l:-15,tipo:'mono',altura:.12,fase:3},
 {d:270000,l:-11,tipo:'tapir',altura:0,fase:4},
 {d:289000,l:12,tipo:'mariposa',altura:1.3,fase:1},
 {d:290000,l:-11,tipo:'mariposa',altura:1.7,fase:5},
 {d:345000,l:13,tipo:'guacamayo',altura:6,fase:2},
 {d:368500,l:-16,tipo:'capibara',altura:0,fase:2},
 {d:481000,l:12,tipo:'mono',altura:.15,fase:2},
 {d:549000,l:11,tipo:'mono',altura:.12,fase:1},
 {d:551000,l:13,tipo:'mono',altura:0.12,fase:4},
 {d:552300,l:-12,tipo:'mono',altura:0.12,fase:6},
 {d:555000,l:16,tipo:'mono',altura:0.12,fase:2.7},
 {d:557000,l:12,tipo:'tucan',altura:4.4,fase:4},
 {d:558000,l:15,tipo:'capibara',altura:0,fase:2},
 {d:615000,l:-13,tipo:'guacamayo',altura:7.5,fase:3},
 {d:639000,l:13,tipo:'capibara',altura:0,fase:6},
 {d:704000,l:-13,tipo:'tapir',altura:0,fase:8},
 {d:708000,l:13,tipo:'guacamayo',altura:5,fase:9},
 {d:738000,l:11,tipo:'mariposa',altura:1.4,fase:2},
 {d:767000,l:-15,tipo:'tucan',altura:4.2,fase:6},
];
export function crearFaunaTena(escena:T.Scene,r:Recursos3D){
 const total=CIRCUITO_TENA.longitud;
 const figuras=ANIMALES_TENA.map(animal=>{
  const m=animal.tipo==='mono'?mono(r):animal.tipo==='tapir'||animal.tipo==='capibara'?mamifero(r,animal.tipo==='tapir'):animal.tipo==='mariposa'?mariposa(r):ave(r,animal.tipo==='tucan');
  m.grupo.visible=false;escena.add(m.grupo);return {animal,...m};
 });
 return (distancia:number,tiempo:number)=>{
  for(const {animal:a,grupo:g,animar} of figuras){
   const rel=((a.d-distancia+total/2)%total+total)%total-total/2;
   g.visible=rel>-27*100&&rel<26000;
   if(!g.visible)continue;
   const t=tiempo+a.fase,volador=a.tipo==='guacamayo'||a.tipo==='tucan'||a.tipo==='mariposa';
   const avance=volador?Math.sin(t*.5)*(a.tipo==='mariposa'?240:900):Math.sin(t*.37)*120;
   // Mantener los mamíferos y aves fuera del ancho de carrera.
   const lateral=a.l+Math.sign(a.l)*(.6+.45*Math.sin(t*.6)),p=pose(a.d+avance,lateral);
   if(!volador&&distanciaRio(p.x,p.z)<7){g.visible=false;continue;}
   g.position.set(p.x,a.altura+(volador?Math.sin(t*1.5)*.55:0),p.z);
   g.rotation.y=volador?-p.ang-Math.PI/2:-p.ang+(a.l>0?Math.PI:0);
   animar(t);
  }
 };
}
