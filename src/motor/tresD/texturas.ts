import * as T from 'three';
import { aleatorio,lienzo,Recursos3D } from './visual';

export function texturasUrbanas(r:Recursos3D) {
  const rng=aleatorio(1729);
  function granulado(base:number,ruido:number,n=256) {
    const {c,g}=lienzo(n,n);const im=g.createImageData(n,n);
    for(let i=0;i<im.data.length;i+=4){const v=base+(rng()-.5)*ruido;im.data[i]=v;im.data[i+1]=v;im.data[i+2]=v;im.data[i+3]=255;}
    g.putImageData(im,0,0);return {c,g};
  }
  const a=granulado(110,48,512);
  for(let i=0;i<1700;i++){a.g.fillStyle=rng()<.5?'#77777a':'#4f4f52';a.g.fillRect(rng()*512,rng()*512,1+rng()*2,1+rng()*3);}
  const asfalto=r.textura(a.c);
  const piedra=granulado(218,24);piedra.g.strokeStyle='#aaa8a1';piedra.g.lineWidth=2;
  for(let i=0;i<=256;i+=64){piedra.g.beginPath();piedra.g.moveTo(i,0);piedra.g.lineTo(i,256);piedra.g.stroke();piedra.g.beginPath();piedra.g.moveTo(0,i);piedra.g.lineTo(256,i);piedra.g.stroke();}
  const acera=r.textura(piedra.c);
  const estuco=r.textura(granulado(240,23).c);
  const teja=lienzo(256,256);teja.g.fillStyle='#b05a38';teja.g.fillRect(0,0,256,256);
  for(let y=0;y<256;y+=24)for(let x=-12;x<256;x+=24){const v=145+Math.floor(rng()*48);teja.g.fillStyle='rgb('+v+','+Math.round(v*.50)+','+Math.round(v*.30)+')';teja.g.fillRect(x+(y%48?12:0),y,23,23);teja.g.fillStyle='#e4a077';teja.g.fillRect(x+(y%48?12:0),y,3,21);teja.g.fillStyle='#653522';teja.g.fillRect(x+(y%48?12:0),y+21,23,2);}
  const tejado=r.textura(teja.c);
  const madera=granulado(215,28);
  for(let i=0;i<90;i++){madera.g.fillStyle='rgba(80,55,35,.13)';madera.g.fillRect(rng()*256,0,1+rng()*3,256);}
  const veta=r.textura(madera.c);
  const cesped=granulado(180,70);
  for(let i=0;i<3600;i++){cesped.g.fillStyle=rng()<.6?'#96a479':'#647b42';cesped.g.fillRect(rng()*256,rng()*256,1,2+rng()*3);}
  const hierba=r.textura(cesped.c);
  // Sombra de contacto suave para los autos incluso fuera del mapa de sombras.
  const sombra=lienzo(128,128);const g=sombra.g.createRadialGradient(64,64,5,64,64,63);
  g.addColorStop(0,'rgba(5,9,14,.66)');g.addColorStop(.56,'rgba(5,9,14,.39)');g.addColorStop(1,'rgba(5,9,14,0)');
  sombra.g.fillStyle=g;sombra.g.fillRect(0,0,128,128);
  const contacto=r.textura(sombra.c,false);
  asfalto.colorSpace=T.SRGBColorSpace;
  return {asfalto,acera,estuco,tejado,veta,hierba,contacto};
}
export type TexturasUrbanas=ReturnType<typeof texturasUrbanas>;
