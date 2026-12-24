import { APLICACION } from "../../constantes/aplicacion";
import { useMemo, useRef } from "react";
import {obtenerPodio} from "../../motor/carrera/podio";
import PodioGanadores from "./podio/PodioGanadores";
import { Menu, X, Volume2, Gamepad2, House } from "lucide-react";
import { COMODINES, cantidadComodines } from "../../constantes/comodines";
import BarraMovil from "./BarraMovil";
import AvisoObstaculo from "./AvisoObstaculo";
import GuiaControles from "../controles/GuiaControles";
import EstadoMonoplaza from "./EstadoMonoplaza";
import {
  Activity,
  AlertTriangle,
  Flag,
  MapPin,
  Pause,
  Play,
  RotateCcw,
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

export default function PantallaCarrera({ volumenInicial = .55, silencioInicial = false, onVolver }: { volumenInicial?: number; silencioInicial?: boolean; onVolver: () => void }) {

  const {
    senalMovil, comodines, usarComodin, pits, pedirPits,
    volumen, setVolumen, silencio, setSilencio,
    canvasRef,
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

  const ejecutando =
    estado === "ejecutando";

  const desacelerando = estado === "desacelerando";
  const activa = ejecutando || desacelerando;
  const asistido=!!pits&&["aproximacion","entrada","servicio","salida"].includes(pits.fase);
  const etiquetaPits=pits?.fase==="solicitado"?`PITS solicitados · ${pits.distancia} m`:pits?.fase==="aproximacion"?"Aproximación automática · frenando":pits?.fase==="entrada"?"PIT LANE · máximo 80 km/h":pits?.fase==="servicio"?`Servicio · ${Math.ceil(pits.segundos)} s`:pits?.fase==="salida"?"Reincorporación automática":"";
  const botonPits=pits?.fase==="solicitado"?"Cancelar pits · P":"Solicitar pits · P";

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
          <h2>{escenario.nombre}</h2>
          <p>{carrera.vueltasTotales} {carrera.vueltasTotales === 1 ? "vuelta" : "vueltas"} · {(escenario.longitud * carrera.vueltasTotales / 100_000).toFixed(2)} km</p>
        </div>
        <span className="version-carrera">v{APLICACION.version}</span>
        <button type="button" className="boton-menu-gp" onClick={abrirMenu} aria-label="Abrir menú de carrera"><Menu size={22}/></button>
      </header>
      {/* Escenario de carrera */}
      <div className="zona-juego">
        <BarraMovil senal={senalMovil} activa={activa} estado={estado} comodines={comodines} danos={estadisticas.danos}
          permitirComodines={permitirComodines} repararDisponible={permitirComodines && ejecutando && !asistido && comodines > 0 && estadisticas.danos > 0}
          pits={pits?{paradas:pits.paradas,solicitado:pits.fase==="solicitado",disponible:ejecutando&&pits.disponible}:undefined} pedirPits={pedirPits}
          vuelta={carrera.vueltaActual} vueltas={carrera.vueltasTotales} puesto={carrera.puesto}
          participantes={carrera.participantes} restantes={penalizaciones.restantes}
          reparar={usarComodin} alternar={estado === "finalizado" ? reiniciar : activa ? pausar : iniciar}
          reiniciar={reiniciar} />
        <div className="zona-conduccion">

      <div className="vista-pista relative overflow-hidden bg-slate-950">

        <CanvasCarrera
          canvasRef={canvasRef}
        />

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

          <div className="absolute left-1/2 top-2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-md bg-amber-500/90 px-3 py-2 text-xs font-bold text-slate-950 sm:top-4">

            <AlertTriangle size={16} />

            Fuera de pista

          </div>

        )}

        {(avisoPenalizacion || avisoPeligro) && <AvisoObstaculo penalizaciones={penalizaciones} impacto={avisoPenalizacion}/>}

        {ejecutando&&pits&&pits.fase!=="libre"&&<div role="status" className="aviso-pits absolute left-1/2 top-12 -translate-x-1/2 rounded-lg border border-cyan-400/50 bg-slate-950/90 px-3 py-2 text-center text-xs font-bold text-cyan-200 sm:top-4 sm:text-sm">{etiquetaPits}</div>}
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
          <div role="status" aria-live="polite" className="pointer-events-none absolute left-1/2 top-2 flex -translate-x-1/2 items-center gap-2 rounded-lg border border-emerald-500/40 bg-slate-950/90 px-3 py-2 text-xs font-semibold text-white shadow-lg sm:top-4 sm:px-5 sm:py-3 sm:text-sm">
            <Flag size={19} className="shrink-0 text-emerald-400" />
            <div className="whitespace-nowrap">
              <div>¡META! · Posición {carrera.puesto}/{carrera.participantes}</div>
              <div className="text-[10px] font-normal text-slate-300 sm:text-xs">Conducción automática · {segundosRestantes} s</div>
            </div>
          </div>
        )}

        {/* Mensaje inicial y pausa */}

        {!activa && (

          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/40">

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
                onClick={estado === "finalizado" ? reiniciar : iniciar}
                className="mx-auto mt-3 flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-green-500 sm:mt-5 sm:px-6 sm:py-3"
              >

                <Play size={18} />

                {estado === "finalizado" ? "Nueva carrera" : estado === "pausado"
                  ? "Continuar"
                  : "Iniciar"}

              </button>

            </div>

          </div>

        )}

      </div>

      <ControlesConduccion deshabilitado={!ejecutando||asistido} onControl={cambiarControl} />
      </div>
      </div>
      {/* Indicadores debajo del circuito */}
      <div className="detalle-carrera border-t border-slate-700">
      <IndicadoresCarrera carrera={carrera} />
      <EstadoMonoplaza danos={estadisticas.danos} />
      {permitirComodines&&<div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700 bg-emerald-950/40 px-4 py-3">
        <div><p className="text-xs font-bold uppercase tracking-wider text-emerald-300">Comodines de reparación</p><p className="text-sm text-white" aria-live="polite">{comodines} / {COMODINES.cantidad} disponibles · +{COMODINES.recuperacion} puntos de integridad</p></div>
        <button type="button" disabled={!ejecutando || asistido || !comodines || estadisticas.danos <= 0} onClick={usarComodin} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-40">Reparar · R</button>
      </div>}
      {pits&&<div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700 bg-cyan-950/40 px-4 py-3" aria-label="Pits">
        <div><p className="text-xs font-bold uppercase tracking-wider text-cyan-300">Pits · {pits.paradas} {pits.paradas===1?"parada":"paradas"}</p><p className="text-sm text-white" aria-live="polite">{etiquetaPits|| (pits.disponible?`Próxima entrada a ${pits.distancia} m · reparación completa`:"Sin parada disponible antes de meta")}</p></div>
        <button type="button" disabled={!ejecutando||!pits.disponible} onClick={pedirPits} className="rounded-lg bg-cyan-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-40">{botonPits}</button>
      </div>}
      {!escenario.oficial&&<div className="flex items-center justify-between gap-2 border-b border-slate-700 bg-slate-900/60 px-3 py-2 sm:px-4" aria-label="Penalizaciones">
        <div className="flex items-center gap-2 text-xs text-slate-300">
          <AlertTriangle size={14} className={penalizaciones.impactos ? "text-red-400" : "text-amber-300"} />
          <span>Penalizaciones <strong className="text-white">{penalizaciones.impactos}/{OBSTACULOS.maximoImpactos}</strong></span>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium">
          <div className="flex gap-1" aria-hidden="true">
            {Array.from({length: OBSTACULOS.maximoImpactos}, (_,i)=><span key={i} className={`h-2.5 w-4 rounded-sm ${i<penalizaciones.restantes?"bg-emerald-500":"bg-red-600"}`}/>)}
          </div>
          <span className={penalizaciones.restantes===0?"text-red-400":"text-slate-200"}>{penalizaciones.restantes} {penalizaciones.restantes===1?"oportunidad":"oportunidades"}</span>
        </div>
      </div>}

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
              estado === "finalizado" ? reiniciar : activa ? pausar : iniciar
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
              : estado === "finalizado" ? "Nueva carrera" : estado === "pausado"
                ? "Continuar"
                : "Iniciar"}

          </button>

          <button
            type="button"
            onClick={reiniciar}
            disabled={estado === "detenido"}
            className="flex items-center justify-center gap-2 rounded-lg bg-slate-700 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-600 disabled:opacity-40 sm:px-4"
          >

            <RotateCcw size={17} />

            Reiniciar

          </button>

        </div>

      </div>

      <ClasificacionCarrera carrera={carrera} />
      {podio&&<PodioGanadores podio={podio} circuito={escenario.nombre} tiempo={carrera.tiempo} puesto={carrera.puesto} participantes={carrera.participantes}/>}

      <dialog ref={dialogo} className="dialogo-gp" aria-labelledby="titulo-menu-carrera">
        <header><h2 id="titulo-menu-carrera">Menú de carrera</h2><button type="button" aria-label="Cerrar menú" onClick={()=>dialogo.current?.close()}><X/></button></header>
        <button type="button" className="opcion-menu-gp" onClick={()=>{dialogo.current?.close(); if(estado === "finalizado") reiniciar(); else iniciar();}}><Play size={20}/>{estado === "finalizado" ? "Nueva carrera" : estado === "detenido" ? "Iniciar carrera" : "Reanudar carrera"}</button>
        <div className="audio-menu-gp"><label><Volume2 size={20}/> Volumen · {Math.round(volumen*100)}%<input type="range" min={0} max={100} value={Math.round(volumen*100)} disabled={silencio} onChange={e=>setVolumen(Number(e.target.value)/100)}/></label><button type="button" aria-pressed={silencio} onClick={()=>setSilencio(!silencio)}>{silencio ? "Activar sonido" : "Silenciar sonido"}</button></div>
        <button type="button" className="opcion-menu-gp" onClick={()=>{dialogo.current?.close(); ayuda.current?.showModal();}}><Gamepad2 size={20}/> Instrucciones de juego</button>
        <button type="button" className="opcion-menu-gp" onClick={onVolver}><House size={20}/> Menú principal</button>
      </dialog>
      <dialog ref={ayuda} className="dialogo-gp dialogo-ayuda-gp" aria-label="Instrucciones de juego" onCancel={e=>{e.preventDefault(); ayuda.current?.close(); dialogo.current?.showModal();}}>
        <header><h2>Instrucciones de juego</h2><button type="button" aria-label="Volver al menú de carrera" onClick={()=>{ayuda.current?.close(); dialogo.current?.showModal();}}><X/></button></header>
        <GuiaControles compacta oficial={!!escenario.oficial} />
        <button type="button" className="opcion-menu-gp" onClick={()=>{ayuda.current?.close(); dialogo.current?.showModal();}}>← Volver al menú de carrera</button>
      </dialog>

    </section>
  );
}