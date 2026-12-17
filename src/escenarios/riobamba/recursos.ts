import type { RecursoRiobamba } from './configuracion';

const imagenes = new Map<RecursoRiobamba, HTMLImageElement>();
const ruta = import.meta.env.BASE_URL + 'imagenes/circuitos/riobamba/';

export function obtenerImagenRiobamba(
  recurso: RecursoRiobamba,
): HTMLImageElement | undefined {
  let imagen = imagenes.get(recurso);
  if (!imagen) {
    imagen = new Image();
    imagen.decoding = 'async';
    imagen.src = ruta + recurso + '.webp';
    imagenes.set(recurso, imagen);
  }
  return imagen.complete && imagen.naturalWidth > 0 ? imagen : undefined;
}

let precargados = false;

export function precargarRecursosRiobamba(): void {
  if (precargados) return;
  precargados = true;
  obtenerImagenRiobamba('chimborazo');
}
