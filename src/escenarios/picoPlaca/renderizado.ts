import {lateralMarcaParrilla} from '../../constantes/rivales';
import {CONDUCCION} from '../../constantes/conduccion';
import type {ProyectorVehiculo} from '../ContratoEscenario';
import {dibujarPortico,dibujarTribuna} from '../riobamba/competicionVisual';
import {PASARELAS,PARADAS_BUS} from './ubicaciones';
import {busQuito} from '../quito/busesQuito';
import {META,NOMBRE,HITOS,HITOS_SUR,TUNELES,altura,pendiente,obtenerSector,posicionCircuito,crearPerfilCarretera,enTunel} from './trazado';
const cerca=1800,alcance=36000;
const e=(d:number)=>1/(1+d/cerca),dv=(e:number)=>cerca*(1/Math.max(e,.001)-1),base=dv(CONDUCCION.profundidadMonoplaza);
type Ctx=CanvasRenderingContext2D;type Punto={x:number;y:number;mitad:number;escala:number};
function proyeccion(pos:number,w:number,h:number){
 const perfil=crearPerfilCarretera(pos,alcance);
 return (dist:number):Punto=>{
  const esc=e(Math.max(0,dist+base)),y=altura(pos+dist)-altura(pos)-pendiente(pos)*dist/100;
  return {x:w/2+perfil(dist+base)*w,y:h*(.42+esc*.58)-Math.max(-.14,Math.min(.14,y*esc*.035))*h,mitad:w*(.008+esc**1.25*.49),escala:esc};
 };
}
function poly(ctx:Ctx,color:string,ps:readonly (readonly [number,number])[]){ctx.fillStyle=color;ctx.beginPath();ps.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();}
function banda(ctx:Ctx,a:Punto,b:Punto,l:number,u:number,color:string){poly(ctx,color,[[a.x+a.mitad*l,a.y],[a.x+a.mitad*u,a.y],[b.x+b.mitad*u,b.y+1],[b.x+b.mitad*l,b.y+1]]);}
function label(ctx:Ctx,x:number,y:number,w:number,h:number,t:string){ctx.fillStyle='#165541';ctx.fillRect(x-w/2,y-h,w,h);ctx.strokeStyle='#dbe6cd';ctx.strokeRect(x-w/2,y-h,w,h);ctx.fillStyle='#fff';ctx.font='bold '+Math.max(6,h*.54)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,x,y-h*.5,w*.94);}
function arbol(ctx:Ctx,x:number,y:number,h:number){ctx.fillStyle='#74614e';ctx.fillRect(x-h*.033,y-h*.74,h*.066,h*.74);ctx.fillStyle='#426e42';ctx.beginPath();ctx.ellipse(x,y-h*.76,h*.2,h*.31,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#72954d';ctx.beginPath();ctx.ellipse(x-h*.10,y-h*.72,h*.13,h*.21,0,0,Math.PI*2);ctx.fill();}
function casa(ctx:Ctx,x:number,y:number,h:number,i:number){ctx.fillStyle=['#d5c3aa','#cfdbd5','#b8afb8','#ceac99'][i%4]!;ctx.fillRect(x-h*.45,y-h,h*.9,h);ctx.fillStyle='#936855';ctx.fillRect(x-h*.47,y-h,h*.94,h*.08);ctx.fillStyle='#4a626b';for(let j=0;j<3;j++)for(let k=0;k<3;k++)ctx.fillRect(x-h*.36+j*h*.27,y-h*.72+k*h*.24,h*.19,h*.13);}
function portal(ctx:Ctx,p:Punto,h:number,nombre:string,color:string){
 const mitad=p.mitad*1.44,hh=h*.86;
 ctx.fillStyle='#aaa99e';ctx.beginPath();ctx.rect(p.x-mitad*1.23,p.y-hh*1.17,mitad*2.46,hh*1.17);
 ctx.moveTo(p.x-mitad,p.y);ctx.lineTo(p.x-mitad,p.y-hh*.44);ctx.ellipse(p.x,p.y-hh*.44,mitad,hh*.56,0,Math.PI,2*Math.PI);ctx.lineTo(p.x+mitad,p.y);ctx.closePath();ctx.fill('evenodd');
 ctx.strokeStyle=color;ctx.lineWidth=Math.max(2,mitad*.10);ctx.beginPath();ctx.ellipse(p.x,p.y-hh*.44,mitad,hh*.56,0,Math.PI,2*Math.PI);ctx.stroke();
 label(ctx,p.x,p.y-hh*1.03,mitad*1.80,hh*.13,'TÚNEL DE '+nombre);
}
export function dibujar(ctx:Ctx,pos:number,curva:number,w:number,h:number,tiempo=0,luces=0){
 const proy=proyeccion(pos,w,h),dentro=enTunel(pos),H=h*.42;
 const grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,dentro?'#29343a':'#3786b9');grad.addColorStop(1,dentro?'#59615c':'#d2e1e0');ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
 if(!dentro){
  poly(ctx,'#8baca0',[[0,H],...Array.from({length:32},(_,i)=>[i*w/31,H*(.58-.15*Math.sin(i*.60+curva)-.16*Math.cos(i*.23))] as const),[w,H]]);
  poly(ctx,'#759165',[[0,H],...Array.from({length:25},(_,i)=>[i*w/24,H*(.77-.11*Math.cos(i*.8+curva))] as const),[w,H]]);
 }
 const n=185;
 for(let i=0;i<n;i++){
  const dist=dv(Math.max(.003,i/n))-base,next=dv((i+1)/n)-base;
  const a=proy(dist),b=proy(next),d=posicionCircuito(pos+(dist+next)/2),par=Math.floor(d/180)%2===0,tunel=!!enTunel(d);
  ctx.fillStyle=tunel?'#666a64':par?'#8b9b62':'#83945b';ctx.fillRect(0,a.y,w,Math.max(1,b.y-a.y+1));
  banda(ctx,a,b,-1.72,1.72,tunel?'#777b78':'#abae92');banda(ctx,a,b,-1.08,1.08,par?'#be4c43':'#eee8dc');banda(ctx,a,b,-1,1,tunel?'#494c50':'#3b4247');
  for(const l of [-1,1]){banda(ctx,a,b,l*.97-.012,l*.97+.012,'#e2dfd6');if(Math.floor(d/550)%2===0)banda(ctx,a,b,l*.33-.009,l*.33+.009,'#e2dfd6');}
  if(d>=META&&d<META+140)for(let j=0;j<12;j++)banda(ctx,a,b,-1+j/6,-1+(j+1)/6,(j+Math.floor(d/70))%2?'#1a1c20':'#eeeae0');
  else {const l=lateralMarcaParrilla(posicionCircuito(META-d));if(l!==undefined)banda(ctx,a,b,l-.17,l+.17,'#eeeae0');}
 }
 const objs:{d:number;kind:string;l:number;indice?:number}[]=[{d:META,kind:'meta',l:0},{d:META+1700,kind:'tribuna',l:-1},{d:HITOS.panecillo,kind:'panecillo',l:1},{d:HITOS.teleferico,kind:'tele',l:-1},{d:HITOS.metropolitano,kind:'parque',l:-1},{d:HITOS.condado,kind:'condado',l:1},{d:HITOS.ciclista,kind:'ciclista',l:1},{d:HITOS.villorita,kind:'villorita',l:1},{d:HITOS.guapulo,kind:'guapulo',l:-1},{d:HITOS.ruminahui,kind:'viaducto',l:1},{d:HITOS.guajalo,kind:'guajalo',l:1},{d:HITOS_SUR.aucas,kind:'aucas',l:1},{d:HITOS_SUR.ups,kind:'ups',l:-1},{d:HITOS_SUR.quicentro,kind:'mall',l:1},{d:HITOS_SUR.metro,kind:'metro',l:-1},...PASARELAS.map(p=>({d:p.d,kind:'pasarela',l:0})),...PARADAS_BUS.map(p=>({d:p.d,kind:'bus',l:p.l,indice:p.indice}))];
 const start=Math.floor(pos/1800)*1800;
 for(let d=start;d<pos+alcance;d+=1800){if(enTunel(d,2000)||objs.some(o=>Math.abs(posicionCircuito(d)-o.d)<6500&&o.kind!=='meta'&&o.kind!=='tribuna'))continue;for(const l of [-1,1])objs.push({d:posicionCircuito(d),kind:obtenerSector(d)>=4&&obtenerSector(d)<=6?'arbol':'casa',l});}
 for(const o of objs.map(o=>({...o,dis:posicionCircuito(o.d-pos)})).filter(o=>o.dis<alcance).sort((a,b)=>b.dis-a.dis)){
  const p=proy(o.dis),hh=h*.5*p.escala**1.15,x=p.x+o.l*(p.mitad*1.82+hh*.6);
  if(o.kind==='meta'){dibujarPortico(ctx,p.x,p.y,p.mitad,hh*1.8,luces,NOMBRE);continue;}
  if(o.kind==='tribuna'){dibujarTribuna(ctx,x,p.y,hh*1.6,hh*.7,tiempo);continue;}
  if(o.kind==='arbol'){arbol(ctx,x,p.y,hh);continue;}
  if(o.kind==='casa'){casa(ctx,x,p.y,hh*.75,Math.floor(o.d/1800));continue;}
  if(o.kind==='panecillo'){
   const yy=p.y-hh*1.25;ctx.fillStyle='#7b925c';ctx.beginPath();ctx.ellipse(x,p.y-hh*.20,hh,hh*.58,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#baaa92';ctx.fillRect(x-hh*.23,p.y-hh*.75,hh*.46,hh*.34);
   ctx.fillStyle='#c8cfd0';ctx.beginPath();ctx.ellipse(x,yy+hh*.31,hh*.14,hh*.42,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(x,yy-hh*.09,hh*.11,0,Math.PI*2);ctx.fill();
   poly(ctx,'#b9c3c7',[[x-hh*.1,yy+hh*.1],[x-hh*.58,yy-hh*.17],[x-hh*.43,yy+hh*.45],[x-hh*.1,yy+hh*.38]]);
   poly(ctx,'#b9c3c7',[[x+hh*.1,yy+hh*.1],[x+hh*.58,yy-hh*.17],[x+hh*.43,yy+hh*.45],[x+hh*.1,yy+hh*.38]]);
   label(ctx,x,p.y,hh*1.2,hh*.18,'VIRGEN DEL PANECILLO');continue;
  }
  if(o.kind==='parque'){for(let i=-2;i<=2;i++)arbol(ctx,x+i*hh*.42,p.y,hh*.9);label(ctx,x,p.y-hh*.12,hh*1.8,hh*.20,'PARQUE METROPOLITANO');continue;}
  if(o.kind==='tele'){casa(ctx,x,p.y,hh*.8,1);ctx.strokeStyle='#343c41';ctx.lineWidth=Math.max(1,hh*.025);ctx.beginPath();ctx.moveTo(x,p.y-hh*.8);ctx.lineTo(x-hh*1.7,p.y-hh*2.1);ctx.stroke();for(const f of [.25,.65]){const cx=x-hh*1.7*f,cy=p.y-hh*(.8+1.3*f);ctx.fillStyle=f<.5?'#d34b32':'#e8c044';ctx.fillRect(cx-hh*.16,cy+hh*.14,hh*.32,hh*.3);ctx.fillStyle='#29677f';ctx.fillRect(cx-hh*.12,cy+hh*.17,hh*.24,hh*.14);}label(ctx,x,p.y,hh*1.65,hh*.23,'TELEFÉRIQO');continue;}
  if(o.kind==='ciclista'){ctx.fillStyle='#72914f';ctx.beginPath();ctx.ellipse(x,p.y,hh*.72,hh*.24,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#b8afa0';ctx.fillRect(x-hh*.25,p.y-hh*.17,hh*.5,hh*.18);
   ctx.strokeStyle='#28353b';ctx.lineWidth=Math.max(1,hh*.037);ctx.beginPath();ctx.arc(x,p.y-hh*.4,hh*.22,0,Math.PI*2);ctx.stroke();
   ctx.strokeStyle='#dc692b';ctx.lineWidth=hh*.12;ctx.beginPath();ctx.moveTo(x+hh*.12,p.y-hh*.99);ctx.lineTo(x-hh*.04,p.y-hh*.76);ctx.lineTo(x+hh*.04,p.y-hh*.4);ctx.stroke();
   ctx.strokeStyle='#168a9d';ctx.lineWidth=hh*.16;ctx.beginPath();ctx.moveTo(x+hh*.12,p.y-hh*.99);ctx.lineTo(x-hh*.17,p.y-hh*1.20);ctx.stroke();ctx.fillStyle='#589760';ctx.beginPath();ctx.ellipse(x-hh*.21,p.y-hh*1.32,hh*.10,hh*.08,0,0,Math.PI*2);ctx.fill();label(ctx,x,p.y,hh*1.85,hh*.20,'REDONDEL DEL CICLISTA');continue;}
  if(o.kind==='guapulo'){ctx.fillStyle='#747a7e';ctx.fillRect(x-hh*.86,p.y-hh*.48,hh*1.72,hh*.48);for(let i=-2;i<=2;i++){ctx.fillStyle=i%2?'#b7babe':'#406c88';ctx.fillRect(x+i*hh*.27-hh*.1,p.y-hh*.26,hh*.19,hh*.17);}label(ctx,x,p.y-hh*.5,hh*1.9,hh*.24,'MIRADOR · PARQUEADERO');continue;}
  if(o.kind==='pasarela'){
   // Tablero alto y gradas a ambos lados con pasamanos y espectadores.
   const half=p.mitad*1.90,top=p.y-hh*1.12,rail=hh*.24;
   ctx.fillStyle='#bdc7c9';ctx.fillRect(p.x-half,top,half*2,hh*.105);
   ctx.strokeStyle='#4c7283';ctx.lineWidth=Math.max(1,hh*.028);
   ctx.beginPath();ctx.moveTo(p.x-half,top-rail);ctx.lineTo(p.x+half,top-rail);ctx.stroke();
   for(let j=0;j<13;j++){const x=p.x-half+j*(half*2/12);ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x,top-rail);ctx.stroke();}
   for(const l of [-1,1]){
    const x=p.x+l*half;ctx.fillStyle='#bfc4c3';ctx.fillRect(x-l*hh*.045,top,hh*.09,p.y-top);
    for(let j=0;j<12;j++){const f=j/12,xx=x+l*hh*.60*f,yy=top+(p.y-top)*f;ctx.fillStyle='#c4c9c9';ctx.fillRect(xx-hh*.11,yy,hh*.22,hh*.095);ctx.fillStyle='#ba9a48';ctx.fillRect(xx-hh*.11,yy,hh*.22,hh*.017);}
   }
   for(let j=0;j<9;j++){const x=p.x-half*.82+j*half*.205;ctx.fillStyle=['#d6b144','#b75248','#347f9a','#81935e'][j%4]!;ctx.fillRect(x-hh*.035,top-rail*.8,hh*.07,rail*.8);ctx.fillStyle='#d8a987';ctx.beginPath();ctx.arc(x,top-rail*.94,hh*.037,0,Math.PI*2);ctx.fill();}
   continue;
  }
  if(o.kind==='bus'){
   const estilo=busQuito(o.indice??0),bw=hh*.88,bh=hh*.37;
   ctx.fillStyle=estilo.color;ctx.fillRect(x-bw/2,p.y-bh,bw,bh);
   for(let j=0;j<5;j++){ctx.fillStyle='#284b65';ctx.fillRect(x-bw*.45+j*bw*.18,p.y-bh*.91,bw*.15,bh*.41);}
   ctx.fillStyle='#fff';ctx.font='bold '+Math.max(5,bh*.23)+'px sans-serif';ctx.textAlign='center';ctx.fillText(estilo.rotulo,x,p.y-bh*.25,bw*.91);
   for(const l of [-1,1]){ctx.fillStyle='#20282e';ctx.beginPath();ctx.arc(x+l*bw*.30,p.y,bh*.17,0,Math.PI*2);ctx.fill();}
   continue;
  }
  if(o.kind==='guajalo'){
   // Paso elevado: carretera inferior se distingue en los costados.
   ctx.fillStyle='#727b81';ctx.fillRect(p.x-p.mitad*2.9,p.y+hh*.18,p.mitad*5.8,hh*.15);
   ctx.fillStyle='#c1c7c4';ctx.fillRect(p.x-p.mitad*1.08,p.y+hh*.045,p.mitad*2.16,hh*.13);
   label(ctx,p.x,p.y-hh*1.23,p.mitad*2.1,hh*.20,'PUENTE DE GUAJALÓ');continue;
  }
  if(o.kind==='viaducto'){ctx.fillStyle='#a9afae';ctx.fillRect(p.x-p.mitad*2,p.y+hh*.05,p.mitad*4,hh*.15);ctx.fillStyle='#515b61';ctx.fillRect(p.x+ p.mitad*1.15,p.y+hh*.23,hh*1.6,hh*.22);ctx.fillRect(p.x-p.mitad*1.15-hh*1.6,p.y+hh*.23,hh*1.6,hh*.22);label(ctx,x,p.y-hh*.26,hh*2,hh*.22,'RUMIÑAHUI · NIVEL INFERIOR');continue;}
  if(['aucas','ups','mall','metro'].includes(o.kind)){
   const ancho=hh*(o.kind==='aucas'?2.6:o.kind==='mall'?2.3:o.kind==='ups'?2:1.4),alto=hh*(o.kind==='metro'?.65:1.12),color=o.kind==='aucas'?'#e7ba2b':o.kind==='mall'?'#4385a0':o.kind==='ups'?'#e3dfd4':'#1d6896';
   ctx.fillStyle=color;ctx.fillRect(x-ancho/2,p.y-alto,ancho,alto);ctx.fillStyle=o.kind==='aucas'?'#b82d29':'#244e69';ctx.fillRect(x-ancho/2,p.y-alto,ancho,alto*.20);
   for(let i=0;i<6;i++){ctx.fillStyle='#35556a';ctx.fillRect(x-ancho*.43+i*ancho*.15,p.y-alto*.66,ancho*.10,alto*.43);}
   if(o.kind==='aucas')for(const l of [-1,1]){ctx.fillStyle='#6d7376';ctx.fillRect(x+l*ancho*.44,p.y-alto*1.62,hh*.045,alto*.68);ctx.fillStyle='#f3e3a7';ctx.fillRect(x+l*ancho*.44-hh*.12,p.y-alto*1.62,hh*.28,hh*.13);}
   label(ctx,x,p.y-alto*.74,ancho*.95,hh*.25,o.kind==='aucas'?'ESTADIO S. D. AUCAS':o.kind==='ups'?'UPS · CAMPUS SUR':o.kind==='mall'?'QUICENTRO SUR':'M · MORÁN VALVERDE');continue;
  }
  ctx.fillStyle='#809b58';ctx.beginPath();ctx.ellipse(x,p.y,hh*.72,hh*.24,0,0,Math.PI*2);ctx.fill();label(ctx,x,p.y-hh*.13,hh*1.5,hh*.20,o.kind==='condado'?'EL CONDADO':'PUENTE VILLORITA');
 }
 // Las entradas se dibujan sobre el paisaje dejando abierta la calzada.
 for(const t of TUNELES.map(t=>({...t,dis:posicionCircuito(t.inicio-pos)})).filter(t=>t.dis<alcance).sort((a,b)=>b.dis-a.dis)){const p=proy(t.dis);portal(ctx,p,h*.58*p.escala**1.12,t.nombre,t.color);}
 if(dentro){
  for(let d=Math.floor(pos/850)*850;d<Math.min(pos+9000,dentro.fin);d+=850){if(d<pos-100)continue;const p=proy(d-pos);const hh=h*.60*p.escala;ctx.fillStyle='#4e5353';ctx.fillRect(0,Math.max(0,p.y-hh),Math.max(0,p.x-p.mitad*1.25),hh);ctx.fillRect(p.x+p.mitad*1.25,p.y-hh,w,hh);ctx.fillStyle='#ffedb8';for(const l of [-1,1])ctx.fillRect(p.x+p.mitad*.5*l-hh*.055,p.y-hh*.95,hh*.11,hh*.035);}
 }
}
export function proyector(pos:number,w:number,h:number):ProyectorVehiculo{
 const p=proyeccion(pos,w,h);
 return (dist,l)=>{if(dist<0||dist+base>alcance)return;const q=p(dist);return {x:q.x+q.mitad*l,y:q.y,escala:(q.escala/CONDUCCION.profundidadMonoplaza)**1.25};};
}
