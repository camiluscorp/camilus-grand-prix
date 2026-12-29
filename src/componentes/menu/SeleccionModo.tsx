import { Check, Circle, Flag, Trophy } from 'lucide-react';
import type { ModoJuego } from '../../utilidades/campeonato/temporada';
import simple from '../../assets/modo-carrera-simple.jpg';
import campeonato from '../../assets/modo-campeonato.jpg';

const MODOS = [
 {id:'simple',nombre:'Carrera simple',imagen:simple,icono:Flag,descripcion:'Compite en uno de los ocho circuitos de Ecuador. Elige la pista, las vueltas y tu escudería.',datos:[['1 circuito','A tu elección'],['Resultado','Podio de la carrera']]},
 {id:'campeonato',nombre:'Campeonato',imagen:campeonato,icono:Trophy,descripcion:'Compite en cuatro circuitos sorteados y acumula puntos con tu piloto y tu escudería.',datos:[['4 carreras','Sorteo sin repetir'],['2 títulos','Pilotos y constructores']]},
] as const;
export default function SeleccionModo({modo,cambiar}:{modo:ModoJuego;cambiar:(m:ModoJuego)=>void}) {
 return <div className="seleccion-modos" aria-label="Modos de juego">{MODOS.map(m=><button type="button" key={m.id} aria-pressed={modo===m.id} className={'seleccion-modo'+(modo===m.id?' modo-elegido':'')} onClick={()=>cambiar(m.id)}>
  <div className="seleccion-modo-imagen">
   <img src={m.imagen} alt="" draggable={false}/>
   <h2><m.icono size={26} aria-hidden="true"/>{m.nombre}</h2>
  </div>
  <div className="seleccion-modo-cuerpo">
   <p>{m.descripcion}</p>
   <div className="seleccion-modo-datos">{m.datos.map(([titulo,dato])=><div key={titulo}><strong>{titulo}</strong><small>{dato}</small></div>)}</div>
   <div className="seleccion-modo-pie">{modo===m.id?'Seleccionado':'Elegir modo'} {modo===m.id?<Check size={19}/>:<Circle size={19}/>}</div>
  </div>
 </button>)}</div>;
}
