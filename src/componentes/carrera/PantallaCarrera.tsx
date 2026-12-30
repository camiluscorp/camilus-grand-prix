import type { EstadisticasCarrera } from '../../modelos/Carrera';
import type { ConfiguracionPartida } from '../../constantes/configuracionPartida';
import { APLICACION } from "../../constantes/aplicacion";
import { useCallback, useEffect, useMemo, useRef } from "react";
import {obtenerPodio} from "../../motor/carrera/podio";
import PodioGanadores from "./podio/PodioGanadores";
import { Menu, X, Volume2, Gamepad2, House } from "lucide-react";
import { cantidadComodines } from "../../constantes/comodines";
import BarraMovil from "./BarraMovil";
import AvisoObstaculo from "./AvisoObstaculo";
import GuiaControles from "../controles/GuiaControles";
import HudCarrera from "./HudCarrera";
import {
  Activity,
  AlertTriangle,
  Flag,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Wrench,
  CheckCircle,
} from "lucide-react";

import { OBSTACULOS } from "../../constantes/obstaculos";
import { CONDUCCION } from "../../constantes/conduccion";
import { obtenerEscenarioActivo } from "../../escenarios/escenarioActivo";

import { useMotorGrafico } from "../../hooks/useMotorGrafico";

import CanvasCarrera from "./CanvasCarrera";
import IndicadoresCarrera from "./IndicadoresCarrera";
import ClasificacionCarrera from "./ClasificacionCarrera";
import { formatearTiempo } from "../../utilidades/cronometro";

import ControlesConduccion from "../controles/ControlesConduccion";

interface ContextoGP {
 numero:number;
 total:number;
 onFinalizar:(resultado:EstadisticasCarrera,audio:Pick<ConfiguracionPartida,'volumen'|'silencio'>)=>void;
}
export default function PantallaCarrera({ volumenInicial = .55, silencioInicial = false, onVolver, campeonato, onResultado, avisoRecord }: { volumenInicial?: number; silencioInicial?: boolean; onVolver: (resultado:EstadisticasCarrera,audio:Pick<ConfiguracionPartida,'volumen'|'silencio'>) => void; campeonato?:ContextoGP; onResultado?:(resultado:EstadisticasCarrera)=>void; avisoRecord?:string }) {

  const {
    senalMovil, comodines, usarComodin, pits, pedirPits, pulsarMapa, avisoRestauracion, consultarCarrera,
    volumen, setVolumen, silencio, setSilencio,
    canvasRef, mapaRef,
    estado,
    estadisticas,
    carrera,
    penalizaciones,
    segundosRestantes,

    iniciar,
    pausar,
    reiniciar,
    cambiarControl,

  } = useMotorGrafico(volumenInicial, silencioInicial);

  const dialogo = useRef<HTMLDialogElement>(null);
  const ayuda = useRef<HTMLDialogElement>(null);
  function abrirMenu() { pausar(); dialogo.current?.showModal(); }
  const escenario = obtenerEscenarioActivo();
  const permitirComodines = cantidadComodines(escenario) > 0;
  const podio=useMemo(()=>obtenerPodio(estado,carrera),[estado,carrera]);
  const pilotoJugador=carrera.clasificacion.find(f=>f.jugador);
  const entregado=useRef(false);
  const recordEntregado=useRef(false);
  useEffect(()=>{
    if(!carrera.finalizada){recordEntregado.current=false;return;}
    if(recordEntregado.current)return;
    recordEntregado.current=true;
    onResultado?.(carrera);
  },[carrera,onResultado]);
  const entregarResultado=useCallback(()=>{
    if(!campeonato||estado!=='finalizado'||!carrera.finalizada||entregado.current)return;
    entregado.current=true;
    campeonato.onFinalizar(carrera,{volumen,silencio});
  },[campeonato,estado,carrera,volumen,silencio]);
  useEffect(()=>{
    // Los tres primeros conservan la ceremonia original antes de ver la tabla acumulada.
    if(estado==='finalizado'&&!podio)entregarResultado();
  },[estado,podio,entregarResultado]);
  const bloqueoReinicio=!!campeonato&&carrera.finalizada;
  const salir=()=>onVolver(consultarCarrera(),{volumen,silencio});
  const accionFinal=campeonato?entregarResultado:salir;
  const textoFinal=campeonato?(carrera.descalificada?'Calendario de circuitos':'Ver clasificación'):'Elegir circuito';

  const ejecutando =
    estado === "ejecutando";

  const desacelerando = estado === "desacelerando";
  const activa = ejecutando || desacelerando;
  const asistido=!!pits&&["aproximacion","entrada","servicio","salida"].includes(pits.fase);
  const etiquetaPits=pits?.fase==="solicitado"?`PITS solicitados · ${pits.distancia} m`:pits?.fase==="aproximacion"?"Aproximación automática · frenando":pits?.fase==="entrada"?"PIT LANE · máximo 80 km/h":pits?.fase==="servicio"?`Servicio · ${Math.ceil(pits.segundos)} s`:pits?.fase==="salida"?"Reincorporación automática":"";
  const repararDisponible=permitirComodines && ejecutando && senalMovil.salida && !asistido && comodines>0 && estadisticas.danos>0;
  const pitsDisponible=!!pits&&ejecutando&&pits.disponible;

  const alertaReparacion=ejecutando&&senalMovil.salida&&estadisticas.danos>50&&!asistido&&(!pits||pits.fase==='libre');

  const avisoPenalizacion = ejecutando && penalizaciones.aviso > 0 && penalizaciones.ultimo !== null;
  const avisoPeligro = ejecutando && estadisticas.velocidad > 0 && !avisoPenalizacion && penalizaciones.peligro !== null;

  const porcentajeVelocidad =
    (estadisticas.velocidad /
      CONDUCCION.velocidadMaxima) * 100;

  return (
    <section className="pantalla-carrera overflow-hidden rounded-xl border border-slate-700 bg-slate-800">
      <header className="encabezado-carrera cabecera-carrera-unificada">
        <div className="marca-carrera">
          <div className="marca-carrera-icono"><Flag size={22} className="text-red-500" /></div>
          <div><h1>CAMILUS <span>GP</span></h1><p>{APLICACION.descripcion}</p></div>
        </div>
        <div className="titulo-circuito">
          <h2>{escenario.nombre}{campeonato&&<span className="campeonato-etiqueta-carrera">GP {campeonato.numero}/{campeonato.total}</span>}</h2>
          <p>{carrera.vueltasTotales} {carrera.vueltasTotales === 1 ? "vuelta" : "vueltas"} · {(escenario.longitud * carrera.vueltasTotales / 100_000).toFixed(2)} km</p>
        </div>
        <span className="version-carrera">v{APLICACION.version}</span>
        <button type="button" className="boton-menu-gp" onClick={abrirMenu} aria-label="Abrir menú de carrera"><Menu size={22}/></button>
      </header>
      {/* Escenario de carrera */}
      <div className="zona-juego">
        <BarraMovil senal={senalMovil} activa={activa} estado={estado} comodines={comodines}
          permitirComodines={permitirComodines} repararDisponible={repararDisponible}
          pits={pits?{solicitado:pits.fase==="solicitado",disponible:pitsDisponible}:undefined} pedirPits={pedirPits}
          vuelta={carrera.vueltaActual} vueltas={carrera.vueltasTotales} puesto={carrera.puesto}
          participantes={carrera.participantes}
          reparar={usarComodin} alternar={estado === "finalizado" ? accionFinal : activa ? pausar : iniciar}
          reiniciar={reiniciar} bloqueoReinicio={bloqueoReinicio} campeonato={!!campeonato} />
        <div className="zona-conduccion">

      <div className="marco-vista-pista">
      <div className="vista-pista relative overflow-hidden bg-slate-950">

        <CanvasCarrera
          canvasRef={canvasRef}
        />

        <HudCarrera mapaRef={mapaRef} pulsarMapa={pulsarMapa} senal={senalMovil} danos={estadisticas.danos}
          comodines={comodines} permitirComodines={permitirComodines}
          repararDisponible={repararDisponible} reparar={usarComodin}
          penalizaciones={penalizaciones} maximoImpactos={OBSTACULOS.maximoImpactos}
          pits={pits??null} pitsDisponible={pitsDisponible} etiquetaPits={etiquetaPits} pedirPits={pedirPits}/>

        {/* Indicador de rendimiento */}

        <div className="fps-carrera absolute left-2 top-2 flex items-center gap-2 rounded-md bg-slate-950/80 px-2 py-1.5 sm:left-3 sm:top-3 sm:px-3 sm:py-2">

          <Activity
            size={14}
            className="text-green-400"
          />

          <span className="font-mono text-[10px] text-white sm:text-xs">
            {estadisticas.fps} FPS
          </span>

        </div>

        {/* Advertencia fuera de pista */}

        {estadisticas.fueraPista &&
          ejecutando && !avisoPenalizacion && !avisoPeligro && (

          <div className="aviso-estado-hud absolute left-1/2 top-2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-md bg-amber-500/90 px-3 py-2 text-xs font-bold text-slate-950 sm:top-4">

            <AlertTriangle size={16} />

            Fuera de pista

          </div>

        )}

        {(avisoPenalizacion || avisoPeligro) && <AvisoObstaculo penalizaciones={penalizaciones} impacto={avisoPenalizacion}/>}

        {/* Velocímetro */}

        <div className="velocidad-pista absolute bottom-2 left-2 rounded-lg border border-white/10 bg-slate-950/85 p-2 backdrop-blur-sm sm:bottom-4 sm:left-4 sm:p-4">

          <p className="text-[9px] uppercase tracking-wider text-slate-400 sm:text-xs">
            Velocidad
          </p>

          <div className="flex items-baseline gap-1">

            <span className="text-2xl font-bold italic tabular-nums text-white sm:text-5xl">

              {Math.round(
                estadisticas.velocidad,
              )}

            </span>

            <span className="text-[10px] text-slate-300 sm:text-sm">
              km/h
            </span>

          </div>

          <div
            role="progressbar"
            aria-label="Velocidad"
            aria-valuemin={0}
            aria-valuemax={CONDUCCION.velocidadMaxima}
            aria-valuenow={Math.round(
              estadisticas.velocidad,
            )}
            className="mt-2 h-1.5 w-20 overflow-hidden rounded-full bg-slate-700 sm:h-2 sm:w-40"
          >

            <div
              className={`h-full rounded-full ${
                estadisticas.fueraPista
                  ? "bg-amber-400"
                  : "bg-red-500"
              }`}
              style={{
                width: `${porcentajeVelocidad}%`,
              }}
            />

          </div>

        </div>

        {/* Indicador de marcha */}

        <div className="marcha-pista absolute bottom-2 right-2 min-w-14 rounded-lg border border-white/10 bg-slate-950/85 p-2 text-center backdrop-blur-sm sm:bottom-4 sm:right-4 sm:min-w-24 sm:p-4">

          <p className="text-[9px] uppercase tracking-wider text-slate-400 sm:text-xs">
            Marcha
          </p>

          <p className="text-3xl font-bold tabular-nums text-white sm:text-5xl">
            {estadisticas.marcha}
          </p>

        </div>

        {desacelerando && (
          <div className="aviso-meta-capa">
            <div role="status" aria-live="polite" className="aviso-meta">
              <Flag aria-hidden="true" />
              <div>
                <strong>¡META! · Posición {carrera.puesto}/{carrera.participantes}</strong>
                <small>Conducción automática · {segundosRestantes} s</small>
              </div>
            </div>
          </div>
        )}

        {/* Mensaje inicial y pausa */}

        {!activa && (

          <div className="hud-dialogo-carrera absolute inset-0 flex items-center justify-center bg-slate-950/40">

            <div className="rounded-xl border border-white/10 bg-slate-950/90 px-5 py-3 text-center backdrop-blur-sm sm:px-8 sm:py-6">

              <h2 className={`text-lg font-bold italic sm:text-3xl ${carrera.descalificada ? "text-red-400" : "text-white"}`}>

                {estado === "finalizado" ? carrera.descalificada ? "¡DESCALIFICADO!" : "¡Carrera finalizada!" : estado === "pausado"
                  ? "Carrera pausada"
                  : escenario.nombre}

              </h2>

              <p className="mt-2 text-xs text-slate-300 sm:text-sm max-w-[360px] break-words">

                {estado === "finalizado" ? carrera.descalificada ? `Límite de ${OBSTACULOS.maximoImpactos} penalizaciones alcanzado · 0 oportunidades restantes` : `Posición ${carrera.puesto}/${carrera.participantes} · ${formatearTiempo(carrera.tiempo)}` : estado === "pausado"
                  ? carrera.finalizada ? "Desaceleración pausada · Presiona continuar" : "Presiona continuar"
                  : pilotoJugador ? `#${pilotoJugador.id} · ${pilotoJugador.perfil.nombre} · ${pilotoJugador.nombre}` : "Prepárate para conducir"}

              </p>

              <button
                type="button"
                onClick={estado === "finalizado" ? accionFinal : iniciar}
                className="mx-auto mt-3 flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-green-500 sm:mt-5 sm:px-6 sm:py-3"
              >

                <Play size={18} />

                {estado === "finalizado" ? textoFinal : estado === "pausado"
                  ? "Continuar"
                  : "Iniciar"}

              </button>

            </div>

          </div>

        )}

      </div>

      {/* Franja independiente: en móvil no se dibuja ningún aviso de
          integridad o servicio encima de la imagen de la pista. */}
      <div className="avisos-servicio">
        {ejecutando&&avisoRestauracion?<div role="status" className="aviso-integridad aviso-restauracion">
          <CheckCircle aria-hidden="true"/><div><strong>¡Monoplaza restaurado!</strong><small>Integridad recuperada al 100%</small></div>
        </div>:alertaReparacion?<div role="status" className="aviso-integridad alerta-reparacion">
          {escenario.oficial?<Flag aria-hidden="true"/>:<Wrench aria-hidden="true"/>}
          <div><strong>{escenario.oficial?'¡Ingresa a pits!':comodines>0?'¡Repara el monoplaza!':'¡Integridad crítica!'}</strong>
          <small>{escenario.oficial?(pits?.disponible?'Solicita pits · P':'Entrada de pits no disponible'):comodines>0?'Usa Reparar · R':'Sin comodines disponibles'}</small></div>
        </div>:ejecutando&&pits&&pits.fase!=="libre"&&<div role="status" className="aviso-pits"><Flag aria-hidden="true"/><strong>{etiquetaPits}</strong></div>}
      </div>
      </div>

      <ControlesConduccion deshabilitado={!ejecutando||asistido} onControl={cambiarControl} />
      </div>
      </div>
      {/* Indicadores debajo del circuito */}
      <div className="detalle-carrera border-t border-slate-700">
      {carrera.finalizada&&avisoRecord&&<div className="records-aviso-carrera" role="status">✓ {avisoRecord}</div>}
      <IndicadoresCarrera carrera={carrera} />

      </div>
      {/* Estadísticas y controles de carrera */}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-700 px-3 py-3 sm:px-4">

        <div className="flex items-center gap-3">

          <MapPin
            size={20}
            className="text-blue-400"
          />

          <div>

            <p className="text-xs text-slate-400">
              Distancia
            </p>

            <p className="font-bold tabular-nums text-white">

              {(estadisticas.distancia / 1000)
                .toFixed(2)}

              <span className="ml-1 text-xs font-normal text-slate-400">
                km
              </span>

            </p>

          </div>

        </div>

        <div className="flex items-center gap-2">

          <button
            type="button"
            onClick={
              estado === "finalizado" ? accionFinal : activa ? pausar : iniciar
            }
            className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-white transition-colors sm:px-4 ${
              activa
                ? "bg-amber-600 hover:bg-amber-500"
                : "bg-green-600 hover:bg-green-500"
            }`}
          >

            {activa ? (
              <Pause size={17} />
            ) : (
              <Play size={17} />
            )}

            {activa
              ? "Pausar"
              : estado === "finalizado" ? textoFinal : estado === "pausado"
                ? "Continuar"
                : "Iniciar"}

          </button>

          <button
            type="button"
            onClick={reiniciar}
            disabled={estado === "detenido" || bloqueoReinicio}
            className="flex items-center justify-center gap-2 rounded-lg bg-slate-700 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-600 disabled:opacity-40 sm:px-4"
          >

            <RotateCcw size={17} />

            Reiniciar

          </button>

        </div>

      </div>

      <ClasificacionCarrera carrera={carrera} />
      {podio&&<PodioGanadores podio={podio} circuito={escenario.nombre} tiempo={carrera.tiempo} puesto={carrera.puesto} participantes={carrera.participantes} alCerrar={campeonato?entregarResultado:undefined}/>}

      <dialog ref={dialogo} className="dialogo-gp" aria-labelledby="titulo-menu-carrera">
        <header><h2 id="titulo-menu-carrera">Menú de carrera</h2><button type="button" aria-label="Cerrar menú" onClick={()=>dialogo.current?.close()}><X/></button></header>
        <button type="button" className="opcion-menu-gp" onClick={()=>{dialogo.current?.close(); if(estado === "finalizado") accionFinal(); else iniciar();}}><Play size={20}/>{estado === "finalizado" ? textoFinal : estado === "detenido" ? "Iniciar carrera" : "Reanudar carrera"}</button>
        <div className="audio-menu-gp"><label><Volume2 size={20}/> Volumen · {Math.round(volumen*100)}%<input type="range" min={0} max={100} value={Math.round(volumen*100)} disabled={silencio} onChange={e=>setVolumen(Number(e.target.value)/100)}/></label><button type="button" aria-pressed={silencio} onClick={()=>setSilencio(!silencio)}>{silencio ? "Activar sonido" : "Silenciar sonido"}</button></div>
        <button type="button" className="opcion-menu-gp" onClick={()=>{dialogo.current?.close(); ayuda.current?.showModal();}}><Gamepad2 size={20}/> Instrucciones de juego</button>
        {(campeonato||estado!=='finalizado')&&<button type="button" className="opcion-menu-gp" onClick={salir}><House size={20}/> {campeonato?'Salir al calendario de circuitos':'Selección de circuitos'}</button>}
      </dialog>
      <dialog ref={ayuda} className="dialogo-gp dialogo-ayuda-gp" aria-label="Instrucciones de juego" onCancel={e=>{e.preventDefault(); ayuda.current?.close(); dialogo.current?.showModal();}}>
        <header><h2>Instrucciones de juego</h2><button type="button" aria-label="Volver al menú de carrera" onClick={()=>{ayuda.current?.close(); dialogo.current?.showModal();}}><X/></button></header>
        <GuiaControles compacta oficial={!!escenario.oficial} />
        <button type="button" className="opcion-menu-gp" onClick={()=>{ayuda.current?.close(); dialogo.current?.showModal();}}>← Volver al menú de carrera</button>
      </dialog>

    </section>
  );
}