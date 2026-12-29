# Requiere Vite en ejecución y Playwright para Python con Chromium.
# La prueba usa contactos táctiles REALES del protocolo de emulación CDP,
# no dos llamadas click() ni eventos artificiales sin relación entre dedos.
from playwright.sync_api import sync_playwright, expect
import os

url=os.environ.get('CAMILUS_TEST_URL','http://localhost:5173/camilus-grand-prix/')
exe=os.environ.get('CHROMIUM_PATH')

def preparar(page,circuito):
    page.goto(url,wait_until='networkidle')
    page.get_by_role('button',name='Continuar').click()
    page.get_by_label('Nombre o apodo').fill('Junior')
    page.get_by_role('button',name='Continuar').click()
    page.locator('.seleccion-equipo').filter(has_text='Chimborazo GP').click()
    page.get_by_role('button',name='Continuar').click()
    page.locator('.seleccion-circuito').filter(has_text=circuito).click()
    page.get_by_role('button',name='Continuar').click()
    if circuito=='Riobamba Street GP':
        page.get_by_role('button',name='Principiante',exact=True).click()
    page.get_by_role('button',name='Baja',exact=True).click()
    page.get_by_label('Silenciar sonido').check()
    page.get_by_role('button',name='Preparar carrera').click()
    page.locator('.hud-dialogo-carrera').get_by_role('button',name='Iniciar').click()
    expect(page.locator('.hud-dialogo-carrera')).to_have_count(0)
    # Comprobar que no se pierde el foco ni hay desplazamiento durante el toque.
    page.evaluate('window.scrollTo(0,0)')

def contacto(locator,ident):
    q=locator.bounding_box()
    assert q is not None
    return {'x':q['x']+q['width']/2,'y':q['y']+q['height']/2,'id':ident}

def toque(cdp,tipo,puntos):
    cdp.send('Input.dispatchTouchEvent',{'type':tipo,'touchPoints':puntos})

def probar_reparacion(page,circuito):
    preparar(page,circuito)
    accel=page.locator('.pedal-acelerar')
    direccion=page.locator('.pedal-derecha')
    reparar=page.locator('.accion-reparar')
    medidor=page.locator('.hud-barra-integridad')
    comodines=page.locator('.hud-reparacion .hud-disponibles')
    expect(comodines).to_have_text('3/3')
    cdp=page.context.new_cdp_session(page)
    a=contacto(accel,0)
    d=contacto(direccion,1)
    try:
        toque(cdp,'touchStart',[a])
        expect(accel).to_have_attribute('aria-pressed','true')
        toque(cdp,'touchStart',[a,d])
        expect(direccion).to_have_attribute('aria-pressed','true')
        # Conducir contra el límite de la pista para producir daños reales.
        page.wait_for_function('Number(document.querySelector(".hud-barra-integridad").getAttribute("aria-valuenow"))<100',timeout=35000)
        toque(cdp,'touchEnd',[d])
        expect(direccion).to_have_attribute('aria-pressed','false')
        expect(accel).to_have_attribute('aria-pressed','true')
        expect(reparar).to_be_enabled()
        antes=int(medidor.get_attribute('aria-valuenow'))
        r=contacto(reparar,2)
        # El segundo dedo toca Reparar; NO se levanta el del acelerador.
        toque(cdp,'touchStart',[a,r])
        expect(comodines).to_have_text('2/3')
        assert int(medidor.get_attribute('aria-valuenow'))>antes
        expect(accel).to_have_attribute('aria-pressed','true')
        # Mantener el segundo dedo durante más de un segundo descarta
        # una deduplicación que solo funcionaría con toques rápidos.
        page.wait_for_timeout(1100)
        toque(cdp,'touchEnd',[r])
        expect(comodines).to_have_text('2/3')
        expect(accel).to_have_attribute('aria-pressed','true')
        assert page.evaluate('scrollY')==0
        assert not page.locator('.hud-dialogo-carrera').count()
    finally:
        toque(cdp,'touchEnd',[])
    expect(accel).to_have_attribute('aria-pressed','false')
    print('Reparación con acelerador mantenido:',antes,'→',medidor.get_attribute('aria-valuenow'),'; un comodín usado',flush=True)

def probar_pits(page):
    preparar(page,'Ambato Oval GP')
    accel=page.locator('.pedal-acelerar')
    pits=page.locator('.accion-pits')
    cdp=page.context.new_cdp_session(page)
    a=contacto(accel,0)
    try:
        toque(cdp,'touchStart',[a])
        expect(accel).to_have_attribute('aria-pressed','true')
        expect(pits).to_be_enabled()
        # Solicitar y cancelar con un segundo dedo. El botón permanece
        # habilitado, por lo que un click duplicado invertiría su estado.
        r=contacto(pits,1)
        toque(cdp,'touchStart',[a,r])
        expect(pits).to_contain_text('Cancelar')
        toque(cdp,'touchEnd',[r])
        expect(pits).to_contain_text('Cancelar')
        expect(accel).to_have_attribute('aria-pressed','true')
        r=contacto(pits,2)
        toque(cdp,'touchStart',[a,r])
        expect(pits).not_to_contain_text('Cancelar')
        toque(cdp,'touchEnd',[r])
        expect(pits).not_to_contain_text('Cancelar')
        expect(accel).to_have_attribute('aria-pressed','true')
    finally:
        toque(cdp,'touchEnd',[])
    expect(accel).to_have_attribute('aria-pressed','false')
    # Toque primario: comprobar que el click de compatibilidad no cancela.
    r=contacto(pits,3)
    toque(cdp,'touchStart',[r])
    expect(pits).to_contain_text('Cancelar')
    toque(cdp,'touchEnd',[])
    expect(pits).to_contain_text('Cancelar')
    page.wait_for_timeout(300)
    expect(pits).to_contain_text('Cancelar')
    # Un click convencional debe funcionar después de un toque.
    pits.click()
    expect(pits).not_to_contain_text('Cancelar')
    pits.press('Enter')
    expect(pits).to_contain_text('Cancelar')
    pits.press('Enter')
    expect(pits).not_to_contain_text('Cancelar')
    print('Pits: segundo dedo, toque único, ratón y teclado verificados.',flush=True)

with sync_playwright() as p:
    b=p.chromium.launch(executable_path=exe,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl'])
    for w,h,prueba in [(844,390,probar_reparacion),(390,844,probar_reparacion),(844,390,probar_pits)]:
        page=b.new_page(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=1)
        errores=[]
        page.on('pageerror',lambda e:errores.append(str(e)))
        if prueba==probar_reparacion: prueba(page,'Riobamba Street GP')
        else: prueba(page)
        assert not errores,errores
        print(f'Pantalla {w}×{h}: OK',flush=True)
        page.close()
    b.close()
