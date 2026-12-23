import type { SenalSalida } from '../../motor/carrera/semaforoSalida';
import { Pause, Play, Wrench, RotateCcw, Flag } from 'lucide-react';
interface Props {
 senal:SenalSalida; activa:boolean; estado:string; comodines:number; danos:number; repararDisponible:boolean; permitirComodines:boolean;
 vuelta:number; vueltas:number; puesto:number; participantes:number; restantes:number;
 pits?:{paradas:number;solicitado:boolean;disponible:boolean}; pedirPits?:()=>void;
 reparar:()=>void; alternar:()=>void; reiniciar:()=>void;
}
export default function BarraMovil(p:Props) {
 return <div className="barra-movil">
  <div className="estado-movil">
   <span>Vuelta <strong>{p.vuelta}/{p.vueltas}</strong></span>
   <span>Pos. <strong>{p.puesto}/{p.participantes}</strong></span>
   <span>Integridad <strong className={p.danos>=60?'text-red-400':'text-emerald-300'}>{Math.round(100-p.danos)}%</strong></span>
   {p.pits?<span>Pits <strong>{p.pits.paradas}</strong></span>:<span>Oport. <strong>{p.restantes}</strong></span>}
   {p.senal.visible && <span className="luces-movil" aria-label={p.senal.salida?'Salida':`Semáforo: ${p.senal.luces} luces`}>
     {p.senal.salida ? <strong className="text-emerald-300">¡SALIDA!</strong> : Array.from({length:5},(_,i)=><i key={i} className={i<p.senal.luces?'luz-encendida':''}/>)}
   </span>}
  </div>
  <div className="acciones-movil">
   <button type="button" className="accion-pausa" onClick={p.alternar} aria-label={p.activa?'Pausar carrera':p.estado==='finalizado'?'Nueva carrera':'Iniciar o continuar carrera'}>{p.activa?<Pause size={18}/>:<Play size={18}/>}<span>{p.activa?'Pausa':p.estado==='finalizado'?'Nueva':p.estado==='pausado'?'Seguir':'Iniciar'}</span></button>
   {p.permitirComodines&&<button type="button" className="accion-reparar" disabled={!p.repararDisponible} onClick={p.reparar} aria-label={`Reparar monoplaza, ${p.comodines} comodines disponibles`}><Wrench size={18}/><span>Reparar · {p.comodines}</span></button>}
   {p.pits&&<button type="button" className="accion-pits" disabled={!p.pits.disponible} onClick={p.pedirPits} aria-label={p.pits.solicitado?"Cancelar solicitud de pits":"Solicitar pits"}><Flag size={17}/><span>{p.pits.solicitado?"Cancelar":"Pits"}</span></button>}
   <button type="button" disabled={p.estado==='detenido'} onClick={p.reiniciar} aria-label="Reiniciar carrera"><RotateCcw size={18}/></button>
  </div>
 </div>;
}
