/** Visual de celebración autónomo. Partículas analíticas, sin sonido añadido. */
export function animarFuegos(canvas:HTMLCanvasElement,reducido:boolean){
 const ctx=canvas.getContext('2d');if(!ctx)return ()=>{};
 const colores=['#ffdb6b','#f88d73','#a9e9ff','#edb1ff','#fff3cc','#85ffd6'];
 let seed=194719;
 const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const focos=[
  [.15,.24,.42,0],[.84,.22,.75,2],[.34,.14,1.20,4],[.70,.15,1.78,3],
  [.09,.30,2.58,1],[.90,.32,2.92,5],[.24,.15,3.28,2],[.77,.14,3.64,0],
  [.43,.25,4.24,4],[.61,.18,4.71,3],[.13,.20,5.15,0],[.89,.19,5.25,2]
 ];
 const explosiones=focos.map(([x,y,t,c],i)=>({x:x!,y:y!,t:t!,color:colores[c!]!,esc:i%3===0?1.12:.88,
  particulas:Array.from({length:72},(_,j)=>({a:j/72*Math.PI*2+(rng()-.5)*.12,v:.50+rng()*.58,d:.84+rng()*.82,chispa:rng(),fase:rng()*Math.PI*2}))}));
 let w=0,h=0,raf=0,activo=true;
 function ajustar(){
  const rect=canvas.getBoundingClientRect();const ratio=Math.min(1.65,window.devicePixelRatio||1,1200/Math.max(1,rect.width));
  w=Math.max(1,Math.round(rect.width*ratio));h=Math.max(1,Math.round(rect.height*ratio));canvas.width=w;canvas.height=h;
 }
 const observador=new ResizeObserver(ajustar);observador.observe(canvas);ajustar();
 const inicio=performance.now();
 function dibujar(t:number){
  ctx!.clearRect(0,0,w,h);ctx!.globalCompositeOperation='lighter';
  const unidad=Math.min(w,h)*.158;
  for(const e of explosiones){
   const edad=reducido?(e.t<1.3?.56:5):t-e.t;
   const cx=e.x*w,cy=e.y*h;
   if(edad<0&&edad>-.42&&!reducido){
    const f=1+edad/.42,yy=h*.80-(h*.80-cy)*f;
    ctx!.strokeStyle=e.color;ctx!.globalAlpha=.55;ctx!.lineWidth=1.5;ctx!.beginPath();ctx!.moveTo(cx,yy+18);ctx!.lineTo(cx,yy);ctx!.stroke();continue;
   }
   if(edad<0||edad>1.76)continue;
   for(const p of e.particulas){
    if(edad>p.d)continue;
    const alpha=Math.max(0,1-edad/p.d)*(.73+.27*Math.sin(p.fase+edad*9)**2);
    const v=unidad*e.esc*p.v,rad=v*(1-Math.exp(-edad*2.8));
    const radPrev=v*(1-Math.exp(-Math.max(0,edad-.07)*2.8));
    const xx=cx+Math.cos(p.a)*rad,yy=cy+Math.sin(p.a)*rad+edad*edad*h*.025;
    ctx!.globalAlpha=alpha;ctx!.strokeStyle=e.color;ctx!.lineWidth=p.chispa>.88?2.1:1.1;ctx!.beginPath();
    ctx!.moveTo(cx+Math.cos(p.a)*radPrev,cy+Math.sin(p.a)*radPrev+Math.max(0,edad-.07)**2*h*.025);ctx!.lineTo(xx,yy);ctx!.stroke();
    if(p.chispa>.86){ctx!.fillStyle='#fff9e7';ctx!.fillRect(xx-1,yy-1,2,2);}
   }
  }
  ctx!.globalAlpha=1;ctx!.globalCompositeOperation='source-over';
 }
 function frame(now:number){if(!activo)return;dibujar((now-inicio)/1000);raf=requestAnimationFrame(frame);}
 if(reducido){dibujar(.6);const pintar=()=>dibujar(.6);const obs=new ResizeObserver(pintar);obs.observe(canvas);return ()=>{observador.disconnect();obs.disconnect();};}
 raf=requestAnimationFrame(frame);
 return ()=>{activo=false;cancelAnimationFrame(raf);observador.disconnect();};
}
