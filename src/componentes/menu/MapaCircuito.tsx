import { useMemo } from 'react';
import type { VistaCircuito } from '../../escenarios/ContratoEscenario';

/** El catálogo dibuja los puntos de la simulación, sin imágenes independientes. */
export default function MapaCircuito({ vista, nombre, mostrarLeyenda = true }: { vista: VistaCircuito; nombre: string; mostrarLeyenda?: boolean }) {
  const datos = useMemo(() => {
    const ancho=380, alto=202, margen=30;
    const xs=vista.puntos.map(p=>p.x), ys=vista.puntos.map(p=>p.y);
    const minX=Math.min(...xs), minY=Math.min(...ys);
    const dx=Math.max(1,Math.max(...xs)-minX),dy=Math.max(1,Math.max(...ys)-minY);
    const k=Math.min((ancho-2*margen)/dx,(alto-2*margen)/dy);
    const x=(v:number)=>(ancho-dx*k)/2+(v-minX)*k;
    const y=(v:number)=>(alto-dy*k)/2+(v-minY)*k;
    const coord=(p:{x:number;y:number})=>`${x(p.x).toFixed(2)} ${y(p.y).toFixed(2)}`;
    const circuito=vista.puntos.map((p,i)=>`${i?'L':'M'}${coord(p)}`).join(' ');
    // Colorea segmentos por posición longitudinal, usando los mismos sectores del minimapa.
    const tramos=vista.sectores.map(s=>({color:s.color, d:''}));
    for(let i=1;i<vista.puntos.length;i++){
      const a=vista.puntos[i-1],b=vista.puntos[i];
      const d=(a.distancia+b.distancia)/2;
      const idx=vista.sectores.findIndex(s=>d>=s.inicio&&d<s.fin);
      if(idx>=0) tramos[idx].d+=`M${coord(a)} L${coord(b)} `;
    }
    const ang=Math.atan2(vista.direccionMeta.y,vista.direccionMeta.x)*180/Math.PI;
    const puente=vista.pasoElevado?vista.puntos.filter(p=>p.distancia>=vista.pasoElevado!.inicio&&p.distancia<=vista.pasoElevado!.fin).map((p,i)=>`${i?'L':'M'}${coord(p)}`).join(' '):'';
    const pits=vista.carrilPits?.map((p,i)=>`${i?"L":"M"}${coord(p)}`).join(" ")??"";
    const tuneles=vista.tuneles?.map(t=>vista.puntos.filter(p=>p.distancia>=t.inicio&&p.distancia<=t.fin).map((p,i)=>`${i?"L":"M"}${coord(p)}`).join(" "))??[];
    return {circuito,tramos,puente,pits,tuneles,metaX:x(vista.meta.x),metaY:y(vista.meta.y),ang};
  },[vista]);
  return <div className="mapa-circuito">
    <svg viewBox="0 0 380 202" role="img" aria-label={`Trazado de ${nombre}, sectores y salida/meta`}>
      <path d={datos.circuito} fill="none" stroke="#020617" strokeWidth="17" strokeLinejoin="round" strokeLinecap="round"/>
      <path d={datos.circuito} fill="none" stroke="#475569" strokeWidth="11" strokeLinejoin="round" strokeLinecap="round"/>
      {datos.tramos.map((t,i)=><path key={i} d={t.d} stroke={t.color} fill="none" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/>)}
      {datos.puente&&<><path d={datos.puente} fill="none" stroke="#020617" strokeWidth="14" strokeLinecap="round"/><path d={datos.puente} fill="none" stroke="#bfc3ff" strokeWidth="7" strokeLinecap="round"/></>}
      {datos.tuneles.map((d,i)=><path key={i} d={d} fill="none" stroke="#f8fafc" strokeWidth="2.6" strokeDasharray="3 2" strokeLinecap="round"/>)}
      {datos.pits&&<path d={datos.pits} fill="none" stroke="#e7f5ff" strokeDasharray="3 2" strokeWidth="2.2" strokeLinecap="round"/>}
      <g transform={`translate(${datos.metaX},${datos.metaY}) rotate(${datos.ang})`}>
        <rect x="-5" y="-11" width="10" height="22" rx="1" fill="#f8fafc" stroke="#020617" strokeWidth="1.5"/>
        {Array.from({length:4},(_,i)=><rect key={i} x={i%2===0?-4.5:0} y={-10+i*5} width="4.5" height="5" fill="#0f172a"/>)}
        <path d="M15 -4 L23 0 L15 4Z" fill="#f8fafc" stroke="#0f172a" strokeWidth="1"/>
      </g>
    </svg>
    {mostrarLeyenda && <div className="leyenda-circuito">
      {vista.sectores.map((s,i)=><span key={s.inicio}><i style={{background:s.color}}/> S{i+1} · {s.nombre}</span>)}
      <span><i className="damero-circuito"/> Salida/meta y sentido</span>
      {vista.tuneles&&<span><i style={{background:"#f8fafc"}}/> Túneles</span>}
      {vista.carrilPits&&<span><i style={{background:"#dff6ff"}}/> Pits</span>}
      {vista.pasoElevado&&<span><i style={{background:"#bfc3ff"}}/> Paso elevado</span>}
    </div>}
  </div>;
}
