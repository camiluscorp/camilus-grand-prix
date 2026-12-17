export function formatearTiempo(segundos: number | null): string {
  if (segundos === null || !Number.isFinite(segundos)) return '--:--.---';
  const ms = Math.max(0, Math.floor(segundos * 1000));
  const minutos = Math.floor(ms / 60000);
  const resto = Math.floor(ms / 1000) % 60;
  const milesimas = ms % 1000;
  return String(minutos).padStart(2, '0') + ':' + String(resto).padStart(2, '0') + '.' +
    String(milesimas).padStart(3, '0');
}
