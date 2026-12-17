import { useEffect, useRef, useState } from "react";
import type { PointerEvent, KeyboardEvent } from "react";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight } from "lucide-react";
import type { AccionConduccion } from "../../modelos/MotorGrafico";

interface Props {
  deshabilitado: boolean;
  onControl: (accion: AccionConduccion, activo: boolean) => void;
}
const ACCIONES: AccionConduccion[] = ["izquierda", "derecha", "frenar", "acelerar"];

/** Cada dedo tiene su propio ID. Soltar uno no interrumpe los demás. */
export default function ControlesConduccion({deshabilitado,onControl}: Props) {
  const dedos = useRef(new Map<number, AccionConduccion>());
  const teclas = useRef(new Set<AccionConduccion>());
  const [activos,setActivos] = useState<AccionConduccion[]>([]);
  function actualizar(accion: AccionConduccion) {
    const activo = teclas.current.has(accion) || Array.from(dedos.current.values()).includes(accion);
    onControl(accion, activo);
    setActivos(prev => activo ? (prev.includes(accion) ? prev : [...prev, accion]) : prev.filter(a => a !== accion));
  }
  useEffect(() => {
    function limpiar() {
      dedos.current.clear();
      teclas.current.clear();
      for (const accion of ACCIONES) onControl(accion,false);
      setActivos([]);
    }
    if(deshabilitado) limpiar();
    function visibilidad(){if(document.hidden) limpiar();}
    window.addEventListener("blur",limpiar);
    const orientacion=window.matchMedia("(orientation: landscape)");
    orientacion.addEventListener("change",limpiar);
    document.addEventListener("visibilitychange",visibilidad);
    return () => {
      window.removeEventListener("blur",limpiar);
      orientacion.removeEventListener("change",limpiar);
      document.removeEventListener("visibilitychange",visibilidad);
      dedos.current.clear(); teclas.current.clear();
      for(const accion of ACCIONES) onControl(accion,false);
    };
  },[deshabilitado,onControl]);

  function eventos(accion: AccionConduccion) {
    function soltar(e: PointerEvent<HTMLButtonElement>) {
      if(dedos.current.get(e.pointerId)!==accion) return;
      dedos.current.delete(e.pointerId); actualizar(accion);
    }
    function teclado(e: KeyboardEvent<HTMLButtonElement>, activo:boolean) {
      if(e.code!=="Space" && e.code!=="Enter") return;
      e.preventDefault();
      if(deshabilitado) return;
      if(activo) teclas.current.add(accion); else teclas.current.delete(accion);
      actualizar(accion);
    }
    return {
      onPointerDown(e: PointerEvent<HTMLButtonElement>) {
        if(deshabilitado || (e.pointerType==="mouse" && e.button!==0)) return;
        e.preventDefault();
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch { return; }
        dedos.current.set(e.pointerId,accion); actualizar(accion);
      },
      onPointerUp: soltar, onPointerCancel: soltar, onLostPointerCapture: soltar,
      onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => teclado(e,true),
      onKeyUp: (e: KeyboardEvent<HTMLButtonElement>) => teclado(e,false),
      onBlur: () => {teclas.current.delete(accion); actualizar(accion);},
      onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
    };
  }
  const botones = {
    izquierda: {Icono: ChevronLeft, texto:"Izquierda", titulo:"Girar a la izquierda"},
    derecha: {Icono: ChevronRight, texto:"Derecha", titulo:"Girar a la derecha"},
    frenar: {Icono: ArrowDown, texto:"Freno", titulo:"Frenar"},
    acelerar: {Icono: ArrowUp, texto:"Acelerar", titulo:"Acelerar"},
  };
  function boton(accion: AccionConduccion) {
    const {Icono,texto,titulo} = botones[accion];
    const activo=activos.includes(accion);
    return <button type="button" disabled={deshabilitado} aria-label={titulo} aria-pressed={activo}
      className={`pedal pedal-${accion} ${activo?"pedal-activo":""}`} {...eventos(accion)}>
      <Icono size={26} aria-hidden="true"/><span>{texto}</span>
    </button>;
  }
  return <div className="controles-conduccion" aria-label="Controles de conducción">
    <div className="grupo-direccion">{boton("izquierda")}{boton("derecha")}</div>
    <div className="grupo-pedales">{boton("frenar")}{boton("acelerar")}</div>
  </div>;
}
