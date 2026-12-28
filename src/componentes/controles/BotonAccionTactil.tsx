import {useRef} from 'react';
import type {ButtonHTMLAttributes, MouseEvent, PointerEvent} from 'react';

type Props=Omit<ButtonHTMLAttributes<HTMLButtonElement>,'onClick'|'onPointerDown'|'onContextMenu'|'type'> & {
  ejecutar?:()=>void;
};

/** Acción puntual compatible con contactos secundarios. Los navegadores
 * pueden omitir el click de un segundo dedo mientras el primero está en
 * contacto. El toque se procesa en pointerdown, sin capturar ni liberar
 * los punteros de los pedales. El click sigue disponible para ratón y teclado. */
export default function BotonAccionTactil({ejecutar,disabled,className='',...props}:Props){
  const toqueProcesado=useRef(false);

  function pulsar(e:PointerEvent<HTMLButtonElement>){
    if(e.pointerType!=='touch'&&e.pointerType!=='pen'){
      // Un pointerdown de ratón real inicia otra interacción.
      toqueProcesado.current=false;
      return;
    }
    if(disabled||e.button!==0)return;
    e.preventDefault();
    toqueProcesado.current=true;
    ejecutar?.();
  }

  function clic(e:MouseEvent<HTMLButtonElement>){
    const n=e.nativeEvent as globalThis.MouseEvent & {
      pointerType?:string;
      sourceCapabilities?:{firesTouchEvents?:boolean}|null;
    };
    // Algunos navegadores todavía emiten click después del toque. No volver
    // a ejecutar, ni siquiera si el dedo permanece apoyado mucho tiempo.
    // detail=0 conserva activación por teclado y tecnologías de asistencia.
    const clicDePuntero=e.detail!==0||n.pointerType==='touch'||n.pointerType==='pen'||n.sourceCapabilities?.firesTouchEvents;
    if(disabled||(toqueProcesado.current&&clicDePuntero))return;
    ejecutar?.();
  }

  return <button {...props} type="button" disabled={disabled}
    className={`${className} accion-multitactil`.trim()}
    onPointerDown={pulsar} onClick={clic} onContextMenu={e=>e.preventDefault()}/>;
}
