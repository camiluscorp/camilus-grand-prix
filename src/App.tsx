import { useState, useEffect, useRef, useCallback } from 'react';
import PiePagina from './componentes/interfaz/PiePagina';
import PantallaCarrera from './componentes/carrera/PantallaCarrera';
import MenuPrincipal from './componentes/menu/MenuPrincipal';
import ClasificacionCampeonato from './componentes/campeonato/ClasificacionCampeonato';
import CalendarioCampeonato from './componentes/campeonato/CalendarioCampeonato';
import { aplicarConfiguracion, CONFIGURACION_INICIAL } from './constantes/configuracionPartida';
import type { ConfiguracionPartida } from './constantes/configuracionPartida';
import type { EstadisticasCarrera } from './modelos/Carrera';
import Records from './componentes/records/Records';
import { extraerVuelta, extraerCampeonato } from './servicios/records/modelos';
import { encolarRecord, observarAvisosRecords, sincronizarRecords } from './servicios/records/cola';
import type { IdEscenario } from './escenarios/escenarioActivo';
import { cargarNombrePiloto, guardarNombrePiloto } from './utilidades/nombrePiloto';
import { crearCampeonato, registrarGP, registrarAbandonoGP, TOTAL_GP, type Campeonato, type ModoJuego } from './utilidades/campeonato/temporada';

type Sesion =
 | {vista:'menu'; regresoCircuitos?:boolean}
 | {vista:'carrera'; campeonato:Campeonato|null}
 | {vista:'clasificacion'; campeonato:Campeonato}
 | {vista:'calendario'; campeonato:Campeonato};

export default function App() {
 const [config,setConfig]=useState(()=>({...CONFIGURACION_INICIAL,nombrePiloto:cargarNombrePiloto()}));
 const [modo,setModo]=useState<ModoJuego>('simple');
 const [sesion,setSesion]=useState<Sesion>({vista:'menu'});
 const enCarrera=sesion.vista==='carrera';
 const [recordsAbiertos,setRecordsAbiertos]=useState(false);
 const [avisoRecord,setAvisoRecord]=useState('');
 const campeonatosRegistrados=useRef(new Set<string>());
 const timeoutAviso=useRef<ReturnType<typeof setTimeout>|null>(null);
 useEffect(()=>{
  const desuscribir=observarAvisosRecords(texto=>{
   setAvisoRecord(texto);
   if(timeoutAviso.current)clearTimeout(timeoutAviso.current);
   timeoutAviso.current=setTimeout(()=>setAvisoRecord(''),7000);
  });
  const online=()=>{void sincronizarRecords();};
  window.addEventListener('online',online);
  void sincronizarRecords();
  return ()=>{desuscribir();window.removeEventListener('online',online);if(timeoutAviso.current)clearTimeout(timeoutAviso.current);};
 },[]);
 // Guardar al terminar el cuarto GP, antes de cualquier ceremonia o navegación.
 // El ID estable del campeonato permite repetir la llamada sin duplicar el podio.
 const guardarPodio=useCallback((c:Campeonato)=>{
  if(c.resultados.length!==TOTAL_GP||campeonatosRegistrados.current.has(c.id))return;
  const dato=extraerCampeonato(c);
  if(dato)encolarRecord({tipo:'campeonato',dato});
  campeonatosRegistrados.current.add(c.id);
 },[]);
 const guardarResultado=useCallback((carrera:EstadisticasCarrera)=>{
  const dato=extraerVuelta(carrera,config.circuito,modo);
  if(dato)encolarRecord({tipo:'vuelta',dato});
  if(sesion.vista==='carrera'&&sesion.campeonato&&carrera.finalizada){
   const actual=sesion.campeonato;
   const registrado=registrarGP(actual,actual.resultados.length,config.circuito,carrera);
   if(registrado!==actual)guardarPodio(registrado);
  }
 },[config.circuito,modo,sesion,guardarPodio]);
 useEffect(()=>{
  if(sesion.vista==='clasificacion'||sesion.vista==='calendario')guardarPodio(sesion.campeonato);
 },[sesion,guardarPodio]);

 function comenzar(c:ConfiguracionPartida, calendario?:readonly IdEscenario[]) {
  setAvisoRecord('');
  setRecordsAbiertos(false);
  const campeonato=calendario?crearCampeonato(c,calendario):null;
  const inicial=campeonato?{...campeonato.configuracion}:c;
  aplicarConfiguracion(inicial);
  guardarNombrePiloto(c.nombrePiloto);
  setConfig(inicial);
  setModo(campeonato?'campeonato':'simple');
  setSesion({vista:'carrera',campeonato});
 }

 function volver() {
  if(sesion.vista!=='clasificacion')return;
  if(sesion.campeonato.resultados.length===TOTAL_GP)setSesion({vista:'menu'});
  else setSesion({vista:'calendario',campeonato:sesion.campeonato});
 }

 function terminarTorneo() {
  if(sesion.vista!=='calendario')return;
  if(window.confirm('¿Finalizar el torneo? Se cerrará el campeonato actual y volverás al menú inicial.')) {
   setSesion({vista:'menu'});
  }
 }

 /** El regreso desde un GP guarda la fecha y nunca cancela todo el torneo. */
 function volverDesdeCarrera(carrera:EstadisticasCarrera,audio:Pick<ConfiguracionPartida,'volumen'|'silencio'>) {
  if(sesion.vista!=='carrera')return;
  const actual=sesion.campeonato;
  if(actual){
   if(!carrera.finalizada && !window.confirm('¿Abandonar este Gran Premio? Tu piloto no sumará puntos en esta fecha. Podrás continuar con las carreras restantes.'))return;
   const registrar=carrera.finalizada?registrarGP:registrarAbandonoGP;
   const registrado=registrar(actual,actual.resultados.length,config.circuito,carrera);
   if(registrado===actual)return;
   guardarPodio(registrado);
   setConfig(c=>({...c,...audio}));
   setSesion(s=>s===sesion?{vista:'calendario',campeonato:registrado}:s);
   return;
  }
  if(!carrera.finalizada && !window.confirm('¿Volver a la selección de circuitos? Se perderá la carrera actual.'))return;
  setConfig(c=>({...c,...audio}));
  setSesion({vista:'menu',regresoCircuitos:true});
 }

 function finalizarGP(carrera:EstadisticasCarrera, audio:Pick<ConfiguracionPartida,'volumen'|'silencio'>) {
  if(sesion.vista!=='carrera'||!sesion.campeonato)return;
  const actual=sesion.campeonato;
  const indice=actual.resultados.length;
  const registrado=registrarGP(actual,indice,config.circuito,carrera);
  if(registrado===actual)return;
  guardarPodio(registrado);
  setConfig(c=>({...c,...audio}));
  // La identidad de la sesión impide duplicar un resultado ante eventos repetidos.
  setSesion(s=>s===sesion?{vista:carrera.descalificada?'calendario':'clasificacion',campeonato:registrado}:s);
 }

 function siguiente() {
  if((sesion.vista!=='clasificacion'&&sesion.vista!=='calendario')||sesion.campeonato.resultados.length>=TOTAL_GP)return;
  setAvisoRecord('');
  const campeonato=sesion.campeonato;
  const siguienteConfig={...campeonato.configuracion,circuito:campeonato.calendario[campeonato.resultados.length],volumen:config.volumen,silencio:config.silencio};
  // El motor previo ya está desmontado. Aplicar la pista y montar un motor limpio.
  aplicarConfiguracion(siguienteConfig);
  setConfig(siguienteConfig);
  setSesion({vista:'carrera',campeonato});
 }

 useEffect(()=>{window.scrollTo(0,0);},[sesion.vista,recordsAbiertos]);
 return <div className={`app-gp flex min-h-screen flex-col bg-slate-900 ${enCarrera?'app-en-carrera':'app-en-menu'}`}>
  <main className="contenido-app mx-auto w-full max-w-6xl flex-1 px-4 py-6">
   {sesion.vista==='carrera'?<PantallaCarrera key={sesion.campeonato?'gp-'+sesion.campeonato.resultados.length:'simple'} volumenInicial={config.volumen} silencioInicial={config.silencio} onVolver={volverDesdeCarrera} onResultado={guardarResultado} avisoRecord={avisoRecord}
    campeonato={sesion.campeonato?{numero:sesion.campeonato.resultados.length+1,total:TOTAL_GP,onFinalizar:finalizarGP}:undefined}/>:
    sesion.vista==='clasificacion'?<ClasificacionCampeonato campeonato={sesion.campeonato} onSiguiente={siguiente} onVolver={volver}/>:
     sesion.vista==='calendario'?<CalendarioCampeonato campeonato={sesion.campeonato} onSiguiente={siguiente} onClasificacion={()=>setSesion({vista:'clasificacion',campeonato:sesion.campeonato})} onFinalizar={terminarTorneo}/>:
     <><div hidden={recordsAbiertos}><MenuPrincipal inicial={config} modoInicial={modo} regresoCircuitos={sesion.regresoCircuitos} comenzar={comenzar} abrirRecords={()=>setRecordsAbiertos(true)}/></div>
       {recordsAbiertos&&<Records circuitoInicial={config.circuito} volver={()=>setRecordsAbiertos(false)}/>}</>}
  </main><PiePagina/>
  {avisoRecord&&!enCarrera&&<div className="records-aviso" role="status"><span>✓ {avisoRecord}</span><button type="button" aria-label="Cerrar aviso de récord" onClick={()=>setAvisoRecord('')}>×</button></div>}
 </div>;
}
