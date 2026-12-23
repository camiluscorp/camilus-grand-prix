import * as T from 'three';
import {Recursos3D,aleatorio,lienzo} from '../../motor/tresD/visual';
import type {TexturasUrbanas} from '../../motor/tresD/texturas';
import {MobiliarioRiobamba} from '../riobamba/mobiliario3D';
import {agruparEstaticos} from '../../motor/tresD/visual';
export function crearPaisajeGuayaquil(escena:T.Scene,r:Recursos3D,t:TexturasUrbanas){
 const {c,g}=lienzo(2048,1024),rng=aleatorio(591);
 const cielo=g.createLinearGradient(0,0,0,1024);cielo.addColorStop(0,'#337dbd');cielo.addColorStop(.44,'#a9d6ea');cielo.addColorStop(.53,'#d4e2e2');cielo.addColorStop(1,'#b6c2ad');g.fillStyle=cielo;g.fillRect(0,0,2048,1024);
 for(let i=0;i<29;i++){const x=rng()*2048,y=180+rng()*230;for(let j=0;j<10;j++){const cx=x+(rng()-.5)*145,cy=y+(rng()-.5)*36,rad=28+rng()*80;for(const dx of [-2048,0,2048]){g.save();g.translate(cx+dx,cy);g.scale(1,.22);const grd=g.createRadialGradient(0,0,1,0,0,rad);grd.addColorStop(0,'#ffffff90');grd.addColorStop(1,'#ffffff00');g.fillStyle=grd;g.fillRect(-rad,-rad,2*rad,2*rad);g.restore();}}}
 const sky=r.textura(c,false);sky.mapping=T.EquirectangularReflectionMapping;escena.background=sky;
 // Costa baja y río Guayas junto al lado oriental del trazado.
 const tierra=new T.Mesh(new T.PlaneGeometry(5000,5500,48,48),r.material('#9da77e',1,0,t.hierba));tierra.rotation.x=-Math.PI/2;tierra.position.set(-1327,-.26,0);tierra.receiveShadow=true;escena.add(tierra);
 const uv=tierra.geometry.getAttribute('uv');for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*240,uv.getY(i)*240);
 const {c:ca,g:ga}=lienzo(512,256);ga.fillStyle='#508a91';ga.fillRect(0,0,512,256);for(let i=0;i<1250;i++){ga.fillStyle=i%2?'#bad9d32a':'#254e632a';ga.fillRect(rng()*512,rng()*256,6+rng()*42,1+rng()*2);}
 const textura=r.textura(ca);textura.repeat.set(22,30);
 const agua=new T.Mesh(new T.PlaneGeometry(3200,6000),r.material('#669caa',.32,.17,textura));agua.rotation.x=-Math.PI/2;agua.position.set(2773,-.21,0);escena.add(agua);
 const orilla=new T.Mesh(new T.BoxGeometry(3.2,.4,5500),r.material('#b7b6a6'));orilla.position.set(1172,-.14,0);escena.add(orilla);
 // Franja peatonal continua junto al Guayas, con balcones y barandas.
 const paseo=new T.Group(),mob=new MobiliarioRiobamba(r,t),b=r.caja.bind(r);
 b(paseo,1151.5,-.035,22,40.5,.25,780,r.material('#c2a785',.89,0,t.acera));
 b(paseo,1170,.10,22,2.0,.26,780,r.material('#cbc5b3',.89));
 for(let z=-365;z<412;z+=6)b(paseo,1171,.70,z,.10,1.15,.10,r.material('#778b97',.5,.45));
 for(const y of [.53,1.22])b(paseo,1171,y,22,.085,.085,780,r.material('#778b97',.5,.45));
 for(let z=-340;z<385;z+=21){mob.arbol(paseo,1164,z,Math.abs(z*53),true);mob.farol(paseo,1140,z);}
 escena.add(agruparEstaticos(paseo));
 // Barcazas y lanchas decorativas lejos del circuito.
 for(let i=0;i<8;i++){const bote=new T.Group();const z=-700+i*215,b=r.caja.bind(r);bote.position.set(1218+rng()*110,.3,z);bote.rotation.y=rng()*.7;escena.add(bote);r.esfera(bote,0,0,0,3.1,.79,10,r.material(i%2?'#cead63':'#bdd9d8'));b(bote,0,.9,1,4.5,1.4,6.5,r.material('#eceddf'));b(bote,0,1.8,1,4.8,.4,7,r.material('#305d77'));for(const x of [-1.8,1.8])b(bote,x,1.1,-2.0,.65,.68,.2,r.material('#243e4a'));}
 return (tiempo:number)=>{textura.offset.set((tiempo*.016)%1,(tiempo*.008)%1);};
}
