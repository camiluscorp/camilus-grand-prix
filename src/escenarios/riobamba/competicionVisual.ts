type Ctx = CanvasRenderingContext2D;
function rect(c:Ctx,color:string,x:number,y:number,w:number,h:number){c.fillStyle=color;c.fillRect(x,y,w,h);}
export function dibujarTribuna(c:Ctx,x:number,y:number,w:number,h:number,tiempo:number){
 c.save();c.translate(x-w/2,y-h);c.scale(w,h);
 rect(c,'#555e68',0,.25,1,.75);
 const colores=['#e9bd35','#d83c39','#e9e9df','#3979bb','#253d52','#61a77a'];
 for(let fila=0;fila<6;fila++){
  const yy=.32+fila*.10;rect(c,'#a4a9ac',.03,yy+.065,.94,.025);
  for(let i=0;i<22;i++){
   const xx=.045+i*.043; const k=(i*7+fila*11)%6;
   rect(c,colores[k]!,xx,yy+.018,.025,.046);
   c.fillStyle='#d8aa86';c.beginPath();c.ellipse(xx+.012,yy+.008,.009,.015,0,0,Math.PI*2);c.fill();
   if(w>85 && (i+fila)%4===0){c.strokeStyle=colores[k]!;c.lineWidth=.008;c.beginPath();c.moveTo(xx+.012,yy+.033);c.lineTo(xx+.032,yy-.015+Math.sin(tiempo*6+i)*.012);c.stroke();}
  }
 }
 for(const xx of [.02,.49,.96])rect(c,'#424b54',xx,.13,.018,.82);
 c.fillStyle='#aeb9c3';c.beginPath();c.moveTo(0,.19);c.lineTo(.10,.04);c.lineTo(.94,.04);c.lineTo(1,.19);c.closePath();c.fill();
 rect(c,'#36434e',0,.19,1,.045);rect(c,'#d4d8dc',0,.93,1,.07);
 for(let i=0;i<3;i++){const xx=.18+i*.31;rect(c,'#535b62',xx,0,.007,.19);rect(c,'#f4cf24',xx+.007,0,.10,.045);rect(c,'#2459a4',xx+.007,.045,.10,.023);rect(c,'#d9363b',xx+.007,.068,.10,.023);}
 c.restore();
}
export function dibujarPortico(c:Ctx,x:number,y:number,mitad:number,h:number,luces:number,nombre="RIOBAMBA STREET GP"){
 const w=mitad*2.65; if(w<8)return;
 c.save();c.translate(x-w/2,y-h);c.scale(w,h);
 for(const xx of [.015,.955]){rect(c,'#687781',xx,.12,.03,.88);rect(c,'#d1d7db',xx,.12,.009,.88);}
 rect(c,'#46545e',0,.02,1,.19);rect(c,'#b9c4cc',0,.02,1,.025);rect(c,'#b9c4cc',0,.185,1,.025);
 c.strokeStyle='#aab6bf';c.lineWidth=.008;
 for(let i=0;i<12;i++){c.beginPath();c.moveTo(i/12,.045);c.lineTo((i+1)/12,.185);c.lineTo((i+1)/12,.045);c.stroke();}
 rect(c,'#17232f',.19,0,.62,.16);
 if(w>55){c.fillStyle='#fff';c.font='bold .09px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(nombre,.5,.08,.58);}
 for(let i=0;i<5;i++){const xx=.32+i*.075;rect(c,'#161b20',xx,.21,.06,.19);for(let j=0;j<2;j++){c.fillStyle=i<luces?'#ff3535':'#39282c';c.beginPath();c.ellipse(xx+.03,.26+j*.085,.018,.032,0,0,Math.PI*2);c.fill();}}
 c.restore();
}
