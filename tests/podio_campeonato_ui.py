"""Pruebas de ceremonia con clasificación real construida por el motor.
No se incluyen puntos, resultados ni controles de prueba en el juego.
Requiere Vite y Playwright; CHROMIUM_PATH es opcional."""
import os
from playwright.sync_api import sync_playwright, expect
URL=os.environ.get('CAMILUS_TEST_URL','http://localhost:5173/camilus-grand-prix/')

def preparar(page,puesto,empate=False,cancelado=False):
    page.goto(URL,wait_until='networkidle')
    page.evaluate(r"""async ({puesto,empate,cancelado})=>{
      const raiz=new URL('src/',location.href).pathname;
      const mod=p=>import(raiz+p+'.ts');
      const {crearCampeonato,registrarGP,registrarAbandonoGP,clasificarCampeonato}=await mod('utilidades/campeonato/temporada');
      const {CONFIGURACION_INICIAL,aplicarConfiguracion}=await mod('constantes/configuracionPartida');
      const {obtenerEscenarioActivo}=await mod('escenarios/escenarioActivo');
      const {obtenerRivales}=await mod('motor/rivales/estadoRivales');
      const {obtenerEstadisticasCarrera,posicionSalidaJugador,lateralSalidaJugador,prepararCarrera,actualizarCompeticion}=await mod('motor/carrera/competicion');
      const base={...CONFIGURACION_INICIAL,equipo:1,nombrePiloto:'Junior',vueltas:1,graficos:'bajo',silencio:true};
      const calendario=['ambato','riobamba','yahuarcocha','quito'];
      let c=crearCampeonato(base,calendario);
      const ids=[4,2,7,...Array.from({length:20},(_,i)=>i+1).filter(n=>![3,4,2,7].includes(n))];
      for(let i=0;i<4;i++){
        aplicarConfiguracion({...base,circuito:calendario[i]});
        const e=obtenerEscenarioActivo(),estado={posicion:posicionSalidaJugador(),posicionLateral:lateralSalidaJugador(),velocidad:160,curvatura:0,inclinacion:0,marcha:5,fueraPista:false,frenando:false};
        prepararCarrera(estado);
        if(cancelado){c=registrarAbandonoGP(c,i,calendario[i],obtenerEstadisticasCarrera(estado));continue;}
        const rank=empate?(i%2?2:1):puesto;
        const orden=[...ids.slice(0,rank-1),3,...ids.slice(rank-1)];
        const rivales=obtenerRivales(estado);
        const meta=e.posicionMeta,fin=meta+e.longitud;
        estado.posicion=meta+2000;for(const r of rivales)r.posicion=meta+2000;
        actualizarCompeticion(estado,.2);
        estado.posicion=fin;
        const pos=orden.indexOf(3);
        for(const r of rivales){const j=orden.indexOf(r.id);r.posicion=j<pos?fin+(pos-j)*10000:fin-(j-pos)*5000;}
        actualizarCompeticion(estado,60);
        c=registrarGP(c,i,calendario[i],obtenerEstadisticasCarrera(estado));
      }
      if(c.resultados.length!==4)throw Error('Temporada incompleta');
      const f=clasificarCampeonato(c).pilotos.find(f=>f.piloto.id===3);
      if(!cancelado&&f.puesto!==(empate?1:puesto))throw Error('Puesto de prueba incorrecto: '+f.puesto);
      // Montaje de la misma pantalla de producción, solo dentro del navegador de prueba.
      const recursos=performance.getEntriesByType('resource').map(r=>r.name);
      const react=await import(recursos.find(r=>/\/react\.js\?/.test(r)));
      const dom=await import(recursos.find(r=>/\/react-dom_client\.js\?/.test(r)));
      const {default:Clasificacion}=await import(raiz+'componentes/campeonato/ClasificacionCampeonato.tsx');
      document.querySelector('#root').style.display='none';
      const el=document.createElement('div');el.id='prueba-podio';document.body.appendChild(el);
      (dom.createRoot??dom.default.createRoot)(el).render((react.createElement??react.default.createElement)(Clasificacion,{campeonato:c,onSiguiente:()=>{},onVolver:()=>{}}));
    }""",{"puesto":puesto,"empate":empate,"cancelado":cancelado})

def verificar(page,puesto,empate=False,cancelado=False,esperar=False,captura=None):
    errores=[]
    page.on('pageerror',lambda e:errores.append(str(e)))
    preparar(page,puesto,empate,cancelado)
    modal=page.locator('.dialogo-campeones')
    if puesto>3 or cancelado:
        expect(page.get_by_role('heading',name='Campeonato finalizado')).to_be_visible()
        expect(modal).to_have_count(0)
        assert not errores,errores
        print('OK sin ceremonia:', 'fechas canceladas' if cancelado else 'fuera del top 3',flush=True)
        return
    expect(modal).to_be_visible()
    expect(modal.locator('.premiacion-jugador')).to_have_attribute('data-puesto',str(1 if empate else puesto))
    expect(modal.locator('.premiacion-metal')).to_have_text(['2º · Plata','1º · Oro','3º · Bronce'])
    expect(modal.locator('.premiacion-jugador .premiacion-nombre').filter(has_text='Junior')).to_be_visible()
    if empate:
        expect(modal.locator('[data-puesto="1"] .premiacion-piloto')).to_have_count(2)
        expect(modal.locator('[data-puesto="2"] .premiacion-piloto')).to_have_count(0)
    assert modal.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    assert modal.locator('.premiacion-personajes').evaluate("e=>e.width>0&&e.height>0&&!!e.getContext('2d')")
    if esperar:
        expect(modal).to_have_attribute('data-fase','champan',timeout=9500)
        expect(modal.get_by_text('¡Champán para celebrar!')).to_be_visible()
        assert modal.locator('.premiacion-pirotecnia').evaluate("""e=>{let d=e.getContext('2d').getImageData(0,0,e.width,e.height).data;return d.some((x,i)=>i%4===3&&x>0)}""")
        if captura:page.screenshot(path=captura)
        expect(modal).to_have_count(0,timeout=10000)
    else:
        expect(modal.get_by_role('button',name='Ver clasificación final')).to_be_visible()
        modal.get_by_role('button',name='Ver clasificación final').click()
        expect(modal).to_have_count(0)
    expect(page.get_by_role('heading',name='Campeonato finalizado')).to_be_visible()
    expect(page.locator('[data-tabla="pilotos"] tbody tr')).to_have_count(20)
    expect(page.locator('[data-tabla="constructores"] tbody tr')).to_have_count(10)
    assert not errores,errores
    print('OK',page.viewport_size, 'medalla',puesto,'empate',empate,'· clasificación accesible',flush=True)

if __name__=='__main__':
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl'])
        for puesto,w,h,movil,empate,cancelado,esperar in [
            (1,1200,850,False,False,False,True),
            (2,390,844,True,False,False,True),
            (3,844,390,True,False,False,False),
            (4,390,844,True,False,False,False),
            (1,320,568,True,True,False,False),
            (1,390,844,True,False,True,False),
        ]:
            page=b.new_page(viewport={'width':w,'height':h},is_mobile=movil,has_touch=movil,device_scale_factor=1)
            prefijo=os.environ.get('CAMILUS_TEST_CAPTURAS')
            captura=f'{prefijo}/campeonato-{w}.png' if prefijo and esperar else None
            verificar(page,puesto,empate,cancelado,esperar,captura)
            page.close()
        b.close()
