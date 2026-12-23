import {crearTrazado} from '../oficiales/trazado';
import type {ConfiguracionPits,SectorVistaCircuito} from '../ContratoEscenario';
// Anexo 2 José Tobar Tobar: contorno vectorial basado en el mapa aportado por el usuario.
// Sentido horario: recta inferior hacia la izquierda. Coordenadas de referencia sin escala.
export const TRAZADO=crearTrazado([
 [628,376],[520,376],[490,374],[471,367],[448,345],[420,319],[398,296],[384,277],[378,260],[381,238],[394,195],[409,160],[431,141],[450,144],[465,159],[471,178],[473,190],[483,203],[480,213],[469,217],[448,215],[430,208],[420,210],[417,224],[418,240],[411,259],[410,272],[417,284],[429,284],[449,270],[464,273],[483,284],[494,294],[498,309],[497,322],[492,339],[498,351],[513,361],[528,361],[556,352],[578,350],[641,350],[658,352],[666,357],[680,353],[694,353],[705,360],[708,369],[701,375],[689,376],[654,376]
],359200,12000,.40);
export const PITS:ConfiguracionPits={entrada:15500,box:28500,salida:42700,transicion:4700,lateral:16.5,limite:80,servicio:3};
export const SECTORES:readonly SectorVistaCircuito[]=[
 {nombre:'Recta principal / Pits',inicio:0,fin:64000,color:'#5cddaf'},
 {nombre:'Curvas del lago',inicio:64000,fin:148000,color:'#f3c750'},
 {nombre:'Sector técnico',inicio:148000,fin:278000,color:'#f09b71'},
 {nombre:'Retorno a meta',inicio:278000,fin:359200,color:'#71a9fc'},
];
export const NOMBRE='Yahuarcocha GP';
