import {useEffect,useRef,useState} from 'react';
import {ChevronRight, Trophy} from 'lucide-react';
import type {ResultadoPodio} from '../../../motor/carrera/podio';
import {DURACION_PODIO} from '../../../motor/carrera/podio';
import {formatearTiempo} from '../../../utilidades/cronometro';
import MonoplazaGaraje from '../../menu/MonoplazaGaraje';
import {renderizarGanadores} from '../../../motor/tresD/podio3D';
import {ajustesGraficos} from '../../../constantes/configuracionPartida';
import {animarFuegos} from './fuegosArtificiales';

interface Props {podio:ResultadoPodio;circuito:string;tiempo:number;puesto:number;participantes:number;alCerrar?:()=>void}

/** El hijo se desmonta al cerrar: cancela animación, timer y libera el diálogo.
 * Al reiniciarse la carrera se desmonta también este contenedor. */
export default function PodioGanadores(props:Props){
 const [cerrado,setCerrado]=useState(false);
 return cerrado?null:<Presentacion {...props} onCerrar={()=>{setCerrado(true);props.alCerrar?.();}}/>;
}

function Presentacion({podio,circuito,tiempo,puesto,participantes,onCerrar}:Props&{onCerrar:()=>void}){
 const dialogo=useRef<HTMLDialogElement>(null);
 const pirotecnia=useRef<HTMLCanvasElement>(null);
 const escenario=useRef<HTMLDivElement>(null);
 const cerrarRef=useRef(onCerrar);
 // La devolución de llamada solo cambia si la presentación se vuelve a renderizar.
 useEffect(()=>{cerrarRef.current=onCerrar;},[onCerrar]);
 // La clasificación se congela al mostrar la ceremonia, igual que el resultado.
 const [clasificacion]=useState(()=>podio);
 useEffect(()=>{
  const modal=dialogo.current,canvas=pirotecnia.current,stage=escenario.current;
  if(!modal||!canvas||!stage)return;
  if(!modal.open)modal.showModal();
  let timer:number|undefined;
  let parar:()=>void=()=>{};
  const id=requestAnimationFrame(()=>{
   if(ajustesGraficos.calidad!=='bajo'){
    const canvases=Array.from(stage.querySelectorAll<HTMLCanvasElement>('.podio-monoplaza-3d'));
    const orden=[clasificacion[1],clasificacion[0],clasificacion[2]];
    if(canvases.length===3&&renderizarGanadores(orden,canvases))stage.dataset.renderizado='3d';
   }
   const reducido=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
   parar=animarFuegos(canvas,reducido);
   modal.dataset.listo='true';
   // Los siete segundos empiezan cuando los recursos están preparados.
   timer=window.setTimeout(()=>cerrarRef.current(),DURACION_PODIO);
  });
  return ()=>{cancelAnimationFrame(id);if(timer!==undefined)window.clearTimeout(timer);parar();if(modal.open)modal.close();};
 },[clasificacion]);
 const titulo=puesto===1?'¡Victoria!':puesto===2?'¡Segundo lugar!':'¡Tercer lugar!';
 const hayEnPista=podio.some(f=>f.tiempoFinal===null);
 const orden=[podio[1],podio[0],podio[2]];
 return <dialog className="dialogo-podio" ref={dialogo} aria-labelledby="titulo-podio" aria-describedby="resumen-podio" onCancel={e=>{e.preventDefault();onCerrar();}}>
   <div className="podio-interior">
    <canvas className="podio-pirotecnia" ref={pirotecnia} aria-hidden="true"/>
    <header className="podio-cabecera">
     <span className="podio-identidad"><Trophy size={18} aria-hidden="true"/> PODIO · {circuito}</span>
     <h2 id="titulo-podio">{titulo}</h2>
     <p id="resumen-podio">Posición {puesto}/{participantes} <span aria-hidden="true">·</span> {formatearTiempo(tiempo)}</p>
    </header>
    <div className="podio-escenario" ref={escenario}>
     {orden.map(f=><article key={f.id} className={'podio-columna podio-posicion-'+f.puesto+(f.jugador?' podio-jugador':'')} aria-label={f.puesto+'º puesto: #'+f.id+' '+f.perfil.nombre+' · '+f.nombre+(f.jugador?' (Tú)':'')}>
      <div className="podio-ilustracion" aria-hidden="true">
       <div className="podio-auto-respaldo"><MonoplazaGaraje nombre={f.nombre} color={f.color} secundario={f.colorSecundario} dorsal={f.id}/></div>
       <canvas className="podio-monoplaza-3d"/>
      </div>
      <div className="podio-escalon">
       <div className="podio-numero">{f.puesto}<span>º</span></div>
      </div>
      <div className="podio-placa">
       <div className="podio-piloto">{f.perfil.tipo==='ia'&&<span aria-label={f.perfil.nacionalidad}>{f.perfil.bandera} </span>}{f.perfil.nombre}{f.jugador&&<span className="podio-tu">TÚ</span>}</div>
       <div className="podio-equipo"><span className="podio-color-equipo" style={{background:f.color}} aria-hidden="true"/> #{f.id} · {f.nombre}</div>
      </div>
     </article>)}
    </div>
    <footer className="podio-pie">
     <div className="podio-nota">{hayEnPista?'Orden registrado al terminar tu carrera.':'Clasificación final de carrera.'}</div>
     <button type="button" autoFocus className="podio-resultados" onClick={onCerrar}>Ver resultados <ChevronRight size={18} aria-hidden="true"/></button>
    </footer>
    <div className="podio-progreso" aria-hidden="true"><div style={{animationDuration:DURACION_PODIO+'ms'}}/></div>
   </div>
 </dialog>;
}
