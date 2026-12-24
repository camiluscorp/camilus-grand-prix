export const MAX_NOMBRE_PILOTO=30;
export const MIN_NOMBRE_PILOTO=2;
const CLAVE_NOMBRE='camilus-gp.nombre-piloto';

export function normalizarNombrePiloto(valor:string):string {
  return valor.normalize('NFC').replace(/\s+/gu,' ').trim();
}
export function nombrePilotoValido(valor:string):boolean {
  const nombre=normalizarNombrePiloto(valor);
  const n=[...nombre].length;
  return n>=MIN_NOMBRE_PILOTO&&n<=MAX_NOMBRE_PILOTO&&
    /^[\p{L}\p{M}\p{N} ._'’-]+$/u.test(nombre)&&/[\p{L}\p{N}]/u.test(nombre);
}
export function cargarNombrePiloto():string {
  if(typeof window==='undefined')return '';
  try {
    const valor=window.localStorage.getItem(CLAVE_NOMBRE)??'';
    return nombrePilotoValido(valor)?normalizarNombrePiloto(valor):'';
  } catch {return '';}
}
export function guardarNombrePiloto(valor:string):void {
  if(typeof window==='undefined'||!nombrePilotoValido(valor))return;
  try {window.localStorage.setItem(CLAVE_NOMBRE,normalizarNombrePiloto(valor));}
  catch {/* La carrera funciona aunque el navegador bloquee el almacenamiento. */}
}
