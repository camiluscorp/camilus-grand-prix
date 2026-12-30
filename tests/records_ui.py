"""Prueba real de UI y cola local sin configuración de Firebase. Playwright opcional."""
import os
from playwright.sync_api import sync_playwright, expect
url=os.getenv('CAMILUS_TEST_URL','http://localhost:5173/camilus-grand-prix/')
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--single-process'])
    page=browser.new_page(viewport={'width':1280,'height':900})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url)
    page.get_by_role('button',name='Récords en línea').click()
    expect(page.get_by_role('heading',name='Récords',exact=True)).to_be_visible()
    expect(page.get_by_text('Firebase pendiente de configuración')).to_be_visible()
    expect(page.locator('#records-circuito option')).to_have_count(8)
    page.select_option('#records-circuito','quito')
    page.get_by_role('button',name='Campeonatos',exact=True).click()
    page.get_by_role('button',name='Mis podios').click()
    expect(page.get_by_role('heading',name='Mis campeonatos en el podio')).to_be_visible()
    page.get_by_role('button',name='Volver al menú').click()
    page.get_by_role('button',name='Continuar').click()
    page.locator('#nombre-piloto').fill('Junior')
    page.get_by_role('button',name='Récords',exact=True).click()
    page.get_by_role('button',name='Volver al menú').click()
    expect(page.locator('#nombre-piloto')).to_have_value('Junior')
    # Se registra un resultado pendiente real a través del dato extraído del motor.
    page.evaluate("""async ()=>{
      const mod=p=>import(new URL('src/'+p+'.ts',location.href).pathname);
      const {aplicarConfiguracion,CONFIGURACION_INICIAL}=await mod('constantes/configuracionPartida');
      const {obtenerEscenarioActivo}=await mod('escenarios/escenarioActivo');
      const {obtenerEstadisticasCarrera,posicionSalidaJugador,lateralSalidaJugador,prepararCarrera,actualizarCompeticion}=await mod('motor/carrera/competicion');
      const {extraerVuelta}=await mod('servicios/records/modelos');
      const {encolarRecord}=await mod('servicios/records/cola');
      aplicarConfiguracion({...CONFIGURACION_INICIAL,circuito:'ambato',vueltas:1,nombrePiloto:'Junior'});
      const e=obtenerEscenarioActivo(),s={posicion:posicionSalidaJugador(),posicionLateral:lateralSalidaJugador(),velocidad:160,curvatura:0,inclinacion:0,marcha:5,fueraPista:false,frenando:false};
      prepararCarrera(s);s.posicion=e.posicionMeta+2000;actualizarCompeticion(s,.2);s.posicion=e.posicionMeta+e.longitud;actualizarCompeticion(s,60);
      const dato=extraerVuelta(obtenerEstadisticasCarrera(s),'ambato','simple');
      if(!dato)throw Error('Sin récord');
      encolarRecord({tipo:'vuelta',dato});
    }""")
    page.get_by_role('button',name='Récords',exact=True).click()
    expect(page.get_by_text('1 resultado pendiente de sincronización')).to_be_visible()
    page.reload()
    page.get_by_role('button',name='Récords en línea').click()
    expect(page.get_by_text('1 resultado pendiente de sincronización')).to_be_visible()
    for width in [320,390,768,1280]:
        page.set_viewport_size({'width':width,'height':844})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
    assert not errors,errors
    print('OK: menú, los ocho circuitos, pestañas, preservación del formulario, cola persistente, Firebase sin configurar y diseño responsive.')
    browser.close()
