import {VOLCAN} from './volcan';
/** Versión ligera de la fumarola para el renderizador Canvas sin WebGL. */
export function dibujarTungurahua2D(ctx:CanvasRenderingContext2D,p:{x:number;z:number;ang:number},w:number,h:number,H:number,t:number){
 const dx=VOLCAN.x-p.x,dz=VOLCAN.z-p.z,frente=dx*Math.cos(p.ang)+dz*Math.sin(p.ang),lado=-dx*Math.sin(p.ang)+dz*Math.cos(p.ang);
 if(frente<400||Math.abs(lado/frente)>1.28)return;
 const x=w/2+lado/frente*w*.66,esc=h*.86/frente,base=H+8*esc,cima=base-VOLCAN.altura*esc,R=VOLCAN.radio*esc;
 ctx.save();
 ctx.beginPath();ctx.moveTo(x-R,base);
 for(let i=0;i<=40;i++){const f=i/40,a=f*2-1,yy=Math.pow(Math.max(0,1-Math.abs(a)),.84);ctx.lineTo(x+a*R,base-(VOLCAN.altura*yy+(Math.sin(i*1.8)*18+Math.sin(i*.8)*22)*Math.sin(f*Math.PI))*esc);}
 ctx.lineTo(x+R,base);ctx.closePath();
 const m=ctx.createLinearGradient(0,cima,0,base);m.addColorStop(0,'#d3d6d2');m.addColorStop(.22,'#82918e');m.addColorStop(1,'#5d7d69');ctx.fillStyle=m;ctx.fill();
 function puff(px:number,py:number,rx:number,ry:number,k:number,opacity:number){
  ctx.save();ctx.translate(px,py);ctx.scale(rx,ry);const g=ctx.createRadialGradient(-.12,-.18,.07,0,0,1);
  g.addColorStop(0,'rgba(155,149,142,'+opacity+')');g.addColorStop(.55,'rgba(94,89,85,'+opacity*.92+')');g.addColorStop(1,'rgba(70,66,63,0)');ctx.fillStyle=g;
  ctx.beginPath();for(let j=0;j<=36;j++){const a=j/36*Math.PI*2,r=1+.07*Math.sin(a*7+k)+.05*Math.sin(a*11-k);ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();ctx.fill();ctx.restore();
 }
 for(let i=0;i<14;i++){const f=(i/14+t/22)%1,y=(22+f*360)*esc;puff(x+(23+f*f*76+22*Math.sin(i*2+t*.5))*esc,cima-y,(61+f*45)*esc,(72+f*55)*esc,i,.88);}
 for(let i=0;i<18;i++){const a=i/18*Math.PI*2+t*.033,r=(235+49*Math.sin(i*2.4))*esc;puff(x+100*esc+Math.cos(a)*r,cima-(390+Math.sin(i*2.1+t*.29)*39)*esc,(147+(i%3)*9)*esc,(83+(i%4)*8)*esc,i,.88);}
 for(let i=0;i<7;i++){puff(x+(100+Math.cos(i*.94+t*.027)*135)*esc,cima-(436+25*Math.sin(i*1.7+t*.3))*esc,135*esc,100*esc,i,.83);}
 ctx.restore();
}
