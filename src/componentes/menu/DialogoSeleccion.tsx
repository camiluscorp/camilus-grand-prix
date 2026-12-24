import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

export default function DialogoSeleccion({ titulo, cerrar, children }: { titulo: string; cerrar: () => void; children: ReactNode }) {
 const ref = useRef<HTMLDialogElement>(null);
 useEffect(() => {
   const dialogo = ref.current;
   if (dialogo && !dialogo.open) dialogo.showModal();
   const overflow = document.body.style.overflow;
   document.body.style.overflow = 'hidden';
   return () => { document.body.style.overflow = overflow; };
 }, []);
 return <dialog ref={ref} className="seleccion-dialogo" aria-labelledby="titulo-dialogo-seleccion"
   onClose={cerrar} onClick={e => { if (e.target === e.currentTarget) ref.current?.close(); }}>
  <div className="seleccion-dialogo-interior">
   <header className="seleccion-dialogo-cabecera">
    <h2 id="titulo-dialogo-seleccion">{titulo}</h2>
    <button type="button" className="seleccion-boton" onClick={() => ref.current?.close()} aria-label="Cerrar ventana">Cerrar <X size={17} aria-hidden="true"/></button>
   </header>
   <div className="seleccion-dialogo-contenido">{children}</div>
  </div>
 </dialog>;
}
