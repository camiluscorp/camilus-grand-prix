// Prueba de dominio + resultados procedentes del motor: npm run test:campeonato
import assert from 'node:assert/strict';
import {createServer} from 'vite';
const server=await createServer({server:{middlewareMode:true},appType:'custom'});
try {
 const load=p=>server.ssrLoadModule('/src/'+p+'.ts');
 const {sortearCalendario,crearCampeonato,registrarGP,registrarAbandonoGP,clasificarCampeonato,puntosGP,compararPuntos,PUNTOS_GP,TOTAL_GP}=await load('utilidades/campeonato/temporada');
 const {CONFIGURACION_INICIAL,aplicarConfiguracion}=await load('constantes/configuracionPartida');
 const {obtenerPodioCampeonato,METALES}=await load('utilidades/campeonato/podio');
 const {ESCENARIOS,obtenerEscenarioActivo}=await load('escenarios/escenarioActivo');
 const {CARRERA}=await load('constantes/carrera');
 const {obtenerRivales}=await load('motor/rivales/estadoRivales');
 const {obtenerEstadisticasCarrera,posicionSalidaJugador,lateralSalidaJugador,prepararCarrera,actualizarCompeticion,descalificarCompeticion}=await load('motor/carrera/competicion');
 const {cantidadComodines}=await load('constantes/comodines');

 // Tabla de F1 y sorteo sin repetición.
 assert.deepEqual(PUNTOS_GP,[25,18,15,12,10,8,6,4,2,1]);
 for(let p=1;p<=20;p++){assert.equal(puntosGP(p),PUNTOS_GP[p-1]??0);assert.equal(puntosGP(p,true),0);}
 for(const p of [0,-1,1.5,NaN,21,Infinity]) assert.equal(puntosGP(p),0);
 const sorteos=new Set(),pistas=new Set();
 for(let i=0;i<300;i++){
  const c=sortearCalendario();assert.equal(c.length,TOTAL_GP);assert.equal(new Set(c).size,TOTAL_GP);
  c.forEach(id=>{assert.ok(ESCENARIOS[id]);pistas.add(id);});sorteos.add(c.join(','));
 }
 assert.equal(pistas.size,8);assert.ok(sorteos.size>40);
 const base={...CONFIGURACION_INICIAL,vueltas:1,equipo:1,nombrePiloto:'Junior',graficos:'bajo'};
 const calendario=['ambato','riobamba','yahuarcocha','quito'];
 assert.throws(()=>crearCampeonato(base,['ambato','ambato','yahuarcocha','quito']));
 assert.throws(()=>crearCampeonato(base,['ambato','riobamba','yahuarcocha']));
 assert.throws(()=>crearCampeonato(base,['ambato','riobamba','yahuarcocha','no-existe']));
 let temporada=crearCampeonato(base,calendario);
 const inicial=clasificarCampeonato(temporada);
 assert.equal(inicial.pilotos.length,20);assert.equal(inicial.constructores.length,10);
 assert.ok(inicial.pilotos.every(p=>p.puntos===0));
 const original=temporada;
 assert.equal(temporada.configuracion.circuito,'ambato');
 assert.equal(temporada.parrilla.find(p=>p.perfil.tipo==='jugador').id,3);
 assert.equal(temporada.parrilla.find(p=>p.id===4).equipoId,'chimborazo');

 function simular(circuito,orden,dsq=false){
  aplicarConfiguracion({...temporada.configuracion,circuito});
  const escenario=obtenerEscenarioActivo();
  const estado={posicion:posicionSalidaJugador(),posicionLateral:lateralSalidaJugador(),velocidad:180,curvatura:0,inclinacion:0,marcha:5,fueraPista:false,frenando:false};
  prepararCarrera(estado);
  const rivales=obtenerRivales(estado);
  assert.equal(rivales.length,19);
  const pre=obtenerEstadisticasCarrera(estado);
  assert.equal(pre.puesto,20);assert.equal(pre.vueltasCompletadas,0);
  assert.equal(registrarGP(temporada,temporada.resultados.length,circuito,pre),temporada);
  const ja=CARRERA.jugador.id; const meta=escenario.posicionMeta;
  estado.posicion=meta+2000;
  rivales.forEach(r=>r.posicion=meta+2000);
  actualizarCompeticion(estado,.2);
  if(dsq){
   const metaFin=meta+escenario.longitud;
   // Todos los rivales tienen una posición real, pero el jugador se descalifica.
   const ia=orden.filter(id=>id!==ja);
   rivales.forEach(r=>r.posicion=metaFin-(ia.indexOf(r.id)+1)*1000);
   actualizarCompeticion(estado,60);descalificarCompeticion(estado);
  }else{
   const metaFin=meta+escenario.longitud;
   estado.posicion=metaFin;
   const rank=orden.indexOf(ja);
   rivales.forEach(r=>{
    const rnk=orden.indexOf(r.id);
    r.posicion=rnk<rank?metaFin+(rank-rnk)*10000:metaFin-(rnk-rank)*5000;
   });
   actualizarCompeticion(estado,60);
  }
  const fin=obtenerEstadisticasCarrera(estado);
  assert.equal(fin.finalizada,true);assert.equal(fin.descalificada,dsq);
  assert.equal(fin.puesto,dsq?20:orden.indexOf(ja)+1);
  assert.deepEqual(fin.clasificacion.map(f=>f.id),dsq?[...orden.filter(id=>id!==ja),ja]:orden);
  assert.equal(cantidadComodines(escenario),escenario.oficial?0:3);
  return fin;
 }

 const completar=ids=>[...ids,...Array.from({length:20},(_,i)=>i+1).filter(id=>!ids.includes(id))];
 // Jugador: 18 + 25 + 0 DSQ + 15 = 58. Compañero: 12 + 18 + 25 + 10 = 65.
 const ordenes=[
  completar([2,3,19,4,7,6,20,11,8,5]),
  completar([3,4,2,19,20,7,8,6,11,1]),
  completar([4,19,2,20,8,7,6,11,5,10,3]),
  completar([19,2,3,20,4,7,6,8,1,11])
 ];
 const totalesJugador=[18,43,43,58],totalesEquipo=[30,73,98,123];
 for(let i=0;i<TOTAL_GP;i++){
  const resultado=simular(calendario[i],ordenes[i],i===2);
  const anterior=temporada;
  assert.equal(registrarGP(temporada,i+1,calendario[i],resultado),temporada);
  assert.equal(registrarGP(temporada,i,calendario[(i+1)%4],resultado),temporada);
  const invalida={...resultado,clasificacion:resultado.clasificacion.slice(0,19)};
  assert.equal(registrarGP(temporada,i,calendario[i],invalida),temporada);
  temporada=registrarGP(temporada,i,calendario[i],resultado);
  assert.notEqual(temporada,anterior);assert.equal(temporada.resultados.length,i+1);
  assert.equal(anterior.resultados.length,i);
  assert.equal(registrarGP(temporada,i,calendario[i],resultado),temporada);
  assert.equal(temporada.resultados[i].filas.reduce((s,f)=>s+f.puntos,0),101);
  const {pilotos,constructores}=clasificarCampeonato(temporada);
  const jugador=pilotos.find(p=>p.piloto.id===3),equipo=constructores.find(e=>e.equipo.id==='chimborazo');
  assert.equal(jugador.puntos,totalesJugador[i]);
  assert.equal(equipo.puntos,totalesEquipo[i]);
  assert.equal(equipo.puntos,pilotos.filter(p=>p.piloto.equipoId==='chimborazo').reduce((s,p)=>s+p.puntos,0));
  assert.equal(pilotos.reduce((s,p)=>s+p.puntos,0),101*(i+1));
  assert.equal(constructores.reduce((s,p)=>s+p.puntos,0),101*(i+1));
  for(const e of constructores) assert.equal(e.puntos,pilotos.filter(p=>p.piloto.equipoId===e.equipo.id).reduce((s,p)=>s+p.puntos,0));
  for(const tabla of [pilotos,constructores]) for(let k=1;k<tabla.length;k++) assert.ok(compararPuntos(tabla[k-1],tabla[k])<=0);
  if(i===2)assert.equal(jugador.llegadas[19],0); // DSQ no cuenta como 20.º para desempates
  console.log('GP',i+1,calendario[i],resultado.puesto,resultado.descalificada?'DSQ':'', 'Jugador:',jugador.puntos,'Constructores:',equipo.puntos);
 }
 assert.equal(original.resultados.length,0);assert.equal(temporada.resultados.length,4);
 assert.equal(registrarGP(temporada,4,'ambato',{finalizada:true}),temporada);
 // Cancelación antes de largar y abandono durante la carrera: no reinician calendario.
 let abandonos=crearCampeonato(base,calendario);
 const captura=(circuito,tiempo)=>{
  aplicarConfiguracion({...base,circuito});
  const estado={posicion:posicionSalidaJugador(),posicionLateral:lateralSalidaJugador(),velocidad:0,curvatura:0,inclinacion:0,marcha:1,fueraPista:false,frenando:false};
  prepararCarrera(estado);
  if(tiempo>0)actualizarCompeticion(estado,tiempo);
  return obtenerEstadisticasCarrera(estado);
 };
 const pre=otra=>captura(otra,0);
 abandonos=registrarAbandonoGP(abandonos,0,calendario[0],pre(calendario[0]));
 assert.equal(abandonos.resultados[0].estado,'cancelado');
 assert.ok(abandonos.resultados[0].filas.every(f=>f.puntos===0));
 assert.ok(clasificarCampeonato(abandonos).pilotos.every(f=>f.llegadas.every(n=>n===0)));
 const foto=captura(calendario[1],2);
 abandonos=registrarAbandonoGP(abandonos,1,calendario[1],foto);
 assert.equal(abandonos.resultados[1].estado,'abandonado');
 assert.equal(abandonos.resultados[1].filas.find(f=>f.jugador).puntos,0);
 assert.equal(abandonos.resultados[1].filas.reduce((s,f)=>s+f.puntos,0),101);
 assert.deepEqual(abandonos.resultados[1].filas.filter(f=>!f.jugador).map(f=>f.id),foto.clasificacion.filter(f=>!f.jugador).map(f=>f.id));
 assert.equal(registrarAbandonoGP(abandonos,1,calendario[1],foto),abandonos);
 const llegada=simular(calendario[2],ordenes[1]);
 abandonos=registrarAbandonoGP(abandonos,2,calendario[2],llegada);
 assert.equal(abandonos.resultados[2].estado,'finalizado');
 assert.equal(clasificarCampeonato(abandonos).pilotos.find(f=>f.piloto.id===3).puntos,25);
 assert.deepEqual(abandonos.calendario,calendario);
 console.log('OK: cancelación pre-salida, DNF, puntos rivales, resultado al salir después de meta y continuidad del calendario.');
 // La premiación se basa en el campeonato acumulado, no en el último GP.
 for(const puesto of [1,2,3,4]){
  let c=crearCampeonato(base,calendario);
  const rivales=[4,2,7,...Array.from({length:20},(_,i)=>i+1).filter(id=>![3,4,2,7].includes(id))];
  const orden=[...rivales.slice(0,puesto-1),3,...rivales.slice(puesto-1)];
  for(let i=0;i<4;i++){
   c=registrarGP(c,i,calendario[i],simular(calendario[i],orden));
   if(i<3)assert.equal(obtenerPodioCampeonato(c),null);
  }
  const p=obtenerPodioCampeonato(c);
  if(puesto===4)assert.equal(p,null);
  else{
   assert.equal(p.jugador.puesto,puesto);
   assert.equal(p.jugador.puntos,PUNTOS_GP[puesto-1]*4);
   assert.deepEqual(p.escalones.map(e=>e.puesto),[2,1,3]);
   assert.ok(p.escalones.find(e=>e.puesto===puesto).pilotos.some(f=>f.piloto.id===3));
   assert.equal(METALES[puesto].nombre,['Oro','Plata','Bronce'][puesto-1]);
  }
 }
 let empate=crearCampeonato(base,calendario),sinCarreras=crearCampeonato(base,calendario);
 for(let i=0;i<4;i++){
  empate=registrarGP(empate,i,calendario[i],simular(calendario[i],completar(i%2?[4,3,2]:[3,4,2])));
  sinCarreras=registrarAbandonoGP(sinCarreras,i,calendario[i],pre(calendario[i]));
 }
 const compartido=obtenerPodioCampeonato(empate);
 assert.equal(compartido.jugador.puesto,1);
 assert.equal(compartido.escalones.find(e=>e.puesto===1).pilotos.length,2);
 assert.equal(compartido.escalones.find(e=>e.puesto===2).pilotos.length,0);
 assert.equal(obtenerPodioCampeonato(sinCarreras),null);
 console.log('OK: oro, plata, bronce, fuera del podio, antes del último GP, empate exacto y todas las fechas canceladas.');
 // Empates: victorias primero, después segundos y así sucesivamente.
 let a={puntos:25,llegadas:[1,0,0]},b={puntos:25,llegadas:[0,2,1]};
 assert.ok(compararPuntos(a,b)<0);
 assert.ok(compararPuntos({puntos:30,llegadas:[0,1,0]},{puntos:30,llegadas:[0,0,2]})<0);
 assert.equal(compararPuntos({puntos:30,llegadas:[0,1,0]},{puntos:30,llegadas:[0,1,0]}),0);
 assert.equal(compararPuntos({puntos:31,llegadas:[0,0]},{puntos:30,llegadas:[1,0]}),-1);
 const iguales=clasificarCampeonato(crearCampeonato(base,calendario));
 assert.ok(iguales.pilotos.every(f=>f.puesto===1));assert.ok(iguales.constructores.every(f=>f.puesto===1));
 console.log('OK: 300 sorteos, tabla FIA, 4 GP del motor, DSQ, idempotencia, 20 pilotos, 10 constructores y desempates.');
} finally {await server.close();}
