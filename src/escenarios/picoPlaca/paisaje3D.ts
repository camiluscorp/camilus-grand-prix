import * as T from 'three';
import {dividirMallaEstatica} from '../../motor/tresD/lotesEspaciales';
import {Recursos3D,aleatorio,lienzo} from '../../motor/tresD/visual';
import type {TexturasUrbanas} from '../../motor/tresD/texturas';
import {PUNTOS_MAPA,altura,pose,LONGITUD,obtenerSector,enTunel,HITOS} from './trazado';

export function crearPaisajePicoPlaca(escena:T.Scene,r:Recursos3D,t:TexturasUrbanas){
 const {c,g}=lienzo(2048,1024),rng=aleatorio(721);
 const cielo=g.createLinearGradient(0,0,0,1024);cielo.addColorStop(0,'#286faf');cielo.addColorStop(.44,'#95c3df');cielo.addColorStop(.55,'#d0dfe4');cielo.addColorStop(1,'#b0c3a9');g.fillStyle=cielo;g.fillRect(0,0,c.width,c.height);
 for(let i=0;i<35;i++){const cx=rng()*2048,cy=200+rng()*235;for(let j=0;j<12;j++){const x=cx+(rng()-.5)*150,y=cy+(rng()-.5)*32,rr=22+rng()*60;for(const dx of [-2048,0,2048]){g.save();g.translate(x+dx,y);g.scale(1,.24);const gr=g.createRadialGradient(0,0,1,0,0,rr);gr.addColorStop(0,'#ffffff88');gr.addColorStop(1,'#ffffff00');g.fillStyle=gr;g.fillRect(-rr,-rr,2*rr,2*rr);g.restore();}}}
 const sky=r.textura(c,false);sky.mapping=T.EquirectangularReflectionMapping;escena.background=sky;
 const pts=PUNTOS_MAPA.filter((_,i)=>i%10===0).map(p=>({x:p.x/100,z:p.y/100,y:altura(p.distancia),d:p.distancia}));
 const minX=Math.min(...pts.map(p=>p.x))-420,maxX=Math.max(...pts.map(p=>p.x))+420,minZ=Math.min(...pts.map(p=>p.z))-420,maxZ=Math.max(...pts.map(p=>p.z))+420;
 const cx=(minX+maxX)/2,cz=(minZ+maxZ)/2;
 // Malla de relieve de todo el valle, por debajo de la vía y de sus taludes.
 // La franja vial de alta resolución evita baches de terreno sobre el asfalto.
 const paso=24,nx=Math.ceil((maxX-minX)/paso),nz=Math.ceil((maxZ-minZ)/paso),v:number[]=[],uv:number[]=[],col:number[]=[],idx:number[]=[];
 const puente=pose(HITOS.ruminahui),puX=Math.cos(puente.ang),puZ=Math.sin(puente.ang);
 const guajalo=pose(HITOS.guajalo),gx=Math.cos(guajalo.ang),gz=Math.sin(guajalo.ang);
 const verde=new T.Color('#729256'),seco=new T.Color('#9a9b63'),valle=new T.Color('#4c7855');
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
  const x=minX+i*(maxX-minX)/nx,z=minZ+j*(maxZ-minZ)/nz;
  let dist=Infinity,pr=pts[0]!;
  for(const p of pts){const dd=(p.x-x)**2+(p.z-z)**2;if(dd<dist){dist=dd;pr=p;}}
  dist=Math.sqrt(dist);
  const f=Math.max(0,Math.min(1,(dist-55)/210)),s=f*f*(3-2*f),q=obtenerSector(pr.d),oriental=q>=4&&q<=6;
  let h=pr.y-9-4*Math.min(1,dist/50)+s*((oriental?-40:75)+(Math.sin(x*.018+z*.009)*18+Math.cos(z*.014)*21));
  // El cruce inferior Rumiñahui permanece excavado bajo el tablero.
  const px=x-puente.x,pz=z-puente.z,u=px*puX+pz*puZ,l=-px*puZ+pz*puX;
  const crossU=u*Math.cos(.66)-l*Math.sin(.66),crossL=l*Math.cos(.66)+u*Math.sin(.66);
  if(Math.abs(crossU)<53&&Math.abs(crossL)<160){const f=Math.max(0,Math.min(1,(53-Math.abs(crossU))/24,(160-Math.abs(crossL))/35));h=Math.min(h,puente.y-11*f-2);}
  if(u>-125&&u<65&&l>18&&l<100){const f=Math.max(0,Math.min(1,(l-18)/12,(100-l)/15,(u+125)/15,(65-u)/15));h=Math.min(h,puente.y-10*f-2);}
  // Cota inferior del intercambiador de Guajaló y su ramal de enlace.
  const gu=(x-guajalo.x)*gx+(z-guajalo.z)*gz,gl=-(x-guajalo.x)*gz+(z-guajalo.z)*gx;
  const guCruce=gu*Math.cos(.35)-gl*Math.sin(.35),glCruce=gl*Math.cos(.35)+gu*Math.sin(.35);
  if(Math.abs(guCruce)<42&&Math.abs(glCruce)<125){const f=Math.max(0,Math.min(1,(42-Math.abs(guCruce))/18,(125-Math.abs(glCruce))/25));h=Math.min(h,guajalo.y-11*f-1);}
  if(gu>-110&&gu<40&&gl>17&&gl<90){const f=Math.max(0,Math.min(1,(gl-17)/11,(90-gl)/15,(gu+110)/16,(40-gu)/16));h=Math.min(h,guajalo.y-12*f-1);}
  v.push(x,h,z);uv.push(x/14,z/14);
  const c=verde.clone().lerp(oriental?valle:seco,.18+.3*Math.sin(x*.012+z*.009)**2);col.push(c.r,c.g,c.b);
  if(i<nx&&j<nz){const k=j*(nx+1)+i;idx.push(k,k+nx+1,k+1,k+1,k+nx+1,k+nx+2);}
 }
 const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(v,3));ge.setAttribute('uv',new T.Float32BufferAttribute(uv,2));ge.setAttribute('color',new T.Float32BufferAttribute(col,3));ge.setIndex(idx);ge.computeVertexNormals();
 const materialTierra=new T.MeshStandardMaterial({map:t.hierba,vertexColors:true,side:T.DoubleSide,roughness:1});for(const g of dividirMallaEstatica(ge,420)){const tierra=new T.Mesh(g,materialTierra);tierra.receiveShadow=true;tierra.userData.lotePicoPlaca=1700;escena.add(tierra);}
 // Taludes continuos a ambos lados de la carretera. Las zonas de túnel se mantienen despejadas.
 const suelo=r.material('#84915c',1,0,t.hierba),grava=r.material('#a5a391',1,0,t.estuco);
 for(const l of [-1,1]){
  for(const [a,b,mat] of [[11.9,17,grava],[17,34,suelo],[34,52,suelo]] as const){
   const vv:number[]=[],uu:number[]=[];
   function alturaL(d:number,w:number){const z=(w-17)/35;return -.40 - Math.max(0,z)*5 +(enTunel(d,1700)?0:Math.max(0,z)*Math.sin(d/36000)*.7);}
   for(let d=0;d<LONGITUD;d+=350){const f=Math.min(d+350,LONGITUD);const rel=(d+f)/2-HITOS.ruminahui,relG=(d+f)/2-HITOS.guajalo;
   if(Math.abs(rel)<(a>=17?5800:1800)||l===1&&a>=17&&rel>-12500&&rel<2500||Math.abs(relG)<(a>=17?5000:1800)||l===1&&a>=17&&relG>-10500&&relG<2600)continue;const q=pose(d,l*a),w=pose(d,l*b),e=pose(f,l*a),rr=pose(f,l*b);vv.push(q.x,q.y+alturaL(d,a),q.z,w.x,w.y+alturaL(d,b),w.z,e.x,e.y+alturaL(f,a),e.z,w.x,w.y+alturaL(d,b),w.z,rr.x,rr.y+alturaL(f,b),rr.z,e.x,e.y+alturaL(f,a),e.z);uu.push(a/8,d/600,b/8,d/600,a/8,f/600,b/8,d/600,b/8,f/600,a/8,f/600);}
   const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(vv,3));gg.setAttribute('uv',new T.Float32BufferAttribute(uu,2));gg.computeVertexNormals();mat.side=T.DoubleSide;for(const geo of dividirMallaEstatica(gg)){const mesh=new T.Mesh(geo,mat);mesh.receiveShadow=true;mesh.userData.lotePicoPlaca=1000;escena.add(mesh);}
  }
 }
 // Cordillera exterior elíptica: Pichincha al oeste y relieve de los valles al este.
 for(let j=2;j>=0;j--){
  const n=160,vv:number[]=[],cc:number[]=[],ii:number[]=[],color=new T.Color(['#648774','#879da2','#afc1c7'][j]!);
  const rx=(maxX-minX)/2+420+j*500,rz=(maxZ-minZ)/2+420+j*500;
  for(let i=0;i<=n;i++){
   const a=i/n*Math.PI*2,h=145+j*85+70*Math.sin(a*5+j)+47*Math.cos(a*11)+240*Math.max(0,-Math.cos(a))**5;
   for(const y of [-90,h]){vv.push(cx+Math.cos(a)*rx,y,cz+Math.sin(a)*rz);const c=color.clone().multiplyScalar(y<0?.8:1.08);cc.push(c.r,c.g,c.b);}
   if(i<n){const k=2*i;ii.push(k,k+1,k+2,k+1,k+3,k+2);}
  }
  const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(vv,3));gg.setAttribute('color',new T.Float32BufferAttribute(cc,3));gg.setIndex(ii);escena.add(new T.Mesh(gg,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false})));
 }
}
