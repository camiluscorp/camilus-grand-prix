# Requiere Vite en ejecución y Playwright para Python.
# CHROMIUM_PATH permite usar otro binario. CAMILUS_TEST_WEBGL=0 omite WebGL.
from playwright.sync_api import sync_playwright
import os
url=os.environ.get('CAMILUS_TEST_URL','http://localhost:5173/camilus-grand-prix/')
webgl=os.environ.get('CAMILUS_TEST_WEBGL','1')=='1'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] if webgl else ['--no-sandbox','--disable-dev-shm-usage','--disable-webgl'])
 page=browser.new_page(viewport={'width':1280,'height':800})
 errores=[];page.on('pageerror',lambda e:errores.append(str(e)))
 page.goto(url,wait_until='networkidle')
 print(page.evaluate('''async(webgl)=>{
  const root=new URL('src/',location.href).pathname;
  const {ESCENARIOS,CATALOGO_CIRCUITOS,seleccionarEscenario}=await import(root+'escenarios/escenarioActivo.ts');
  const {CONFIGURACION_INICIAL,aplicarConfiguracion}=await import(root+'constantes/configuracionPartida.ts');
  const {obtenerObstaculos,cerrarObstaculos}=await import(root+'motor/obstaculos/estadoObstaculos.ts');
  const {VISUAL_OBSTACULOS,esObstaculoSenalizable,dibujarIndicadorObstaculo,organizarIndicadoresObstaculos}=await import(root+'motor/obstaculos/visibilidadObstaculos.ts');
  const {dibujarObstaculos2D}=await import(root+'motor/obstaculos/renderizarObstaculos.ts');
  const {prepararCarrera}=await import(root+'motor/carrera/competicion.ts');
  const {crearMotor3D}=await import(root+'motor/tresD/motor3D.ts');
  const assert=(cond,msg)=>{if(!cond)throw Error(msg)};
  const tipos=['peaton','perro','vaca','auto','bus','bache'];
  assert(CATALOGO_CIRCUITOS.length===8&&new Set(CATALOGO_CIRCUITOS.map(c=>c.id)).size===8,'Catálogo duplicado');
  assert(CONFIGURACION_INICIAL.circuito==='ambato','Óvalo no preseleccionado');
  assert(ESCENARIOS.riobambaUrbano.nombre==='Riobamba Parque Industrial GP','Nombre incorrecto');
  assert(tipos.every(t=>VISUAL_OBSTACULOS.escala[t]>1),'Escala de modelos');
  function estado(pos=12000){return {posicion:pos,posicionLateral:0,velocidad:120,curvatura:0,inclinacion:0,marcha:3,fueraPista:false,frenando:false}}
  const canvas=document.createElement('canvas');canvas.width=1280;canvas.height=720;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  let marcadores=0;
  const fill=ctx.fill.bind(ctx);
  ctx.fill=(...args)=>{if(ctx.fillStyle==='#ed2034')marcadores++;return fill(...args)};
  function reset(){ctx.clearRect(0,0,canvas.width,canvas.height);marcadores=0}
  // Comprobar la orientación: centro superior rojo, punta inferior roja,
  // y esquinas inferiores sin relleno. El marcador es legible a 400 m.
  reset();dibujarIndicadorObstaculo(ctx,500,400,40000,1280,720);
  assert(marcadores===1,'No hay triángulo a 400 m');
  const rojo=(x,y)=>{const c=ctx.getImageData(x,y,1,1).data;return c[0]>210&&c[1]<70&&c[2]<90&&c[3]>200};
  assert(rojo(500,366)&&rojo(500,386)&&!rojo(482,386),'El triángulo no apunta hacia abajo');
  reset();dibujarIndicadorObstaculo(ctx,500,400,40001,1280,720);assert(marcadores===0,'Fuera de alcance');
  const juntos=organizarIndicadoresObstaculos([{x:500,y:400,distancia:5000},{x:506,y:398,distancia:23000},{x:512,y:397,distancia:34000}],1280,720);
  assert(juntos.length===3&&juntos[0].y===400&&juntos[1].abajo<juntos[0].arriba&&juntos[2].abajo<juntos[1].arriba,'Alertas solapadas');
  let escenarios=0;
  for(const id of Object.keys(ESCENARIOS)){
   seleccionarEscenario(id);
   const e=ESCENARIOS[id],st=estado(e.posicionMeta),os=obtenerObstaculos(st);
   const proy=e.crearProyectorVehiculos(st.posicion,1280,720);
   reset();dibujarObstaculos2D(ctx,st,e,proy,1280);
   if(e.oficial){assert(os.length===0&&marcadores===0,id+' tiene peligros indebidos');}
   else {
     assert(os.length>0,id+' no tiene peligros');
     // Todos los peligros reales del escenario, uno a la vez en una posición proyectable.
     const tiposPresentes=new Set(os.map(o=>o.tipo));
     os.forEach(o=>o.retirado=true);
     for(const tipo of tiposPresentes){
       const o=os.find(o=>o.tipo===tipo);o.posicion=st.posicion+10000;o.lateral=0;o.retirado=false;o.iniciado=true;o.impactado=false;
       reset();dibujarObstaculos2D(ctx,st,e,proy,1280);assert(marcadores===1,id+' sin alerta '+tipo);
       o.impactado=true;reset();dibujarObstaculos2D(ctx,st,e,proy,1280);assert(marcadores===0,'Alerta de obstáculo impactado');
       o.impactado=false;o.retirado=true;
     }
     const o=os[0];o.posicion=st.posicion+20000;o.lateral=0;o.retirado=false;o.iniciado=true;
     assert(esObstaculoSenalizable(o,st.posicion),'Peligro no señalizable');
     cerrarObstaculos(st);reset();dibujarObstaculos2D(ctx,st,e,proy,1280);assert(marcadores===0,'Alerta tras el cierre');
   }escenarios++;
  }
  let casos3D=0;
  if(webgl){
   aplicarConfiguracion({...CONFIGURACION_INICIAL,circuito:'riobamba',graficos:'bajo',vueltas:1,nombrePiloto:'Prueba'});
   const st=estado(12000);prepararCarrera(st);
   const os=obtenerObstaculos(st);os.forEach(o=>o.retirado=true);
   // Actual motor y cámara del juego; WebGL con GPU software en CI.
   const motor=crearMotor3D(canvas);
   try{
    for(const tipo of tipos){
     const o=os.find(o=>o.tipo===tipo);
     // Recta real; situar el peligro en el carril central para comprobar su proyección.
     st.posicion=12000;o.posicion=18000;o.lateral=0;o.retirado=false;o.iniciado=true;o.impactado=false;
     reset();motor.dibujar(ctx,st);assert(marcadores===1,'WebGL no señala '+tipo);casos3D++;
     o.retirado=true;
    }
    const o=os.find(o=>o.tipo==='bache');
    o.posicion=47000;o.lateral=0;o.retirado=false;o.iniciado=true;o.impactado=false;
    reset();motor.dibujar(ctx,st);assert(marcadores===1,'WebGL no señala el bache a 350 m');
    o.impactado=true;reset();motor.dibujar(ctx,st);assert(marcadores===0,'WebGL señala un bache ya penalizado');
    o.impactado=false;o.retirado=true;
   }finally{motor.cerrar();}
  }
  return {escenariosCanvas:escenarios,tiposWebGL:casos3D,alcance3D:VISUAL_OBSTACULOS.alcance/100,escalas:VISUAL_OBSTACULOS.escala};
 }''',webgl),flush=True)
 assert not errores,errores
 browser.close()
