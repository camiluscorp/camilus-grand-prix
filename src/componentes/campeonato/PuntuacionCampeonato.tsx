import { PUNTOS_GP } from '../../utilidades/campeonato/temporada';

export default function PuntuacionCampeonato() {
 return <div className="campeonato-reglas">
  <div className="campeonato-puntos-grid" aria-label="Puntuación por posición">{PUNTOS_GP.map((p,i)=><div key={i}><span>{i+1}º</span><strong>{p}</strong></div>)}</div>
  <ul>
   <li>Del 11.º al 20.º y descalificados: 0 puntos.</li>
   <li>Los constructores suman los puntos de los dos monoplazas.</li>
   <li>Sin bonus de vuelta rápida ni carreras sprint.</li>
   <li>En caso de empate: más victorias, segundos, terceros puestos y así sucesivamente. Si la igualdad es total, se comparte la posición.</li>
   <li>La clasificación se registra al finalizar tu carrera, según el orden real que calcula el motor.</li>
  </ul>
 </div>;
}
