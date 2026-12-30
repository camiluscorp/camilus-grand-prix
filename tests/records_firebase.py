"""Integración de Firestore y Auth: ejecutar únicamente con el proyecto demo/emuladores locales."""
import os
from playwright.sync_api import sync_playwright, expect
url=os.getenv('CAMILUS_TEST_URL','http://localhost:5173/camilus-grand-prix/')
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--single-process'])
    page=browser.new_page(viewport={'width':1280,'height':900})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url)
    result=page.evaluate("""async ()=>{
      const mod=p=>import(new URL('src/'+p+'.ts',location.href).pathname);
      const config=await mod('servicios/records/configuracion');
      if(!config.usarEmuladores||config.firebaseConfig.projectId!=='demo-camilus-gp')throw Error('Solo emulador local');
      const api=await mod('servicios/records/firebase');
      const d={piloto:'Junior',equipoId:'camilus',fechaHora:Date.now(),version:'2.20.0',circuitoId:'ambato',tiempoMs:58000,modo:'simple'};
      const out=[];
      out.push(await api.publicar({tipo:'vuelta',dato:d}));
      out.push(await api.publicar({tipo:'vuelta',dato:{...d,tiempoMs:59000}}));
      out.push(await api.publicar({tipo:'vuelta',dato:{...d,tiempoMs:55000,modo:'campeonato'}}));
      const actual=await api.consultarVueltas('ambato');
      if(actual.propio?.tiempoMs!==55000||actual.filas[0]?.modo!=='campeonato')throw Error('Vuelta incorrecta');
      const c={piloto:d.piloto,equipoId:d.equipoId,fechaHora:Date.now(),version:d.version,campeonatoId:crypto.randomUUID(),puntos:93,posicion:1,victorias:3,calendario:['ambato','riobamba','quito','tena']};
      out.push(await api.publicar({tipo:'campeonato',dato:c}));
      out.push(await api.publicar({tipo:'campeonato',dato:c}));
      out.push(await api.publicar({tipo:'campeonato',dato:{...c,campeonatoId:crypto.randomUUID(),puntos:72,posicion:2,victorias:0}}));
      const global=await api.consultarCampeonatos(), h=await api.consultarHistorial();
      if(global.propio?.puntos!==93||h.filas.length!==2)throw Error('Campeonato incorrecto');
      // Verificar rechazo de escritura directa a un UID ajeno y de empeoramiento.
      const urls=performance.getEntriesByType('resource').map(r=>r.name);
      const firestore=await import(urls.find(u=>u.includes('/firebase_firestore.js')));
      const db=firestore.getFirestore();
      let rechazados=0;
      for(const uid of ['no-es-mi-uid',actual.uid]){
       try {
        await firestore.setDoc(firestore.doc(db,'records_vueltas','ambato','pilotos',uid),{...d,uid,tiempoMs:60000,fechaHora:firestore.Timestamp.fromMillis(d.fechaHora),registradoEn:firestore.serverTimestamp()});
       }catch(e){if(e.code==='permission-denied')rechazados++;else throw e;}
      }
      if(rechazados!==2)throw Error('Reglas no protegieron la escritura');
      return out;
    }""")
    assert result==['nuevo','sin-mejora','nuevo','nuevo','sin-mejora','podio'],result
    page.get_by_role('button',name='Récords en línea').click()
    expect(page.locator('.records-destacado')).to_contain_text('00:55.000',timeout=15000)
    expect(page.locator('.records-fila-tu')).to_contain_text('Junior')
    page.get_by_role('button',name='Campeonatos',exact=True).click()
    expect(page.locator('.records-destacado')).to_contain_text('93',timeout=15000)
    page.get_by_role('button',name='Mis podios').click()
    expect(page.locator('.records-fila-tu')).to_have_count(2,timeout=15000)
    for width in [320,390,768,1280]:
        page.set_viewport_size({'width':width,'height':844})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
    assert not errors,errors
    print('OK: Auth anónima, transacciones reales en emulador, mejor vuelta/modo, historial, ranking por puntos, duplicados y reglas contra UID ajeno/empeoramiento; UI móvil con datos reales del emulador.')
    browser.close()
