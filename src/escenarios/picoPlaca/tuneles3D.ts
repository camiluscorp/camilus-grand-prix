import * as T from 'three';
import {Recursos3D,agruparEstaticos,letrero,lienzo} from '../../motor/tresD/visual';
import type {TexturasUrbanas} from '../../motor/tresD/texturas';
import {pose,TUNELES} from './trazado';

export function crearTuneles(escena:T.Scene,r:Recursos3D,t:TexturasUrbanas){
 const concreto=r.material('#a0aaa9',.94,0,t.estuco),piedra=r.material('#69716b',.92,0,t.estuco),interior=r.material('#797d7a',.99,0,t.estuco),exterior=r.material('#6e8655',.98,0,t.hierba);
 interior.side=exterior.side=T.DoubleSide;
 const luz=new T.MeshBasicMaterial({color:'#fff0be',toneMapped:false}),metal=r.material('#303b42',.8,.22);
 const bruto=new T.Group();
 const perfil=(l:number,y:number,theta:number)=>[l*Math.cos(theta),2.8+y*Math.sin(theta)] as const;
 const A=20;
 for(const tunel of TUNELES){
  // Cascarón continuo de ochenta metros o más, con espacio libre para toda la pista.
  for(const ext of [false,true]){
   const vv:number[]=[],uv:number[]=[];
   function punto(d:number,i:number){
    let l:number,h:number;
    const rx=ext?12.7:9.4,ry=ext?9.4:5.7;
    if(i===0){l=rx;h=-.20;}else if(i===A+2){l=-rx;h=-.20;}else{[l,h]=perfil(rx,ry,(i-1)/A*Math.PI);}
    const p=pose(d,l);return [p.x,p.y+h,p.z] as const;
   }
   for(let d=tunel.inicio;d<tunel.fin;d+=320){const f=Math.min(d+320,tunel.fin);
    for(let i=0;i<A+2;i++){const a=punto(d,i),b=punto(d,i+1),c=punto(f,i),e=punto(f,i+1);vv.push(...a,...b,...c,...b,...e,...c);uv.push(i*.4,d/500,(i+1)*.4,d/500,i*.4,f/500,(i+1)*.4,d/500,(i+1)*.4,f/500,i*.4,f/500);}
   }
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vv,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
   const mesh=new T.Mesh(geo,ext?exterior:interior);mesh.castShadow=true;mesh.receiveShadow=true;escena.add(mesh);
  }
  // Luz interior, canal lateral y paneles de señalización.
  for(let d=tunel.inicio+500;d<tunel.fin-450;d+=900){
    const p=pose(d),g=new T.Group();g.position.set(p.x,p.y,p.z);g.rotation.y=-p.ang-Math.PI/2;bruto.add(g);
    for(const l of [-1,1]){
      r.caja(g,l*3.3,7.14,0,.50,.15,2.8,metal);r.caja(g,l*3.3,7.02,0,.40,.08,2.65,luz);
      r.caja(g,l*9.15,.6,0,.30,1.2,3.5,concreto);
      r.caja(g,l*9.0,1.32,0,.09,.12,3.5,luz);
    }
  }
  // Portal con arco abierto y murales geométricos originales inspirados en Quito.
  for(const [d,salida] of [[tunel.inicio,false],[tunel.fin,true]] as const){
    const p=pose(d),g=new T.Group();g.position.set(p.x,p.y,p.z);g.rotation.y=-p.ang-Math.PI/2+(salida?Math.PI:0);bruto.add(g);
    const forma=new T.Shape();forma.moveTo(-12.7,0);forma.lineTo(-9.4,0);forma.lineTo(-9.4,2.8);
    for(let i=A;i>=0;i--){const [x,y]=perfil(9.4,5.7,i/A*Math.PI);forma.lineTo(x,y);}
    forma.lineTo(9.4,0);forma.lineTo(12.7,0);forma.lineTo(12.7,12.4);forma.lineTo(-12.7,12.4);forma.closePath();
    const m=new T.Mesh(new T.ExtrudeGeometry(forma,{depth:.6,bevelEnabled:false}),concreto);m.castShadow=true;m.receiveShadow=true;g.add(m);
    const borde=new T.Shape();borde.moveTo(9.45,2.8);for(let i=0;i<=A;i++){const [x,y]=perfil(9.45,5.78,i/A*Math.PI);borde.lineTo(x,y);}for(let i=A;i>=0;i--){const [x,y]=perfil(10.25,6.55,i/A*Math.PI);borde.lineTo(x,y);}borde.closePath();
    const arco=new T.Mesh(new T.ShapeGeometry(borde),r.material(tunel.color,.88));arco.position.z=.64;g.add(arco);
    for(const lado of [-1,1]){
      const {c,g:ctx}=lienzo(256,512);
      ctx.fillStyle=tunel.color;ctx.fillRect(0,0,c.width,c.height);
      for(let i=0;i<7;i++){ctx.fillStyle=['#edbd58','#325974','#75aaa0','#e7e3ce'][i%4]!;ctx.beginPath();ctx.moveTo(0,i*85);ctx.lineTo(256,i*85-90);ctx.lineTo(256,i*85-48);ctx.lineTo(0,i*85+58);ctx.closePath();ctx.fill();}
      ctx.fillStyle='#f6ebd0';ctx.beginPath();ctx.arc(128,120,54,0,Math.PI*2);ctx.fill();
      const mm=new T.Mesh(new T.PlaneGeometry(2.5,8.7),new T.MeshBasicMaterial({map:r.textura(c,false),side:T.DoubleSide}));mm.position.set(lado*11.12,4.7,.65);g.add(mm);
      // Muros escalonados de acceso, fuera de la calzada.
      r.caja(g,lado*15.1,1.8,3.0,4.4,3.6,9,piedra);
    }
    r.caja(g,0,10.93,.52,24.8,1.75,.34,r.material(tunel.color));
    letrero(r,g,'TÚNEL DE '+tunel.nombre,0,10.93,.73,14.5,1.30,'#273b48',false);
    letrero(r,g,salida?'AV. MARISCAL SUCRE':'QUITO · AV. OCCIDENTAL',0,9.53,.66,10.6,.74,'#354b58',false);
  }
 }
 escena.add(agruparEstaticos(bruto));
}
