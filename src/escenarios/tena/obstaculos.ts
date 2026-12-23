import type { PuntoObstaculo } from '../../modelos/Obstaculo';
// La fauna silvestre forma parte de la ambientación y no de las colisiones.
export const OBSTACULOS_TENA:readonly PuntoObstaculo[]=[
 {id:'tena-peaton-avenida',tipo:'peaton',distancia:28000,lado:-1},
 {id:'tena-bache-avenida',tipo:'bache',distancia:51000,lado:1,carril:0},
 {id:'tena-auto-central',tipo:'auto',distancia:89000,lado:1},
 {id:'tena-bache-centro',tipo:'bache',distancia:125000,lado:-1,carril:-.62},
 {id:'tena-peaton-malecon',tipo:'peaton',distancia:175000,lado:-1},
 {id:'tena-bache-isla',tipo:'bache',distancia:244000,lado:1,carril:.62},
 {id:'tena-bache-selva',tipo:'bache',distancia:296000,lado:-1,carril:0},
 {id:'tena-auto-puerto',tipo:'auto',distancia:385000,lado:1,vueltas:[1,3]},
 {id:'tena-peaton-plaza',tipo:'peaton',distancia:474000,lado:-1},
 {id:'tena-bus-puerto',tipo:'bus',distancia:503000,lado:1,vueltas:[1]},
 {id:'tena-bache-puerto',tipo:'bache',distancia:569000,lado:-1,carril:-.62},
 {id:'tena-bache-napo',tipo:'bache',distancia:644000,lado:1,carril:0},
 {id:'tena-bache-bosque',tipo:'bache',distancia:687000,lado:-1,carril:-.62},
 {id:'tena-auto-retorno',tipo:'auto',distancia:717000,lado:1},
 {id:'tena-bache-retorno',tipo:'bache',distancia:737000,lado:1,carril:.62},
 {id:'tena-peaton-retorno',tipo:'peaton',distancia:787000,lado:-1},
 {id:'tena-auto-retorno2',tipo:'auto',distancia:822000,lado:-1,vueltas:[2,3]},
];
export const BOCACALLES_TENA=OBSTACULOS_TENA.filter(o=>o.tipo==='bus'||o.tipo==='auto');
export const CRUCES_TENA=OBSTACULOS_TENA.filter(o=>o.tipo==='peaton');
