import type { PuntoObstaculo } from '../../modelos/Obstaculo';
export const OBSTACULOS_QUITO:readonly PuntoObstaculo[]=[
 {id:'quito-peaton-nnuu',tipo:'peaton',distancia:26000,lado:-1},
 {id:'quito-bache-nnuu',tipo:'bache',distancia:40000,lado:1,carril:0},
 {id:'quito-auto-carolina',tipo:'auto',distancia:101000,lado:1},
 {id:'quito-bache-10-agosto',tipo:'bache',distancia:152000,lado:-1,carril:-.62},
 {id:'quito-bus-alonso',tipo:'bus',distancia:193000,lado:-1,vueltas:[1]},
 {id:'quito-peaton-recreo',tipo:'peaton',distancia:215000,lado:-1},
 {id:'quito-auto-sur',tipo:'auto',distancia:269000,lado:1,vueltas:[2,3]},
 {id:'quito-bache-occidental',tipo:'bache',distancia:327000,lado:1,carril:.62},
 {id:'quito-auto-occidental',tipo:'auto',distancia:350000,lado:1},
 {id:'quito-perro-ladera',tipo:'perro',distancia:390000,lado:-1},
 {id:'quito-peaton-mitad',tipo:'peaton',distancia:460000,lado:-1},
 {id:'quito-bache-oriental',tipo:'bache',distancia:502000,lado:1,carril:0},
 {id:'quito-perro-metropolitano',tipo:'perro',distancia:530000,lado:-1},
 {id:'quito-auto-oriental',tipo:'auto',distancia:565000,lado:-1,vueltas:[1,3]},
];
export const BOCACALLES_QUITO=OBSTACULOS_QUITO.filter(o=>o.tipo==='bus'||o.tipo==='auto');
export const CRUCES_QUITO=OBSTACULOS_QUITO.filter(o=>o.tipo==='peaton');
