import {crearTrazado} from '../oficiales/trazado';
import type {ConfiguracionPits,SectorVistaCircuito} from '../ContratoEscenario';
// Circuito semipermanente del parque industrial: mapa Revista Acelerando aportado.
// Meta junto al Mercado Mayorista. Se conserva el zigzag y el giro del sur.
export const TRAZADO=crearTrazado([
 [346,563],[266,469],[420,343],[311,316],[365,150],[522,195],[510,560],[410,537],[395,620]
],250000,12000,.22);
export const PITS:ConfiguracionPits={entrada:14000,box:22200,salida:31100,transicion:3100,lateral:15.5,limite:80,servicio:3};
export const SECTORES:readonly SectorVistaCircuito[]=[
 {nombre:'Mercado Mayorista / Pits',inicio:0,fin:38000,color:'#5cddaf'},
 {nombre:'La Habana',inicio:38000,fin:96000,color:'#e6b548'},
 {nombre:'Av. Bolívar Bonilla',inicio:96000,fin:135000,color:'#f58b72'},
 {nombre:'Av. Antonio Santillán',inicio:135000,fin:164000,color:'#b9a3ff'},
 {nombre:'Av. Circunvalación',inicio:164000,fin:228000,color:'#60a5fa'},
 {nombre:'Santa Marta / EMPROVIT',inicio:228000,fin:250000,color:'#8fd9ce'},
];
export const NOMBRE='Riobamba Parque Industrial GP';
