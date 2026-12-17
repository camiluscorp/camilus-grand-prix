import * as T from 'three';
import { Recursos3D, aleatorio,letrero } from '../../motor/tresD/visual';
import type { TexturasUrbanas } from '../../motor/tresD/texturas';

// Todas las fachadas tienen su frente en +Z. Los volúmenes se orientan
// hacia la calle al colocarlos; las fotografías no se usan como edificios.
export class ArquitecturaRiobamba {
  private r:Recursos3D;
  private t:TexturasUrbanas;
  constructor(r:Recursos3D,t:TexturasUrbanas){this.r=r;this.t=t;this.preparar();}
  private mat(c:string){return this.r.material(c,.83,0,this.t.estuco);}
  private piedra!:T.MeshStandardMaterial;
  private madera!:T.MeshStandardMaterial;
  private vidrio!:T.MeshStandardMaterial;
  private hierro!:T.MeshStandardMaterial;
  private preparar(){
    this.piedra=this.mat('#eddfc5');this.madera=this.r.material('#754126',.75,0,this.t.veta);
    this.vidrio=this.r.material('#355369',.22,.32);this.hierro=this.r.material('#30363a',.58,.35);
  }
  ventana(g:T.Group,x:number,y:number,z:number,w=1.3,h=1.8,balcon=false){
    const b=this.r.caja.bind(this.r);
    b(g,x,y,z,w+.30,h+.28,.14,this.piedra);
    b(g,x,y,z+.10,w,h,.09,this.madera);
    b(g,x,y,z+.16,w-.18,h-.20,.05,this.vidrio);
    b(g,x,y,z+.20,.075,h-.12,.06,this.madera);b(g,x,y+.08,z+.20,w-.12,.075,.06,this.madera);
    b(g,x,y-h/2-.10,z+.16,w+.40,.15,.32,this.piedra);
    if(balcon){
      b(g,x,y-h/2-.19,z+.53,w+.65,.18,.92,this.piedra);
      for(let i=0;i<7;i++)b(g,x-w*.58+i*w*.193,y-h/2+.28,z+.94,.045,.87,.045,this.hierro);
      b(g,x,y-h/2+.73,z+.94,w+.30,.065,.065,this.hierro);
      for(const lado of [-1,1])b(g,x+lado*(w/2+.13),y-h/2+.73,z+.59,.055,.055,.72,this.hierro);
      b(g,x,y-h/2+.03,z+.82,w*.82,.19,.20,this.madera);
      for(let i=0;i<5;i++)this.r.esfera(g,x-w*.32+i*w*.16,y-h/2+.17,z+.84,.13,.13,.13,this.r.material(i%2?'#db4c5e':'#f09c32'));
    }
  }
  arco(g:T.Group,x:number,y:number,z:number,w:number,h:number,interior=this.madera){
    const b=this.r.caja.bind(this.r);const radio=w/2,altura=h-radio;
    b(g,x,y+altura/2,z,w+.18,altura,.16,this.piedra);b(g,x,y+altura/2,z+.10,w,altura,.09,interior);
    const arco=new T.Shape();arco.absarc(0,0,radio+.10,0,Math.PI,false);arco.lineTo(-radio-.10,0);
    const a=this.r.malla(g,this.r.geometria("arco-borde-"+w,()=>new T.ShapeGeometry(arco,14)),this.piedra,x,y+altura,z+.085);
    a.material.side=T.DoubleSide;
    const forma=new T.Shape();forma.absarc(0,0,radio-.06,0,Math.PI,false);forma.lineTo(-radio+.06,0);
    this.r.malla(g,this.r.geometria("arco-interior-"+w,()=>new T.ShapeGeometry(forma,14)),interior,x,y+altura,z+.15);
    b(g,x,y+altura/2,z+.18,.065,altura,.06,this.madera);
    b(g,x,y+altura-.1,z+.18,w-.09,.075,.06,this.madera);
    for(const lado of [-1,1]){b(g,x+lado*(w/2+.09),y+altura/2,z+.13,.12,altura,.11,this.piedra);b(g,x+lado*.11,y+altura*.52,z+.22,.045,.13,.06,this.hierro);}
  }
  techo(g:T.Group,w:number,d:number,y:number,altura=1.5){
    const v:number[]=[],uv:number[]=[];
    for(const lado of [-1,1]){
      const z=lado*d/2;
      v.push(-w/2,y,z,w/2,y,z,-w/2,y+altura,0,w/2,y,z,w/2,y+altura,0,-w/2,y+altura,0);
      uv.push(0,0,w/3,0,0,d/4,w/3,0,w/3,d/4,0,d/4);
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
    const mat=this.r.material('#ffffff',.9,0,this.t.tejado);mat.side=T.DoubleSide;this.r.malla(g,geo,mat,0,0,0);
    const forma=new T.Shape();forma.moveTo(-d/2,0);forma.lineTo(0,altura);forma.lineTo(d/2,0);forma.closePath();
    const m=this.mat('#be9b79');m.side=T.DoubleSide;
    for(const lado of [-1,1]){const o=this.r.malla(g,new T.ShapeGeometry(forma),m,lado*w/2,y,0);o.rotation.y=lado*Math.PI/2;}
  }
  edificioFondo(g:T.Group,semilla:number){
    const rng=aleatorio(semilla),b=this.r.caja.bind(this.r),w=28,h=7+Math.floor(rng()*3)*2.2,d=13;
    const pared=this.mat(['#c4b1a1','#e4cfa7','#b8c4c7','#d5d5be'][Math.floor(rng()*4)]!);
    b(g,0,h/2,0,w,h,d,pared);b(g,0,h,0,w+.4,.30,d+.4,this.piedra);
    for(let y=2.2;y<h-.7;y+=2.6)for(let i=0;i<8;i++){const x=(i-3.5)*3.2;b(g,x,y,d/2+.03,1.4,1.65,.13,this.piedra);b(g,x,y,d/2+.12,1.1,1.4,.05,this.vidrio);}
    this.techo(g,w+.4,d+.4,h+.2,1.2);
  }
  fachada(g:T.Group,semilla:number){
    const rng=aleatorio(semilla),b=this.r.caja.bind(this.r),w=13+rng()*1.5,d=8.2,pisos=rng()>.76?3:2,h=pisos*3.1+.35,z=d/2;
    const colores=['#f0ba55','#e8d3af','#cfb1a5','#9fbed6','#e2a180','#b4c58e','#e6c175'];
    const pared=this.mat(colores[Math.floor(rng()*colores.length)]!);
    b(g,0,h/2,0,w,h,d,pared);b(g,0,.38,0,w+.08,.75,d+.08,this.mat('#777a7c'));
    for(let piso=1;piso<=pisos;piso++){b(g,0,piso*3.1,0,w+.28,.18,d+.30,this.piedra);b(g,0,piso*3.1-.18,z+.01,w+.06,.08,.20,this.piedra);}
    for(const x of [-w/2+.3,w/2-.3])b(g,x,h/2,z+.07,.40,h,.24,this.piedra);
    for(let i=0;i<4;i++){const x=(i-1.5)*w/4;this.arco(g,x,.12,z+.1,1.47,2.43,i===1?this.madera:this.vidrio);
      for(let piso=1;piso<pisos;piso++)this.ventana(g,x,1.72+piso*3.1,z+.06,1.25,1.75,i%2===0||rng()>.62);
    }
    // Ventanas laterales visibles al adelantar y esquinas.
    for(const lado of [-1,1]){const lateral=new T.Group();lateral.position.x=lado*w/2;lateral.rotation.y=lado*Math.PI/2;g.add(lateral);for(let piso=1;piso<pisos;piso++)for(const x of [-2.3,1.8])this.ventana(lateral,x,1.72+piso*3.1,0,1.02,1.6);}
    b(g,0,h+.06,0,w+.50,.30,d+.50,this.piedra);
    b(g,0,h+.25,0,w+.72,.18,d+.72,this.r.material('#a65a39',.88,0,this.t.tejado));
    this.techo(g,w+.8,d+.8,h+.20,1.05+rng()*.48);
  }
  catedral(g:T.Group){
    const b=this.r.caja.bind(this.r),p=this.mat('#c6a88a'),s=this.mat('#d9c4a7'),oscuro=this.mat('#a7835b');
    b(g,0,4.1,-1,20,8.2,13,p);this.techo(g,20.8,14,8.25,2);
    for(const lado of [-1,1]){const lat=new T.Group();lat.rotation.y=lado*Math.PI/2;lat.position.set(lado*10,0,-1);g.add(lat);for(const x of [-4,0,4]){this.arco(lat,x,3.0,.06,1.8,3.5,this.vidrio);b(lat,x+1.75,3.95,.07,.48,7.9,.36,s);}b(lat,0,7.8,0,13.3,.30,.40,s);}
    b(g,0,5.0,5.9,12,10,.92,s);
    // Fachada de piedra, portal central y torres escalonadas.
    for(let i=0;i<6;i++)b(g,0,.12+i*.13,7.45-i*.19,12-i*.36,.23,2.6-i*.30,s);
    this.arco(g,0,.8,6.4,3.1,5.3,this.madera);
    for(const x of [-4.15,4.15])this.arco(g,x,.65,6.4,1.75,3.5,this.madera);
    for(const x of [-5.6,-2.25,2.25,5.6]){
      b(g,x,4.7,6.4,.58,7.5,.48,oscuro);b(g,x,8.52,6.4,.9,.40,.80,s);
      b(g,x,.84,6.4,.86,.48,.75,s);
    }
    b(g,0,8.8,6.45,12.8,.35,.70,s);
    const fronton=new T.Shape();fronton.moveTo(-6.4,0);fronton.lineTo(0,3.1);fronton.lineTo(6.4,0);fronton.closePath();this.r.malla(g,new T.ExtrudeGeometry(fronton,{depth:.6,bevelEnabled:false}),s,0,9,6);
    const roseton=this.r.cilindro(g,0,10.0,6.71,1.08,1.08,.12,oscuro,24);roseton.rotation.x=Math.PI/2;
    const vitral=this.r.cilindro(g,0,10,6.80,.78,.78,.10,this.vidrio,24);vitral.rotation.x=Math.PI/2;
    for(let i=0;i<8;i++){const a=i*Math.PI/4;this.r.barra(g,new T.Vector3(0,10,6.89),new T.Vector3(Math.cos(a)*.75,10+Math.sin(a)*.75,6.89),.04,s);}
    for(const x of [-8.2,8.2]){
      b(g,x,7.1,4.6,3.8,14.2,4.2,p);
      for(const y of [4.2,8.7,12.3,14.3])b(g,x,y,4.6,4.15,.32,4.55,s);
      for(const dx of [-1.4,1.4])b(g,x+dx,11.05,6.79,.36,3.1,.40,s);
      this.arco(g,x,9.5,6.78,1.64,2.45,this.hierro);
      const cup=this.r.esfera(g,x,14.7,4.6,1.75,1.65,1.75,oscuro);cup.scale.y=1.9;
      this.r.cilindro(g,x,16.5,4.6,.18,.34,.66,s);
      b(g,x,17.25,4.6,.12,1.1,.12,this.hierro);b(g,x,17.38,4.6,.66,.12,.12,this.hierro);
    }
    letrero(this.r,g,'CATEDRAL DE RIOBAMBA',0,6.15,6.63,5.6,.55,'#6e533d');
  }
  colegio(g:T.Group){
    const b=this.r.caja.bind(this.r),p=this.mat('#b7b893'),s=this.mat('#e0dec3');
    b(g,0,4.9,0,39,9.8,10,p);b(g,0,5.6,1,9.8,11.2,11.1,p);
    for(const y of [.5,3.4,6.9,9.6])b(g,0,y,5.09,39.6,.30,.48,s);
    for(let i=0;i<15;i++){const x=(i-7)*2.6;if(Math.abs(x)>4.5){this.arco(g,x,.45,5.14,1.6,2.7,this.vidrio);this.ventana(g,x,5.15,5.14,1.55,2.1);this.ventana(g,x,8.1,5.14,1.35,1.65);}b(g,x+1.22,5.1,5.19,.33,8.0,.33,s);}
    this.arco(g,0,.4,6.62,3.4,4.75);for(const x of [-3.8,3.8]){this.arco(g,x,.45,6.59,1.5,2.8);b(g,x,6,6.57,.55,8,.55,s);}
    b(g,0,9.7,6.65,10,.48,.60,s);b(g,0,11.1,5.5,10.6,.6,3,s);
    const reloj=this.r.cilindro(g,0,10.1,6.65,.62,.62,.12,s,24);reloj.rotation.x=Math.PI/2;
    b(g,0,10.1,6.74,.055,.55,.06,this.hierro);b(g,.15,10.12,6.74,.30,.055,.06,this.hierro);
    letrero(this.r,g,'COLEGIO MALDONADO',0,7.5,6.68,8,.65,'#526049');
  }
  estacion(g:T.Group){
    const b=this.r.caja.bind(this.r),amarillo=this.mat('#e1ba69'),rojo=this.mat('#a24e38'),metal=this.r.material('#424a4e',.66,.4);
    b(g,0,2.5,-.8,27,5,9,amarillo);b(g,0,5.2,-.8,27.5,.6,9.5,rojo);this.techo(g,28,10,5.48,.9);
    for(let i=0;i<7;i++){const x=(i-3)*3.6;this.arco(g,x,.22,3.85,1.7,3.05,this.vidrio);b(g,x,2.2,5.8,.16,4.4,.18,metal);}
    b(g,0,4.35,5.3,28,.18,4.5,metal);b(g,0,.13,5.1,29,.26,4.6,this.piedra);
    letrero(this.r,g,'ESTACIÓN DEL FERROCARRIL',0,5.12,6.35,12,.75,'#33352e');
    // Andén, riel y locomotora de exhibición al fondo del predio.
    for(const z of [1.75,3.20])b(g,23,.15,z,20,.13,.09,metal);
    for(let i=0;i<19;i++)b(g,14+i,.08,2.48,.23,.12,2.22,this.madera);
    const motor=new T.Group();motor.position.set(22,.12,2.48);g.add(motor);
    b(motor,0,.62,0,7.2,.35,2.1,metal);b(motor,-1.75,1.9,0,2.3,2.4,2.25,rojo);b(motor,-1.75,3.12,0,2.6,.23,2.55,metal);
    const caldera=this.r.cilindro(motor,1.1,1.65,0,.68,.68,3.7,metal,18);caldera.rotation.z=Math.PI/2;
    this.r.cilindro(motor,2.42,2.55,0,.24,.19,.95,metal);
    for(const z of [-1.15,1.15])for(const x of [-2.5,0,2.1]){const rueda=this.r.cilindro(motor,x,.52,z,.52,.52,.22,metal,20);rueda.rotation.x=Math.PI/2;}
  }
}
