import { ArrowRight, Flag, Trophy, XCircle } from 'lucide-react';
import { APLICACION } from '../../constantes/aplicacion';
import { ESCENARIOS } from '../../escenarios/escenarioActivo';
import { clasificarCampeonato, etiquetaResultadoGP, TOTAL_GP, type Campeonato } from '../../utilidades/campeonato/temporada';
import MapaCircuito from '../menu/MapaCircuito';
import '../../estilos/menuSeleccion.css';
import '../../estilos/campeonato.css';

export default function CalendarioCampeonato({campeonato,onSiguiente,onClasificacion,onFinalizar}:{
 campeonato:Campeonato;onSiguiente:()=>void;onClasificacion:()=>void;onFinalizar:()=>void;
}){
 const completados=campeonato.resultados.length;
 const terminado=completados===TOTAL_GP;
 const ultimo=campeonato.resultados.at(-1);
 const {pilotos,constructores}=clasificarCampeonato(campeonato);
 const jugador=pilotos.find(p=>p.piloto.perfil.tipo==='jugador')!;
 const equipo=constructores.find(e=>e.equipo.id===jugador.piloto.equipoId)!;
 return <section className="seleccion-gp campeonato-pantalla calendario-en-curso">
  <header className="seleccion-cabecera">
   <span className="seleccion-marca" aria-label={APLICACION.nombre}>CAMILUS <em>GP</em></span>
   <span className="seleccion-version">v{APLICACION.version}</span>
  </header>
  <div className="seleccion-titulo campeonato-titulo">
   <div><h1>Calendario de circuitos</h1><p>{completados} de {TOTAL_GP} GP registrados · {jugador.piloto.perfil.nombre} · {equipo.equipo.nombre}</p></div>
   <button className="seleccion-boton torneo-finalizar" type="button" onClick={onFinalizar}><XCircle size={17}/> Finalizar torneo</button>
  </div>
  {ultimo&&<div className={'calendario-aviso '+(ultimo.estado==='finalizado'?'calendario-aviso-ok':'calendario-aviso-salida')} role="status">
   <Flag size={19}/><div><strong>{ESCENARIOS[ultimo.circuito].nombre} · {etiquetaResultadoGP(ultimo)}</strong><p>{terminado?'Has llegado al final del calendario.':ultimo.estado==='finalizado'?'Resultado registrado. Continúa con el siguiente GP.':'Tu progreso se mantiene. Puedes disputar los circuitos restantes.'}</p></div>
  </div>}
  <div className="calendario-gp-grid" aria-label="Calendario del campeonato">
   {campeonato.calendario.map((id,i)=>{
    const e=ESCENARIOS[id],r=campeonato.resultados[i],siguiente=i===completados;
    const puntos=r?.filas.find(f=>f.jugador)?.puntos;
    return <article key={id} className={'calendario-gp-tarjeta '+(r?'calendario-disputado':siguiente?'calendario-proximo':'')} data-circuito={id}>
     <header><strong>GP {i+1} / {TOTAL_GP}</strong><span className={e.oficial?'calendario-oficial':'calendario-callejero'}>{e.oficial?'Oficial':'Callejero'}</span></header>
     <MapaCircuito vista={e.vistaCircuito} nombre={e.nombre} mostrarLeyenda={false}/>
     <div className="calendario-gp-info"><h2>{e.nombre}</h2><p>{(e.longitud/100000).toFixed(2)} km · {e.vistaCircuito.ubicacion}</p></div>
     <div className={'calendario-estado-gp '+(r&&r.estado!=='finalizado'?'calendario-gp-dnf':siguiente?'calendario-gp-activo':'')}><span>{r?etiquetaResultadoGP(r):siguiente?'Siguiente GP':'Pendiente'}</span>{r&&<strong>+{puntos} pts</strong>}</div>
    </article>;
   })}
  </div>
  <div className="campeonato-metricas calendario-metricas" aria-label="Resumen del torneo">
   <div className="campeonato-metrica"><div><small>Tu piloto</small><strong>{jugador.puntos}</strong></div><b className="campeonato-verde">pts</b></div>
   <div className="campeonato-metrica"><div><small>Tu escudería</small><strong>{equipo.puntos}</strong></div><b className="campeonato-oro">pts</b></div>
   <div className="campeonato-metrica"><div><small>GP restantes</small><strong>{TOTAL_GP-completados}</strong></div><b>de {TOTAL_GP}</b></div>
  </div>
  <div className="seleccion-navegacion">
   <p className="seleccion-navegacion-resumen">{terminado?'Calendario completo':<>Próximo GP: <strong>{ESCENARIOS[campeonato.calendario[completados]].nombre}</strong></>}</p>
   <div className="seleccion-navegacion-acciones">
    <button type="button" className={terminado?'seleccion-principal':'seleccion-boton'} onClick={onClasificacion}><Trophy size={16}/>{terminado?'Ver clasificación final':'Ver clasificación'}</button>
    {!terminado&&<button type="button" className="seleccion-principal" onClick={onSiguiente}>Siguiente GP <ArrowRight size={18}/></button>}
   </div>
  </div>
 </section>;
}
