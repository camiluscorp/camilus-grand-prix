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
      const c={piloto:d.piloto,equipoId:d.equipoId,fechaHora:Date.now(),version:d.version,campeonatoId:crypto.randomUUID(),puntos:87,posicion:1,victorias:3,calendario:['ambato','riobamba','quito','tena']};
      // Un resultado de la versión anterior se conserva con su ID, fecha y versión.
      out.push(await api.publicar({tipo:'campeonato',dato:c}));
      const id100=crypto.randomUUID();
      out.push(await api.publicar({tipo:'campeonato',dato:{...c,version:'2.20.1',campeonatoId:id100,puntos:100,victorias:4}}));
      out.push(await api.publicar({tipo:'campeonato',dato:c}));
      out.push(await api.publicar({tipo:'campeonato',dato:{...c,version:'2.20.1',campeonatoId:crypto.randomUUID(),puntos:72,posicion:2,victorias:0}}));
      out.push(await api.publicar({tipo:'campeonato',dato:{...c,version:'2.20.1',campeonatoId:crypto.randomUUID(),puntos:60,posicion:3,victorias:0}}));
      const global=await api.consultarCampeonatos(), h=await api.consultarHistorial();
      if(global.propio?.puntos!==100||h.filas.length!==4)throw Error('Campeonato incorrecto');
      if(global.filas.map(f=>f.puntos).join(',')!=='100,87,72,60')throw Error('Top 10 por historial incorrecto');
      if(!global.filas.every(f=>f.uid===actual.uid))throw Error('Identidad incorrecta');
      const anterior=h.filas.find(f=>f.campeonatoId===c.campeonatoId);
      if(!anterior||anterior.version!=='2.20.0'||anterior.fechaHora!==c.fechaHora||anterior.puntos!==87)throw Error('Se alteró el dato anterior');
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
      try{
        await firestore.updateDoc(firestore.doc(db,'historial_campeonatos',actual.uid,'podios',c.campeonatoId),{puntos:100});
      }catch(e){if(e.code==='permission-denied')rechazados++;else throw e;}
      try{
        await firestore.setDoc(firestore.doc(db,'historial_campeonatos','no-es-mi-uid','podios',crypto.randomUUID()),{...c,uid:'no-es-mi-uid',fechaHora:firestore.Timestamp.fromMillis(c.fechaHora),registradoEn:firestore.serverTimestamp()});
      }catch(e){if(e.code==='permission-denied')rechazados++;else throw e;}
      try{
        await firestore.getDocsFromServer(firestore.query(firestore.collectionGroup(db,'podios'),firestore.orderBy('puntos','desc'),firestore.limit(11)));
      }catch(e){if(e.code==='permission-denied')rechazados++;else throw e;}
      if(rechazados!==5)throw Error('Reglas no protegieron la escritura/consulta');
      return out;
    }""")
    assert result==['nuevo','sin-mejora','nuevo','nuevo','nuevo','sin-mejora','podio','podio'],result
    # Un segundo usuario anónimo publica en otra subcolección. El ranking mezcla
    # los podios de ambos; Mis podios conserva la identidad independiente.
    otra=browser.new_page(viewport={'width':390,'height':844})
    otra.goto(url.replace('127.0.0.1','localhost') if '127.0.0.1' in url else url.replace('localhost','127.0.0.1'))
    otra.evaluate("""async ()=>{
      const mod=p=>import(new URL('src/'+p+'.ts',location.href).pathname);
      const config=await mod('servicios/records/configuracion');
      if(!config.usarEmuladores||config.firebaseConfig.projectId!=='demo-camilus-gp')throw Error('Solo emulador local');
      const api=await mod('servicios/records/firebase');
      await api.publicar({tipo:'campeonato',dato:{piloto:'Daniel',equipoId:'andes',fechaHora:Date.now(),version:'2.20.1',campeonatoId:crypto.randomUUID(),puntos:93,posicion:1,victorias:3,calendario:['ambato','riobamba','quito','tena']}});
      const global=await api.consultarCampeonatos(),h=await api.consultarHistorial();
      if(global.filas.map(f=>f.puntos).join(',')!=='100,93,87,72,60'||h.filas.length!==1||h.filas[0].piloto!=='Daniel')throw Error('Consulta entre usuarios incorrecta: '+JSON.stringify({global:global.filas.map(f=>[f.piloto,f.puntos,f.uid]),historial:h.filas.map(f=>[f.piloto,f.puntos]),uid:h.uid}));
    }""")

    page.get_by_role('button',name='Récords en línea').click()
    expect(page.locator('.records-destacado')).to_contain_text('00:55.000',timeout=15000)
    expect(page.locator('.records-fila-tu')).to_contain_text('Junior')
    page.get_by_role('button',name='Campeonatos',exact=True).click()
    expect(page.locator('.records-destacado')).to_contain_text('100',timeout=15000)
    expect(page.locator('.records-fila-tu')).to_have_count(4,timeout=15000)
    expect(page.locator('.records-fila-tu').nth(1)).to_contain_text('87')
    expect(page.locator('.records-fila').filter(has_text='Daniel')).to_contain_text('93')
    page.get_by_role('button',name='Mis podios').click()
    expect(page.locator('.records-fila-tu')).to_have_count(4,timeout=15000)
    for width in [320,390,768,1280]:
        page.set_viewport_size({'width':width,'height':844})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
    # Más de diez podios almacenados; limitar solo la consulta global, no la escritura.
    otra.evaluate("""async ()=>{
      const mod=p=>import(new URL('src/'+p+'.ts',location.href).pathname);
      const api=await mod('servicios/records/firebase');
      for(const puntos of [60,56,55,54,53,52,51]){
        await api.publicar({tipo:'campeonato',dato:{piloto:'Daniel',equipoId:'andes',fechaHora:Date.now(),version:'2.20.1',campeonatoId:crypto.randomUUID(),puntos,posicion:3,victorias:0,calendario:['ambato','riobamba','quito','tena']}});
      }
      const global=await api.consultarCampeonatos(),h=await api.consultarHistorial();
      if(global.filas.map(f=>f.puntos).join(',')!=='100,93,87,72,60,60,56,55,54,53'||h.filas.length!==8)throw Error('Límite y empate incorrectos');
    }""")
    assert not errors,errors
    print('OK: 87 y 100 de un mismo jugador en ranking e historial, oro/plata/bronce, preservación de fecha e ID, duplicados, reglas, vuelta rápida y UI móvil.')
    browser.close()
