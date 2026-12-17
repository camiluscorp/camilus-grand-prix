/** Incluye móviles y tabletas, sin depender del nombre del navegador. */
export function esDispositivoTactil(): boolean {
 return typeof window !== 'undefined' && window.matchMedia('(any-pointer: coarse)').matches;
}
