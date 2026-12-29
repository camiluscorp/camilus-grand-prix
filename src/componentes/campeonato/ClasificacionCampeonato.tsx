import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Flag, Trophy } from 'lucide-react';
import { APLICACION } from '../../constantes/aplicacion';
import { ESCENARIOS } from '../../escenarios/escenarioActivo';
import { clasificarCampeonato, etiquetaResultadoGP, TOTAL_GP, type Campeonato, type ClasificadoPiloto, type ClasificadoConstructor, type ResultadoGP } from '../../utilidades/campeonato/temporada';
import DialogoSeleccion from '../menu/DialogoSeleccion';
import MonoplazaGaraje from '../menu/MonoplazaGaraje';
import PuntuacionCampeonato from './PuntuacionCampeonato';
import { animarFuegos } from '../carrera/podio/fuegosArtificiales';
import { formatearTiempo } from '../../utilidades/cronometro';
import '../../estilos/menuSeleccion.css';
import '../../estilos/campeonato.css';

function TablaPilotos({filas}:{filas:ClasificadoPiloto[]}) {
 return <div className="campeonato-tabla-scroll" tabIndex={0} role="region" aria-label="Clasificación de los 20 pilotos">
  <table className="campeonato-tabla"><thead><tr><th scope="col">Pos.</th><th scope="col">Piloto · equipo</th><th scope="col">+ GP</th><th scope="col">Pts.</th></tr></thead>
   <tbody>{filas.map(f=><tr key={f.piloto.id} data-id={f.piloto.id} className={f.piloto.perfil.tipo==='jugador'?'campeonato-fila-jugador':''}>
    <td>{f.puesto}</td><td><div className="campeonato-identidad" style={{borderColor:f.piloto.color}}><strong>{f.piloto.perfil.nombre}{f.piloto.perfil.tipo==='jugador'&&<span className="campeonato-tu"> Tú</span>}</strong><small>{f.piloto.nombre}</small></div></td>
    <td className="campeonato-puntos-ultimo">+{f.ultimoGP}</td><td className="campeonato-puntos-total">{f.puntos}</td>
   </tr>)}</tbody>
  </table>
 </div>;
}
function TablaConstructores({filas,equipoJugador}:{filas:ClasificadoConstructor[];equipoJugador:string}) {
 return <div className="campeonato-tabla-scroll" tabIndex={0} role="region" aria-label="Clasificación de las 10 escuderías">
  <table className="campeonato-tabla"><thead><tr><th scope="col">Pos.</th><th scope="col">Escudería · pilotos</th><th scope="col">+ GP</th><th scope="col">Pts.</th></tr></thead>
   <tbody>{filas.map(f=><tr key={f.equipo.id} data-equipo={f.equipo.id} className={f.equipo.id===equipoJugador?'campeonato-fila-jugador':''}>
    <td>{f.puesto}</td><td><div className="campeonato-identidad" style={{borderColor:f.equipo.color}}><strong>{f.equipo.nombre}{f.equipo.id===equipoJugador&&<span className="campeonato-tu"> Tú</span>}</strong><small>{f.pilotos.map(p=>p.perfil.nombre).join(' + ')}</small></div></td>
    <td className="campeonato-puntos-ultimo">+{f.ultimoGP}</td><td className="campeonato-puntos-total">{f.puntos}</td>
   </tr>)}</tbody>
  </table>
 </div>;
}
function DetalleGP({resultado}:{resultado:ResultadoGP}) {
 return <>
  <p className="seleccion-modal-nota">{resultado.estado==='finalizado'?formatearTiempo(resultado.tiempo):etiquetaResultadoGP(resultado)} · {resultado.estado==='cancelado'?'Fecha sin largada ni puntos.':'Orden registrado al concluir tu participación.'}</p>
  <div className="campeonato-tabla-scroll resultado-gp-scroll"><table className="campeonato-tabla"><thead><tr><th scope="col">Pos.</th><th scope="col">Piloto · equipo</th><th scope="col">Pts.</th></tr></thead>
   <tbody>{resultado.filas.map(f=><tr key={f.id} className={f.jugador?'campeonato-fila-jugador':''}><td>{f.sinSalida?'—':f.descalificado?'DSQ':f.abandonado?'DNF':f.puesto}</td><td><div className="campeonato-identidad" style={{borderColor:f.color}}><strong>{f.perfil.nombre}{f.jugador&&<span className="campeonato-tu"> Tú</span>}</strong><small>{f.nombre}</small></div></td><td className="campeonato-puntos-total">{f.puntos}</td></tr>)}</tbody>
  </table></div>
 </>;
}

function CelebracionCampeonato() {
 const canvas=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  if(!canvas.current)return;
  const reducir=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const parar=animarFuegos(canvas.current,reducir);
  const elemento=canvas.current;
  const timer=window.setTimeout(()=>{parar();elemento.hidden=true;},7000);
  return ()=>{window.clearTimeout(timer);parar();elemento.hidden=false;};
 },[]);
 return <canvas className="campeonato-fuegos" ref={canvas} aria-hidden="true"/>;
}
function Campeones({pilotos,constructores,celebrar}:{pilotos:ClasificadoPiloto[];constructores:ClasificadoConstructor[];celebrar:boolean}) {
 return <div className="campeonato-campeones">
  {celebrar&&<CelebracionCampeonato/>}
  <article className="campeonato-campeon">
   <p className="campeonato-campeon-etiqueta"><Trophy size={17}/>{pilotos.length>1?'CAMPEONES DE PILOTOS':'CAMPEÓN DE PILOTOS'}</p>
   {pilotos.map(f=><div className="campeonato-campeon-fila" key={f.piloto.id}><div><h2>{f.piloto.perfil.nombre}</h2><p>{f.piloto.nombre}</p><strong>{f.puntos} pts</strong></div><MonoplazaGaraje dorsal={f.piloto.id} nombre={f.piloto.nombre} color={f.piloto.color} secundario={f.piloto.colorSecundario}/></div>)}
  </article>
  <article className="campeonato-campeon">
   <p className="campeonato-campeon-etiqueta"><Trophy size={17}/>{constructores.length>1?'CAMPEONES DE CONSTRUCTORES':'CAMPEÓN DE CONSTRUCTORES'}</p>
   {constructores.map(f=><div className="campeonato-campeon-fila" key={f.equipo.id}><div><h2>{f.equipo.nombre}</h2><p>{f.pilotos.map(p=>p.perfil.nombre).join(' + ')}</p><strong>{f.puntos} pts</strong></div><MonoplazaGaraje dorsal={f.pilotos[0].id} nombre={f.equipo.nombre} color={f.equipo.color} secundario={f.equipo.colorSecundario}/></div>)}
  </article>
 </div>;
}
export default function ClasificacionCampeonato({campeonato,onSiguiente,onVolver}:{campeonato:Campeonato;onSiguiente:()=>void;onVolver:()=>void}) {
 const [tab,setTab]=useState<'pilotos'|'constructores'>('pilotos');
 const [dialogo,setDialogo]=useState<number|'puntos'|null>(null);
 const {pilotos,constructores}=useMemo(()=>clasificarCampeonato(campeonato),[campeonato]);
 const jugador=pilotos.find(f=>f.piloto.perfil.tipo==='jugador')!;
 const equipo=constructores.find(f=>f.equipo.id===jugador.piloto.equipoId)!;
 const completados=campeonato.resultados.length;
 const final=completados===TOTAL_GP;
 const ultimo=campeonato.resultados.at(-1);
 return <section className={'seleccion-gp campeonato-pantalla'+(final?' campeonato-finalizado':'')}>
  <header className="seleccion-cabecera">
   <span className="seleccion-marca" aria-label={APLICACION.nombre}>CAMILUS <em>GP</em></span>
   <div className="seleccion-cabecera-acciones">
    <span className="seleccion-version">v{APLICACION.version}</span>
    <button type="button" className="seleccion-boton seleccion-ayuda" onClick={()=>setDialogo('puntos')}><Trophy size={16} aria-hidden="true"/> Puntuación</button>
   </div>
  </header>
  <div className="seleccion-titulo campeonato-titulo">
   <div><h1>{final?'Campeonato finalizado':'Clasificación del campeonato'}</h1><p>{completados} de {TOTAL_GP} Grandes Premios completados{!final&&ultimo?' · '+ESCENARIOS[ultimo.circuito].nombre:''}</p></div>
   {ultimo&&<button type="button" className="seleccion-boton resultado-gp-boton" onClick={()=>setDialogo(completados-1)}>Resultado del GP</button>}
  </div>
  <div className="campeonato-progreso" aria-label="Progreso del campeonato">{campeonato.calendario.map((id,i)=>{
   const r=campeonato.resultados[i],f=r?.filas.find(f=>f.jugador);
   const contenido=<><strong>GP {i+1} · {ESCENARIOS[id].nombre.replace(/ GP$/,'')}</strong><small>{r&&f?<>{r.estado==='finalizado'&&<Check size={13}/>} {etiquetaResultadoGP(r)} · +{f.puntos} pts</>:i===completados?'Próxima carrera':'Pendiente'}</small></>;
   return r?<button key={id} type="button" className={'campeonato-progreso-gp gp-completado'+(r.estado!=='finalizado'?' gp-descalificado':'')} onClick={()=>setDialogo(i)} aria-label={'Resultado GP '+(i+1)+': '+ESCENARIOS[id].nombre}>{contenido}</button>:<div key={id} className={'campeonato-progreso-gp'+(i===completados?' gp-siguiente':'')}>{contenido}</div>;
  })}</div>

  {final?
   campeonato.resultados.every(r=>r.estado==='cancelado')?<p className="calendario-fijo">No se disputó ninguna carrera; no se otorgan títulos.</p>:<Campeones pilotos={pilotos.filter(f=>f.puesto===1)} constructores={constructores.filter(f=>f.puesto===1)} celebrar={jugador.puesto===1||equipo.puesto===1}/>:
   <div className="campeonato-metricas" aria-label="Tu resumen de campeonato">
    <div className="campeonato-metrica"><div><small>Tu posición</small><strong>{jugador.puesto}º</strong></div><b className="campeonato-verde">{jugador.puntos} pts</b></div>
    <div className="campeonato-metrica"><div><small>Tu escudería</small><strong>{equipo.puesto}º</strong></div><b className="campeonato-oro">{equipo.puntos} pts</b></div>
    <div className="campeonato-metrica"><div><small>Último GP</small><strong>+{jugador.ultimoGP}</strong></div><b>puntos</b></div>
   </div>}
  <div className="campeonato-tabs" role="group" aria-label="Seleccionar clasificación">
   <button type="button" aria-pressed={tab==='pilotos'} onClick={()=>setTab('pilotos')}>Pilotos</button>
   <button type="button" aria-pressed={tab==='constructores'} onClick={()=>setTab('constructores')}>Constructores</button>
  </div>
  <div className="campeonato-tablas">
   <section className={'campeonato-panel-tabla'+(tab==='pilotos'?' tabla-visible':'')} data-tabla="pilotos">
    <header><h2>Campeonato de pilotos</h2><small>{pilotos.length} pilotos</small></header>
    <TablaPilotos filas={pilotos}/>
   </section>
   <section className={'campeonato-panel-tabla'+(tab==='constructores'?' tabla-visible':'')} data-tabla="constructores">
    <header><h2>Campeonato de constructores</h2><small>{constructores.length} equipos</small></header>
    <TablaConstructores filas={constructores} equipoJugador={equipo.equipo.id}/>
   </section>
  </div>
  <div className="seleccion-navegacion">
   <p className="seleccion-navegacion-resumen">{final?<><Flag size={14} className="inline"/> Temporada completa</>:<>Próximo GP: <strong>{ESCENARIOS[campeonato.calendario[completados]].nombre}</strong></>}</p>
   <div className="seleccion-navegacion-acciones"><button type="button" className={final?'seleccion-principal':'seleccion-boton'} onClick={onVolver}>{final?'Volver al menú':'Ver circuitos'}</button>{!final&&<button type="button" className="seleccion-principal" onClick={onSiguiente}>Siguiente GP <ArrowRight size={18}/></button>}</div>
  </div>
  {dialogo!==null&&<DialogoSeleccion titulo={dialogo==='puntos'?'Puntuación de cada Gran Premio':'GP '+(dialogo+1)+' · '+ESCENARIOS[campeonato.resultados[dialogo].circuito].nombre} cerrar={()=>setDialogo(null)}>
   {dialogo==='puntos'?<PuntuacionCampeonato/>:<DetalleGP resultado={campeonato.resultados[dialogo]}/>}
  </DialogoSeleccion>}
 </section>;
}
