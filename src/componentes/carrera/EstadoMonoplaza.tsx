export default function EstadoMonoplaza({ danos }: { danos: number }) {
  const integridad = 100 - danos;
  const color = danos >= 60 ? 'bg-red-500' : danos >= 30 ? 'bg-amber-400' : 'bg-green-500';
  return (
    <div className="border-b border-slate-700 px-4 py-3">
      <div className="flex justify-between text-xs text-slate-300">
        <span>Estado del monoplaza</span>
        <span className="font-bold tabular-nums">{integridad}% · {danos >= 60 ? 'Daño grave' : danos >= 30 ? 'Daño moderado' : danos > 0 ? 'Daño leve' : 'Óptimo'}</span>
      </div>
      <div role="progressbar" aria-label="Integridad del monoplaza" aria-valuemin={0} aria-valuemax={100} aria-valuenow={integridad} className="mt-2 h-2 overflow-hidden rounded-full bg-slate-700">
        <div className={`h-full ${color}`} style={{ width: `${integridad}%` }} />
      </div>
    </div>
  );
}
