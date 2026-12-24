import * as T from 'three';
import {Recursos3D,agruparEstaticos,letrero,aleatorio} from '../../motor/tresD/visual';
import type {TexturasUrbanas} from '../../motor/tresD/texturas';
import {persona,crearBusUrbano} from '../riobamba/vidaUrbana3D';
import {busQuito} from '../quito/busesQuito';
import {HITOS,pose} from './trazado';
import {PASARELAS,PARADAS_BUS} from './ubicaciones';

export function crearInfraestructuraPicoPlaca(escena:T.Scene,r:Recursos3D,t:TexturasUrbanas){
 const b=r.caja.bind(r),hormigon=r.material('#c2c5c4',.94,0,t.estuco),osc=r.material('#344b56',.72,.22),
 metal=r.material('#507889',.69,.24),claro=r.material('#ebebe5',.8),
 amarillo=r.material('#e1b43c',.8),azul=r.material('#1768b7',.6),
 asfalto=r.material('#676d74',.94,0,t.asfalto),pintura=r.material('#f7f2df'),vidrio=r.material('#5489a0',.48,.12);
 function grupo(d:number,l=0){const p=pose(d,l),g=new T.Group();g.position.set(p.x,p.y,p.z);g.rotation.y=-p.ang-Math.PI/2;return g;}
 function agregar(g:T.Group,d:number,radio:number){const p=pose(d),lote=agruparEstaticos(g);lote.userData.distanciaVisibilidad={x:p.x,z:p.z,radio};escena.add(lote);}
 const barra=(g:T.Group,a:T.Vector3,c:T.Vector3,rad:number,m:T.Material)=>r.barra(g,a,c,rad,m);
 const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);

 // Pasarelas metálicas y de hormigón: tablero, escalones reales,
 // pasamanos, apoyos y público precalculado. La pista queda libre.
 PASARELAS.forEach(({d},i)=>{
  const g=grupo(d),y=6.85,w=35.4,ancho=3.2,rng=aleatorio(1100+i*73);
  b(g,0,y-.26,0,w,.52,ancho,hormigon);
  b(g,0,y-.54,0,w,.27,ancho-.18,osc);
  for(const l of [-1,1]){
   b(g,0,y+.11,l*1.52,w,.22,.22,claro);
   b(g,0,y+1.35,l*1.52,w,.12,.14,metal);
   b(g,0,y+.62,l*1.52,w,.09,.12,metal);
   for(let j=0;j<=24;j++){const x=-17.4+j*1.45;b(g,x,y+.72,l*1.52,.09,1.43,.10,metal);}
   // perfiles diagonales visibles entre los apoyos, sin cerrar la vista.
   for(let j=0;j<8;j++){const x=-16+j*4;barra(g,v(x,y+.1,l*1.57),v(x+4,y+1.34,l*1.57),.047,metal);}
  }
  // Escaleras longitudinales a ambos costados. Las bases se adaptan a
  // la cota de la acera real al inicio de cada tramo.
  for(const l of [-1,1]){
   const x=l*16.5,dir=l===1?-1:1,finZ=dir*20;
   const pie=pose(d-finZ*100,l*16.5),base=pie.y-pose(d).y-.42;
   const n=Math.max(22,Math.ceil((y-base)/.22)),huella=(Math.abs(finZ)-1.5)/n;
   for(let j=0;j<n;j++){
    const z=dir*(1.5+(j+.5)*huella),top=y-(j+1)*(y-base)/n;
    b(g,x,top-.11,z,2.65,.22,huella+.035,hormigon);
    b(g,x,top+.012,z-dir*(huella*.42),2.55,.024,.075,amarillo);
   }
   for(const lado of [-1,1]){
    const xx=x+lado*1.36;
    barra(g,v(xx,y-.20,dir*1.4),v(xx,base-.18,finZ),.16,osc);
    barra(g,v(xx,y+1.16,dir*1.4),v(xx,base+1.16,finZ),.065,metal);
    for(let j=0;j<=8;j++){
     const f=j/8,z=dir*(1.5+f*(Math.abs(finZ)-1.5)),h=y+(base-y)*f;
     b(g,xx,h+.57,z,.10,1.14,.10,metal);
    }
   }
   b(g,x,-2.1,0,2.2,4.2,.9,hormigon);
   b(g,x,(y-1)/2,0,1.28,y+1,1.25,hormigon);
   const hMed=(y+base)/2; b(g,x,hMed/2,dir*11,.65,Math.max(1,hMed),.65,osc);
   b(g,x,base-.14,finZ,3.25,.28,2.6,hormigon);
   b(g,x,base-1.1,finZ,2.8,2.2,2.4,hormigon);
   // Un pequeño grupo también en las gradas.
   for(let k=0;k<2;k++){
    const f=.30+k*.33,p=persona(r,i*300+k+70+l,true).grupo;
    p.position.set(x+.27*(k?1:-1),y+(base-y)*f-.13,dir*(1.5+f*(Math.abs(finZ)-1.5)));p.rotation.y=l>0?Math.PI*.8:Math.PI*.25;g.add(p);
   }
  }
  for(let j=0;j<9;j++){
   const p=persona(r,i*97+j+900,true).grupo;
   p.position.set(-14.2+j*3.55+(rng()-.5)*.55,y+.025,j%2?-.48:.80);p.rotation.y=(j%2?Math.PI:.0)+(rng()-.5)*.30;g.add(p);
  }
  letrero(r,g,i%3===0?'QUITO · CARRERA URBANA':'PASO PEATONAL',0,y-.26,1.66,10.2,.48,'#24576a',false);
  agregar(g,d,620);
 });

 // Paradas decorativas; todas las operadoras del catálogo aparecen
 // durante una vuelta, sin añadir nuevos puntos de penalización.
 PARADAS_BUS.forEach(({d,l,indice})=>{
  const g=grupo(d,l*18.8),estilo=busQuito(indice);
  b(g,0,-.19,0,6.5,.38,17.0,asfalto);
  b(g,0,-1.65,0,6.4,2.9,17,hormigon);
  for(const x of [-3.15,3.15])b(g,x,.015,0,.12,.03,16.6,pintura);
  const bus=crearBusUrbano(r,estilo).grupo;bus.position.set(0,.02,0);bus.rotation.y=l*.13;g.add(bus);
  // Señalización de parada lateral y marquesina pequeña, no sobre el carril.
  const x=l*3.8;
  for(const z of [-7,7])b(g,x,1.55,z,.11,3.1,.11,azul);
  b(g,x,3.13,0,1.7,.12,14.7,azul);
  b(g,x+l*.77,1.6,0,.08,2.7,13.8,vidrio);
  b(g,x,0.5,3.6,1.0,.13,2.4,claro);
  const s=letrero(r,g,'BUS · '+estilo.rotulo,x-l*1.0,3.30,7.5,7.2,.74,estilo.color,false);
  s.rotation.y=l*.13;
  agregar(g,d,560);
 });

 // Intercambiador de Guajaló: la avenida jugable es el tablero superior.
 // El perfil longitudinal de trazado.ts crea una rampa ascendente y otra
 // descendente; el tablero se construye siguiendo el eje de la pista.
 const d=HITOS.guajalo,g=grupo(d),p=pose(d);
 const bajo=new T.Group();bajo.rotation.y=.35;g.add(bajo);
 const nivel=-8.8;
 b(bajo,0,nivel-.15,0,160,.3,17.8,asfalto);
 for(const z of [-8.55,8.55,-.18,.18])b(bajo,0,nivel+.018,z,160,.035,.12,pintura);
 for(let x=-78;x<80;x+=9)for(const z of [-4.1,4.1])b(bajo,x,nivel+.022,z,4.0,.035,.11,pintura);
 // Muros pintados de inspiración municipal, sin copiar un mural.
 for(const l of [-1,1]){
  b(bajo,0,nivel+.53,l*9.6,160,1.06,.65,hormigon);
  for(let x=-65;x<=65;x+=10)for(let k=0;k<3;k++){
    const c=['#277a91','#c48b3d','#397a68','#bb654b'][(Math.floor((x+65)/10)+k)%4]!;
    b(bajo,x+k*1.7,nivel+.48,l*9.24,1.65,.65,.03,r.material(c));
  }
  for(let i=0;i<3;i++){
   const a=crearBusUrbano(r,busQuito(l===1?3+i:7+i)).grupo;a.position.set(l*(30+i*20),nivel,l*5.1);a.rotation.y=l*Math.PI/2;bajo.add(a);
  }
 }
 // Tablero y apoyos por debajo del asfalto superior.
 // El tablero sigue la rasante de cada metro, también en el enlace.
 // Así no se crea una plataforma horizontal que atraviese el asfalto.
 g.updateMatrixWorld(true);
 const vv:number[]=[],uv:number[]=[];
 function local(d:number,l:number,dy:number){const q=pose(d,l);return g.worldToLocal(v(q.x,q.y+dy,q.z));}
 function quad(a:T.Vector3,b:T.Vector3,c:T.Vector3,e:T.Vector3){vv.push(...a.toArray(),...b.toArray(),...c.toArray(),...b.toArray(),...e.toArray(),...c.toArray());uv.push(0,0,1,0,0,1,1,0,1,1,0,1);}
 for(let x=d-1800;x<d+1800;x+=150){
  const q=x+150;
  quad(local(x,-12.7,-.13),local(x,12.7,-.13),local(q,-12.7,-.13),local(q,12.7,-.13));
  quad(local(x,-12.7,-1.75),local(x,12.7,-1.75),local(q,-12.7,-1.75),local(q,12.7,-1.75));
  for(const l of [-1,1])quad(local(x,l*12.7,-.13),local(x,l*12.7,-1.75),local(q,l*12.7,-.13),local(q,l*12.7,-1.75));
 }
 const estructura=new T.BufferGeometry();estructura.setAttribute('position',new T.Float32BufferAttribute(vv,3));estructura.setAttribute('uv',new T.Float32BufferAttribute(uv,2));estructura.computeVertexNormals();hormigon.side=T.DoubleSide;const tablero=new T.Mesh(estructura,hormigon);tablero.receiveShadow=true;g.add(tablero);
 for(const l of [-1,1]){
  for(const z of [-15.5,15.5])b(g,l*9.5,-5.25,z,1.4,6.8,1.9,hormigon);
  for(let x=d-1800;x<d+1800;x+=300){
    barra(g,local(x,l*12.55,.44),local(x+300,l*12.55,.44),.26,hormigon);
    barra(g,local(x,l*12.55,1.1),local(x+300,l*12.55,1.1),.075,metal);
  }
 }
 letrero(r,g,'INTERCAMBIADOR DE GUAJALÓ',0,-2.5,18.12,21,1.4,'#1b515f',false);
 agregar(g,d,900);
 // Señalización alta inequívoca sobre el carril, fuera de la altura de vehículos.
 const acceso=grupo(d-6200);
 for(const l of [-1,1])b(acceso,l*12.65,4.4,0,.48,8.8,.48,hormigon);
 b(acceso,0,8.65,0,25.3,.43,.42,osc);b(acceso,0,7.57,.15,20.7,2.25,.23,osc);
 letrero(r,acceso,'PUENTE DE GUAJALÓ',0,8.05,.31,20,1.05,'#14593e',false);
 letrero(r,acceso,'AV. MORÁN VALVERDE · PASO SUPERIOR',0,6.98,.32,20,1.03,'#14593e',false);
 agregar(acceso,d-6200,690);
 // Ramal inferior de aproximación reconocible desde arriba.
 const ramal=grupo(d);
 const camino=new T.CatmullRomCurve3([v(22,pose(d-10000).y-p.y-.4,100),v(28,-7.2,57),v(43,-8.3,18),v(60,-8.8,-23)],false,'centripetal');
 function banda(l:number,u:number,altura:number,mat:T.Material,discontinua=false){
  const vertices:number[]=[],uv:number[]=[];
  const punto=(f:number,x:number)=>{const q=camino.getPoint(f),tg=camino.getTangent(f);return q.addScaledVector(v(-tg.z,0,tg.x).normalize(),x).add(v(0,altura,0));};
  for(let j=0;j<42;j++){if(discontinua&&j%5>2)continue;const f=j/42,k=(j+1)/42,a=punto(f,l),bb=punto(f,u),c=punto(k,l),e=punto(k,u);vertices.push(...a.toArray(),...bb.toArray(),...c.toArray(),...bb.toArray(),...e.toArray(),...c.toArray());uv.push(l/3,f*40,u/3,f*40,l/3,k*40,u/3,f*40,u/3,k*40,l/3,k*40);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();mat.side=T.DoubleSide;const mesh=new T.Mesh(geo,mat);mesh.receiveShadow=true;ramal.add(mesh);
 }
 banda(-3.9,3.9,-.10,hormigon);banda(-3.6,3.6,0,asfalto);banda(-.06,.06,.025,pintura,true);banda(-3.35,-3.23,.024,pintura);banda(3.23,3.35,.024,pintura);
 agregar(ramal,d,820);
}
