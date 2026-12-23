import type {PuntoObstaculo} from '../../modelos/Obstaculo';
export const OBSTACULOS_GUAYAQUIL:readonly PuntoObstaculo[]=[
 {id:'gye-centro-peaton',tipo:'peaton',distancia:27000,lado:-1},
 {id:'gye-centro-bache',tipo:'bache',distancia:46000,lado:1,carril:.62},
 {id:'gye-monumental-auto',tipo:'auto',distancia:100000,lado:1},
 {id:'gye-monumental-bache',tipo:'bache',distancia:139000,lado:-1,carril:0},
 {id:'gye-iguanas-peaton',tipo:'peaton',distancia:162000,lado:-1},
 {id:'gye-centro-auto',tipo:'auto',distancia:200000,lado:-1},
 {id:'gye-malecon-bache',tipo:'bache',distancia:249000,lado:1,carril:-.62},
 {id:'gye-malecon-peaton',tipo:'peaton',distancia:280000,lado:1},
 {id:'gye-puerto-auto',tipo:'auto',distancia:315000,lado:-1,vueltas:[1,3]},
 {id:'gye-penas-bache',tipo:'bache',distancia:351000,lado:-1,carril:.62},
 {id:'gye-capwell-peaton',tipo:'peaton',distancia:464000,lado:1},
 {id:'gye-capwell-bus',tipo:'bus',distancia:503000,lado:-1,vueltas:[1]},
 {id:'gye-aeropuerto-bache',tipo:'bache',distancia:525000,lado:1,carril:0},
 {id:'gye-aeropuerto-auto',tipo:'auto',distancia:570000,lado:-1},
 {id:'gye-retorno-bache',tipo:'bache',distancia:601000,lado:1,carril:-.62},
];
export const BOCACALLES_GUAYAQUIL=OBSTACULOS_GUAYAQUIL.filter(o=>o.tipo==='auto'||o.tipo==='bus');
export const CRUCES_GUAYAQUIL=OBSTACULOS_GUAYAQUIL.filter(o=>o.tipo==='peaton');
