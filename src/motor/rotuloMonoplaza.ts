/** Identidad visual compartida por el motor 3D, Canvas 2D y los autos del podio.
 * El nombre pertenece al perfil del piloto, no a la escudería. */
export interface IdentidadMonoplaza {
  readonly id:number;
  readonly perfil:{readonly nombre:string};
  readonly color:string;
  readonly colorSecundario:string;
}

const ANCHO=1024, ALTO=96;
const cache=new Map<string,HTMLCanvasElement>();

/** El fondo oscuro y la división reservada al dorsal mantienen el contraste
 * incluso en los coches amarillos o plateados. No se deforma el texto largo. */
export function crearRotuloMonoplaza(piloto:IdentidadMonoplaza):HTMLCanvasElement {
  const nombre=piloto.perfil.nombre.trim().toLocaleUpperCase('es');
  const dorsal=String(piloto.id);
  const clave=JSON.stringify([nombre,dorsal,piloto.color,piloto.colorSecundario]);
  const existente=cache.get(clave);
  if(existente)return existente;
  const c=document.createElement('canvas');
  c.width=ANCHO;c.height=ALTO;
  const ctx=c.getContext('2d')!;
  ctx.fillStyle='#111923';ctx.fillRect(0,0,ANCHO,ALTO);
  // Un borde fino de la escudería, con un panel independiente para el número.
  ctx.fillStyle=piloto.color;ctx.fillRect(0,0,ANCHO,5);
  ctx.fillRect(0,ALTO-5,ANCHO,5);
  ctx.fillStyle='#273445';ctx.fillRect(820,5,204,ALTO-10);
  ctx.fillStyle=piloto.color;ctx.fillRect(816,12,6,72);
  ctx.fillStyle='#f8fafc';
  ctx.textAlign='center';ctx.textBaseline='middle';
  const fuente=(tam:number)=>`italic 800 ${tam}px Arial, sans-serif`;
  const anchoNombre=764;
  let tam=70;
  ctx.font=fuente(tam);
  while(ctx.measureText(nombre).width>anchoNombre&&tam>12){
    ctx.font=fuente(--tam);
  }
  ctx.fillText(nombre,408,49,anchoNombre);
  ctx.font=fuente(77);ctx.fillText(dorsal,920,49,172);
  // Máximo 60 identidades en memoria; las de la carrera activa se reutilizan.
  if(cache.size>=60)cache.delete(cache.keys().next().value!);
  cache.set(clave,c);
  return c;
}

export function dibujarRotuloMonoplaza(ctx:CanvasRenderingContext2D,piloto:IdentidadMonoplaza,x:number,y:number,w:number,h:number){
  ctx.drawImage(crearRotuloMonoplaza(piloto),x,y,w,h);
}
