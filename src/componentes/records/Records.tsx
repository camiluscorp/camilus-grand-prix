import { useEffect, useState, useSyncExternalStore } from 'react';
import { ArrowLeft, Clock, Trophy, RefreshCw, Medal, AlertCircle, CloudUpload } from 'lucide-react';
import { APLICACION } from '../../constantes/aplicacion';
import { EQUIPOS } from '../../constantes/equipos';
import { CATALOGO_CIRCUITOS, ESCENARIOS, type IdEscenario } from '../../escenarios/escenarioActivo';
import { firebaseConfigurado } from '../../servicios/records/configuracion';
import { observarRecords, estadoRecords, sincronizarRecords, mensajeErrorRecords } from '../../servicios/records/cola';
import { formatearMilisegundos, type Publicado, type RecordVuelta, type RecordCampeonato } from '../../servicios/records/modelos';
import type { CursorHistorial } from '../../servicios/records/firebase';
import '../../estilos/records.css';

type Vista='vueltas'|'campeonatos'|'historial';
type Datos =
 | {vista:'vueltas';uid:string;filas:Publicado<RecordVuelta>[];propio:Publicado<RecordVuelta>|null}
 | {vista:'campeonatos';uid:string;filas:Publicado<RecordCampeonato>[];propio:Publicado<RecordCampeonato>|null;omitidos:number}
 | {vista:'historial';uid:string;filas:Publicado<RecordCampeonato>[];cursor:CursorHistorial|undefined;omitidos:number};
const fechaFmt=new Intl.DateTimeFormat('es-EC',{day:'2-digit',month:'short',year:'numeric'});
const horaFmt=new Intl.DateTimeFormat('es-EC',{hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
const fecha=(ms:number)=>fechaFmt.format(ms)+' · '+horaFmt.format(ms);
const modo=(m:RecordVuelta['modo'])=>m==='simple'?'Carrera simple':'Campeonato';
const metales=['Oro','Plata','Bronce'] as const;
function Metal({posicion}:{posicion:1|2|3}){
 return <span className={'records-medalla metal-'+posicion}><Medal size={16} aria-hidden="true"/>{posicion}.º {metales[posicion-1]}</span>;
}
function Equipo({id}:{id:string}){
 const e=EQUIPOS.find(e=>e.id===id);
 return <span className="records-equipo"><i style={{background:e?.color??'#94a3b8'}}/>{e?.nombre??id}</span>;
}
function Fecha({ms}:{ms:number}){
 return <time className="records-fecha" dateTime={new Date(ms).toISOString()}>{fechaFmt.format(ms)}<small>{horaFmt.format(ms)}</small></time>;
}
function Identidad({r,uid}:{r:Publicado<RecordVuelta|RecordCampeonato>;uid:string}){
 return <div className="records-identidad"><strong>{r.piloto}{r.uid===uid&&<span className="records-tu">TÚ</span>}</strong><Equipo id={r.equipoId}/></div>;
}
function Destacado({r,vista}:{r:Publicado<RecordVuelta|RecordCampeonato>;vista:Vista}){
 return <article className="records-destacado">
  <div><p className="records-acento"><Trophy size={16} aria-hidden="true"/>{vista==='vueltas'?'Récord del circuito':vista==='historial'?'Último podio registrado':'Mejor campeonato registrado'}</p>
   <div className="records-marca-tiempo">{'tiempoMs' in r?formatearMilisegundos(r.tiempoMs):<>{r.puntos} <small>/ 100 PTS</small></>}</div>
   <strong className="records-lider">{r.piloto}</strong><Equipo id={r.equipoId}/>
  </div>
  <div className="records-destacado-detalles">
   <div><small>{'modo' in r?'Modo de juego':'Resultado final'}</small><strong>{'modo' in r?modo(r.modo):<Metal posicion={r.posicion}/>}</strong></div>
   <div><small>Fecha y hora</small><strong>{fecha(r.fechaHora)}</strong></div>
  </div>
 </article>;
}
function DetalleCampeonato({r}:{r:Publicado<RecordCampeonato>}){
 return <details className="records-calendario"><summary>Ver 4 circuitos · {r.victorias} {r.victorias===1?'victoria':'victorias'}</summary><ol>{r.calendario.map(c=><li key={c}>{ESCENARIOS[c].nombre}</li>)}</ol></details>;
}
export default function Records({circuitoInicial,volver}:{circuitoInicial:IdEscenario;volver:()=>void}){
 const [tab,setTab]=useState<'vueltas'|'campeonatos'>('vueltas');
 const [historial,setHistorial]=useState(false);
 const vista:Vista=tab==='vueltas'?'vueltas':historial?'historial':'campeonatos';
 const [circuito,setCircuito]=useState(circuitoInicial);
 const [datos,setDatos]=useState<Datos|null>(null);
 const [cargando,setCargando]=useState(false);
 const [error,setError]=useState<string|null>(null);
 const [revision,actualizar]=useState(0);
 const [mas,setMas]=useState(false);
 const cola=useSyncExternalStore(observarRecords,estadoRecords);
 useEffect(()=>{
  let vigente=true;
  setDatos(null);setError(null);setMas(false);
  if(!firebaseConfigurado){setCargando(false);return;}
  setCargando(true);
  // La lectura no bloquea al usuario: una conexión lenta puede terminar después del aviso.
  const reloj=setTimeout(()=>{if(vigente){setCargando(false);setError('La conexión está tardando. Puedes actualizar o volver al menú.');}},15000);
  void (async()=>{
   try{
    await sincronizarRecords();
    const api=await import('../../servicios/records/firebase');
    const d:Datos=vista==='vueltas'?{vista,...await api.consultarVueltas(circuito)}:
      vista==='campeonatos'?{vista,...await api.consultarCampeonatos()}:{vista,...await api.consultarHistorial()};
    if(vigente){setDatos(d);setError(null);}
   }catch(e){if(vigente)setError(mensajeErrorRecords(e));}
   finally{clearTimeout(reloj);if(vigente)setCargando(false);}
  })();
  return ()=>{vigente=false;clearTimeout(reloj);};
 },[vista,circuito,revision]);
 async function cargarMas(){
  if(datos?.vista!=='historial'||!datos.cursor||mas)return;
  const actual=datos;
  setMas(true);setError(null);
  try {
   const api=await import('../../servicios/records/firebase');
   const r=await api.consultarHistorial(actual.cursor);
   setDatos(d=>d===actual?{...actual,filas:[...actual.filas,...r.filas],omitidos:actual.omitidos+r.omitidos,cursor:r.cursor}:d);
  }catch(e){setError(mensajeErrorRecords(e));}
  finally{setMas(false);}
 }
 const filas=datos?.vista===vista?datos.filas:[];
 const propio=datos?.vista===vista&&datos.vista!=='historial'?datos.propio:null;
 const fueraTop=!!propio&&!filas.some(r=>r.uid===propio.uid);
 const titulo=vista==='vueltas'?'Top 10 · Vuelta rápida':vista==='campeonatos'?'Top 10 · Campeonatos':'Mis campeonatos en el podio';
 return <section className="records-pantalla">
  <header className="seleccion-cabecera">
   <span className="seleccion-marca">CAMILUS <em>GP</em></span>
   <div className="seleccion-cabecera-acciones"><span className="seleccion-version">v{APLICACION.version}</span><button type="button" className="seleccion-boton" onClick={volver}><ArrowLeft size={17}/> Volver al menú</button></div>
  </header>
  <div className="records-titulo"><div><h1>Récords</h1><p>Las vueltas más rápidas y los mejores resultados de campeonato.</p></div>
    <button type="button" className="seleccion-boton" onClick={()=>actualizar(n=>n+1)} disabled={cargando||!firebaseConfigurado}><RefreshCw size={16} className={cargando?'records-girando':''}/> Actualizar</button></div>
  <div className="records-tabs" role="group" aria-label="Tipo de récord">
   <button type="button" aria-pressed={tab==='vueltas'} onClick={()=>setTab('vueltas')}><Clock size={19}/> Vueltas rápidas</button>
   <button type="button" aria-pressed={tab==='campeonatos'} onClick={()=>setTab('campeonatos')}><Trophy size={19}/> Campeonatos</button>
  </div>
  {tab==='vueltas'?<div className="records-filtros"><label htmlFor="records-circuito">Circuito<select id="records-circuito" value={circuito} onChange={e=>setCircuito(e.target.value as IdEscenario)}>{CATALOGO_CIRCUITOS.map(c=><option key={c.id} value={c.id}>{ESCENARIOS[c.id].nombre}</option>)}</select></label><span>{ESCENARIOS[circuito].oficial?'Competición':'Callejero'} · {(ESCENARIOS[circuito].longitud/100000).toFixed(2)} km</span></div>:
   <div className="records-filtros"><div><strong>4 Grandes Premios · 100 puntos máximos</strong><p>Cada podio es un resultado independiente</p></div><div className="records-filtro-historial" role="group" aria-label="Tipo de ranking"><button type="button" aria-pressed={!historial} onClick={()=>setHistorial(false)}>Ranking global</button><button type="button" aria-pressed={historial} onClick={()=>setHistorial(true)}>Mis podios</button></div></div>}
  {cola.cantidad>0&&<div className="records-estado records-pendiente" role="status"><CloudUpload size={19}/><div><strong>{cola.cantidad} {cola.cantidad===1?'resultado pendiente':'resultados pendientes'} de sincronización</strong><p>{cola.sincronizando?'Publicando en Firebase…':cola.error??'Se publicarán al recuperar la conexión.'}{!cola.persistente?' El navegador no permite guardar la cola; no cierres esta página.':''}</p></div></div>}
  {!firebaseConfigurado?<div className="records-estado" role="status"><AlertCircle size={22}/><div><strong>Firebase pendiente de configuración</strong><p>La competición sigue disponible. Completa VITE_FIREBASE_API_KEY en .env.local y vuelve a compilar para ver y publicar los récords.</p></div></div>:
    error?<div className="records-estado" role="alert"><AlertCircle size={22}/><div><strong>No se pudo consultar el ranking</strong><p>{error}</p></div><button className="seleccion-boton" onClick={()=>actualizar(n=>n+1)}>Reintentar</button></div>:
    cargando?<div className="records-estado" role="status"><RefreshCw className="records-girando" size={22}/><div><strong>Consultando récords…</strong><p>Conectando con Firebase.</p></div></div>:null}
  {filas.length>0&&<Destacado r={filas[0]} vista={vista}/>}
  <div className="records-lista">
   <div className="records-lista-cabecera"><h2>{titulo}</h2><span>{vista==='vueltas'?'Menor tiempo primero':vista==='historial'?(datos?.vista==='historial'?filas.length+' '+(datos.cursor?'podios cargados':'podios'):'Más recientes primero'):'Mayor puntaje primero'}</span></div>
   {filas.length>0&&datos?<><div className="records-fila records-columnas" aria-hidden="true"><span>{vista==='historial'?'N.º':'Ranking'}</span><span>Piloto / escudería</span><span>{vista==='vueltas'?'Tiempo':'Puntos'}</span><span>{vista==='vueltas'?'Modo':'Pos. final'}</span><span>Fecha y hora</span></div>
    {filas.map((r,i)=><div key={'campeonatoId' in r?r.uid+':'+r.campeonatoId:r.uid} className={'records-fila '+(r.uid===datos.uid?'records-fila-tu':'')}>
     <span className={'records-puesto puesto-'+(i+1)}>{vista==='historial'?i+1:'#'+(i+1)}</span>
     <Identidad r={r} uid={datos.uid}/>
     <span className="records-valor">{'tiempoMs' in r?formatearMilisegundos(r.tiempoMs):<>{r.puntos} <small>PTS</small></>}</span>
     <div className="records-categoria">{'modo' in r?<span className={'records-modo modo-'+r.modo}>{modo(r.modo)}</span>:<Metal posicion={r.posicion}/>}</div>
     <Fecha ms={r.fechaHora}/>{vista==='historial'&&'campeonatoId' in r&&<DetalleCampeonato r={r}/>}
    </div>)}</>:<div className="records-vacio"><Trophy size={28}/><strong>{datos?'Aún no hay récords registrados':cargando?'Cargando clasificación…':'Ranking sin datos disponibles'}</strong><p>{datos?(vista==='historial'?'Tus campeonatos finalizados en el podio aparecerán aquí.':'Completa una carrera válida o un campeonato en el podio y publica tu resultado.'): 'No se muestran resultados inventados ni simulados.'}</p></div>}
   {datos?.vista==='historial'&&datos.cursor&&<div className="records-mas"><button className="seleccion-boton" disabled={mas} onClick={()=>void cargarMas()}>{mas?'Cargando…':'Ver más podios'}</button></div>}
  </div>
  {datos&&datos.vista===vista&&datos.vista!=='vueltas'&&datos.omitidos>0&&<div className="records-estado" role="status"><AlertCircle size={20}/><div><strong>{datos.omitidos} {datos.omitidos===1?'registro no visible':'registros no visibles'}</strong><p>Se encontraron documentos con campos incompletos o inválidos. Se conservan en Firebase; no se han eliminado ni modificado.</p></div></div>}
  {fueraTop&&propio&&<div className="records-personal"><strong>Tu mejor resultado (fuera del Top 10)</strong><div><Identidad r={propio} uid={propio.uid}/><b>{'tiempoMs' in propio?formatearMilisegundos(propio.tiempoMs):propio.puntos+' pts'}</b><Fecha ms={propio.fechaHora}/></div></div>}
  {datos?.vista==='historial'&&<details className="records-identidad-navegador"><summary>Identificación de este navegador</summary><p>Los podios personales se asocian a este UID de Firebase, no al nombre del piloto.</p><code>{datos.uid}</code></details>}
  <p className="records-nota">{vista==='vueltas'?'Una mejor vuelta válida por piloto y circuito, en cualquiera de los dos modos.':vista==='campeonatos'?'Todos los podios compiten por el Top 10, incluso varios del mismo piloto. Desempates: posición final, victorias y fecha de registro.':'Cada campeonato completado en el podio se conserva en tu historial.'} Las fechas se muestran en la zona horaria de tu dispositivo.</p>
 </section>;
}
