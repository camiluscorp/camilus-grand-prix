import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Check, CircleHelp, Flag, UsersRound, Map, RotateCcw, Shuffle, Trophy, Timer } from 'lucide-react';
import { APLICACION } from '../../constantes/aplicacion';
import { EQUIPOS, DIFICULTADES, CONFIGURACION_INICIAL, type ConfiguracionPartida } from '../../constantes/configuracionPartida';
import { TOTAL_PARTICIPANTES, crearParrillaPilotos, type Equipo } from '../../constantes/equipos';
import { MAX_NOMBRE_PILOTO, nombrePilotoValido, normalizarNombrePiloto } from '../../utilidades/nombrePiloto';
import { ESCENARIOS, CATALOGO_CIRCUITOS, type IdEscenario } from '../../escenarios/escenarioActivo';
import { cantidadComodines } from '../../constantes/comodines';
import MonoplazaGaraje from './MonoplazaGaraje';
import MapaCircuito from './MapaCircuito';
import ParrillaPilotos from './ParrillaPilotos';
import GuiaControles from '../controles/GuiaControles';
import DialogoSeleccion from './DialogoSeleccion';
import SeleccionModo from './SeleccionModo';
import CalendarioSeleccion from './CalendarioSeleccion';
import PuntuacionCampeonato from '../campeonato/PuntuacionCampeonato';
import { sortearCalendario, TOTAL_GP, type ModoJuego } from '../../utilidades/campeonato/temporada';
import '../../estilos/menuSeleccion.css';
import '../../estilos/campeonato.css';

type Paso = 0 | 1 | 2 | 3 | 4;
type Ventana = 'pilotos' | 'sectores' | 'instrucciones' | 'puntuacion';
const CIRCUITOS = CATALOGO_CIRCUITOS;
const nivelClase = (nivel: Equipo['nivel']) => nivel === 'Puntero' ? 'nivel-puntero' : nivel === 'Media parrilla' ? 'nivel-medio' : 'nivel-desarrollo';
const opcion = (activa: boolean) => 'seleccion-opcion' + (activa ? ' opcion-activa' : '');

export default function MenuPrincipal({ inicial = CONFIGURACION_INICIAL, modoInicial = 'simple', regresoCircuitos = false, comenzar, abrirRecords }: { inicial?: ConfiguracionPartida; modoInicial?:ModoJuego; regresoCircuitos?:boolean; abrirRecords:()=>void; comenzar: (c: ConfiguracionPartida, calendario?:readonly IdEscenario[]) => void }) {
 const [c, setC] = useState(()=>({...inicial, vueltas:modoInicial==='campeonato'?1:inicial.vueltas}));
 const [modo,setModo] = useState<ModoJuego>(modoInicial);
 const [calendario,setCalendario] = useState(sortearCalendario);
 const campeonato = modo==='campeonato';
 const PASOS = ['Modo','Piloto','Escudería',campeonato?'Calendario':'Circuito','Carrera'] as const;
 const distanciaTemporada = calendario.reduce((s,id)=>s+ESCENARIOS[id].longitud,0)*c.vueltas/100000;
 const entradaRapida=regresoCircuitos&&modoInicial==='simple'&&nombrePilotoValido(inicial.nombrePiloto);
 const [paso, setPaso] = useState<Paso>(entradaRapida?3:0);
 const [errorNombre, setErrorNombre] = useState(false);
 const [ventana, setVentana] = useState<Ventana | null>(null);
 const nombreRef = useRef<HTMLInputElement>(null);
 const tituloRef = useRef<HTMLHeadingElement>(null);
 const pasoAnterior = useRef<Paso | null>(entradaRapida?null:0);
 const nombreNormalizado = normalizarNombrePiloto(c.nombrePiloto);
 const valida = nombrePilotoValido(c.nombrePiloto);
 const previa = useMemo(() => crearParrillaPilotos(c.equipo, nombrePilotoValido(c.nombrePiloto) ? normalizarNombrePiloto(c.nombrePiloto) : ''), [c.equipo, c.nombrePiloto]);
 const seleccionado = previa.find(p => p.perfil.tipo === 'jugador')!;
 const companero = previa.find(p => p.equipoId === seleccionado.equipoId && p.perfil.tipo === 'ia')!;
 const equipo = EQUIPOS[c.equipo] ?? EQUIPOS[0];
 const escenario = ESCENARIOS[campeonato?calendario[0]:c.circuito];
 const oficial = campeonato?calendario.every(id=>!!ESCENARIOS[id].oficial):!!escenario.oficial;
 const nombreVisible = valida ? nombreNormalizado : 'Tu nombre';
 const distancia = (escenario.longitud / 100000).toFixed(2);
 const reparacion = campeonato ? 'Según circuito' : oficial ? 'Solo pits' : cantidadComodines(escenario) + ' comodines';

 useEffect(() => {
  if (pasoAnterior.current !== paso) {
   pasoAnterior.current = paso;
   window.scrollTo(0, 0);
   if (paso === 1 && errorNombre) nombreRef.current?.focus();
   else tituloRef.current?.focus({ preventScroll: true });
  }
 }, [paso, errorNombre]);

 function cambiar<K extends keyof ConfiguracionPartida>(k: K, v: ConfiguracionPartida[K]) { setC(a => ({ ...a, [k]: v })); }
 function irA(p: Paso) {
  if (p > 1 && !valida) {
   setErrorNombre(true); setPaso(1); nombreRef.current?.focus(); return;
  }
  setErrorNombre(false); setPaso(p);
 }
 function enviar(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  if (paso===0) { irA(entradaRapida&&valida?3:1); return; }
  if (!valida) { setErrorNombre(true); setPaso(1); nombreRef.current?.focus(); return; }
  if (paso < 4) { irA((paso + 1) as Paso); return; }
  comenzar({ ...c, circuito:campeonato?calendario[0]:c.circuito, nombrePiloto: nombreNormalizado }, campeonato?calendario:undefined);
 }
 function cambiarModo(nuevo:ModoJuego) {
  if(nuevo===modo)return;
  setModo(nuevo);
  setC(a=>({...a,vueltas:nuevo==='campeonato'?1:CONFIGURACION_INICIAL.vueltas}));
  if(nuevo==='campeonato')setCalendario(sortearCalendario());
 }
 function restablecerAjustes() {
  setC(a => ({ ...CONFIGURACION_INICIAL, vueltas:campeonato?1:CONFIGURACION_INICIAL.vueltas, equipo: a.equipo, circuito: a.circuito, nombrePiloto: a.nombrePiloto }));
 }
 function encabezado(titulo: string, descripcion: string, accion?: React.ReactNode) {
  return <div className="seleccion-titulo">
   <div><h1 ref={tituloRef} tabIndex={-1}>{titulo}</h1><p>{descripcion}</p></div>
   {accion}
  </div>;
 }
 const coche = (e: Equipo, dorsal: number) => <MonoplazaGaraje color={e.color} secundario={e.colorSecundario} nombre={e.nombre} dorsal={dorsal}/>;

 return <form className="seleccion-gp" onSubmit={enviar} noValidate>
  <header className="seleccion-cabecera">
   <span className="seleccion-marca" aria-label={APLICACION.nombre}>CAMILUS <em>GP</em></span>
   <div className="seleccion-cabecera-acciones">
    <span className="seleccion-version">v{APLICACION.version}</span>
    <button type="button" className="seleccion-boton seleccion-ayuda boton-records-menu" onClick={abrirRecords} aria-label="Récords" title="Récords"><Timer size={17} aria-hidden="true"/><span>Récords</span></button>
    <button type="button" className="seleccion-boton seleccion-ayuda puntuacion-menu" onClick={()=>setVentana('puntuacion')} aria-label="Puntuación"><Trophy size={16} aria-hidden="true"/><span>Puntuación</span></button>
    <button type="button" className="seleccion-boton seleccion-ayuda instrucciones-menu" aria-label="Instrucciones" title="Instrucciones" onClick={() => setVentana('instrucciones')}><CircleHelp size={18} aria-hidden="true"/><span>Instrucciones</span></button>
   </div>
  </header>
  <nav className="seleccion-pasos" aria-label="Preparación de la carrera">
   {PASOS.map((nombre, i) => <button type="button" key={nombre} className={'seleccion-paso ' + (i === paso ? 'paso-actual' : i < paso ? 'paso-completado' : '')}
    aria-current={i === paso ? 'step' : undefined} onClick={() => irA(i as Paso)}>
    <span className="seleccion-paso-numero" aria-hidden="true">{i < paso ? <Check size={17}/> : i + 1}</span><strong>{nombre}</strong>
   </button>)}
  </nav>

  <section className="seleccion-pantalla" aria-label={PASOS[paso]}>
   {paso === 0 && <>
    {encabezado('Elige tu modo de juego','Una carrera a tu ritmo o una temporada corta para luchar por dos títulos.')}
    <SeleccionModo modo={modo} cambiar={cambiarModo}/>
    <button type="button" className="entrada-records" onClick={abrirRecords}>
      <span className="entrada-records-icono"><Trophy size={24} aria-hidden="true"/></span>
      <span><strong>Récords en línea</strong><small>Vueltas rápidas y ranking de campeonatos</small></span>
      <ArrowRight size={20} aria-hidden="true"/>
    </button>
   </>}
   {paso === 1 && <>
    {encabezado('Registra tu piloto', 'Tu nombre aparecerá en la parrilla, la clasificación y el podio.')}
    <div className="seleccion-registro-grid">
     <div className="seleccion-panel seleccion-campo">
      <label htmlFor="nombre-piloto">Nombre o apodo <span aria-hidden="true">*</span></label>
      <input ref={nombreRef} id="nombre-piloto" name="nombrePiloto" autoComplete="nickname" spellCheck={false} type="text" required maxLength={MAX_NOMBRE_PILOTO}
       placeholder="Escribe tu nombre" value={c.nombrePiloto} onChange={e => { cambiar('nombrePiloto', e.target.value); setErrorNombre(false); }}
       aria-invalid={errorNombre} aria-describedby={errorNombre ? 'nombre-error' : 'nombre-ayuda'}/>
      <div className="seleccion-campo-pie">
       {errorNombre ? <p id="nombre-error" role="alert">Ingresa un nombre válido de 2 a 30 caracteres. Usa letras, números, espacios o signos habituales de nombres.</p> : <p id="nombre-ayuda">Entre 2 y 30 caracteres.</p>}
       <span>{[...c.nombrePiloto].length}/{MAX_NOMBRE_PILOTO}</span>
      </div>
      <p className="seleccion-muted">El dorsal y tu compañero se asignarán según la escudería que elijas.</p>
     </div>
     <div className="seleccion-panel seleccion-credencial" style={{ '--equipo-color': equipo.color } as CSSProperties}>
      <p className="seleccion-credencial-etiqueta"><Flag size={14} aria-hidden="true"/> Tu monoplaza</p>
      <div className="seleccion-coche-grande">{coche(equipo, seleccionado.id)}</div>
      <div className="seleccion-identidad">
       <span className="seleccion-dorsal">#{seleccionado.id}</span><div><strong>{nombreVisible}</strong><p>{equipo.nombre}</p><small>Compañero: #{companero.id} · {companero.perfil.nombre}</small></div>
      </div>
     </div>
    </div>
    <div className="seleccion-cifras">
     {[['Escuderías', EQUIPOS.length], ['Pilotos en pista', TOTAL_PARTICIPANTES], ['Circuitos del Ecuador', CIRCUITOS.length]].map(([label, n]) => <div key={label}><strong>{n}</strong><span>{label}</span></div>)}
    </div>
   </>}

   {paso === 2 && <>
    {encabezado('Elige tu escudería', 'Compara los equipos y revisa el rendimiento del monoplaza que prefieras.',
     <button type="button" className="seleccion-enlace" onClick={() => setVentana('pilotos')}><UsersRound size={17} aria-hidden="true"/> Ver parrilla de pilotos</button>)}
    <div className="seleccion-garaje">
     <div className="seleccion-equipos" aria-label="Escuderías disponibles">
      {EQUIPOS.map((e, i) => <button type="button" key={e.id} className={'seleccion-equipo ' + (c.equipo === i ? 'seleccion-elegido' : '')}
       style={{ '--equipo-color': e.color } as CSSProperties} aria-pressed={c.equipo === i} onClick={() => cambiar('equipo', i)}>
       <span className="seleccion-equipo-color" aria-hidden="true"/><div className="seleccion-coche-mini">{coche(e, i * 2 + 1)}</div>
       <div className="seleccion-equipo-texto"><strong>{e.nombre}</strong><span className={nivelClase(e.nivel)}>{e.nivel}</span></div>
       {c.equipo === i && <Check className="seleccion-check" size={17} aria-hidden="true"/>}
      </button>)}
     </div>
     <aside className="seleccion-panel seleccion-equipo-detalle" style={{ '--equipo-color': equipo.color } as CSSProperties} aria-label="Detalles de la escudería seleccionada">
      <div className="seleccion-detalle-cabecera"><h2>{equipo.nombre}</h2><span className={nivelClase(equipo.nivel)}>{equipo.nivel}</span></div>
      <div className="seleccion-coche-grande">{coche(equipo, seleccionado.id)}</div>
      <div className="seleccion-velocidad"><strong>{equipo.velocidadMaxima}</strong><span>km/h · velocidad máxima</span></div>
      <div className="seleccion-metricas">
       {([['Aceleración', equipo.aceleracion, 66], ['Frenado', equipo.frenado, 165], ['Agarre', Math.round(equipo.agarre * 100), 104]] as const).map(([label, valor, max]) =>
        <div className="seleccion-metrica" key={label}><span>{label}</span><div className="seleccion-medidor" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={valor}><i style={{ width: (valor / max * 100) + '%' }}/></div><span>{valor}</span></div>)}
      </div>
      <div className="seleccion-pilotos-equipo">
       <div><span className="seleccion-dorsal-mini">#{seleccionado.id}</span><strong>{nombreVisible}</strong><small>Tú</small></div>
       <div><span className="seleccion-dorsal-mini">#{companero.id}</span><strong>{companero.perfil.nombre}</strong><small>Compañero</small></div>
      </div>
     </aside>
    </div>
   </>}

   {paso === 3 && !campeonato && <>
    {encabezado('Elige tu circuito', 'Carrera simple · '+nombreVisible+' · '+equipo.nombre,
      <button type="button" className="seleccion-boton cambiar-modo-pistas" onClick={()=>irA(0)}><Shuffle size={17} aria-hidden="true"/> Cambiar modo</button>)}
    <div className="seleccion-circuitos" aria-label="Circuitos disponibles">
     {CIRCUITOS.map(({id, nivel}) => {
      const e = ESCENARIOS[id]; const elegido = c.circuito === id;
      return <button key={id} type="button" aria-pressed={elegido} onClick={() => cambiar('circuito', id)} className={'seleccion-circuito ' + (elegido ? 'seleccion-elegido' : '')}>
       <MapaCircuito vista={e.vistaCircuito} nombre={e.nombre} mostrarLeyenda={false}/>
       <div className="seleccion-circuito-info"><div className={'seleccion-tipo ' + (e.oficial ? 'tipo-oficial' : '')}><span>{e.oficial ? 'COMPETICIÓN' : 'CALLEJERO'} <span className="seleccion-nivel-circuito">· {nivel}</span></span>{elegido && <Check size={15} aria-hidden="true"/>}</div>
        <h2>{e.nombre}</h2><p>{(e.longitud / 100000).toFixed(2)} km · {e.vistaCircuito.ubicacion}</p></div>
      </button>;
     })}
    </div>
    <div className="seleccion-circuito-detalle">
     <div><h3>{escenario.nombre} · {distancia} km</h3><p>{escenario.vistaCircuito.tipo} · {oficial ? 'Sin obstáculos urbanos · reparación solo en pits' : 'Obstáculos urbanos · reparación con comodines'}</p></div>
     <button type="button" className="seleccion-enlace" onClick={() => setVentana('sectores')}><Map size={16} aria-hidden="true"/> Ver sectores</button>
    </div>
   </>}

   {paso === 3 && campeonato && <>
    {encabezado('Tu calendario de campeonato','Cuatro circuitos distintos, sorteados entre los ocho disponibles.',
      <button type="button" className="seleccion-boton sortear-calendario" onClick={()=>setCalendario(sortearCalendario())}><Shuffle size={16} aria-hidden="true"/> Sortear de nuevo</button>)}
    <CalendarioSeleccion calendario={calendario} vueltas={c.vueltas} cambiarVueltas={n=>cambiar('vueltas',n)} piloto={seleccionado}/>
   </>}
   {paso === 4 && <>
    {encabezado(campeonato?'Configura el campeonato':'Configura la carrera', campeonato?'Los ajustes se aplicarán a los cuatro Grandes Premios.':'Ajusta las condiciones y confirma tu parrilla de salida.')}
    <div className="seleccion-configuracion">
     <div className="seleccion-panel seleccion-ajustes">
      <fieldset className="seleccion-ajuste ajuste-completo"><legend>{campeonato?'Vueltas por GP':'Vueltas'}</legend><div className="seleccion-opciones">
       {(campeonato?[1,2,3,5]:Array.from({ length: 10 }, (_, i) => i + 1)).map(n => <button type="button" key={n} aria-pressed={c.vueltas === n} className={opcion(c.vueltas === n)} onClick={() => cambiar('vueltas', n)}>{n}</button>)}
      </div></fieldset>
      {oficial ? <div className="seleccion-oficial ajuste-completo"><strong>Circuito de competición</strong><p>Sin obstáculos urbanos. Reparación exclusivamente en pits.</p></div> : <>
       <fieldset className="seleccion-ajuste ajuste-completo"><legend>Dificultad</legend><div className="seleccion-opciones">
        {(Object.keys(DIFICULTADES) as ConfiguracionPartida['dificultad'][]).map(d => <button type="button" key={d} aria-pressed={c.dificultad === d} className={opcion(c.dificultad === d)} onClick={() => setC(a => ({ ...a, dificultad: d, penalizaciones: DIFICULTADES[d] }))}>{d}</button>)}
       </div></fieldset>
       <div className="seleccion-ajuste ajuste-completo"><label htmlFor="penalizaciones-seleccion">Penalizaciones permitidas <span>{c.penalizaciones}</span></label>
        <input id="penalizaciones-seleccion" type="range" min={1} max={Math.max(10, CONFIGURACION_INICIAL.penalizaciones)} value={c.penalizaciones} onChange={e => cambiar('penalizaciones', Number(e.target.value))}/>
        <small>{campeonato?'Las penalizaciones solo se aplican en circuitos callejeros. La dificultad no modifica la IA.':'La dificultad no modifica la IA.'}</small></div>
      </>}
      <fieldset className="seleccion-ajuste"><legend>Calidad gráfica</legend><div className="seleccion-opciones">
       {(['bajo', 'medio', 'alto'] as const).map((g, i) => <button type="button" key={g} aria-pressed={c.graficos === g} className={opcion(c.graficos === g)} onClick={() => cambiar('graficos', g)}>{['Baja', 'Media', 'Alta'][i]}</button>)}
      </div></fieldset>
      <div className="seleccion-ajuste"><label htmlFor="volumen-seleccion">Volumen <span>{Math.round(c.volumen * 100)}%</span></label>
       <input id="volumen-seleccion" type="range" min={0} max={100} value={Math.round(c.volumen * 100)} disabled={c.silencio} onChange={e => cambiar('volumen', Number(e.target.value) / 100)}/>
       <label className="seleccion-silencio"><input type="checkbox" checked={c.silencio} onChange={e => cambiar('silencio', e.target.checked)}/> Silenciar sonido</label>
      </div>
      <div className="ajuste-completo"><button type="button" className="seleccion-enlace" onClick={restablecerAjustes}><RotateCcw size={15} aria-hidden="true"/> Restablecer ajustes</button></div>
     </div>
     <aside className="seleccion-panel seleccion-resumen">
      <h2>{campeonato?'Resumen de campeonato':'Resumen de salida'}</h2>
      {campeonato?<div className="resumen-calendario">{calendario.map((id,i)=><div key={id}><span>GP {i+1}</span><strong>{ESCENARIOS[id].nombre}</strong></div>)}</div>:<MapaCircuito vista={escenario.vistaCircuito} nombre={escenario.nombre} mostrarLeyenda={false}/>}
      <dl>
       {([['Piloto', nombreVisible + ' · #' + seleccionado.id], ['Escudería', equipo.nombre], [campeonato?'Formato':'Circuito', campeonato?TOTAL_GP+' Grandes Premios':escenario.nombre], ['Distancia total', (campeonato?distanciaTemporada:escenario.longitud*c.vueltas/100000).toFixed(2) + ' km'], ['Participantes', TOTAL_PARTICIPANTES + ' pilotos'], ['Reparación', reparacion]] as const).map(([label, valor]) => <div key={label}><dt>{label}</dt><dd>{valor}</dd></div>)}
      </dl>
     </aside>
    </div>
   </>}
  </section>

  <div className="seleccion-navegacion">
   <div className="seleccion-navegacion-resumen" aria-live="polite">
    {paso===0? <strong>{campeonato?'Campeonato · 4 Grandes Premios':'Carrera simple · 1 Gran Premio'}</strong>:paso===1?<>Tu inscripción · <strong>{nombreVisible}</strong></>:paso===2?<><strong>{nombreVisible}</strong> · {equipo.nombre}</>:campeonato?<><strong>{TOTAL_GP} Grandes Premios</strong> · {c.vueltas} {c.vueltas===1?'vuelta':'vueltas'} por GP · {TOTAL_PARTICIPANTES} pilotos</>:<><strong>{escenario.nombre}</strong> · {c.vueltas} {c.vueltas===1?'vuelta':'vueltas'} · {TOTAL_PARTICIPANTES} pilotos</>}
   </div>
   <div className="seleccion-navegacion-acciones">
    {paso > 0 && <button type="button" className="seleccion-boton" onClick={() => irA((paso - 1) as Paso)}><ArrowLeft size={17} aria-hidden="true"/> Atrás</button>}
    <button type="submit" className="seleccion-principal">{paso===4?(campeonato?'Iniciar campeonato':'Preparar carrera'):'Continuar'} <ArrowRight size={18} aria-hidden="true"/></button>
   </div>
  </div>

  {ventana && <DialogoSeleccion titulo={ventana === 'pilotos' ? 'Parrilla de ' + TOTAL_PARTICIPANTES + ' pilotos' : ventana === 'sectores' ? escenario.nombre : ventana==='puntuacion'?'Puntuación de cada Gran Premio':'Instrucciones de conducción'} cerrar={() => setVentana(null)}>
   {ventana === 'pilotos' ? <ParrillaPilotos pilotos={previa}/> : ventana === 'sectores' ? <><MapaCircuito vista={escenario.vistaCircuito} nombre={escenario.nombre}/><p className="seleccion-modal-nota">{escenario.vistaCircuito.ubicacion} · {distancia} km · {escenario.vistaCircuito.tipo}</p></> : ventana==='puntuacion'?<PuntuacionCampeonato/>:<GuiaControles oficial={oficial}/>}
  </DialogoSeleccion>}
 </form>;
}
