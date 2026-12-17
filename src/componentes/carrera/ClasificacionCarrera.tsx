import type { EstadisticasCarrera } from '../../modelos/Carrera';
import { formatearTiempo } from '../../utilidades/cronometro';

export default function ClasificacionCarrera({ carrera }: { carrera: EstadisticasCarrera }) {
  return (
    <section className="border-t border-slate-700" aria-label="Clasificación">
      <div className="flex items-center justify-between px-4 py-3">
        <h2 className="text-sm font-semibold text-white">Clasificación</h2>
        <span className="text-xs text-slate-400">{carrera.descalificada ? 'Resultado al descalificarte' : carrera.finalizada ? 'Al finalizar tu carrera' : 'En tiempo real'}</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[510px] text-left text-xs sm:text-sm">
          <thead className="bg-slate-900/60 text-slate-400">
            <tr>
              <th className="px-3 py-2">Pos.</th>
              <th className="px-3 py-2">Equipo</th>
              <th className="px-3 py-2 text-right">Vueltas</th>
              <th className="px-3 py-2 text-right">Mejor vuelta</th>
              <th className="px-3 py-2 text-right">{carrera.finalizada ? 'Estado / tiempo' : 'Distancia al líder'}</th>
            </tr>
          </thead>
          <tbody>
            {carrera.clasificacion.map(fila => (
              <tr key={fila.id} className={'border-t border-slate-700/60 ' + (fila.jugador ? 'bg-red-500/10 font-semibold text-white' : 'text-slate-300')}>
                <td className="px-3 py-2 tabular-nums">{fila.jugador && carrera.descalificada ? "DSQ" : fila.puesto}</td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <span className="mr-2 inline-block h-2.5 w-2.5 rounded-sm" style={{backgroundColor: fila.color}} />
                  {fila.nombre}{fila.jugador ? ' (Tú)' : ''}
                </td>
                <td className="px-3 py-2 text-right tabular-nums">{fila.vueltas}/{carrera.vueltasTotales}</td>
                <td className="px-3 py-2 text-right font-mono tabular-nums">{formatearTiempo(fila.mejorVuelta)}</td>
                <td className="px-3 py-2 text-right font-mono tabular-nums">
                  {fila.jugador && carrera.descalificada ? "Descalificado" : fila.tiempoFinal !== null ? formatearTiempo(fila.tiempoFinal) :
                    carrera.finalizada ? 'En pista' : fila.puesto === 1 ? 'Líder' : '+' + fila.diferenciaMetros.toFixed(0) + ' m'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {carrera.finalizada && <p className="px-4 py-2 text-xs text-slate-400">Los pilotos que aún no cruzaron la meta se muestran según su posición al terminar tu carrera.</p>}
    </section>
  );
}
