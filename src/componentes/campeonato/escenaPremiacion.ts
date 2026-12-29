import {METALES,type ResultadoPodioCampeonato,type PuestoMedalla} from '../../utilidades/campeonato/podio';
import type {Piloto} from '../../constantes/equipos';

type Ctx=CanvasRenderingContext2D;
type Punto={x:number;y:number};
const T0=1.1,T_ENTREGA=4.5,T_BRINDIS=6.2;
const limitar=(v:number)=>Math.max(0,Math.min(1,v));
const suave=(v:number)=>{const a=limitar(v);return a*a*(3-2*a);};
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const aleat=(i:number)=>{const x=Math.sin(i*91.873+14.2)*43758.5453;return x-Math.floor(x);};

function forma(c:Ctx,p:Punto[],relleno:string|CanvasGradient,borde?:string){
 c.beginPath();p.forEach((v,i)=>i?c.lineTo(v.x,v.y):c.moveTo(v.x,v.y));c.closePath();
 c.fillStyle=relleno;c.fill();if(borde){c.strokeStyle=borde;c.lineWidth=1.3;c.stroke();}
}
function caja(c:Ctx,x:number,y:number,w:number,h:number,r:number,relleno:string|CanvasGradient){
 r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);
 c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);
 c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath();c.fillStyle=relleno;c.fill();
}
function elipse(c:Ctx,x:number,y:number,rx:number,ry:number,color:string|CanvasGradient){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill();
}
function linea(c:Ctx,pts:Punto[],color:string,ancho:number){
 c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.lineWidth=ancho;c.lineCap='round';c.lineJoin='round';c.strokeStyle=color;c.stroke();
}
function metal(c:Ctx,x:number,w:number,r:PuestoMedalla){
 const m=METALES[r],g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,m.oscuro);g.addColorStop(.22,m.medio);g.addColorStop(.5,m.claro);g.addColorStop(.72,m.medio);g.addColorStop(1,m.oscuro);return g;
}
function trofeo(c:Ctx,x:number,y:number,esc:number,r:PuestoMedalla){
 c.save();c.translate(x,y);c.scale(esc,esc);const brillo=metal(c,-21,42,r);
 // Copa de metal, asas abiertas, tallo y pedestal.
 c.strokeStyle=METALES[r].medio;c.lineWidth=4.5;
 for(const s of [-1,1]){c.beginPath();c.moveTo(s*13,-39);c.bezierCurveTo(s*36,-45,s*31,-19,s*9,-21);c.stroke();}
 c.beginPath();c.moveTo(-17,-41);c.lineTo(17,-41);c.bezierCurveTo(15,-21,7,-16,4,-16);c.lineTo(3,-7);c.lineTo(11,-4);c.lineTo(11,0);c.lineTo(-11,0);c.lineTo(-11,-4);c.lineTo(-3,-7);c.lineTo(-4,-16);c.bezierCurveTo(-7,-16,-15,-21,-17,-41);c.closePath();
 c.fillStyle=brillo;c.fill();elipse(c,0,-41,17,3,METALES[r].claro);elipse(c,0,-41,13,1.6,METALES[r].oscuro);
 caja(c,-16,0,32,6,2,'#152131');c.fillStyle=METALES[r].claro;c.fillRect(-7,1,14,2.2);
 c.restore();
}
function botella(c:Ctx,x:number,y:number,esc:number,angulo:number):Punto{
 c.save();c.translate(x,y);c.rotate(angulo);c.scale(esc,esc);
 const g=c.createLinearGradient(-10,0,10,0);g.addColorStop(0,'#0a2c22');g.addColorStop(.35,'#35745a');g.addColorStop(.58,'#5f8a5a');g.addColorStop(1,'#0c322b');
 c.beginPath();c.moveTo(-10,5);c.lineTo(-10,-23);c.quadraticCurveTo(-10,-30,-4,-35);c.lineTo(-4,-47);c.lineTo(4,-47);c.lineTo(4,-35);c.quadraticCurveTo(10,-30,10,-23);c.lineTo(10,5);c.closePath();c.fillStyle=g;c.fill();
 caja(c,-5,-49,10,12,2,'#d5b771');caja(c,-8,-19,16,12,2,'#f0ddaf');c.fillStyle='#936a2c';c.fillRect(-8,-13,16,2);c.restore();
 return {x:x+Math.sin(angulo)*49*esc,y:y-Math.cos(angulo)*49*esc};
}
interface Figura {piloto:Piloto;puesto:PuestoMedalla;x:number;y:number;esc:number;lado:number}
interface Pose {izq:Punto;der:Punto}
function pose(t:number,lado:number):Pose{
 const celebrar=suave((t-T_ENTREGA)/.9),spray=suave((t-T_BRINDIS)/.6);
 const izq={x:-34-7*celebrar,y:mix(-85,-143,celebrar)};
 const der={x:mix(34,39,spray),y:mix(-85,-110,spray)};
 // Copa arriba en mano izquierda y botella en derecha.
 return lado===-1?{izq:{x:-der.x,y:der.y},der:{x:-izq.x,y:izq.y}}:{izq,der};
}
function figura(c:Ctx,x:number,y:number,esc:number,p:Pick<Piloto,'color'|'colorSecundario'|'id'>,medalla:PuestoMedalla|null,manos:Pose,presentador=false){
 c.save();c.translate(x,y);c.scale(esc,esc);
 const prim=presentador?'#25354d':p.color,sec=presentador?'#e3e9ef':p.colorSecundario;
 const piel=['#cd916d','#e6b490','#a76f50','#edbe9c'][p.id%4]!;
 const traje=c.createLinearGradient(-30,0,30,0);traje.addColorStop(0,'#18212a');traje.addColorStop(.24,prim);traje.addColorStop(.64,prim);traje.addColorStop(1,'#14202a');
 elipse(c,0,1,29,6,'#0006');
 // Botas, piernas y traje con paneles de color de escudería.
 for(const s of [-1,1]){
  linea(c,[{x:s*12,y:-55},{x:s*13,y:-26},{x:s*16,y:-5}],'#101925',24);
  linea(c,[{x:s*12,y:-55},{x:s*13,y:-26},{x:s*16,y:-8}],prim,17);
  linea(c,[{x:s*18,y:-51},{x:s*19,y:-12}],sec,3);
  caja(c,s*16-13,-9,27,10,4,'#111a26');c.fillStyle='#64748b';c.fillRect(s*16-12,-1,24,2);
 }
 for(const s of [-1,1]){
  const mano=s===-1?manos.izq:manos.der,base={x:s*25,y:-116},codo={x:s*34+mano.x*.15,y:mix(-91,mano.y+12,.45)};
  linea(c,[base,codo,mano],'#14202c',19);linea(c,[base,codo,mano],prim,14);
  linea(c,[base,{x:mix(base.x,codo.x,.35),y:mix(base.y,codo.y,.35)}],sec,5);
  elipse(c,mano.x,mano.y,7,7,presentador?piel:'#e4eaf1');
 }
 forma(c,[{x:-24,y:-120},{x:24,y:-120},{x:30,y:-105},{x:18,y:-60},{x:-18,y:-60},{x:-30,y:-105}],traje,'#0b1220');
 forma(c,[{x:-22,y:-114},{x:-12,y:-114},{x:-5,y:-65},{x:-17,y:-65}],sec+'cc');
 if(presentador){
  forma(c,[{x:-10,y:-120},{x:10,y:-120},{x:0,y:-91}],'#f8fafc');
  forma(c,[{x:-3,y:-119},{x:3,y:-119},{x:2,y:-98},{x:0,y:-94},{x:-2,y:-98}],'#d2a74d');
 }else{
  caja(c,4,-110,12,7,2,sec);c.fillStyle=sec;c.font='bold 8px Arial';c.textAlign='center';c.fillText('GP',8,-91);
  c.fillStyle='#131d2c';c.fillRect(-20,-70,40,5);
 }
 caja(c,-7,-132,14,13,3,piel);
 // Gorra y rostro de piloto estilizado.
 elipse(c,0,-143,16,20,piel);elipse(c,-15,-141,3.5,5,piel);elipse(c,15,-141,3.5,5,piel);
 if(presentador){caja(c,-16,-161,32,12,7,'#172131');}
 else {caja(c,-17,-162,34,15,7,prim);caja(c,-19,-150,38,4,2,sec);c.fillStyle='#fff';c.font='bold 7px Arial';c.fillText('GP',0,-153);}
 for(const s of [-1,1])elipse(c,s*5.8,-141,1.6,1.6,'#26333d');
 c.strokeStyle='#774535';c.lineWidth=1.5;c.beginPath();c.arc(0,-137,6,.1,Math.PI-.1);c.stroke();
 if(medalla){
  linea(c,[{x:-9,y:-124},{x:0,y:-105},{x:9,y:-124}],'#e4edf6',4.5);
  elipse(c,0,-102,7.6,7.6,METALES[medalla].oscuro);elipse(c,0,-103,6.7,6.7,metal(c,-7,14,medalla));
  c.fillStyle='#152131';c.font='bold 9px Arial';c.textAlign='center';c.fillText(String(medalla),0,-100);
 }
 c.restore();
}
function escalon(c:Ctx,x:number,y:number,w:number,h:number,r:PuestoMedalla){
 const m=METALES[r],g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,m.oscuro);g.addColorStop(.32,m.medio);g.addColorStop(1,m.oscuro);
 forma(c,[{x,y},{x:x+w,y},{x:x+w-13,y:y-14},{x:x+13,y:y-14}],m.claro,'#fff6');
 caja(c,x,y,w,h,3,g);c.fillStyle='#ffffff42';c.fillRect(x+3,y+5,w-6,3);
 c.fillStyle='#0a142141';c.fillRect(x+6,y+h-10,w-12,5);
 c.fillStyle='#f8fafc';c.font='900 '+Math.min(65,h*.64)+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(String(r),x+w/2,y+h/2+3);c.textBaseline='alphabetic';
}
function rociar(c:Ctx,b:Punto,esc:number,angulo:number,t:number,id:number){
 const tiempo=t-T_BRINDIS;
 if(tiempo<0)return;
 c.save();c.lineCap='round';
 for(let j=0;j<56;j++){
  const a=((tiempo*.95+j/56)%1.08);
  if(a>tiempo)continue;
  const azar=aleat(j+id*23),desvio=(aleat(j*5+id)-.5)*.55;
  const v=(92+azar*110)*esc,x=b.x+Math.sin(angulo+desvio)*v*a,y=b.y-Math.cos(angulo+desvio)*v*a+115*esc*a*a;
  c.globalAlpha=limitar((1-a/1.08)*.85);c.strokeStyle=j%3?'#fff6dc':'#e0cb8b';c.lineWidth=esc*(1+azar*1.6);
  c.beginPath();c.moveTo(x,y);c.lineTo(x-Math.sin(angulo)*esc*3.5,y+Math.cos(angulo)*esc*3.5);c.stroke();
 }
 c.globalAlpha=.55;elipse(c,b.x,b.y,3*esc,3*esc,'#fff9e4');c.restore();
}

function dibujar(c:Ctx,w:number,h:number,podio:ResultadoPodioCampeonato,t:number){
 c.clearRect(0,0,w,h);const suelo=h*.92,pw=w*.305,gap=w*.019,alturas={1:h*.24,2:h*.175,3:h*.126};
 const actores:Figura[]=[];
 // Piso, líneas de luz y una tribuna discreta tras la plataforma.
 const piso=c.createLinearGradient(0,h*.72,0,h);piso.addColorStop(0,'#14223866');piso.addColorStop(1,'#070e1c');
 c.fillStyle=piso;c.fillRect(0,h*.74,w,h*.26);
 for(let i=0;i<125;i++){const x=aleat(i)*w,y=h*.65+aleat(i+500)*h*.10;c.fillStyle=['#728296','#b7c2d6','#cd9e65','#34465f'][i%4]!;c.globalAlpha=.19+.18*aleat(i+22);elipse(c,x,y,2.2,3,c.fillStyle);}
 c.globalAlpha=1;
 c.fillStyle='#5a6d8033';c.fillRect(0,suelo+8,w,2);
 podio.escalones.forEach((grupo,i)=>{
  const x=w*.023+i*(pw+gap),alto=alturas[grupo.puesto],top=suelo-alto;
  escalon(c,x,top,pw,alto,grupo.puesto);
  const n=grupo.pilotos.length;
  grupo.pilotos.forEach((f,j)=>{
   const esc=Math.min(h*.52/164,pw*.93/(n*81));
   const centro=x+pw*(j+.5)/n;
   actores.push({piloto:f.piloto,puesto:grupo.puesto,x:centro,y:top-12,esc,lado:i===2?-1:1});
  });
 });
 const campeon=actores.find(a=>a.puesto===1&&a.piloto.perfil.tipo==='jugador')??actores.find(a=>a.puesto===1);
 for(const a of actores){
  const entrada=suave(t/.75),e={...a,y:a.y+(1-entrada)*13};
  const manos=pose(t,e.lado);
  figura(c,e.x,e.y,e.esc,e.piloto,e.puesto,manos);
  const copa=e.lado===1?manos.izq:manos.der,mano=e.lado===1?manos.der:manos.izq;
  const cx=e.x+copa.x*e.esc,cy=e.y+copa.y*e.esc;
  // El campeón recibe la copa de las manos del maestro de ceremonias.
  if(a!==campeon&&t>=2.1||a===campeon&&t>=T_ENTREGA)trofeo(c,cx,cy,e.esc*.79,e.puesto);
  if(t>=T_BRINDIS){
   const ang=(e.lado===1?.82:-.82)+Math.sin(t*5+e.piloto.id)*.12;
   const punto=botella(c,e.x+mano.x*e.esc,e.y+mano.y*e.esc,e.esc*.7,ang);
   rociar(c,punto,e.esc,ang,t,e.piloto.id);
  }
 }
 if(campeon&&t>=T0&&t<T_ENTREGA+.65){
  const a=campeon,esc=a.esc*.72,ingreso=suave((t-T0)/.9),salida=suave((t-T_ENTREGA)/.65);
  const px=a.x-a.esc*(81-26*ingreso+27*salida),py=suelo-10-a.esc*18;
  const manos={izq:{x:-31,y:-77},der:{x:35,y:-121}};
  c.save();c.globalAlpha=1-salida;
  figura(c,px,py,esc,{id:7,color:'#25354d',colorSecundario:'#fff'},null,manos,true);
  if(t<T_ENTREGA){
   const f=suave((t-2.45)/(T_ENTREGA-2.45)),p=pose(t,a.lado),dest=a.lado===1?p.izq:p.der;
   trofeo(c,mix(px+35*esc,a.x+dest.x*a.esc,f),mix(py-121*esc,a.y+dest.y*a.esc,f),mix(esc*.9,a.esc*.79,f),1);
  }
  c.restore();
 }
}

/** Canvas 2D: evita otro contexto WebGL durante la ceremonia y se adapta
 * al tamaño, DPR y preferencias de movimiento del dispositivo. */
export function animarPremiacion(canvas:HTMLCanvasElement,podio:ResultadoPodioCampeonato,reducido:boolean){
 const c=canvas.getContext('2d');if(!c)return ()=>{};
 let raf=0,w=900,h=450,ultimo=-Infinity,activo=true;
 const inicio=performance.now();
 function pintar(now:number){
  const t=reducido?7.5:Math.min(12,(now-inicio)/1000);
  c!.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
  dibujar(c!,w,h,podio,t);
 }
 function ajustar(){
  const rect=canvas.getBoundingClientRect();
  const dpr=Math.min(2,window.devicePixelRatio||1,1400/Math.max(1,rect.width));
  canvas.width=Math.max(1,Math.round(rect.width*dpr));canvas.height=Math.max(1,Math.round(rect.height*dpr));
  h=w*Math.max(.35,rect.height/Math.max(1,rect.width));pintar(performance.now());
 }
 const obs=new ResizeObserver(ajustar);obs.observe(canvas);ajustar();
 function frame(now:number){if(!activo)return;if(now-ultimo>=1000/30){ultimo=now;pintar(now);}if(now-inicio<12300)raf=requestAnimationFrame(frame);}
 if(!reducido)raf=requestAnimationFrame(frame);
 return ()=>{activo=false;cancelAnimationFrame(raf);obs.disconnect();};
}
