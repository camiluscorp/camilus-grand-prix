import * as T from 'three';
import {Recursos3D,agruparEstaticos,letrero,aleatorio} from '../../motor/tresD/visual';
import type {TexturasUrbanas} from '../../motor/tresD/texturas';
import {MobiliarioRiobamba as Mobiliario} from '../riobamba/mobiliario3D';
import {pose,distanciaPista,HITOS} from './trazado';
import {crearHitosSur} from './sur3D';

/** Monumento original, modelado en volumen: pedestal, globo, manto, alas y corona. */
function panecillo(g:T.Group,r:Recursos3D,t:TexturasUrbanas){
 const piedra=r.material('#b4a38c',.9,0,t.estuco),osc=r.material('#6b6961',.94),metal=r.material('#c1c8c9',.42,.65),gris=r.material('#a7b4b7',.46,.58),oscMetal=r.material('#89969b',.6,.45);
 const b=r.caja.bind(r);
 r.cilindro(g,0,.7,0,9.5,10.1,1.4,piedra,12);r.cilindro(g,0,4.0,0,7.2,8.55,5.7,piedra,12);
 for(let i=0;i<12;i++){const a=i*Math.PI/6;const v=b(g,Math.cos(a)*7.4,4.1,Math.sin(a)*7.4,1.15,3.3,.22,osc);v.rotation.y=Math.PI/2-a;}
 r.cilindro(g,0,7.2,0,8.4,7.8,.68,gris,16);r.esfera(g,0,9.5,0,5.3,3.0,5.3,metal);
 // Manto de sección asimétrica, con pliegues y volumen propio.
 const pts=[new T.Vector2(2.3,11),new T.Vector2(2.6,13),new T.Vector2(1.72,17),new T.Vector2(1.52,20),new T.Vector2(1.95,22.2),new T.Vector2(1.10,24.1),new T.Vector2(.1,24.3)];
 const vestido=new T.Mesh(new T.LatheGeometry(pts,24),metal);vestido.scale.z=.73;g.add(vestido);
 for(let i=0;i<9;i++){const a=i*Math.PI*2/9;const p=new T.Vector3(Math.cos(a)*2.36,11.8,Math.sin(a)*1.72),q=new T.Vector3(Math.cos(a)*1.68,21.1,Math.sin(a)*1.21);r.barra(g,p,q,.10,gris);}
 r.esfera(g,.28,24.8,.22,1.00,1.39,1.02,metal);r.esfera(g,.11,25.2,-.50,1.15,1.5,.68,gris);
 r.esfera(g,0,25.03,1.0,.23,.26,.18,metal);
 // Brazo derecho levantado, izquierdo junto al pecho.
 r.barra(g,new T.Vector3(1.25,22.4,.2),new T.Vector3(2.7,24.15,.87),.51,metal);
 r.barra(g,new T.Vector3(2.7,24.15,.87),new T.Vector3(2.85,26.15,1.34),.36,metal);r.esfera(g,2.85,26.45,1.36,.43,.62,.30,metal);
 r.barra(g,new T.Vector3(-1.25,22.4,.25),new T.Vector3(-2,20.5,1.07),.50,metal);
 r.barra(g,new T.Vector3(-2,20.5,1.07),new T.Vector3(-.65,21.0,1.67),.36,metal);r.esfera(g,-.49,21.08,1.75,.38,.40,.27,metal);
 // Dos alas de silueta ascendente, con series de plumas en relieve.
 for(const l of [-1,1]){
  const sh=new T.Shape();sh.moveTo(l*.8,22.5);sh.bezierCurveTo(l*3.5,22.9,l*6.4,25.0,l*9.0,28.0);sh.bezierCurveTo(l*9.25,24.9,l*8.1,20.5,l*5.4,18.6);sh.bezierCurveTo(l*2.9,18.3,l*1.4,20.2,l*.8,22.5);
  const wing=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.52,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.17,bevelThickness:.15}),gris);wing.position.z=-.92;g.add(wing);
  for(let i=0;i<8;i++){const u=i/7,x=l*(2.1+u*6.25),y=21.25+u*4.3;const feather=r.esfera(g,x,y,-.28,.44,1.95-u*.52,.15,metal);feather.rotation.z=-l*(.72+u*.18);}
 }
 const aro=new T.Mesh(new T.TorusGeometry(1.43,.07,8,48),metal);aro.position.set(.25,25.5,-.24);g.add(aro);
 for(let i=0;i<12;i++){const a=i*Math.PI/6;const x=.25+Math.cos(a)*1.43,y=25.5+Math.sin(a)*1.43;r.esfera(g,x,y,-.24,.13,.13,.13,metal);}
 // Globo a los pies y serpiente estilizada sin reproducir pieza escultórica exacta.
 for(let i=0;i<10;i++){const a=i*.47;r.esfera(g,Math.cos(a)*3.25,10.4+i*.07,Math.sin(a)*3.25,.45,.42,.45,oscMetal);}
 letrero(r,g,'VIRGEN DEL PANECILLO',0,3.9,8.13,9.4,1.10,'#4c514f',false);
}

export function crearHitosPicoPlaca(escena:T.Scene,r:Recursos3D,t:TexturasUrbanas){
 const mob=new Mobiliario(r,t),b=r.caja.bind(r),bruto=new T.Group(),verde=r.material('#79944b',1,0,t.hierba),piedra=r.material('#c4c5b6',.96,0,t.estuco),osc=r.material('#374b53',.84),rojo=r.material('#c84c48'),amarillo=r.material('#e1c85a'),asfalto=r.material('#777b7a',.98,0,t.asfalto);
 function grupo(d:number,l:number,transversal=true){const q=pose(d,l),g=new T.Group();g.position.set(q.x,q.y,q.z);g.rotation.y=-q.ang-(transversal?Math.PI/2:0);bruto.add(g);return g;}
 const colina=grupo(HITOS.panecillo,51);
 // Colina independiente de la carretera, con senderos al pie del monumento.
 r.esfera(colina,0,-5,0,29,19,29,verde);
 const cima=new T.Group();cima.position.y=13.1;cima.scale.setScalar(1.08);colina.add(cima);panecillo(cima,r,t);
 for(let i=0;i<7;i++){const a=i*Math.PI/6;const árbol=new T.Group();árbol.position.set(Math.cos(a)*18,1.2,Math.sin(a)*18);colina.add(árbol);mob.arbol(árbol,0,0,i+989);}
 const centro=grupo(HITOS.panecillo-21000,13);mob.senal(centro,['EL PANECILLO →','CENTRO HISTÓRICO']);
 // Mirador/teleférico con estación, torre, cables y cabinas (fuera de la vía).
 const tele=grupo(HITOS.teleferico,-36);
 b(tele,0,4.2,0,35,8.4,22,piedra);b(tele,0,8.55,0,36,.5,23,rojo);
 b(tele,0,4.6,11.1,30,5.3,.24,r.material('#367893',.38,.2));
 letrero(r,tele,'TELEFÉRIQO',0,7.5,11.33,32,2.3,'#244e62',false);
 const torres=[[-3,18,17],[-23,-13,30],[-54,-45,44],[-92,-80,56]] as const;
 for(const [x,z,h] of torres){
  b(tele,x,h/2,z,1.0,h,1.0,osc);b(tele,x,h,z,10,1,.8,osc);
  b(tele,x,h-2.6,z,7.6,.5,.8,osc);
  for(const l of [-1,1])r.barra(tele,new T.Vector3(x,h-5.5,z),new T.Vector3(x+l*4,h,z),.23,osc);
 }
 for(let i=0;i<torres.length-1;i++){
  const a=torres[i]!,c=torres[i+1]!;
  for(const l of [-1,1]){
   const p=new T.Vector3(a[0]+l*3.1,a[2],a[1]),q=new T.Vector3(c[0]+l*3.1,c[2],c[1]);
   r.barra(tele,p,q,.10,osc);
   const v=p.clone().lerp(q,l===1?.27:.72),cabina=new T.Group();cabina.position.copy(v);tele.add(cabina);
   r.barra(cabina,new T.Vector3(0,0,0),new T.Vector3(0,-2.8,0),.17,osc);
   b(cabina,0,-5,0,4.4,4.1,3.8,l===1?amarillo:rojo);b(cabina,0,-4.5,1.94,3.9,2.6,.11,r.material('#23536d',.32,.22));b(cabina,0,-4.5,-1.94,3.9,2.6,.11,r.material('#23536d',.32,.22));
   for(const ll of [-1,1])b(cabina,ll*2.24,-4.5,0,.10,2.6,3.3,r.material('#23536d',.32,.22));
  }
 }
 // Redondeles estilizados: isla ajardinada, bordillo circular y ramales; la línea de carrera bordea la isla.
 function redondel(d:number,nombre:string,ciclista=false){
  const a=pose(d-900).ang,bb=pose(d+900).ang,giro=Math.atan2(Math.sin(bb-a),Math.cos(bb-a)),lado=giro>=0?1:-1;
  let separacion=ciclista?21:24;
  while(separacion<55){const q=pose(d,lado*separacion);if(distanciaPista(q.x,q.z)>20)break;separacion+=4;}
  const g=grupo(d,lado*separacion);
  const radio=ciclista?10.6:8.6;
  r.cilindro(g,0,-.07,0,radio+5.0,radio+5.0,.12,asfalto,48);
  r.cilindro(g,0,.12,0,radio,radio+.4,.45,piedra,48);r.cilindro(g,0,.46,0,radio-.42,radio-.42,.37,verde,48);
  for(let i=0;i<32;i++){const an=i*Math.PI/16;r.caja(g,Math.cos(an)*radio,.46,Math.sin(an)*radio,.7,.20,.5,i%2?rojo:piedra).rotation.y=-an;}
  for(let i=0;i<8;i++){const an=i*Math.PI/4;r.esfera(g,Math.cos(an)*5.8,.79,Math.sin(an)*5.8,.95,.48,.95,verde);}
  if(ciclista){
   // El icónico ciclista de una rueda: pedestal, rueda con radios y
   // figura inclinada, gorra verde, camiseta turquesa y pantalón naranja.
   // Escultura arcade estilizada sobredimensionada para verse a distancia.
   const mat=r.material('#263840',.68,.3),maillot=r.material('#168a9d',.63,.12),pantalon=r.material('#dc692b',.65),piel=r.material('#e6d5be',.8),gorra=r.material('#4d955c',.65),zapato=r.material('#477b47',.72);
   r.cilindro(g,0,1.15,0,3.7,4.2,1.45,piedra,16);
   const figura=new T.Group();figura.position.y=1.85;figura.scale.setScalar(1.65);g.add(figura);
   const aro=new T.Mesh(new T.TorusGeometry(2.12,.16,10,48),mat);aro.position.y=2.25;figura.add(aro);
   for(let j=0;j<14;j++){const a=j*Math.PI/7;r.barra(figura,new T.Vector3(0,2.25,0),new T.Vector3(Math.cos(a)*2.08,2.25+Math.sin(a)*2.08,0),.045,mat);}
   const barra=(a:number[],b:number[],rad:number,material:T.Material)=>r.barra(figura,new T.Vector3(...a as [number,number,number]),new T.Vector3(...b as [number,number,number]),rad,material);
   barra([0,2.25,0],[.3,5.85,0],.13,mat);barra([.3,5.85,0],[-2.15,6.0,0],.11,mat);barra([-2.6,6.0,-.7],[-2.6,6,.7],.14,mat);
   r.esfera(figura,.65,6.35,0,1.05,.77,.7,pantalon);
   for(const l of [-1,1]){
    barra([.65,6.35,l*.34],[-.45,4.9,l*.56],.43,pantalon);barra([-.45,4.9,l*.56],[.35,2.85,l*.44],.22,piel);
    for(let j=0;j<4;j++)r.esfera(figura,.25-j*.04,3.18+j*.24,l*.44,.24,.12,.23,maillot);
    r.esfera(figura,-.10,2.76,l*.44,.69,.27,.32,zapato);
    barra([-1.05,7.85,l*.39],[-1.8,6.7,l*.48],.28,maillot);barra([-1.8,6.7,l*.48],[-2.6,6.0,l*.56],.19,piel);r.esfera(figura,-2.58,6.04,l*.56,.24,.22,.23,piel);
   }
   const torso=r.esfera(figura,-.13,7.45,0,1.35,.64,.66,maillot);torso.rotation.z=-.62;
   r.esfera(figura,-1.57,8.53,0,.55,.72,.48,piel);r.esfera(figura,-1.98,8.42,.02,.22,.18,.22,piel);
   r.esfera(figura,-1.50,9.02,0,.63,.32,.56,gorra);b(figura,-1.98,8.94,.0,.79,.10,.62,gorra);
  }else{r.cilindro(g,0,1.5,0,2.6,3.3,2.5,piedra,12);for(const l of [-1,1])r.barra(g,new T.Vector3(l*1.3,2.7,0),new T.Vector3(-l*.9,5.5,0),.16,osc);}
  letrero(r,g,nombre,0,ciclista?2.6:2.2,ciclista?9.1:6.6,ciclista?17:10.8,ciclista?1.8:1.0,'#255c43',false);
 }
 redondel(HITOS.condado,'REDONDEL EL CONDADO');redondel(HITOS.villorita,'PUENTE VILLORITA');redondel(HITOS.ciclista,'REDONDEL DEL CICLISTA',true);
 // Parque Metropolitano Guangüiltagua, con entrada y bosque de eucaliptos.
 const parque=grupo(HITOS.metropolitano,-29),rng=aleatorio(526);
 b(parque,0,.15,0,37,.3,23,verde);b(parque,0,.32,0,3.5,.08,22,piedra);
 for(let i=0;i<16;i++){const x=(rng()-.5)*34,z=(rng()-.5)*20;if(Math.abs(x)<3)continue;const arbol=new T.Group();arbol.position.set(x,0,z);arbol.scale.setScalar(1.55+rng()*.55);parque.add(arbol);mob.arbol(arbol,0,0,i+89);}
 for(const x of [-7,7]){mob.banco(parque,x,9);b(parque,x,2.3,10.5,.36,4.6,.42,piedra);}
 b(parque,0,4.4,10.5,15,.7,.44,osc);letrero(r,parque,'PARQUE METROPOLITANO',0,4.4,10.76,14.8,.90,'#23563c');
 letrero(r,parque,'GUANGÜILTAGUA',0,3.45,10.79,9.8,.68,'#4a6a44',false);
 // Intercambiadores: pasos transversales elevados con rampas laterales decorativas.
 function intercambiador(d:number,nombre:string){
  const g=grupo(d,0);const hormigon=r.material('#b4b8b3',.94,0,t.estuco),gris=r.material('#66777b',.8,.18);
  b(g,0,7.3,0,64,.9,9.3,hormigon);b(g,0,7.80,0,64,.14,8.5,asfalto);
  for(const l of [-1,1]){
   b(g,l*15,3.50,0,1.6,7.0,5.5,hormigon);b(g,l*26,3.53,0,1.8,7.06,5.6,hormigon);
   for(const zz of [-4.6,4.6])b(g,0,8.3,zz,64,.9,.20,hormigon);
   const ram=b(g,l*48,5.72,0,35,.80,9.3,hormigon);ram.rotation.z=-l*.10;
   for(let x=l*22;Math.abs(x)<64;x+=l*6)b(g,x,2.3,0,1.1,4.6,1.4,gris);
  }
  letrero(r,g,nombre,0,7.22,4.72,15.5,.82,'#1f5e46',false);
 }
 intercambiador(HITOS.carapungo,'INTERCAMBIADOR CARAPUNGO');
 // Aquí la Oriental ES el viaducto. Autopista inferior transversal,
 // visible a ambos lados de la calzada; tablero alineado con la pista.
 const pu=grupo(HITOS.ruminahui,0);
 const hormigon=r.material('#c5c8c3',.94,0,t.estuco),blanca=r.material('#f7f3de');
 b(pu,0,-1.1,0,25,1.9,34,hormigon);
 // Cruce oblicuo: aparece en perspectiva por los laterales al acercarse.
 const inferior=new T.Group();inferior.rotation.y=.66;pu.add(inferior);
 b(inferior,0,-7.72,0,190,.24,17.8,asfalto);
 for(const zz of [-8.25,8.25,-.18,.18])b(inferior,0,-7.57,zz,190,.045,.12,blanca);
 for(let xx=-90;xx<95;xx+=9)for(const zz of [-4.2,4.2])b(inferior,xx,-7.56,zz,4,.045,.12,blanca);
 for(const l of [-1,1]){
  b(pu,l*9.1,-4.55,-12,1.45,7.1,2.0,hormigon);b(pu,l*9.1,-4.55,12,1.45,7.1,2.0,hormigon);
  b(pu,l*12.28,.51,0,.34,1.20,34,hormigon);
  for(const z of [-10.2,10.2])b(inferior,l*51,-7.10,z,85,.96,.35,hormigon);
  const ramp=b(inferior,l*58,-5.7,l*18,79,.8,7.5,asfalto);ramp.rotation.z=l*.082;ramp.rotation.y=l*.19;
  for(let i=0;i<4;i++){
   const x=l*(26+i*15),z=l*2.8;
   b(inferior,x,-6.83,z,4.3,1.13,1.75,i%2?rojo:r.material('#4f7896'));
   b(inferior,x-.35,-6.05,z,2.1,.73,1.60,osc);
   for(const dx of [-1.3,1.3])for(const dz of [-.84,.84])r.cilindro(inferior,x+dx,-7.20,z+dz,.35,.35,.20,osc,12).rotation.x=Math.PI/2;
  }
 }
 // Ramal de bajada visible desde la vía superior: empieza paralelo
 // a la Oriental y se abre hacia la autopista inferior. No es transitable
 // por el jugador; permite leer el desnivel del intercambiador en carrera.
 const rampa=new T.CatmullRomCurve3([
  new T.Vector3(22,-.3,115),new T.Vector3(24,-.85,80),
  new T.Vector3(29,-2.3,48),new T.Vector3(41,-4.8,18),
  new T.Vector3(57,-7.1,-16),new T.Vector3(70,-7.55,-48)],false,'centripetal');
 function franja(l:number,u:number,y:number,material:T.Material){
  const v:number[]=[],uv:number[]=[];
  function punto(f:number,w:number){const p=rampa.getPoint(f),tan=rampa.getTangent(f),n=new T.Vector3(-tan.z,0,tan.x).normalize();return p.addScaledVector(n,w).add(new T.Vector3(0,y,0));}
  for(let j=0;j<64;j++){
   const f=j/64,q=(j+1)/64;if(l===-.06&&u===.06&&j%5>2)continue;
   const a=punto(f,l),b=punto(f,u),c=punto(q,l),d=punto(q,u);
   v.push(...a.toArray(),...b.toArray(),...c.toArray(),...b.toArray(),...d.toArray(),...c.toArray());uv.push(l/3,f*42,u/3,f*42,l/3,q*42,u/3,f*42,u/3,q*42,l/3,q*42);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();material.side=T.DoubleSide;const mesh=new T.Mesh(geo,material);mesh.receiveShadow=true;pu.add(mesh);
 }
 franja(-4.1,4.1,-.22,hormigon);franja(-3.8,3.8,0,asfalto);franja(-.06,.06,.02,blanca);
 franja(-3.5,-3.36,.025,blanca);franja(3.36,3.5,.025,blanca);
 for(let i=0;i<18;i++){
  const f=i/18,q=(i+1)/18,p=rampa.getPoint(f),end=rampa.getPoint(q),tan=rampa.getTangent(f),n=new T.Vector3(-tan.z,0,tan.x).normalize(),tan2=rampa.getTangent(q),n2=new T.Vector3(-tan2.z,0,tan2.x).normalize();
  for(const l of [-1,1]){const a=p.clone().addScaledVector(n,l*3.9),bb=end.clone().addScaledVector(n2,l*3.9);r.barra(pu,a.clone().add(new T.Vector3(0,.65,0)),bb.clone().add(new T.Vector3(0,.65,0)),.095,osc);b(pu,a.x,a.y+.3,a.z,.15,.65,.15,osc);}
 }
 for(const [f,color] of [[.27,'#ce4b36'],[.68,'#e6cf5b']] as const){const a=rampa.getPoint(f),tang=rampa.getTangent(f),car=new T.Group();car.position.copy(a);car.position.y+=.07;car.rotation.y=Math.atan2(tang.x,tang.z);pu.add(car);b(car,0,.67,0,1.75,1.28,4.1,r.material(color));b(car,0,1.53,-.25,1.60,.65,2,r.material('#30576a'));}
 const rampaCartel=grupo(HITOS.ruminahui-10500,13);
 mob.senal(rampaCartel,['AUTOPISTA RUMIÑAHUI ↘','RAMAL INFERIOR']);
 // Pórtico alto sobre la Oriental: confirma visualmente qué vía se cruza.
 const portal=grupo(HITOS.ruminahui-4500,0);
 for(const l of [-1,1])b(portal,l*11.75,4.1,0,.4,8.2,.44,hormigon);
 b(portal,0,8.2,0,24,.45,.45,hormigon);
 b(portal,0,7.25,.18,19.8,2.4,.25,osc);
 letrero(r,portal,'AV. SIMÓN BOLÍVAR  ·  ORIENTAL',0,7.82,.34,19,1.08,'#146247',false);
 letrero(r,portal,'SOBRE AUTOPISTA GENERAL RUMIÑAHUI',0,6.70,.34,19,1.05,'#146247',false);
 letrero(r,pu,'AUTOPISTA GENERAL RUMIÑAHUI',0,-2.5,17.2,19,1.25,'#1f5e46',false);
 const paso=grupo(HITOS.ruminahui-8500,12.8);
 mob.senal(paso,['AV. SIMÓN BOLÍVAR','VIADUCTO SOBRE AUTOPISTA RUMIÑAHUI']);
 const aviso=grupo(HITOS.ruminahui-2600,-12.8);mob.senal(aviso,['AUTOPISTA GRAL. RUMIÑAHUI ↓','NIVEL INFERIOR']);
 // Colegio, intercambiadores y mirador de Guápulo: nombres reconocibles sin copiar edificios existentes.
 const policia=grupo(HITOS.policia,-26);b(policia,0,3.7,0,27,7.4,12,piedra);b(policia,0,7.5,0,28,.35,13,osc);letrero(r,policia,'ESCUELA SUPERIOR DE POLICÍA',0,5.45,6.15,25,1.10,'#24465d',false);
 for(let i=0;i<7;i++)b(policia,-10+i*3.3,2.9,6.1,2.2,2.8,.07,r.material('#577685',.45));
 const guapulo=grupo(HITOS.guapulo,-34);b(guapulo,0,-1.8,0,36,3.6,22,piedra);b(guapulo,0,.12,0,35,.24,21,asfalto);
 b(guapulo,0,.7,-10.4,35,1.4,.4,piedra);b(guapulo,0,.68,10.4,35,1.3,.4,piedra);
 for(const x of [-14,-7,0,7,14]){b(guapulo,x,.26,-5,.13,.06,9,r.material('#fff1c6'));if(x!==0){b(guapulo,x+2.3,.86,-5,2.05,1.23,4.3,x<0?rojo:osc);b(guapulo,x+2.3,1.69,-5.3,1.8,.75,2.45,r.material('#416d7a',.45));}}
 b(guapulo,0,.4,8.6,34,.65,3.1,piedra);
 for(const x of [-9,0,9])mob.banco(guapulo,x,8);
 letrero(r,guapulo,'MIRADOR DE GUÁPULO',0,4.2,10.7,25,2.0,'#355d65',false);
 letrero(r,guapulo,'P  ·  PARQUEADERO',0,2.15,10.7,16,1.3,'#16568e',false);
 crearHitosSur(bruto,r,t);
 for(const hito of [...bruto.children]){const local=new T.Group();hito.updateMatrixWorld(true);local.add(hito);const lote=agruparEstaticos(local);lote.userData.distanciaVisibilidad={x:hito.position.x,z:hito.position.z,radio:800};escena.add(lote);}
}
