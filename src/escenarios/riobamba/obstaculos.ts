import type { PuntoObstaculo } from '../../modelos/Obstaculo';

// Apariciones repartidas entre rectas, fuera de la parrilla y lejos de los monumentos.
// Los vehículos cruzan por bocacalles; el bus aparece solamente en una vuelta.
export const OBSTACULOS_RIOBAMBA: readonly PuntoObstaculo[] = [
  {id:'peaton-avenida',tipo:'peaton',distancia:23000,lado:-1},
  {id:'bache-avenida',tipo:'bache',distancia:31000,lado:1,carril:0},
  {id:'perro-avenida',tipo:'perro',distancia:45500,lado:1},
  {id:'auto-estacion',tipo:'auto',distancia:71500,lado:1,vueltas:[1,3]},
  {id:'bache-estacion',tipo:'bache',distancia:94000,lado:-1,carril:-.62},
  {id:'bus-puruha',tipo:'bus',distancia:120000,lado:-1,vueltas:[1]},
  {id:'vaca-centro',tipo:'vaca',distancia:134000,lado:1},
  {id:'peaton-centro',tipo:'peaton',distancia:168000,lado:1},
  {id:'bache-centro',tipo:'bache',distancia:183000,lado:1,carril:.62},
  {id:'perro-retorno',tipo:'perro',distancia:237000,lado:-1},
  {id:'bache-retorno',tipo:'bache',distancia:259000,lado:1,carril:0},
  {id:'auto-parque',tipo:'auto',distancia:282000,lado:-1,vueltas:[2]},
  {id:'peaton-parque',tipo:'peaton',distancia:305000,lado:1},
  {id:'bache-parque',tipo:'bache',distancia:332000,lado:-1,carril:-.62},
  {id:'vaca-retorno',tipo:'vaca',distancia:382000,lado:-1,vueltas:[2,3]},
];

export const BOCACALLES_RIOBAMBA = OBSTACULOS_RIOBAMBA.filter(o => o.tipo === 'auto' || o.tipo === 'bus');
export const CRUCES_RIOBAMBA = OBSTACULOS_RIOBAMBA.filter(o => o.tipo === 'peaton');
