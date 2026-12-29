import { Check } from 'lucide-react';
import { ESCENARIOS, type IdEscenario } from '../../escenarios/escenarioActivo';
import { cantidadComodines } from '../../constantes/comodines';
import type { Piloto } from '../../constantes/equipos';
import { TOTAL_GP } from '../../utilidades/campeonato/temporada';
import MapaCircuito from './MapaCircuito';

export default function CalendarioSeleccion({calendario,vueltas,cambiarVueltas,piloto}:{calendario:readonly IdEscenario[];vueltas:number;cambiarVueltas:(v:number)=>void;piloto:Piloto}){
 const km = calendario.reduce((s,id)=>s+ESCENARIOS[id].longitud,0)*vueltas/100000;
 return <>
  <div className="calendario-gp-grid" aria-label="Calendario del campeonato">
   {calendario.map((id,i)=>{
    const e=ESCENARIOS[id];
    return <article className="calendario-gp-tarjeta" key={id} data-circuito={id}>
     <header><strong>GP {i+1} / {TOTAL_GP}</strong><span className={e.oficial?'calendario-oficial':'calendario-callejero'}>{e.oficial?'Oficial':'Callejero'}</span></header>
     <MapaCircuito vista={e.vistaCircuito} nombre={e.nombre} mostrarLeyenda={false}/>
     <div className="calendario-gp-info"><h2>{e.nombre}</h2><p>{(e.longitud/100000).toFixed(2)} km · {e.vistaCircuito.ubicacion}</p><small>{e.oficial?'Solo reparación en pits':'Obstáculos · '+cantidadComodines(e)+' comodines'}</small></div>
    </article>;
   })}
  </div>
  <p className="calendario-fijo"><Check size={18} aria-hidden="true"/> El calendario, piloto y escudería quedan fijos cuando comienza el campeonato.</p>
  <div className="calendario-resumen-grid">
   <div className="seleccion-panel calendario-resumen">
    <h2>Duración de cada GP</h2>
    <div className="seleccion-opciones" aria-label="Vueltas por carrera">{[1,2,3,5].map(n=><button key={n} type="button" className={'seleccion-opcion'+(vueltas===n?' opcion-activa':'')} aria-pressed={vueltas===n} onClick={()=>cambiarVueltas(n)}>{n} {n===1?'vuelta':'vueltas'}</button>)}</div>
    <small>Podrás ajustar dificultad, gráficos y audio antes de comenzar.</small>
   </div>
   <aside className="seleccion-panel calendario-resumen">
    <h2>Resumen de campeonato</h2>
    <dl className="calendario-datos">
     <div><dt>Tu piloto</dt><dd style={{borderLeft:'3px solid '+piloto.color,paddingLeft:8}}>{piloto.perfil.nombre} · {piloto.id}</dd></div>
     <div><dt>Escudería</dt><dd>{piloto.nombre}</dd></div>
     <div><dt>Distancia de temporada</dt><dd>{km.toFixed(2)} km</dd></div>
     <div><dt>Parrilla</dt><dd>20 pilotos · 10 equipos</dd></div>
    </dl>
   </aside>
  </div>
 </>;
}
