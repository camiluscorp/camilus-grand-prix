# Requiere Vite en ejecución y Playwright para Python.
# CHROMIUM_PATH permite indicar un binario. CAMILUS_TEST_WEBGL=0 omite WebGL.
from playwright.sync_api import sync_playwright
import os

url = os.environ.get('CAMILUS_TEST_URL', 'http://localhost:5173/camilus-grand-prix/')
webgl = os.environ.get('CAMILUS_TEST_WEBGL', '1') == '1'
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'), headless=True, args=[
        '--no-sandbox', '--disable-dev-shm-usage',
        *(['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] if webgl else ['--disable-webgl'])
    ])
    page = browser.new_page(viewport={'width': 1280, 'height': 800})
    errores = []
    page.on('pageerror', lambda e: errores.append(str(e)))
    page.goto(url, wait_until='networkidle')
    print(page.evaluate('''async(webgl)=>{
      const raiz=new URL('src/',location.href).pathname;
      const {crearRotuloMonoplaza}=await import(raiz+'motor/rotuloMonoplaza.ts');
      const {crearMonoplaza,compactarMonoplaza}=await import(raiz+'motor/tresD/monoplaza3D.ts');
      const {Recursos3D}=await import(raiz+'motor/tresD/visual.ts');
      const {crearParrillaPilotos}=await import(raiz+'constantes/equipos.ts');
      const {CARRERA}=await import(raiz+'constantes/carrera.ts');
      const {aplicarConfiguracion,CONFIGURACION_INICIAL}=await import(raiz+'constantes/configuracionPartida.ts');
      const {dibujarMonoplaza}=await import(raiz+'motor/monoplaza.ts');
      const {dibujarRivales}=await import(raiz+'motor/rivales/renderizarRivales.ts');
      const {obtenerRivales}=await import(raiz+'motor/rivales/estadoRivales.ts');
      const {obtenerEscenarioActivo}=await import(raiz+'escenarios/escenarioActivo.ts');
      const {crearMotor3D}=await import(raiz+'motor/tresD/motor3D.ts');
      const {prepararCarrera}=await import(raiz+'motor/carrera/competicion.ts');
      const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
      const textos=new WeakMap(),destinos=new WeakMap(),orig=CanvasRenderingContext2D.prototype.fillText;
      const dibujar=CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.fillText=function(t,x,y,w){
        const a=textos.get(this.canvas)??[];
        a.push({t,x,y,w,medida:this.measureText(t).width});
        textos.set(this.canvas,a);
        return orig.apply(this,arguments);
      };
      CanvasRenderingContext2D.prototype.drawImage=function(imagen,...args){
        const a=destinos.get(this.canvas)??[];a.push(imagen);destinos.set(this.canvas,a);
        return dibujar.call(this,imagen,...args);
      };
      let total=0;
      for(let i=0;i<10;i++){
        const parrilla=crearParrillaPilotos(i,i===0?'Junior':'María Fernanda Peñaherrera León');
        for(const piloto of parrilla){
          const c=crearRotuloMonoplaza(piloto);
          const [nombre,dorsal]=textos.get(c);
          assert(nombre.t===piloto.perfil.nombre.toLocaleUpperCase('es'),'Identidad incorrecta');
          assert(dorsal.t===String(piloto.id),'Dorsal incorrecto o con #');
          assert(nombre.medida<=nombre.w&&dorsal.medida<=dorsal.w,'Texto desbordado');
          assert(nombre.x+nombre.w/2<dorsal.x-dorsal.w/2,'Rótulo amontonado');
          assert(c===crearRotuloMonoplaza(piloto),'No reutiliza textura');
          total++;
        }
      }
      const r=new Recursos3D(),sombra=r.textura(document.createElement('canvas'),false);
      const pilotos=crearParrillaPilotos(0,'Junior');
      const auto=crearMonoplaza(r,pilotos[0],sombra);
      const placa=auto.getObjectByName('identidad-aleron');
      assert(placa.material.map.image===crearRotuloMonoplaza(pilotos[0]),'Mapa 3D incorrecto');
      assert(placa.position.z>2.08&&placa.position.y>1,'Ubicación del rótulo');
      compactarMonoplaza(auto);
      assert(auto.getObjectByName('identidad-aleron')===placa,'Se pierde el rótulo al compactar');
      r.liberar();
      aplicarConfiguracion({...CONFIGURACION_INICIAL,circuito:'ambato',nombrePiloto:'Junior',equipo:1,graficos:'alto'});
      const canvas=document.createElement('canvas');canvas.width=1280;canvas.height=720;
      const ctx=canvas.getContext('2d');
      const estado={posicion:12000,posicionLateral:0,velocidad:0,curvatura:0,inclinacion:0,marcha:1,fueraPista:false,frenando:false};
      prepararCarrera(estado);
      dibujarMonoplaza(ctx,1280,720,estado,{x:640,y:440,escala:1});
      assert(destinos.get(canvas).includes(crearRotuloMonoplaza(CARRERA.jugador)),'Canvas 2D no usa la placa');
      const rival=obtenerRivales(estado)[0];
      rival.posicion=estado.posicion+1000;
      dibujarRivales(ctx,1280,720,estado,[rival],obtenerEscenarioActivo(),()=>({x:620,y:320,escala:1}));
      assert(destinos.get(canvas).includes(crearRotuloMonoplaza(rival)),'El rival Canvas no usa la placa');
      if(webgl){
        const motor=crearMotor3D(canvas);
        try{motor.dibujar(ctx,estado)}
        finally{motor.cerrar()}
      }
      return {rotulos:total,compactacion3D:true,canvas2D:true,renderWebGL:webgl};
    }''', webgl), flush=True)
    assert not errores, errores
    browser.close()
