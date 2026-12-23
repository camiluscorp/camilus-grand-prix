import * as T from 'three';
import { Recursos3D,aleatorio,letrero } from '../../motor/tresD/visual';
import type { TexturasUrbanas } from '../../motor/tresD/texturas';

export class MobiliarioRiobamba {
  private r:Recursos3D;
  private t:TexturasUrbanas;
  constructor(r:Recursos3D,t:TexturasUrbanas){this.r=r;this.t=t;}
  farol(g:T.Group,x=0,z=0){
    const r=this.r,b=r.caja.bind(r),metal=r.material('#263640',.58,.55),vidrio=r.material('#ffeac0',.36);
    r.cilindro(g,x,.17,z,.27,.32,.34,metal);r.cilindro(g,x,.55,z,.14,.21,.65,metal);
    r.cilindro(g,x,2.1,z,.065,.115,2.95,metal);r.cilindro(g,x,3.64,z,.20,.11,.25,metal);
    const luz=r.cilindro(g,x,3.99,z,.28,.16,.53,vidrio,4);luz.rotation.y=Math.PI/4;
    for(const dx of [-1,1])for(const dz of [-1,1])r.barra(g,new T.Vector3(x+dx*.115,3.71,z+dz*.115),new T.Vector3(x+dx*.20,4.25,z+dz*.20),.024,metal);
    const tapa=r.cilindro(g,x,4.33,z,.035,.34,.25,metal,4);tapa.rotation.y=Math.PI/4;
    r.esfera(g,x,4.52,z,.067,.10,.067,metal);b(g,x,3.68,z,.34,.07,.34,metal);
  }
  arbol(g:T.Group,x=0,z=0,semilla=1,palma=false){
    const r=this.r,rng=aleatorio(semilla),tronco=r.material('#796148',.96,0,this.t.veta);
    const verdes=['#486d26','#5d812c','#709b35','#89a63b','#3f692d'].map(c=>r.material(c,.95));
    const h=palma?5.9:3.1+rng()*.7;
    r.cilindro(g,x,h/2,z,palma?.16:.13,.25,h,tronco);
    if(palma){for(let i=0;i<10;i++){const a=i*Math.PI/5,dx=Math.cos(a),dz=Math.sin(a);const hoja=r.esfera(g,x+dx*1.13,h+.18,z+dz*1.13,1.65,.17,.38,verdes[i%5]!);hoja.rotation.y=-a;hoja.rotation.z=-.21;}}
    else {
      for(let i=0;i<5;i++){const a=i*Math.PI*2/5; r.barra(g,new T.Vector3(x,h*.6,z),new T.Vector3(x+Math.cos(a)*.75,h+.4,z+Math.sin(a)*.75),.09,tronco);}
      for(let i=0;i<32;i++){const a=rng()*Math.PI*2,d=rng()*1.62;const s=.38+rng()*.65;const hoja=r.malla(g,r.geometria('copa-irregular',()=>new T.IcosahedronGeometry(1,1)),verdes[i%5]!,x+Math.cos(a)*d,h+.55+rng()*1.7,z+Math.sin(a)*d,s*1.15,s*.95,s);hoja.rotation.set(rng(),rng()*6,rng());}
    }
  }
  jardinera(g:T.Group,x:number,z:number,semilla:number){
    const r=this.r,b=r.caja.bind(r),rng=aleatorio(semilla);b(g,x,.24,z,1.55,.48,.82,r.material('#999a96'));b(g,x,.47,z,1.42,.10,.73,r.material('#564331'));
    for(let i=0;i<10;i++){const xx=x+(rng()-.5)*1.12,zz=z+(rng()-.5)*.52;r.esfera(g,xx,.65,zz,.17,.22,.16,r.material('#577e31'));r.esfera(g,xx,.83,zz,.12,.11,.12,r.material(i%3===0?'#f5c249':'#d74e77'));}
  }
  banco(g:T.Group,x:number,z:number){
    const b=this.r.caja.bind(this.r),m=this.r.material('#805035',.78,0,this.t.veta),h=this.r.material('#343a3e',.55,.4);
    for(const dx of [-.76,.76]){b(g,x+dx,.28,z,.10,.55,.46,h);b(g,x+dx,.77,z-.20,.08,.72,.08,h);}
    for(let i=0;i<4;i++){b(g,x,.56,z-.23+i*.14,1.9,.065,.12,m);b(g,x,.81+i*.12,z-.25,1.9,.095,.065,m);}
  }
  monumento(g:T.Group,x:number,z:number,sucre:boolean){
    const r=this.r,b=r.caja.bind(r),p=r.material('#d3d0c5',.86,0,this.t.estuco),bronce=r.material('#53645b',.57,.62);
    for(let i=0;i<4;i++)r.cilindro(g,x,.14+i*.20,z,2.3-i*.41,2.46-i*.40,.26,p,8);
    b(g,x,1.3,z,1.52,.95,1.52,p);b(g,x,1.88,z,1.74,.28,1.74,p);
    r.cilindro(g,x,3.1,z,.38,.52,2.26,p,12);b(g,x,4.34,z,1.15,.36,1.15,p);
    // Escultura humana volumétrica, interpretación artística del monumento.
    for(const dx of [-.18,.18])r.cilindro(g,x+dx,4.94,z,.12,.16,.85,bronce);
    r.esfera(g,x,5.59,z,.37,.56,.22,bronce);r.esfera(g,x,6.23,z,.20,.24,.19,bronce);
    r.barra(g,new T.Vector3(x-.30,5.88,z),new T.Vector3(x-.55,5.30,z+.14),.11,bronce);
    r.barra(g,new T.Vector3(x+.30,5.88,z),new T.Vector3(x+.52,6.22,z+.23),.105,bronce);
    letrero(r,g,sucre?'ANTONIO JOSÉ DE SUCRE':'PEDRO VICENTE MALDONADO',x,1.35,z+.78,1.35,.30,'#52524c');
  }
  parque(g:T.Group,tipo:string){
    const r=this.r,b=r.caja.bind(r),p=r.material('#c5c1b7',.9,0,this.t.acera),verde=r.material('#88a755',.98,0,this.t.hierba),metal=r.material('#34443b',.64,.35);
    b(g,0,.08,0,55,.16,24,p);
    for(const x of [-18,-7,7,18])for(const z of [-6,5]){b(g,x,.26,z,9.5,.30,8.4,p);b(g,x,.45,z,9.1,.14,8,verde);this.arbol(g,x,z,Math.abs(x*113+z*23),tipo==='parqueSucre'&&Math.abs(x)===18);}
    for(let i=0;i<36;i++){const x=-26+i*1.5;if(Math.abs(x)<3)continue;b(g,x,.79,11.5,.06,1.35,.06,metal);r.cilindro(g,x,1.51,11.5,0,.085,.18,metal,5);}
    for(const x of [-15,15]){b(g,x,1.10,11.5,24,.065,.065,metal);b(g,x,.48,11.5,24,.065,.065,metal);}
    for(const x of [-24,-13,13,24]){this.farol(g,x,9);this.banco(g,x,7.5);this.jardinera(g,x,10.5,Math.abs(x*31));}
    if(tipo==='parqueGuayaquil'){
      // Paseo, fuente y juegos inspirados en el parque infantil.
      r.cilindro(g,0,.28,0,3.8,4,.53,p,24);r.cilindro(g,0,.56,0,3.35,3.35,.04,r.material('#4d9eb9',.28,.2),24);
      r.cilindro(g,0,1.2,0,.25,.40,1.4,p);r.cilindro(g,0,1.9,0,1.25,.34,.31,p,16);
      for(const x of [-4,4]){r.barra(g,new T.Vector3(x-1,0,-4),new T.Vector3(x,2.7,-4),.095,metal);r.barra(g,new T.Vector3(x+1,0,-4),new T.Vector3(x,2.7,-4),.095,metal);}
    }else this.monumento(g,0,0,tipo==='parqueSucre');
    const etiqueta=tipo==='parqueMaldonado'?'PARQUE MALDONADO':tipo==='parqueSucre'?'PARQUE SUCRE':'PARQUE GUAYAQUIL';
    letrero(r,g,etiqueta,0,2.8,12.1,7.8,.9);
  }
  tribuna(g:T.Group,estadio=false){
    const r=this.r,b=r.caja.bind(r),metal=r.material('#64727d',.55,.5),hormigon=r.material('#b9b6ad'),asientos=r.material('#385b83'),w=estadio?52:34;
    const rng=aleatorio(estadio?181:71),ropa=['#d14d36','#eedfb9','#255c9a','#d3b338','#f7f5ef','#395d42'].map(c=>r.material(c)),piel=['#e4b18a','#a86f4f','#c99165'].map(c=>r.material(c));
    for(let fila=0;fila<7;fila++){const z=5-fila*1.55,y=.47+fila*.65;b(g,0,y/2,z,w,y,1.55,hormigon);b(g,0,y+.19,z-.30,w,.26,.48,asientos);
      for(let i=0;i<Math.floor(w/1.0);i++){if(rng()<.08)continue;const x=-w/2+.65+i;const camiseta=ropa[Math.floor(rng()*ropa.length)]!;
        r.esfera(g,x,y+.76,z,.23,.34,.19,camiseta);r.esfera(g,x,y+1.18,z,.13,.15,.13,piel[i%3]!);
        for(const lado of [-1,1])r.barra(g,new T.Vector3(x+lado*.19,y+.91,z),new T.Vector3(x+lado*.36,y+(rng()>.62?1.25:.60),z+.13),.065,camiseta);
      }
    }
    for(let x=-w/2+1;x<w/2;x+=8){b(g,x,3.3,-5.5,.22,6.6,.22,metal);r.barra(g,new T.Vector3(x,6.4,-5.5),new T.Vector3(x,6.8,6.0),.11,metal);}
    const techo=b(g,0,6.8,.2,w+.8,.22,12.2,metal);techo.rotation.x=.06;
    b(g,0,.62,6.1,w,.9,.35,hormigon);b(g,0,1.35,6.12,w,.09,.10,metal);
    letrero(r,g,estadio?'ESTADIO OLÍMPICO DE RIOBAMBA':'CAMILUS GRAND PRIX · TRIBUNA',0,6.77,6.42,estadio?20:16,.75,'#142c46');
  }
  senal(g:T.Group,lineas:string[]){
    const r=this.r,b=r.caja.bind(r),metal=r.material('#87969f',.50,.55),w=Math.max(4.3,Math.min(4.8,Math.max(...lineas.map(t=>t.length))*.22)),h=.82;
    for(const x of [-w*.31,w*.31]){b(g,x,.12,0,.45,.24,.45,metal);b(g,x,2.17,0,.14,4.12,.14,metal);}
    lineas.forEach((txt,i)=>{const y=3.95-i*.93;b(g,0,y,0,w+.08,h+.08,.14,metal);letrero(r,g,txt,0,y,.081,w,h);});
  }
  portico(g:T.Group,ciudad="RIOBAMBA"){
    const r=this.r,b=r.caja.bind(r),metal=r.material('#768995',.45,.65),osc=r.material('#172331',.55,.3);
    for(const x of [-8.15,8.15])for(const z of [-.39,.39])b(g,x,3.03,z,.18,6.06,.18,metal);
    for(const y of [5.5,6.4])for(const z of [-.4,.4])b(g,0,y,z,16.5,.16,.16,metal);
    for(let i=0;i<16;i++){const x=-8+i;for(const z of [-.4,.4]){r.barra(g,new T.Vector3(x,5.5,z),new T.Vector3(x+1,6.4,z),.075,metal);b(g,x,5.95,z,.10,.96,.10,metal);}}
    for(const x of [-8.15,8.15])for(let j=0;j<6;j++)r.barra(g,new T.Vector3(x,j,-.39),new T.Vector3(x,j+1,.39),.065,metal);
    b(g,0,6.5,.48,11.5,1.08,.15,osc);letrero(r,g,'CAMILUS GRAND PRIX  ·  '+ciudad,0,6.5,.57,11.25,.92,'#122a46');
    const luces:T.MeshStandardMaterial[]=[];
    for(let i=0;i<5;i++){const x=(i-2)*.79;b(g,x,5.1,.37,.60,.70,.52,osc);
      const m=new T.MeshStandardMaterial({color:'#461b1d',emissive:'#ff2020',emissiveIntensity:0,roughness:.45,toneMapped:false});luces.push(m);
      for(const y of [4.94,5.25]){const l=r.cilindro(g,x,y,.66,.13,.13,.075,m,16);l.rotation.x=Math.PI/2;}
    }return luces;
  }
}
