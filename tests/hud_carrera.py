# Prueba opcional de HUD: requiere Vite y Playwright para Python.
# CAMILUS_TEST_WEBGL=1 añade prueba con WebGL por software en PC.
from playwright.sync_api import sync_playwright, expect
import os
from pathlib import Path

url=os.environ.get('CAMILUS_TEST_URL','http://localhost:5173/camilus-grand-prix/')
exe=os.environ.get('CHROMIUM_PATH')
out=os.environ.get('CAMILUS_TEST_CAPTURAS')
if out: Path(out).mkdir(parents=True,exist_ok=True)

def iniciar_partida(page,circuito,maximo=None):
    page.goto(url,wait_until='networkidle')
    page.get_by_role('button',name='Continuar').click()
    page.get_by_label('Nombre o apodo').fill('Junior')
    page.get_by_role('button',name='Continuar').click()
    page.locator('.seleccion-equipo').filter(has_text='Chimborazo GP').click()
    page.get_by_role('button',name='Continuar').click()
    page.locator('.seleccion-circuito').filter(has_text=circuito).click()
    page.get_by_role('button',name='Continuar').click()
    if maximo==10: page.get_by_role('button',name='Principiante',exact=True).click()
    page.get_by_role('button',name='Baja',exact=True).click()
    page.get_by_label('Silenciar sonido').check()
    page.get_by_role('button',name='Preparar carrera').click()
    expect(page.locator('.vista-pista')).to_be_visible()
    expect(page.get_by_role('progressbar',name='Integridad del monoplaza')).to_have_attribute('aria-valuenow','100')
    page.locator('.hud-dialogo-carrera').get_by_role('button',name='Iniciar').click()
    expect(page.locator('.hud-dialogo-carrera')).to_have_count(0)
    page.wait_for_function('document.querySelector(".hud-minimapa").getContext("2d").getImageData(2,2,1,1).data[3]>100')

def verificar_layout(page,mode,oficial,h):
    panel=page.locator('.hud-panel')
    mapa=page.locator('.hud-minimapa')
    expect(panel).to_be_visible()
    expect(mapa).to_be_visible()
    page.locator('.pantalla-carrera').evaluate('e=>window.scrollTo(0,0)')
    p,m,v=[e.bounding_box() for e in [panel,mapa,page.locator('.vista-pista')]]
    assert p and m and v
    for q in (p,m):
        assert q['x']>=v['x']-1 and q['y']>=v['y']-1
        assert q['x']+q['width']<=v['x']+v['width']+1
        assert q['y']+q['height']<=v['y']+v['height']+1
        assert q['y']+q['height']<=h+1,(mode,q,h)
    if mode=='PC':
        assert p['y']>=m['y']+m['height']-1
        assert abs(p['x']-m['x'])<=1
    else:
        assert p['x']+p['width']<m['x']
        assert abs(p['y']-m['y'])<=2
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    assert panel.evaluate('e=>e.scrollWidth<=e.clientWidth+1'),mode
    expect(page.locator('.detalle-carrera').get_by_role('progressbar',name='Integridad del monoplaza')).to_have_count(0)
    if oficial:
        expect(panel.get_by_label('Pits',exact=True)).to_be_visible()
        expect(panel.get_by_label('Comodines de reparación')).to_have_count(0)
        expect(panel.get_by_label('Penalizaciones',exact=True)).to_have_count(0)
        if mode=='PC': expect(page.locator('.hud-boton-pits')).to_be_visible()
        else: expect(page.locator('.accion-pits')).to_be_visible()
    else:
        expect(panel.get_by_label('Comodines de reparación')).to_be_visible()
        expect(panel.get_by_label('Penalizaciones',exact=True)).to_be_visible()
        expect(panel.get_by_label('Pits',exact=True)).to_have_count(0)
        expect(panel.locator('.hud-reparacion .hud-disponibles')).to_have_text('3/3')
        if mode=='PC': expect(page.locator('.hud-boton-reparar')).to_be_disabled()
        else: expect(page.locator('.accion-reparar')).to_be_disabled()
    if mode=='Horizontal':
        for pedal in page.locator('.pedal').all():
            q=pedal.bounding_box()
            assert q['y']+q['height']<=h+1,(mode,q,h)
    print(mode,'oficial' if oficial else 'callejero',p,m,flush=True)

with sync_playwright() as p:
    args=['--no-sandbox','--disable-dev-shm-usage']
    browser=p.chromium.launch(executable_path=exe,headless=True,args=args+['--disable-webgl'])
    # Validación de los ocho trazados: la nueva ventana recorta exactamente la
    # tarjeta del minimapa anterior, incluidos el tamaño ampliado y pendiente.
    page=browser.new_page()
    page.goto(url,wait_until='networkidle')
    mapas=page.evaluate('''async()=>{
      const root=new URL('src/',location.href).pathname;
      const {ESCENARIOS}=await import(root+'escenarios/escenarioActivo.ts');
      const {dimensionesMinimapaHUD,dibujarMinimapaHUD}=await import(root+'motor/carrera/minimapaHUD.ts');
      let total=0;
      for(const escenario of Object.values(ESCENARIOS)){
        const {ancho,alto}=dimensionesMinimapaHUD(escenario);
        const c=document.createElement('canvas');c.width=1280;c.height=720;
        const cc=c.getContext('2d');const pos=escenario.posicionMeta+15000;
        const rivales=[{posicion:pos+5000,color:'#ffcc00'}];
        escenario.dibujarMinimapa(cc,pos,1280,720,rivales);
        const antes=cc.getImageData(1280-ancho-16,16,ancho,alto).data;
        const d=document.createElement('canvas');d.width=ancho;d.height=alto;
        const dd=d.getContext('2d');dibujarMinimapaHUD(dd,escenario,pos,rivales);
        const despues=dd.getImageData(0,0,ancho,alto).data;
        // El suavizado de los bordes puede variar ligeramente al utilizar
        // otro tamaño de lienzo; comparar proporción de píxeles y error medio.
        let grandes=0,suma=0;
        for(let i=0;i<antes.length;i++){const dif=Math.abs(antes[i]-despues[i]);suma+=dif;if(dif>12)grandes++;}
        if(grandes/antes.length>.02||suma/antes.length>1.5)throw Error('Minimapa alterado: '+escenario.id+' '+grandes/antes.length+' '+suma/antes.length);
        total++;
      } return total;
    }''')
    assert mapas==8
    page.close()
    for mode,w,h,mobile,circuito,oficial in [
        ('PC',1180,850,False,'Riobamba Street GP',False),
        ('PC',1180,850,False,'Ambato Oval GP',True),
        ('Horizontal',844,390,True,'Riobamba Street GP',False),
        ('Horizontal',844,390,True,'Yahuarcocha GP',True),
        ('Vertical',390,844,True,'Quito Pico y Placa GP',False),
        ('Pequeño',320,740,True,'Riobamba Parque Industrial GP',True),
        ('Pequeño',320,740,True,'Riobamba Street GP',False),
    ]:
        page=browser.new_page(viewport={'width':w,'height':h},is_mobile=mobile,has_touch=mobile,device_scale_factor=1)
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        iniciar_partida(page,circuito,10 if mode=='Pequeño' and not oficial else None)
        verificar_layout(page,mode,oficial,h)
        if oficial:
            b=page.locator('.hud-boton-pits' if mode=='PC' else '.accion-pits')
            expect(b).to_be_enabled()
            b.click()
            expect(b).to_contain_text('Cancelar')
            b.click()
            expect(b).not_to_contain_text('Cancelar')
        if mode=='PC' and not oficial and os.environ.get('CAMILUS_TEST_REPARAR')=='1':
            page.wait_for_function('!document.querySelector(".hud-semaforo")',timeout=25000)
            page.keyboard.down('ArrowUp');page.keyboard.down('ArrowRight')
            try:
                page.wait_for_function('Number(document.querySelector(".hud-barra-integridad").getAttribute("aria-valuenow"))<100',timeout=25000)
            finally:
                page.keyboard.up('ArrowUp');page.keyboard.up('ArrowRight')
            antes=int(page.locator('.hud-barra-integridad').get_attribute('aria-valuenow'))
            page.locator('.hud-boton-reparar').click()
            expect(page.locator('.hud-reparacion .hud-disponibles')).to_have_text('2/3')
            assert int(page.locator('.hud-barra-integridad').get_attribute('aria-valuenow'))>antes
            print('Reparación real con comodín verificada.',flush=True)
        if mode=='Pequeño' and not oficial:
            expect(page.locator('.hud-penalizaciones .hud-sin-impactos')).to_have_text('0/10')
            expect(page.locator('.hud-segmentos i')).to_have_count(10)
        if out: page.screenshot(path=str(Path(out)/f'{mode}-{"oficial" if oficial else "callejero"}.png'))
        assert not errors,errors
        page.close()
    browser.close()
    if os.environ.get('CAMILUS_TEST_WEBGL')=='1':
        browser=p.chromium.launch(executable_path=exe,headless=True,args=args+['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        page=browser.new_page(viewport={'width':1180,'height':850})
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda msg:errors.append(msg.text) if 'WebGL no disponible' in msg.text or 'WebGL interrumpido' in msg.text else None)
        iniciar_partida(page,'Riobamba Street GP')
        verificar_layout(page,'PC',False,850)
        if out: page.screenshot(path=str(Path(out)/'WebGL-PC.png'))
        assert not errors,errors
        browser.close()
    print('HUD verificado en 8 minimapas y 7 configuraciones de pantalla.')
