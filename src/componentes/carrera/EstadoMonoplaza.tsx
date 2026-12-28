import {Activity} from 'lucide-react';

export default function EstadoMonoplaza({ danos }: { danos: number }) {
  const integridad = Math.round(Math.max(0,Math.min(100,100-danos)));
  const nivel = danos >= 60 ? 'grave' : danos >= 30 ? 'moderado' : 'optimo';
  const descripcion=danos>=60?'Daño grave':danos>=30?'Daño moderado':danos>0?'Daño leve':'Óptimo';
  return (
    <div className={`hud-integridad hud-${nivel}`}>
      <div className="hud-fila">
        <span className="hud-etiqueta"><Activity aria-hidden="true"/>Monoplaza</span>
        <strong className="hud-porcentaje">{integridad}%</strong>
      </div>
      <div role="progressbar" aria-label="Integridad del monoplaza" aria-valuemin={0} aria-valuemax={100} aria-valuenow={integridad} aria-valuetext={`${integridad}% · ${descripcion}`} className="hud-barra-integridad">
        <div style={{width:`${integridad}%`}} />
      </div>
      <small className="hud-estado-integridad">{descripcion}</small>
    </div>
  );
}
