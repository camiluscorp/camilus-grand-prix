# Requiere Vite en ejecución y Playwright para Python.
# Los resultados se producen con el cronómetro y clasificación del motor real.
# SOLO en el navegador de prueba, se acorta la espera y se controlan las
# posiciones de meta para completar los cuatro GP sin horas de conducción.
from playwright.sync_api import sync_playwright, expect
from pathlib import Path
import os
import re
url=os.environ.get('CAMILUS_TEST_URL','http://localhost:5173/camilus-grand-prix/')
out=Path(os.environ['CAMILUS_TEST_CAPTURAS']) if os.environ.get('CAMILUS_TEST_CAPTURAS') else None
if out: out.mkdir(parents=True,exist_ok=True)
oficiales={'ambato','riobambaUrbano','yahuarcocha'}

def puente_prueba(route):
    respuesta=route.fetch()
    js=respuesta.text()
    marca='prepararCarrera(estado);'
    assert marca in js, 'No se encontró la entrada al motor de competición'
    # Intercepción exclusiva de Playwright. No se modifica un archivo del juego.
    js=js.replace(marca, marca+'\nif (globalThis.__camilusPruebaMeta) {const probar=globalThis.__camilusPruebaMeta;delete globalThis.__camilusPruebaMeta;return probar(estado);}',1)
    route.fulfill(response=respuesta,body=js)

def preparar_meta(page,dsq,companero_segundo=True):
    page.evaluate('''async ({dsq,companeroSegundo})=>{
      const raiz=new URL('src/',location.href).pathname;
      const {CARRERA}=await import(raiz+'constantes/carrera.ts');
      const {obtenerEscenarioActivo}=await import(raiz+'escenarios/escenarioActivo.ts');
      const {obtenerRivales}=await import(raiz+'motor/rivales/estadoRivales.ts');
      const {actualizarCompeticion,descalificarCompeticion}=await import(raiz+'motor/carrera/competicion.ts');
      const {cerrarObstaculos}=await import(raiz+'motor/obstaculos/estadoObstaculos.ts');
      CARRERA.segundosSalida=.12; CARRERA.segundosDesaceleracion=.15;
      globalThis.__camilusPruebaMeta=(estado)=>{
        const e=obtenerEscenarioActivo(),meta=e.posicionMeta,fin=meta+e.longitud*CARRERA.vueltas;
        const rivales=obtenerRivales(estado);
        const companero=rivales.find(r=>r.equipoId===CARRERA.jugador.equipoId);
        const ids=[companero.id,...rivales.filter(r=>r.id!==companero.id).map(r=>r.id)];
        if(!dsq&&!companeroSegundo)[ids[0],ids[1]]=[ids[1],ids[0]];
        estado.posicion=meta+2000;
        for(const r of rivales) r.posicion=meta+2000;
        actualizarCompeticion(estado,.2);
        if(dsq){
          for(const r of rivales)r.posicion=fin-(ids.indexOf(r.id)+1)*4000;
          actualizarCompeticion(estado,80);
          descalificarCompeticion(estado);
        }else{
          estado.posicion=fin;
          for(const r of rivales) r.posicion=fin-(ids.indexOf(r.id)+1)*4000;
          actualizarCompeticion(estado,80);
        }
        cerrarObstaculos(estado);
        return true;
      };
    }''',{'dsq':dsq,'companeroSegundo':companero_segundo})

def captura(page,n):
    if out: page.screenshot(path=str(out/n),full_page=True,animations='disabled',style='.seleccion-navegacion {position:static !important;}')

def sin_desbordamiento(page):
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),page.viewport_size

def probar(page,movil):
    errores=[]
    page.on('pageerror',lambda e:errores.append(str(e)))
    page.route('**/src/motor/actualizacion.ts*',puente_prueba)
    page.goto(url,wait_until='networkidle')
    expect(page.get_by_role('heading',name='Elige tu modo de juego')).to_be_visible()
    expect(page.locator('.seleccion-modo').first).to_have_attribute('aria-pressed','true')
    page.locator('.seleccion-modo').filter(has_text='Campeonato').click()
    sin_desbordamiento(page)
    captura(page,('movil' if movil else 'pc')+'-modos.png')
    page.get_by_role('button',name='Puntuación',exact=True).click()
    expect(page.locator('.campeonato-puntos-grid strong')).to_have_text(['25','18','15','12','10','8','6','4','2','1'])
    page.get_by_role('button',name='Cerrar ventana').click()
    page.get_by_role('button',name='Continuar',exact=True).click()
    page.get_by_label('Nombre o apodo').fill('Junior')
    page.get_by_role('button',name='Continuar',exact=True).click()
    page.locator('.seleccion-equipo').filter(has_text='Chimborazo GP').click()
    page.get_by_role('button',name='Continuar',exact=True).click()
    tarjetas=page.locator('.calendario-gp-tarjeta')
    expect(tarjetas).to_have_count(4)
    expect(page.get_by_role('button',name='1 vuelta',exact=True)).to_have_attribute('aria-pressed','true')
    def ids(): return [t.get_attribute('data-circuito') for t in tarjetas.all()]
    primero=ids(); assert len(set(primero))==4
    for _ in range(25):
        page.get_by_role('button',name='Sortear de nuevo').click()
        calendario=ids()
        assert len(set(calendario))==4
        if calendario!=primero and set(calendario)&oficiales and set(calendario)-oficiales: break
    assert set(calendario)&oficiales and set(calendario)-oficiales
    nombres=tarjetas.locator('h2').all_inner_texts()
    dsq_indice=next(i for i,id in enumerate(calendario) if id not in oficiales)
    page.get_by_role('button',name='2 vueltas',exact=True).click()
    expect(page.get_by_role('button',name='2 vueltas',exact=True)).to_have_attribute('aria-pressed','true')
    page.get_by_role('button',name='1 vuelta',exact=True).click()
    sin_desbordamiento(page)
    captura(page,('movil' if movil else 'pc')+'-calendario.png')
    page.get_by_role('button',name='Continuar',exact=True).click()
    expect(page.get_by_role('heading',name='Configura el campeonato')).to_be_visible()
    expect(page.locator('.resumen-calendario strong')).to_have_text(nombres)
    page.get_by_role('button',name='Atrás').click()
    assert ids()==calendario
    page.get_by_role('button',name='Continuar',exact=True).click()
    page.get_by_role('button',name='Baja',exact=True).click()
    page.get_by_label('Silenciar sonido').check()
    page.get_by_role('button',name='Iniciar campeonato',exact=True).click()
    total_j=total_e=0
    for i,(id,nombre) in enumerate(zip(calendario,nombres)):
        expect(page.locator('.titulo-circuito h2')).to_contain_text(nombre)
        expect(page.locator('.campeonato-etiqueta-carrera')).to_have_text(f'GP {i+1}/4')
        expect(page.locator('.titulo-circuito p')).to_contain_text('1 vuelta')
        expect(page.locator('.clasificacion-scroll tbody tr')).to_have_count(20)
        expect(page.locator('.clasificacion-scroll tbody tr').last).to_contain_text('Junior')
        expect(page.get_by_role('progressbar',name='Integridad del monoplaza')).to_have_attribute('aria-valuenow','100')
        if id in oficiales:
            expect(page.locator('.hud-panel').get_by_label('Pits',exact=True)).to_be_visible()
            expect(page.locator('.hud-panel').get_by_label('Comodines de reparación')).to_have_count(0)
        else: expect(page.locator('.hud-reparacion .hud-disponibles')).to_have_text('3/3')
        sin_desbordamiento(page)
        if i==0:
            page.get_by_role('button',name='Abrir menú de carrera').click()
            expect(page.locator('.audio-menu-gp').get_by_role('button',name='Activar sonido')).to_be_visible()
            page.get_by_role('button',name='Cerrar menú').click()
        dsq=i==dsq_indice
        preparar_meta(page,dsq,companero_segundo=not movil)
        page.locator('.hud-dialogo-carrera').get_by_role('button',name='Iniciar',exact=True).click()
        if not dsq:
            expect(page.locator('.dialogo-podio')).to_be_visible(timeout=20000)
            page.get_by_role('button',name='Ver resultados').click()
        if dsq:
            expect(page.get_by_role('heading',name='Calendario de circuitos')).to_be_visible(timeout=20000)
            expect(page.locator('.calendario-gp-dnf')).to_contain_text('DSQ')
            page.get_by_role('button',name='Ver clasificación final' if i==3 else 'Ver clasificación',exact=True).click()
        if i==3:
            ceremonia=page.locator('.dialogo-campeones')
            expect(ceremonia).to_be_visible(timeout=20000)
            expect(ceremonia.locator('.premiacion-jugador')).to_have_attribute('data-puesto','1' if movil else '2')
            ceremonia.get_by_role('button',name='Ver clasificación final').click()
            expect(ceremonia).to_have_count(0)
        else:
            expect(page.locator('.dialogo-campeones')).to_have_count(0)
        titulo='Campeonato finalizado' if i==3 else 'Clasificación del campeonato'
        expect(page.get_by_role('heading',name=titulo)).to_be_visible(timeout=20000)
        expect(page.locator('.gp-completado')).to_have_count(i+1)
        expect(page.locator('[data-tabla="pilotos"] tbody tr')).to_have_count(20)
        expect(page.locator('[data-tabla="constructores"] tbody tr')).to_have_count(10)
        total_j+=0 if dsq else 25
        total_e+=25 if dsq else (40 if movil else 43)
        expect(page.locator('[data-tabla="pilotos"] tr[data-id="3"] .campeonato-puntos-total')).to_have_text(str(total_j))
        if movil:
            expect(page.locator('[data-tabla="pilotos"]')).to_be_visible()
            expect(page.locator('[data-tabla="constructores"]')).not_to_be_visible()
            page.get_by_role('button',name='Constructores',exact=True).click()
            expect(page.locator('[data-tabla="constructores"]')).to_be_visible()
        expect(page.locator('[data-tabla="constructores"] tr[data-equipo="chimborazo"] .campeonato-puntos-total')).to_have_text(str(total_e))
        # Las sumas por escudería siempre coinciden con la parrilla real.
        assert sum(int(n) for n in page.locator('[data-tabla="pilotos"] .campeonato-puntos-total').all_text_contents())==101*(i+1)
        assert sum(int(n) for n in page.locator('[data-tabla="constructores"] .campeonato-puntos-total').all_text_contents())==101*(i+1)
        page.get_by_role('button',name='Resultado del GP',exact=True).click()
        expect(page.locator('.resultado-gp-scroll tbody tr')).to_have_count(20)
        if dsq: expect(page.locator('.resultado-gp-scroll .campeonato-fila-jugador td').first).to_have_text('DSQ')
        page.get_by_role('button',name='Cerrar ventana').click()
        sin_desbordamiento(page)
        if i in (1,3): captura(page,('movil' if movil else 'pc')+f'-gp{i+1}.png')
        if i<3: page.get_by_role('button',name='Siguiente GP').click()
    expect(page.locator('.campeonato-campeones h2')).to_have_text(['Junior' if movil else 'Tomás Ledesma','Chimborazo GP'])
    expect(page.locator('.campeonato-campeones strong')).to_have_text(['75 pts','145 pts'] if movil else ['79 pts','154 pts'])
    expect(page.locator('.dialogo-campeones')).to_have_count(0)
    expect(page.get_by_role('button',name='Siguiente GP')).to_have_count(0)
    page.get_by_role('button',name='Volver al menú').click()
    expect(page.get_by_role('heading',name='Elige tu modo de juego')).to_be_visible()
    page.locator('.seleccion-modo').filter(has_text='Carrera simple').click()
    page.get_by_role('button',name='Continuar',exact=True).click()
    expect(page.get_by_label('Nombre o apodo')).to_have_value('Junior')
    page.locator('.seleccion-pasos').get_by_role('button',name='Circuito').click()
    expect(page.locator('.seleccion-circuito')).to_have_count(8)
    page.locator('.seleccion-circuito').filter(has_text='Ambato Oval GP').click()
    page.get_by_role('button',name='Continuar',exact=True).click()
    page.get_by_role('button',name='1',exact=True).click()
    page.get_by_role('button',name='Preparar carrera').click()
    expect(page.locator('.campeonato-etiqueta-carrera')).to_have_count(0)
    # La salida rápida conserva también la configuración de audio en vivo.
    page.get_by_role('button',name='Abrir menú de carrera').click()
    page.locator('.audio-menu-gp').get_by_role('button',name='Activar sonido').click()
    page.locator('.audio-menu-gp input').fill('37')
    page.locator('.audio-menu-gp').get_by_role('button',name='Silenciar sonido').click()
    page.get_by_role('button',name='Cerrar menú').click()
    confirmaciones=[]
    def confirmacion(d):
        confirmaciones.append(d.message)
        d.dismiss()
    page.on('dialog',confirmacion)
    preparar_meta(page,False)
    page.locator('.hud-dialogo-carrera').get_by_role('button',name='Iniciar',exact=True).click()
    expect(page.locator('.dialogo-podio')).to_be_visible(timeout=20000)
    page.get_by_role('button',name='Ver resultados').click()
    expect(page.locator('.pantalla-carrera')).to_be_visible()
    expect(page.locator('.hud-dialogo-carrera').get_by_role('button',name='Elegir circuito')).to_be_visible()
    page.locator('.hud-dialogo-carrera').get_by_role('button',name='Elegir circuito').click()
    expect(page.get_by_role('heading',name='Elige tu circuito')).to_be_visible()
    expect(page.locator('.seleccion-titulo')).to_contain_text('Junior')
    expect(page.locator('.seleccion-titulo')).to_contain_text('Chimborazo GP')
    expect(page.locator('.seleccion-titulo')).to_contain_text('Carrera simple')
    expect(page.locator('.seleccion-circuito')).to_have_count(8)
    expect(page.locator('.seleccion-circuito').filter(has_text='Ambato Oval GP')).to_have_attribute('aria-pressed','true')
    expect(page.locator('.seleccion-pasos [aria-current="step"]')).to_contain_text('Circuito')
    sin_desbordamiento(page)
    captura(page,('movil' if movil else 'pc')+'-retorno-pistas.png')
    page.locator('.seleccion-circuito').filter(has_text='Riobamba Street GP').click()
    page.get_by_role('button',name='Continuar',exact=True).click()
    expect(page.locator('.seleccion-resumen')).to_contain_text('Junior')
    expect(page.locator('.seleccion-resumen')).to_contain_text('Chimborazo GP')
    expect(page.get_by_role('button',name='1',exact=True)).to_have_attribute('aria-pressed','true')
    expect(page.get_by_role('button',name='Baja',exact=True)).to_have_attribute('aria-pressed','true')
    expect(page.locator('#volumen-seleccion')).to_have_value('37')
    expect(page.get_by_label('Silenciar sonido')).to_be_checked()
    page.get_by_role('button',name='Preparar carrera').click()
    expect(page.locator('.titulo-circuito h2')).to_contain_text('Riobamba Street GP')
    expect(page.locator('.clasificacion-scroll tbody tr').last).to_contain_text('Junior')
    expect(page.locator('.hud-reparacion .hud-disponibles')).to_have_text('3/3')
    # También se conserva el reinicio voluntario del mismo circuito y el acceso
    # directo al catálogo tras una descalificación (sin podio).
    for intento in range(2):
        preparar_meta(page,True)
        page.locator('.hud-dialogo-carrera').get_by_role('button',name='Iniciar',exact=True).click()
        expect(page.locator('.hud-dialogo-carrera h2')).to_contain_text('DESCALIFICADO')
        expect(page.locator('.dialogo-podio')).to_have_count(0)
        if intento==0:
            if movil: page.locator('.barra-movil').get_by_role('button',name='Reiniciar carrera',exact=True).click()
            else: page.get_by_role('button',name='Reiniciar',exact=True).click()
            expect(page.locator('.hud-dialogo-carrera').get_by_role('button',name='Iniciar',exact=True)).to_be_visible()
            expect(page.locator('.titulo-circuito h2')).to_contain_text('Riobamba Street GP')
    if movil:
        page.locator('.barra-movil').get_by_role('button',name='Elegir circuito',exact=True).click()
    else:
        page.get_by_role('button',name='Abrir menú de carrera').click()
        page.locator('.dialogo-gp[open]').get_by_role('button',name='Elegir circuito',exact=True).click()
    expect(page.get_by_role('heading',name='Elige tu circuito')).to_be_visible()
    expect(page.locator('.seleccion-circuito').filter(has_text='Riobamba Street GP')).to_have_attribute('aria-pressed','true')
    assert not confirmaciones,confirmaciones
    page.get_by_role('button',name='Cambiar modo').click()
    expect(page.get_by_role('heading',name='Elige tu modo de juego')).to_be_visible()
    expect(page.locator('.seleccion-modo').filter(has_text='Carrera simple')).to_have_attribute('aria-pressed','true')
    page.locator('.seleccion-modo').filter(has_text='Campeonato').click()
    page.get_by_role('button',name='Continuar',exact=True).click()
    expect(page.get_by_role('heading',name='Tu calendario de campeonato')).to_be_visible()
    expect(page.locator('.calendario-gp-tarjeta')).to_have_count(4)
    expect(page.locator('.calendario-datos')).to_contain_text('Junior')
    expect(page.locator('.calendario-datos')).to_contain_text('Chimborazo GP')
    assert not errores,errores
    print(('Móvil' if movil else 'PC'), 'OK: campeonato completo; retorno rápido tras podio/DSQ; reinicio; piloto, equipo, vueltas, gráficos y audio conservados; cambio de modo',flush=True)

with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl'])
    for movil,w,h in [(False,1200,850),(True,390,844)]:
        page=b.new_page(viewport={'width':w,'height':h},is_mobile=movil,has_touch=movil,device_scale_factor=1)
        probar(page,movil)
        page.close()
    b.close()
