import assert from 'node:assert/strict';
import {createServer} from 'vite';
const server=await createServer({server:{middlewareMode:true},appType:'custom'});
try{
 const load=p=>server.ssrLoadModule('/src/'+p+'.ts');
 const {extraerVuelta,extraerCampeonato,mejoraVuelta,mejoraCampeonato,combinarPendientes,formatearMilisegundos,vueltaValida,campeonatoValido}=await load('servicios/records/modelos');
 const {aplicarConfiguracion,CONFIGURACION_INICIAL}=await load('constantes/configuracionPartida');
 const {obtenerEscenarioActivo}=await load('escenarios/escenarioActivo');
 const {obtenerRivales}=await load('motor/rivales/estadoRivales');
 const {obtenerEstadisticasCarrera,posicionSalidaJugador,lateralSalidaJugador,prepararCarrera,actualizarCompeticion,descalificarCompeticion}=await load('motor/carrera/competicion');
 const {crearCampeonato,registrarGP,registrarAbandonoGP}=await load('utilidades/campeonato/temporada');
 const base={...CONFIGURACION_INICIAL,equipo:0,nombrePiloto:'Junior',vueltas:1,graficos:'bajo'};
 const calendario=['ambato','riobamba','yahuarcocha','quito'];
 function carrera(circuito,puesto=1,vueltas=1,dsq=false){
  aplicarConfiguracion({...base,circuito,vueltas});
  const e=obtenerEscenarioActivo(),estado={posicion:posicionSalidaJugador(),posicionLateral:lateralSalidaJugador(),velocidad:160,curvatura:0,inclinacion:0,marcha:5,fueraPista:false,frenando:false};
  prepararCarrera(estado);
  const rivales=obtenerRivales(estado),meta=e.posicionMeta,longitud=e.longitud;
  assert.equal(extraerVuelta(obtenerEstadisticasCarrera(estado),circuito,'simple'),null);
  estado.posicion=meta+2000;for(const r of rivales)r.posicion=meta+2000;
  actualizarCompeticion(estado,.2);
  for(let i=1;i<=vueltas;i++){
   const fin=meta+i*longitud;
   estado.posicion=fin;
   for(const [j,r] of rivales.entries())r.posicion=j<puesto-1?fin+1000:fin-(j+1)*1000;
   actualizarCompeticion(estado,i===1?60:55);
   if(i<vueltas)assert.equal(extraerVuelta(obtenerEstadisticasCarrera(estado),circuito,'simple'),null);
  }
  if(dsq)descalificarCompeticion(estado);
  return obtenerEstadisticasCarrera(estado);
 }
 const antes=Date.now();
 const fin=carrera('ambato',1,2);
 const record=extraerVuelta(fin,'ambato','simple');
 assert.ok(record);assert.ok(vueltaValida(record));
 assert.equal(record.tiempoMs,55000);assert.equal(record.piloto,'Junior');
 assert.equal(record.modo,'simple');assert.equal(record.version,'2.20.1');
 assert.ok(record.fechaHora>=antes&&record.fechaHora<=Date.now());
 assert.equal(formatearMilisegundos(record.tiempoMs),'00:55.000');
 assert.equal(extraerVuelta(carrera('ambato',1,1,true),'ambato','simple'),null);
 const champLap=extraerVuelta(carrera('quito',1),'quito','campeonato');
 assert.ok(champLap);assert.equal(champLap.modo,'campeonato');
 assert.ok(mejoraVuelta({...record,tiempoMs:record.tiempoMs-1},record));
 assert.ok(!mejoraVuelta(record,record));
 assert.ok(!vueltaValida({...record,tiempoMs:NaN}));
 let pendientes=combinarPendientes([],{tipo:'vuelta',dato:record});
 pendientes=combinarPendientes(pendientes,{tipo:'vuelta',dato:{...record,tiempoMs:record.tiempoMs+1}});
 assert.equal(pendientes[0].dato.tiempoMs,record.tiempoMs);
 pendientes=combinarPendientes(pendientes,{tipo:'vuelta',dato:{...record,tiempoMs:record.tiempoMs-1,modo:'campeonato'}});
 assert.equal(pendientes.length,1);assert.equal(pendientes[0].dato.modo,'campeonato');
 pendientes=combinarPendientes(pendientes,{tipo:'vuelta',dato:champLap});
 assert.equal(pendientes.length,2);
 const {conservarPodio,restaurarPendientesPodio}=await load('servicios/records/respaldo');
 let previo;
 for(const puesto of [1,2,3,4]){
  let c=crearCampeonato(base,calendario);
  assert.notEqual(c.id,previo);previo=c.id;
  assert.equal(extraerCampeonato(c),null);
  for(const [i,id] of calendario.entries())c=registrarGP(c,i,id,carrera(id,puesto));
  const dato=extraerCampeonato(c);
  if(puesto===4){assert.equal(dato,null);continue;}
  assert.ok(dato&&campeonatoValido(dato));assert.equal(dato.posicion,puesto);
  assert.equal(dato.puntos,[100,72,60][puesto-1]);
  assert.equal(dato.campeonatoId,c.id);
  pendientes=combinarPendientes(pendientes,{tipo:'campeonato',dato});
  const n=pendientes.length;
  pendientes=combinarPendientes(pendientes,{tipo:'campeonato',dato});
  assert.equal(pendientes.length,n);
  assert.ok(!campeonatoValido({...dato,puntos:101}));
  assert.ok(!campeonatoValido({...dato,calendario:['ambato','ambato','quito','tena']}));
 }
 assert.equal(pendientes.length,5);
 // Simular pérdida de la cola compartida al recargar; el respaldo independiente rescata
 // los tres campeonatos. Los confirmados no se vuelven a publicar.
 const map=new Map();
 const storage={get length(){return map.size;},key:i=>[...map.keys()][i]??null,getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
 const podios=pendientes.filter(p=>p.tipo==='campeonato');
 for(const r of podios)assert.ok(conservarPodio(r.dato,'pendiente',storage));
 assert.equal(restaurarPendientesPodio([],storage).length,3);
 assert.ok(conservarPodio(podios[0].dato,'publicado',storage));
 assert.equal(restaurarPendientesPodio(podios,storage).length,2);
 assert.equal(restaurarPendientesPodio([],storage).length,2);
 assert.ok(conservarPodio(podios[0].dato,'pendiente',storage));
 assert.equal(restaurarPendientesPodio([],storage).length,2);
 assert.ok(mejoraCampeonato({puntos:79,posicion:2,victorias:1},{puntos:78,posicion:1,victorias:3}));
 assert.ok(!mejoraCampeonato({puntos:79,posicion:2,victorias:1},{puntos:79,posicion:1,victorias:1}));
 assert.ok(mejoraCampeonato({puntos:79,posicion:1,victorias:2},{puntos:79,posicion:1,victorias:1}));
 assert.ok(!mejoraCampeonato({puntos:79,posicion:1,victorias:2},{puntos:79,posicion:1,victorias:2}));
 let cancelado=crearCampeonato(base,calendario);
 for(const [i,id] of calendario.entries()){
  aplicarConfiguracion({...base,circuito:id});
  const estado={posicion:posicionSalidaJugador(),posicionLateral:lateralSalidaJugador(),velocidad:0,curvatura:0,inclinacion:0,marcha:1,fueraPista:false,frenando:false};
  prepararCarrera(estado);
  cancelado=registrarAbandonoGP(cancelado,i,id,obtenerEstadisticasCarrera(estado));
 }
 assert.equal(extraerCampeonato(cancelado),null);
 console.log('OK: tiempo y fecha reales del motor, ambos modos, DSQ, mejoras y empates, oro/plata/bronce, fuera del podio, cancelación y cola idempotente.');
}finally{await server.close();}
