"""Regresión de visibilidad: Vite + Playwright.
Usa el motor real y daños/final enyectados exclusivamente en el navegador de prueba.
CHROMIUM_PATH permite indicar el binario; BROWSER=webkit permite repetir en WebKit
cuando está instalado (Playwright).
"""
from playwright.sync_api import sync_playwright, expect
from alertas_y_torneo_ui import puente, iniciar_menu, comenzar, danar, centro, meta
import os

def geometria(page):
    return page.evaluate("""()=>Object.fromEntries(['.vista-pista','.avisos-servicio','.pedal-acelerar','.pedal-frenar','.pedal-izquierda','.pedal-derecha'].map(s=>{
       let r=document.querySelector(s).getBoundingClientRect();return [s,[r.x,r.y,r.width,r.height]];}))""")

def verificar_franja(page,selector,inicial):
    e=page.locator(selector)
    expect(e).to_be_visible()
    # Captura atómica: el aviso de restauración dura solo dos segundos.
    info=page.evaluate("""selector=>{const e=document.querySelector(selector);if(!e)return null;
      const r=e.getBoundingClientRect(),c=getComputedStyle(e);
      return {geometria:Object.fromEntries(['.vista-pista','.avisos-servicio','.pedal-acelerar','.pedal-frenar','.pedal-izquierda','.pedal-derecha'].map(s=>{
        const q=document.querySelector(s).getBoundingClientRect();return [s,[q.x,q.y,q.width,q.height]];})),
        r:{x:r.x,y:r.y,width:r.width,height:r.height},
        sinRecortes:e.scrollHeight<=e.clientHeight+1&&e.scrollWidth<=e.clientWidth+1,
        fuera:!e.closest('.vista-pista'),sinScroll:document.documentElement.scrollWidth<=innerWidth+1,
        sinPuntero:c.pointerEvents==='none'};}""",selector)
    assert info is not None,selector+' desapareció antes de medir'
    actual=info['geometria']
    for k,v in inicial.items():
        assert all(abs(a-b)<1 for a,b in zip(v,actual[k])),(k,v,actual[k])
    x,y,w,h=actual['.vista-pista']
    r=info['r']
    assert r['y']>=y+h-1,(selector,r,actual['.vista-pista'])
    assert r['x']>=x-1 and r['x']+r['width']<=x+w+1,(selector,r,actual['.vista-pista'])
    assert info['sinRecortes'] and info['fuera'] and info['sinScroll'] and info['sinPuntero'],(selector,info)

def restaurar(page):
    x,y=centro(page.locator('.hud-mapa-interactivo'))
    for _ in range(5):page.touchscreen.tap(x,y)
    expect(page.get_by_role('progressbar',name='Integridad del monoplaza')).to_have_attribute('aria-valuenow','100')
    expect(page.locator('.aviso-restauracion')).to_be_visible()

def verificar_meta(page):
    meta(page)
    e=page.locator('.aviso-meta')
    expect(e).to_be_visible()
    a=centro(e);v=centro(page.locator('.vista-pista'))
    assert abs(a[0]-v[0])<2 and abs(a[1]-v[1])<2,(a,v)
    assert e.evaluate("""el=>[el,el.parentElement].every(n=>getComputedStyle(n).transform==='none'&&(!getComputedStyle(n).translate||getComputedStyle(n).translate==='none'))""")
    expect(e).to_contain_text('Conducción automática')

def probar(page,oficial,dimension):
    errores=[]
    page.on('pageerror',lambda e:errores.append(str(e)))
    page.route('**/src/motor/actualizacion.ts*',puente)
    iniciar_menu(page,circuito='Ambato Oval GP' if oficial else 'Riobamba Street GP')
    comenzar(page)
    # Las alertas no desplazan absolutamente nada de la interfaz.
    base=geometria(page)
    danar(page,50)
    expect(page.locator('.alerta-reparacion')).to_have_count(0)
    danar(page,70)
    expect(page.locator('.alerta-reparacion')).to_contain_text('Ingresa a pits' if oficial else 'Repara el monoplaza')
    verificar_franja(page,'.alerta-reparacion',base)
    restaurar(page)
    verificar_franja(page,'.aviso-restauracion',base)
    if oficial:
        # Solicitamos una parada que esté disponible; debe aparecer debajo.
        page.wait_for_timeout(2200)
        pits=page.locator('.accion-pits')
        expect(pits).to_be_enabled()
        pits.click()
        verificar_franja(page,'.aviso-pits',base)
    verificar_meta(page)
    assert not errores,errores
    print(f'OK {dimension[0]}x{dimension[1]} {"oficial" if oficial else "callejero"}: alertas fuera del canvas, pedales fijos y meta centrada',flush=True)

if __name__=='__main__':
    with sync_playwright() as p:
        motor=os.environ.get('BROWSER','chromium')
        if motor=='webkit':
            b=p.webkit.launch(headless=True)
        else:
            b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl'])
        casos=[((390,844),True),((320,568),False),((844,390),True),((390,844),False)]
        for indice,(dimension,oficial) in enumerate(casos):
            if os.environ.get('CASO') is not None and indice!=int(os.environ['CASO']): continue
            page=b.new_page(viewport={'width':dimension[0],'height':dimension[1]},is_mobile=True,has_touch=True,device_scale_factor=1)
            probar(page,oficial,dimension)
            page.close()
        b.close()
