// Pruebas del motor sin navegador: npm run test:parrilla
import assert from 'node:assert/strict';
import {createServer} from 'vite';
const server=await createServer({server:{middlewareMode:true},appType:'custom'});
try {
 const load=p=>server.ssrLoadModule('/src/'+p+'.ts');
 const {EQUIPOS,PILOTOS,TOTAL_PARTICIPANTES,crearParrillaPilotos}=await load('constantes/equipos');
 const {PERFILES_RIVALES}=await load('constantes/perfilesPilotos');
 const {nombrePilotoValido,normalizarNombrePiloto}=await load('utilidades/nombrePiloto');
 const {CARRERA}=await load('constantes/carrera');
 const {CONDUCCION}=await load('constantes/conduccion');
 const {CONFIGURACION_INICIAL,aplicarConfiguracion}=await load('constantes/configuracionPartida');
 const {PLAZAS_PARRILLA}=await load('constantes/rivales');
 const {ESCENARIOS}=await load('escenarios/escenarioActivo');
 const {obtenerRivales,actualizarRivales}=await load('motor/rivales/estadoRivales');
 const {simularRivales}=await load('motor/rivales/inteligenciaArtificial');
 const {actualizarColisiones}=await load('motor/colisiones/impactos');
 const {actualizarFisica}=await load('motor/fisica');
 const {actualizarFisica:actualizarCarrera}=await load('motor/actualizacion');
 const {obtenerPodio}=await load('motor/carrera/podio');
 const {prepararCarrera,posicionSalidaJugador,lateralSalidaJugador,obtenerEstadisticasCarrera,actualizarCompeticion,descalificarCompeticion}=await load('motor/carrera/competicion');
 const estado=()=>({posicion:posicionSalidaJugador(),posicionLateral:lateralSalidaJugador(),
  velocidad:0,curvatura:0,inclinacion:0,marcha:1,fueraPista:false,frenando:false});
 function configurar(circuito,equipo) {aplicarConfiguracion({...CONFIGURACION_INICIAL,circuito,equipo,nombrePiloto:'  Álex  Carrera  ',vueltas:1})}
 assert.equal(PERFILES_RIVALES.length,19);assert.equal(new Set(PERFILES_RIVALES.map(p=>p.id)).size,19);
 assert.equal(new Set(PERFILES_RIVALES.map(p=>p.nombre)).size,19);
 assert.equal(normalizarNombrePiloto('  Álex  Carrera  '),'Álex Carrera');
 for(const n of ['',' ','A','<script>','x'.repeat(31)])assert.equal(nombrePilotoValido(n),false);
 for(const n of ['Junior','María José','Álex-Carrera','O’Neill'])assert.equal(nombrePilotoValido(n),true);
 assert.throws(()=>aplicarConfiguracion({...CONFIGURACION_INICIAL,nombrePiloto:'   '}));
 assert.equal(EQUIPOS.length,10);assert.equal(TOTAL_PARTICIPANTES,20);
 assert.equal(new Set(PILOTOS.map(p=>p.id)).size,20);
 assert.equal(new Set(EQUIPOS.map(e=>e.nivel)).size,3);
 assert.equal(new Set(EQUIPOS.map(e=>e.velocidadMaxima)).size,10);
 let parrillas=0,podios=0,fuera=0;
 for(const id of Object.keys(ESCENARIOS)){
  const circuito=ESCENARIOS[id];
  for(let e=0;e<EQUIPOS.length;e++){
   configurar(id,e);
   const eq=EQUIPOS[e],j=estado();prepararCarrera(j);
   const r=obtenerRivales(j),clas=obtenerEstadisticasCarrera(j);
   assert.equal(r.length,19);
   assert.deepEqual(r.map(p=>p.perfil.id).sort(),PERFILES_RIVALES.map(p=>p.id).sort());
   assert.equal(CARRERA.jugador.perfil.nombre,'Álex Carrera');
   assert.equal(clas.clasificacion.find(p=>p.jugador).perfil.nombre,'Álex Carrera');
   assert.equal(new Set(clas.clasificacion.map(p=>p.perfil.id)).size,20);
   assert.deepEqual(crearParrillaPilotos(e,'Álex Carrera').map(p=>p.perfil.id).sort(),clas.clasificacion.map(p=>p.perfil.id).sort());assert.equal(clas.participantes,20);assert.equal(clas.puesto,20);
   assert.equal(new Set(clas.clasificacion.map(p=>p.id)).size,20);
   assert.equal(clas.clasificacion.filter(p=>p.jugador).length,1);
   assert.equal(CARRERA.jugador.equipoId,eq.id);assert.equal(CARRERA.jugador.id,e*2+1);
   const counts=new Map();for(const p of clas.clasificacion)counts.set(p.equipoId,(counts.get(p.equipoId)||0)+1);
   assert.equal(counts.size,10);assert.ok([...counts.values()].every(count=>count===2));
   const comp=r.find(p=>p.equipoId===eq.id);
   assert.equal(comp.id,e*2+2);assert.equal(comp.color,eq.color);assert.equal(comp.velocidadMaxima,eq.velocidadMaxima);
   assert.equal(CONDUCCION.velocidadMaxima,eq.velocidadMaxima);assert.equal(CONDUCCION.aceleracion,eq.aceleracion);
   assert.equal(CONDUCCION.frenado,eq.frenado);assert.equal(CONDUCCION.marchas.at(-1),eq.velocidadMaxima);
   assert.equal(j.posicion,circuito.posicionMeta-PLAZAS_PARRILLA.at(-1).distanciaMeta);
   for(let i=0;i<r.length;i++){
    assert.equal(r[i].posicion,circuito.posicionMeta-PLAZAS_PARRILLA[i].distanciaMeta);
    assert.equal(r[i].posicionLateral,PLAZAS_PARRILLA[i].lateral);
   }
   const nuevo=estado();assert.equal(obtenerEstadisticasCarrera(nuevo).puesto,20);
   // Sin solapamiento longitudinal/lateral inicial de ningún par de coches.
   const todos=[j,...r];
   for(let i=0;i<todos.length;i++)for(let k=i+1;k<todos.length;k++)
    assert.ok(Math.abs(todos[i].posicion-todos[k].posicion)>=480||Math.abs(todos[i].posicionLateral-todos[k].posicionLateral)>=.25);
   parrillas++;
   // Registra cruces de meta controlados para los veinte resultados posibles.
   for(let lugar=1;lugar<=20;lugar++){
    const st=estado();prepararCarrera(st);const rv=obtenerRivales(st);
    st.posicion=circuito.posicionMeta+2000;rv.forEach((p,i)=>p.posicion=circuito.posicionMeta+3000+i*10);
    actualizarCompeticion(st,.2);
    const meta=circuito.posicionMeta+circuito.longitud;
    st.posicion=meta;rv.forEach((p,i)=>p.posicion=i<lugar-1?meta+4000+(lugar-i)*500:meta-5000-i*400);
    actualizarCompeticion(st,60);
    const fin=obtenerEstadisticasCarrera(st);
    assert.equal(fin.puesto,lugar);assert.equal(fin.clasificacion.length,20);
    assert.equal(obtenerPodio('desacelerando',fin),null);
    const podio=obtenerPodio('finalizado',fin);
    assert.equal(!!podio,lugar<=3);
    if(podio){assert.equal(podio[lugar-1].id,CARRERA.jugador.id);assert.equal(podio[lugar-1].perfil.nombre,'Álex Carrera');assert.equal(podio.length,3);podios++}else fuera++;
   }
   const ds=estado();descalificarCompeticion(ds);
   assert.equal(obtenerEstadisticasCarrera(ds).puesto,20);
   assert.equal(obtenerPodio('finalizado',obtenerEstadisticasCarrera(ds)),null);fuera++;
  }
 }
 console.log({parrillas,podios,fuera,circuitos:Object.keys(ESCENARIOS).length});
 // Comprueba la física del jugador y el ritmo de los rivales en recta.
 const ritmos=[];
 for(let e=0;e<EQUIPOS.length;e++){
  configurar('ambato',e);
  const j=estado();j.posicionLateral=0;
  for(let i=0;i<400;i++){j.posicion=30_000;j.curvatura=0;actualizarFisica(j,{acelerar:true,frenar:false,izquierda:false,derecha:false},.05);}
  assert.ok(Math.abs(j.velocidad-EQUIPOS[e].velocidadMaxima)<.01);
  const r={...crearParrillaPilotos(e,'Álex Carrera')[e*2+1],posicion:0,posicionLateral:0,carrilObjetivo:0,velocidad:0};
  const recta={longitud:10_000_000,obtenerCurvatura:()=>0};
  for(let i=0;i<400;i++)simularRivales([r],{...j,posicion:5_000_000},.05,recta);
  assert.ok(Math.abs(r.velocidad-EQUIPOS[e].velocidadMaxima)<.01);
  ritmos.push([EQUIPOS[e].nombre,j.velocidad,r.velocidad]);
 }
 console.log('Velocidades verificadas (jugador / rival):',ritmos);
 // Simula una salida y 35 segundos de tráfico real en los ocho circuitos.
 for(const id of Object.keys(ESCENARIOS)){
  configurar(id,6);
  const j=estado(),r=obtenerRivales(j),inicio=r.map(p=>p.posicion);
  const t=performance.now();
  for(let i=0;i<700;i++){
   // Jugador al margen, conserva la sim. real de los 19 rivales.
   j.posicionLateral=1.24;j.velocidad=145;j.posicion+=j.velocidad/3.6*.05*100;
   actualizarRivales(j,.05);actualizarColisiones(j,.05);
  }
  assert.ok(r.every((p,i)=>Number.isFinite(p.velocidad)&&p.posicion-inicio[i]>40_000));
  const velocidadMedia=r.reduce((sum,p)=>sum+p.velocidad,0)/r.length;
  console.log(id,'19 rivales avanzan; velocidad media',Math.round(velocidadMedia),'km/h; CPU',Math.round(performance.now()-t),'ms');
 }
 // Carrera completa con el motor real y dirección automatizada para QA.
 for(const eq of [0,1,6]){
  configurar('ambato',eq);
  const j=estado();let fin=false;
  for(let paso=0;paso<6500&&!fin;paso++){
   const direccion=j.posicionLateral>.16?-1:j.posicionLateral<-.16?1:0;
   fin=actualizarCarrera(j,{acelerar:true,frenar:false,izquierda:direccion<0,derecha:direccion>0},.05);
  }
  const resultado=obtenerEstadisticasCarrera(j);
  assert.ok(fin&&resultado.finalizada&&!resultado.descalificada);
  assert.equal(resultado.participantes,20);assert.equal(resultado.vueltasCompletadas,1);
  assert.equal(!!obtenerPodio('finalizado',resultado),resultado.puesto<=3);
  console.log('Ambato, vuelta completa:',EQUIPOS[eq].nombre,'posición',resultado.puesto,'tiempo',resultado.tiempo.toFixed(2)+' s');
 }
 console.log('✓ Pruebas completadas');
} finally {await server.close();}
