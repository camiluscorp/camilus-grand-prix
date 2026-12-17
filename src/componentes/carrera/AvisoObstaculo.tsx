import { AlertTriangle } from 'lucide-react';
import { nombreObstaculo } from '../../constantes/obstaculos';
import type { PenalizacionesCarrera } from '../../modelos/Obstaculo';

export default function AvisoObstaculo({ penalizaciones:p, impacto }: { penalizaciones:PenalizacionesCarrera; impacto:boolean }) {
  if(impacto && p.ultimo) return <div className="aviso-carrera aviso-impacto" role="alert">
    <AlertTriangle className="aviso-icono" aria-hidden="true"/>
    <div className="aviso-texto">
      <strong className="aviso-titulo">¡PENALIZACIÓN!</strong>
      <span className="aviso-nombre">{nombreObstaculo(p.ultimo)}</span>
      <span className="aviso-restantes">{p.restantes} {p.restantes===1?'oportunidad restante':'oportunidades restantes'}</span>
    </div>
  </div>;
  if(!p.peligro || p.distanciaPeligro===null) return null;
  return <div className={`aviso-carrera aviso-peligro ${p.distanciaPeligro<=75?'aviso-urgente':''}`}>
    <AlertTriangle className="aviso-icono" aria-hidden="true"/>
    <div className="aviso-texto">
      <strong className="aviso-titulo" role="status">¡OBSTÁCULO ADELANTE!</strong>
      <span className="aviso-nombre">{nombreObstaculo(p.peligro)} <strong className="aviso-distancia">{p.distanciaPeligro} m</strong></span>
    </div>
  </div>;
}
