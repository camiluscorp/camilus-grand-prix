import type { EstadisticasCarrera } from '../../modelos/Carrera';
import { formatearTiempo } from '../../utilidades/cronometro';

interface Props { carrera: EstadisticasCarrera }

export default function IndicadoresCarrera({ carrera }: Props) {
  const datos = [
    { titulo: 'Posición', valor: carrera.descalificada ? 'DSQ' : carrera.puesto + ' / ' + carrera.participantes },
    { titulo: 'Vuelta', valor: carrera.vueltaActual + ' / ' + carrera.vueltasTotales },
    { titulo: 'Tiempo total', valor: formatearTiempo(carrera.tiempo) },
    { titulo: 'Vuelta actual', valor: formatearTiempo(carrera.tiempoVuelta) },
    { titulo: 'Última vuelta', valor: formatearTiempo(carrera.ultimaVuelta) },
    { titulo: 'Mejor vuelta', valor: formatearTiempo(carrera.mejorVuelta) },
  ];

  return (
    <div className="grid grid-cols-3 divide-x divide-y divide-slate-700 border-b border-slate-700 bg-slate-900/70 sm:grid-cols-6 sm:divide-y-0">
      {datos.map((dato, i) => (
        <div key={dato.titulo} className="min-w-0 px-2 py-2.5 sm:px-3 sm:py-3">
          <p className="text-[10px] text-slate-400 sm:text-xs">{dato.titulo}</p>
          <p className={'mt-1 truncate font-mono text-sm font-bold tabular-nums sm:text-lg ' +
            (i === 0 ? 'text-amber-300' : i === 5 ? 'text-emerald-400' : 'text-slate-100')}>
            {dato.valor}
          </p>
        </div>
      ))}
    </div>
  );
}
