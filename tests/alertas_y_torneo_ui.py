# Requiere Vite y Playwright. Inyecta daños y meta solo en el navegador
# de prueba; la reparación, controles y navegación son los reales del juego.
from playwright.sync_api import sync_playwright, expect
import os

URL=os.environ.get('CAMILUS_TEST_URL','http://localhost:5173/camilus-grand-prix/')
def puente(route):
    response=route.fetch()
    js=response.text()
    marca='prepararCarrera(estado);'
    assert marca in js
    js=js.replace(marca,marca+'\n globalThis.__estadoPrueba=estado; if(globalThis.__metaPrueba){const f=globalThis.__metaPrueba;delete globalThis.__metaPrueba;return f(estado);}',1)
    route.fulfill(response=response,body=js)

def iniciar_menu(page,campeonato=False,circuito=None):
    page.goto(URL,wait_until='networkidle')
    if campeonato: page.locator('.seleccion-modo').filter(has_text='Campeonato').click()
    page.get_by_role('button',name='Continuar',exact=True).click()
    page.get_by_label('Nombre o apodo').fill('Junior')
    page.get_by_role('button',name='Continuar',exact=True).click()
    page.locator('.seleccion-equipo').filter(has_text='Chimborazo GP').click()
    page.get_by_role('button',name='Continuar',exact=True).click()
    if not campeonato: page.locator('.seleccion-circuito').filter(has_text=circuito).click()
    page.get_by_role('button',name='Continuar',exact=True).click()
    page.get_by_role('button',name='Baja',exact=True).click()
    page.get_by_label('Silenciar sonido').check()
    page.get_by_role('button',name='Iniciar campeonato' if campeonato else 'Preparar carrera',exact=True).click()

def comenzar(page):
    page.evaluate("""async()=>{const {CARRERA}=await import(new URL('src/constantes/carrera.ts',location.href).pathname);CARRERA.segundosSalida=.15;}""")
    page.locator('.hud-dialogo-carrera').get_by_role('button',name='Iniciar',exact=True).click()
    page.wait_for_function('!!globalThis.__estadoPrueba && !document.querySelector(".hud-dialogo-carrera")')
    page.wait_for_timeout(300)

def danar(page,n):
    page.evaluate("""async n=>{const {aplicarImpactoUrbano,repararMonoplaza}=await import(new URL('src/motor/colisiones/impactos.ts',location.href).pathname);const e=globalThis.__estadoPrueba;repararMonoplaza(e,100);aplicarImpactoUrbano(e,n,1);}""",n)
    expect(page.get_by_role('progressbar',name='Integridad del monoplaza')).to_have_attribute('aria-valuenow',str(100-n))

def centro(locator):
    q=locator.bounding_box()
    assert q
    return q['x']+q['width']/2,q['y']+q['height']/2

def reparar_secreto(page,movil,oficial):
    comenzar(page)
    danar(page,50)
    expect(page.locator('.alerta-reparacion')).to_have_count(0)
    danar(page,51)
    expect(page.locator('.alerta-reparacion')).to_contain_text('Ingresa a pits' if oficial else 'Repara el monoplaza')
    if not oficial:
        for i in range(3):
            danar(page,60)
            page.locator('.accion-reparar' if movil else '.hud-boton-reparar').click()
            expect(page.locator('.hud-reparacion .hud-disponibles')).to_have_text(f'{2-i}/3')
        danar(page,80)
        expect(page.locator('.alerta-reparacion')).to_contain_text('Sin comodines')
    else:
        danar(page,80)
        expect(page.locator('.hud-pits .hud-disponibles')).to_have_text('0 paradas')
    x,y=centro(page.locator('.hud-mapa-interactivo'))
    medidor=page.get_by_role('progressbar',name='Integridad del monoplaza')
    pulsar=lambda:page.touchscreen.tap(x,y) if movil else page.mouse.click(x,y)
    for _ in range(4): pulsar()
    expect(medidor).to_have_attribute('aria-valuenow','20')
    page.wait_for_timeout(900)
    pulsar()
    expect(medidor).to_have_attribute('aria-valuenow','20')
    for _ in range(4): pulsar()
    expect(medidor).to_have_attribute('aria-valuenow','100')
    expect(page.locator('.aviso-restauracion')).to_be_visible()
    expect(page.locator('.alerta-reparacion')).to_have_count(0)
    if oficial: expect(page.locator('.hud-pits .hud-disponibles')).to_have_text('0 paradas')
    else: expect(page.locator('.hud-reparacion .hud-disponibles')).to_have_text('0/3')
    print('Integridad, alerta y secreto OK', 'móvil' if movil else 'PC', 'oficial' if oficial else 'callejero',flush=True)

def meta(page,dsq=False):
    page.evaluate("""async dsq=>{const base=new URL('src/',location.href).pathname;const {CARRERA}=await import(base+'constantes/carrera.ts');const {obtenerEscenarioActivo}=await import(base+'escenarios/escenarioActivo.ts');const {obtenerRivales}=await import(base+'motor/rivales/estadoRivales.ts');const {actualizarCompeticion,descalificarCompeticion}=await import(base+'motor/carrera/competicion.ts');CARRERA.segundosDesaceleracion=2;globalThis.__metaPrueba=e=>{if(dsq)descalificarCompeticion(e);else{const c=obtenerEscenarioActivo();const m=c.posicionMeta+c.longitud*CARRERA.vueltas;const r=obtenerRivales(e);e.posicion=m;for(const v of r)v.posicion=m-1000-v.id*100;actualizarCompeticion(e,80);}return true;};}""",dsq)

def probar_torneo(page):
    iniciar_menu(page,True)
    comenzar(page)
    meta(page)
    expect(page.locator('.dialogo-podio')).to_be_visible(timeout=15000)
    page.get_by_role('button',name='Ver resultados').click()
    expect(page.get_by_role('heading',name='Clasificación del campeonato')).to_be_visible()
    expect(page.locator('[data-tabla="pilotos"] tr[data-id="3"] .campeonato-puntos-total')).to_have_text('25')
    page.get_by_role('button',name='Siguiente GP').click()
    expect(page.locator('.campeonato-etiqueta-carrera')).to_have_text('GP 2/4')
    comenzar(page)
    page.get_by_role('button',name='Abrir menú de carrera').click()
    page.once('dialog',lambda d:d.dismiss())
    page.get_by_role('button',name='Salir al calendario de circuitos').click()
    expect(page.locator('.dialogo-gp[open]')).to_be_visible()
    page.once('dialog',lambda d:d.accept())
    page.get_by_role('button',name='Salir al calendario de circuitos').click()
    expect(page.get_by_role('heading',name='Calendario de circuitos')).to_be_visible()
    expect(page.locator('.calendario-estado-gp').nth(0)).to_contain_text('P1')
    expect(page.locator('.calendario-estado-gp').nth(1)).to_contain_text('DNF')
    expect(page.locator('.calendario-metricas .campeonato-metrica').first).to_contain_text('25')
    page.get_by_role('button',name='Ver clasificación',exact=True).click()
    expect(page.locator('[data-tabla="pilotos"] tr[data-id="3"] .campeonato-puntos-total')).to_have_text('25')
    page.get_by_role('button',name='Ver circuitos').click()
    page.once('dialog',lambda d:d.dismiss())
    page.get_by_role('button',name='Finalizar torneo').click()
    expect(page.get_by_role('heading',name='Calendario de circuitos')).to_be_visible()
    page.get_by_role('button',name='Siguiente GP').click()
    expect(page.locator('.campeonato-etiqueta-carrera')).to_have_text('GP 3/4')
    comenzar(page)
    meta(page,True)
    expect(page.get_by_role('heading',name='Calendario de circuitos')).to_be_visible()
    expect(page.locator('.calendario-estado-gp').nth(2)).to_contain_text('DSQ')
    expect(page.locator('.calendario-estado-gp').nth(3)).to_contain_text('Siguiente GP')
    page.once('dialog',lambda d:d.accept())
    page.get_by_role('button',name='Finalizar torneo').click()
    expect(page.get_by_role('heading',name='Elige tu modo de juego')).to_be_visible()
    print('Torneo: puntos conservados, DNF, DSQ, confirmar y cancelar fin de torneo OK',flush=True)

if __name__=='__main__':
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl'])
        for movil,oficial in [(False,False),(True,True),(True,False),(False,True)]:
            page=b.new_page(viewport={'width':390 if movil else 1200,'height':844 if movil else 850},is_mobile=movil,has_touch=movil,device_scale_factor=1)
            errores=[]
            page.on('pageerror',lambda e:errores.append(str(e)))
            page.route('**/src/motor/actualizacion.ts*',puente)
            iniciar_menu(page,circuito='Ambato Oval GP' if oficial else 'Riobamba Street GP')
            reparar_secreto(page,movil,oficial)
            if movil:
                meta(page)
                expect(page.locator('.aviso-meta')).to_be_visible()
                a=centro(page.locator('.aviso-meta'));v=centro(page.locator('.vista-pista'))
                assert abs(a[0]-v[0])<3 and abs(a[1]-v[1])<3,(a,v)
                print('Aviso de meta centrado en móvil',flush=True)
            assert not errores,errores
            page.close()
        page=b.new_page(viewport={'width':1200,'height':850})
        page.route('**/src/motor/actualizacion.ts*',puente)
        probar_torneo(page)
        b.close()
