import { obtenerVistaPits, solicitarPits, esPitsAsistido } from "../motor/pits/pits";
import { crearAudioCarrera } from "../motor/sonido/audioCarrera";
import { crearMotor3D } from "../motor/tresD/motor3D";
import { obtenerPenalizaciones } from "../motor/obstaculos/estadoObstaculos";
import { cantidadComodines } from "../constantes/comodines";
import { obtenerDanos, repararConComodin, repararMonoplaza } from "../motor/colisiones/impactos";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { MOTOR } from "../constantes/motor";
import { CARRERA } from "../constantes/carrera";
import { iniciarDesaceleracion, actualizarDesaceleracion } from "../motor/carrera/desaceleracion";
import type { Desaceleracion } from "../motor/carrera/desaceleracion";
import { obtenerSenalSalida } from "../motor/carrera/semaforoSalida";

import {dibujarMinimapaHUD,dimensionesMinimapaHUD} from "../motor/carrera/minimapaHUD";
import {obtenerRivales} from "../motor/rivales/estadoRivales";
import { actualizarFisica } from "../motor/actualizacion";
import { obtenerEstadisticasCarrera, posicionSalidaJugador, lateralSalidaJugador } from "../motor/carrera/competicion";
import { obtenerEscenarioActivo } from "../escenarios/escenarioActivo";
import { renderizarEscena } from "../motor/renderizador";

import type {
  AccionConduccion,
  ControlesConduccion,
  EstadoMotor,
  EstadoRenderizado,
  EstadisticasMotor,
} from "../modelos/MotorGrafico";

const estadoInicial = ():EstadoRenderizado => ({
  posicion: posicionSalidaJugador(),
  velocidad: 0,
  curvatura: 0,

  posicionLateral: lateralSalidaJugador(),
  inclinacion: 0,

  marcha: 1,
  fueraPista: false,
  frenando: false,
});

const CONTROLES_INICIALES: ControlesConduccion = {
  acelerar: false,
  frenar: false,
  izquierda: false,
  derecha: false,
};

const ESTADISTICAS_INICIALES: EstadisticasMotor = {
  danos: 0,
  fps: 0,
  velocidad: 0,
  distancia: 0,

  marcha: 1,
  fueraPista: false,
};

const TECLAS: Partial<
  Record<string, AccionConduccion>
> = {
  ArrowUp: "acelerar",
  ArrowDown: "frenar",
  ArrowLeft: "izquierda",
  ArrowRight: "derecha",

  KeyW: "acelerar",
  KeyS: "frenar",
  KeyA: "izquierda",
  KeyD: "derecha",
};

export function useMotorGrafico(volumenInicial = .55, silencioInicial = false) {

  const audioRef = useRef<ReturnType<typeof crearAudioCarrera> | null>(null);
  const [volumen, setVolumen] = useState(volumenInicial);
  const [silencio, setSilencio] = useState(silencioInicial);
  useEffect(() => { audioRef.current?.configurar(volumen, silencio); }, [volumen, silencio]);
  const salidaRef = useRef(0);
  const [senalMovil,setSenalMovil] = useState(()=>obtenerSenalSalida(0,0,false));
  const ambienteRef = useRef(0);
  const desaceleracionRef = useRef<Desaceleracion | null>(null);
  const faseAnteriorRef = useRef<"ejecutando" | "desacelerando">("ejecutando");
  const [segundosRestantes, setSegundosRestantes] = useState(CARRERA.segundosDesaceleracion as number);
  const canvasRef =
    useRef<HTMLCanvasElement>(null);

  const mapaRef = useRef<HTMLCanvasElement>(null);

  const animacionRef =
    useRef<number | null>(null);

  const renderizadoRef =
    useRef<EstadoRenderizado>({
      ...estadoInicial(),
    });

  const controlesRef =
    useRef<ControlesConduccion>({
      ...CONTROLES_INICIALES,
    });

  const teclasPresionadasRef =
    useRef<Set<string>>(new Set());

  const estadoRef =
    useRef<EstadoMotor>("detenido");

  const [estado, setEstado] =
    useState<EstadoMotor>("detenido");

  const [estadisticas, setEstadisticas] =
    useState<EstadisticasMotor>({
      ...ESTADISTICAS_INICIALES,
    });

  const [penalizaciones,setPenalizaciones] = useState(() => obtenerPenalizaciones(renderizadoRef.current));
  const [pits,setPits] = useState(()=>obtenerVistaPits(estadoInicial()));
  const pedirPits=useCallback(()=>{if(estadoRef.current==="ejecutando"&&solicitarPits(renderizadoRef.current))setPits(obtenerVistaPits(renderizadoRef.current));},[]);
  const [carrera, setCarrera] = useState(() => obtenerEstadisticasCarrera(renderizadoRef.current));

  const comodinesRef = useRef(cantidadComodines(obtenerEscenarioActivo()));
  const [comodines, setComodines] = useState(() => cantidadComodines(obtenerEscenarioActivo()));
  const usarComodin = useCallback(() => {
    if (estadoRef.current !== "ejecutando" || salidaRef.current < CARRERA.segundosSalida || comodinesRef.current <= 0 || esPitsAsistido(renderizadoRef.current)) return;
    if (!repararConComodin(renderizadoRef.current, comodinesRef.current)) return;
    comodinesRef.current--;
    setComodines(comodinesRef.current);
    setEstadisticas(a => ({...a, danos: obtenerDanos(renderizadoRef.current)}));
  }, []);

  // Secuencia secreta local a cada carrera. No consume recursos ni altera sanciones.
  const secuenciaMapa = useRef({cantidad:0, ultimo:0});
  const [avisoRestauracion,setAvisoRestauracion] = useState(false);
  const avisoTimer = useRef<ReturnType<typeof setTimeout>|null>(null);
  const limpiarSecreto = useCallback(() => {
    secuenciaMapa.current = {cantidad:0,ultimo:0};
    if(avisoTimer.current!==null) clearTimeout(avisoTimer.current);
    avisoTimer.current=null;
  },[]);
  useEffect(()=>limpiarSecreto,[limpiarSecreto]);
  const pulsarMapa = useCallback(() => {
    if(estadoRef.current!=="ejecutando" || salidaRef.current<CARRERA.segundosSalida) {
      secuenciaMapa.current={cantidad:0,ultimo:0}; return;
    }
    const ahora=performance.now();
    const anterior=secuenciaMapa.current;
    const cantidad=ahora-anterior.ultimo<=800?anterior.cantidad+1:1;
    secuenciaMapa.current={cantidad,ultimo:ahora};
    if(cantidad<5)return;
    secuenciaMapa.current={cantidad:0,ultimo:0};
    repararMonoplaza(renderizadoRef.current,100);
    setEstadisticas(a=>({...a,danos:obtenerDanos(renderizadoRef.current)}));
    setAvisoRestauracion(true);
    if(avisoTimer.current!==null)clearTimeout(avisoTimer.current);
    avisoTimer.current=setTimeout(()=>{setAvisoRestauracion(false);avisoTimer.current=null;},2000);
  },[]);
  const consultarCarrera=useCallback(()=>obtenerEstadisticasCarrera(renderizadoRef.current),[]);

  const limpiarControles = useCallback(() => {

    controlesRef.current = {
      ...CONTROLES_INICIALES,
    };

    teclasPresionadasRef.current.clear();

  }, []);

  const iniciar = useCallback(() => {

    if (estadoRef.current === "finalizado" || estadoRef.current === "ejecutando" || estadoRef.current === "desacelerando") return;
    limpiarControles();

    try {
      audioRef.current ??= crearAudioCarrera();
      audioRef.current.configurar(volumen, silencio);
      audioRef.current.activar();
    } catch (error) { console.warn("Audio no disponible", error); }
    const destino = estadoRef.current === "pausado" ? faseAnteriorRef.current : "ejecutando";
    estadoRef.current = destino;
    setEstado(destino);

  }, [limpiarControles, volumen, silencio]);

  const pausar = useCallback(() => {

    if (
      estadoRef.current !== "ejecutando" && estadoRef.current !== "desacelerando"
    ) {
      return;
    }

    limpiarControles();

    secuenciaMapa.current={cantidad:0,ultimo:0};
    faseAnteriorRef.current = estadoRef.current;
    estadoRef.current = "pausado";

    setEstado("pausado");

  }, [limpiarControles]);

  const reiniciar = useCallback(() => {

    limpiarControles();

    limpiarSecreto();
    setAvisoRestauracion(false);
    comodinesRef.current = cantidadComodines(obtenerEscenarioActivo());
    setComodines(comodinesRef.current);
    salidaRef.current = 0;
    setSenalMovil(obtenerSenalSalida(0,0,false));
    ambienteRef.current = 0;
    desaceleracionRef.current = null;
    faseAnteriorRef.current = "ejecutando";
    setSegundosRestantes(CARRERA.segundosDesaceleracion);
    estadoRef.current = "detenido";

    renderizadoRef.current = {
      ...estadoInicial(),
    };

    setEstado("detenido");
    setCarrera(obtenerEstadisticasCarrera(renderizadoRef.current));
    setPenalizaciones(obtenerPenalizaciones(renderizadoRef.current));
    setPits(obtenerVistaPits(renderizadoRef.current));

    setEstadisticas({
      ...ESTADISTICAS_INICIALES,
    });

  }, [limpiarControles,limpiarSecreto]);

  const cambiarControl = useCallback((
    accion: AccionConduccion,
    activo: boolean,
  ) => {

    controlesRef.current[accion] =
      activo &&
      estadoRef.current === "ejecutando";

  }, []);

  // Controles mediante teclado.

  useEffect(() => {

    function presionarTecla(
      evento: KeyboardEvent,
    ) {

      if (document.querySelector("dialog[open]")) return;

      if(evento.code==="KeyP"&&estadoRef.current==="ejecutando"){evento.preventDefault();if(!evento.repeat)pedirPits();return;}
      if (evento.code === "KeyR" && estadoRef.current === "ejecutando" && cantidadComodines(obtenerEscenarioActivo()) > 0) {
        evento.preventDefault();
        if (!evento.repeat) usarComodin();
        return;
      }
      if (evento.code === "Escape") {

        if (evento.repeat) {
          return;
        }

        if (
          estadoRef.current === "ejecutando" || estadoRef.current === "desacelerando"
        ) {

          pausar();

        } else if (
          estadoRef.current === "pausado"
        ) {

          iniciar();
        }

        return;
      }

      const accion = TECLAS[evento.code];

      if (accion && estadoRef.current === "desacelerando") {
        evento.preventDefault();
        return;
      }

      if (
        !accion ||
        estadoRef.current !== "ejecutando"
      ) {
        return;
      }

      evento.preventDefault();

      teclasPresionadasRef.current.add(
        evento.code,
      );
    }

    function liberarTecla(
      evento: KeyboardEvent,
    ) {

      if (TECLAS[evento.code]) {

        teclasPresionadasRef.current.delete(
          evento.code,
        );
      }
    }

    function perderEnfoque() {

      limpiarControles();

      if (
        estadoRef.current === "ejecutando" || estadoRef.current === "desacelerando"
      ) {

        pausar();
      }
    }

    function cambiarVisibilidad() {

      if (document.hidden) {
        perderEnfoque();
      }
    }

    window.addEventListener(
      "keydown",
      presionarTecla,
    );

    window.addEventListener(
      "keyup",
      liberarTecla,
    );

    window.addEventListener(
      "blur",
      perderEnfoque,
    );
    const orientacion = window.matchMedia("(orientation: landscape)");
    orientacion.addEventListener("change", perderEnfoque);

    document.addEventListener(
      "visibilitychange",
      cambiarVisibilidad,
    );

    return () => {

      window.removeEventListener(
        "keydown",
        presionarTecla,
      );

      window.removeEventListener(
        "keyup",
        liberarTecla,
      );

      window.removeEventListener(
        "blur",
        perderEnfoque,
      );
      orientacion.removeEventListener("change", perderEnfoque);

      document.removeEventListener(
        "visibilitychange",
        cambiarVisibilidad,
      );
    };

  }, [
    iniciar,
    pausar,
    usarComodin,
    pedirPits,
    limpiarControles,
  ]);

  // Ciclo principal del motor.

  useEffect(() => {

    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const contexto = canvas.getContext("2d");

    if (!contexto) {
      return;
    }

    const mapa = mapaRef.current;
    const escenario = obtenerEscenarioActivo();
    if(mapa){ const d=dimensionesMinimapaHUD(escenario); mapa.width=d.ancho; mapa.height=d.alto; }
    const contextoMapa = mapa?.getContext("2d");

    canvas.width = MOTOR.ancho;
    canvas.height = MOTOR.alto;

    let motor3D: ReturnType<typeof crearMotor3D> | undefined;
    try { motor3D = crearMotor3D(canvas); } catch (error) { console.warn("WebGL no disponible; usando Canvas 2D", error); }
    let tiempoAnterior = 0;
    let tiempoEstadisticas = 0;
    let fotogramas = 0;
    let ultimaVista = -Infinity;

    function actualizar(tiempo: number) {

      if (!contexto || !canvas) {
        return;
      }

      if (tiempoAnterior === 0) {

        tiempoAnterior = tiempo;
      }

      const deltaReal =
        (tiempo - tiempoAnterior) / 1000;

      const delta = Math.min(
        deltaReal,
        0.05,
      );

      tiempoAnterior = tiempo;

      const renderizado =
        renderizadoRef.current;

      let finalizadaAhora = false;
      if (
        estadoRef.current === "ejecutando"
      ) {

        // Combinar teclado y controles táctiles.

        const controles: ControlesConduccion = {
          ...controlesRef.current,
        };

        for (
          const tecla of
          teclasPresionadasRef.current
        ) {

          const accion = TECLAS[tecla];

          if (accion) {

            controles[accion] = true;
          }
        }

        ambienteRef.current += delta;
        const espera = CARRERA.segundosSalida - salidaRef.current;
        salidaRef.current = Math.min(CARRERA.segundosSalida, salidaRef.current + delta);
        const deltaCarrera = Math.max(0, delta - espera);
        if (deltaCarrera > 0) finalizadaAhora = actualizarFisica(
          renderizado,
          controles,
          deltaCarrera,
        );
        if (finalizadaAhora) {
          limpiarControles();
          const resultado = obtenerEstadisticasCarrera(renderizado);
          setCarrera(resultado);
          setPenalizaciones(obtenerPenalizaciones(renderizado));
          if(resultado.descalificada) {
            desaceleracionRef.current = null;
            estadoRef.current = "finalizado";
            setEstado("finalizado");
          } else {
            desaceleracionRef.current = iniciarDesaceleracion(renderizado);
            estadoRef.current = "desacelerando";
            setEstado("desacelerando");
            setSegundosRestantes(CARRERA.segundosDesaceleracion);
          }
        }
      } else if (estadoRef.current === "desacelerando" && desaceleracionRef.current) {
        ambienteRef.current += deltaReal;
        const fase = desaceleracionRef.current;
        finalizadaAhora = actualizarDesaceleracion(renderizado, fase, deltaReal);
        setSegundosRestantes(Math.max(0, Math.ceil(CARRERA.segundosDesaceleracion - fase.transcurrido)));
        if (finalizadaAhora) {
          estadoRef.current = "finalizado";
          setEstado("finalizado");
        }
      }

      const senal = obtenerSenalSalida(salidaRef.current, ambienteRef.current, estadoRef.current !== "detenido");
      if (audioRef.current) {
        const resultadoAudio = obtenerEstadisticasCarrera(renderizado);
        audioRef.current.actualizar(renderizado, estadoRef.current, senal, obtenerPenalizaciones(renderizado), obtenerDanos(renderizado), resultadoAudio.finalizada || resultadoAudio.descalificada, resultadoAudio.descalificada);
      }
      // Una parrilla/pausa estática no necesita dibujarse a 60 Hz.
      const necesitaVista = estadoRef.current === "ejecutando" || estadoRef.current === "desacelerando" || finalizadaAhora || tiempo-ultimaVista>=125;
      if (necesitaVista) {
      ultimaVista=tiempo;
      if (motor3D) {
        try {motor3D.dibujar(contexto, renderizado, senal.luces,!contextoMapa);}
        catch(error) {
          console.warn("WebGL interrumpido; usando Canvas 2D",error);
          try {motor3D.cerrar();} catch { /* El contexto ya no está disponible. */ }
          motor3D=undefined;
        }
      }
      if (!motor3D) renderizarEscena(
        contexto,
        canvas.width,
        canvas.height,
        renderizado,
        ambienteRef.current,
        senal.luces,
        !contextoMapa,
      );

      if(contextoMapa)dibujarMinimapaHUD(contextoMapa,escenario,renderizado.posicion,obtenerRivales(renderizado));
      fotogramas++;
      }

      tiempoEstadisticas += deltaReal;

      if (tiempoEstadisticas >= 0.15 || finalizadaAhora) {
        setSenalMovil(prev=>prev.luces===senal.luces && prev.salida===senal.salida && prev.visible===senal.visible && prev.iniciada===senal.iniciada ? prev : senal);

        if (
          estadoRef.current === "ejecutando" || estadoRef.current === "desacelerando" || finalizadaAhora
        ) {
          setCarrera(obtenerEstadisticasCarrera(renderizado));
          setPenalizaciones(obtenerPenalizaciones(renderizado));
          setPits(obtenerVistaPits(renderizado));

          setEstadisticas({
            danos: obtenerDanos(renderizado),

            fps: Math.round(
              fotogramas /
              tiempoEstadisticas,
            ),

            velocidad:
              renderizado.velocidad,

            distancia:
              Math.min(CARRERA.vueltas * obtenerEscenarioActivo().longitud, Math.max(0, renderizado.posicion - obtenerEscenarioActivo().posicionMeta)) / 100,

            marcha:
              renderizado.marcha,

            fueraPista:
              renderizado.fueraPista,
          });
        }

        fotogramas = 0;
        tiempoEstadisticas = 0;
      }

      animacionRef.current =
        requestAnimationFrame(actualizar);
    }

    animacionRef.current =
      requestAnimationFrame(actualizar);

    return () => {

      audioRef.current?.cerrar();
      audioRef.current = null;
      motor3D?.cerrar();
      if (animacionRef.current !== null) {

        cancelAnimationFrame(
          animacionRef.current,
        );

        animacionRef.current = null;
      }
    };

  }, [limpiarControles]);

  return {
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
  };
}