import {LONGITUD_GUAYAQUIL,CRUCE_INFERIOR,CRUCE_SUPERIOR,cercaCruce} from './trazado';
export const CIRCUITO_GUAYAQUIL={nombre:'Guayaquil Eight GP',longitud:LONGITUD_GUAYAQUIL,posicionMeta:12000,horizonte:.42,distanciaCercana:1800,distanciaVisible:36000,segmento:200} as const;
export type TipoElementoGuayaquil='cartel'|'portico'|'tribuna'|'monumental'|'capwell'|'parque'|'catedral'|'malecon'|'morisca'|'rotonda'|'perla'|'penas'|'puerto'|'aeropuerto'|'centenario';
export interface ElementoGuayaquil{distancia:number;lado:-1|1;tipo:TipoElementoGuayaquil;texto?:string;detalle?:string;separacion?:number}
export const ELEMENTOS_GUAYAQUIL:readonly ElementoGuayaquil[]=[
 {distancia:4200,lado:1,tipo:'cartel',texto:'AV. 9 DE OCTUBRE',detalle:'GUAYAQUIL EIGHT GP'},
 {distancia:12000,lado:1,tipo:'portico'},
 {distancia:17000,lado:-1,tipo:'tribuna'},
 {distancia:33000,lado:1,tipo:'centenario',separacion:33},
 {distancia:49500,lado:-1,tipo:'cartel',texto:'CENTRO DE GUAYAQUIL',detalle:'AV. 9 DE OCTUBRE'},
 {distancia:CRUCE_INFERIOR-9500,lado:1,tipo:'cartel',texto:'PASO INFERIOR',detalle:'CIRCUITO EN OCHO'},
 {distancia:92000,lado:-1,tipo:'cartel',texto:'AV. BARCELONA SC',detalle:'ESTADIO MONUMENTAL'},
 {distancia:119000,lado:1,tipo:'monumental',separacion:88},
 {distancia:145000,lado:-1,tipo:'tribuna'},
 {distancia:158000,lado:1,tipo:'cartel',texto:'MALECÓN SIMÓN BOLÍVAR',detalle:'PARQUE SEMINARIO →'},
 {distancia:179000,lado:-1,tipo:'parque',separacion:36},
 {distancia:181000,lado:1,tipo:'catedral',separacion:30},
 {distancia:212000,lado:1,tipo:'morisca',separacion:21},
 {distancia:227000,lado:1,tipo:'rotonda',separacion:29},
 {distancia:240000,lado:1,tipo:'malecon',separacion:29},
 {distancia:263000,lado:1,tipo:'perla',separacion:43},
 {distancia:285000,lado:1,tipo:'cartel',texto:'PUERTO SANTA ANA',detalle:'LAS PEÑAS'},
 {distancia:305000,lado:-1,tipo:'puerto',separacion:50},
 {distancia:332000,lado:1,tipo:'penas',separacion:65},
 {distancia:365000,lado:-1,tipo:'cartel',texto:'AV. QUITO',detalle:'PASO ELEVADO'},
 {distancia:CRUCE_SUPERIOR-21000,lado:1,tipo:'cartel',texto:'VIADUCTO',detalle:'CRUCE A DISTINTO NIVEL'},
 {distancia:453000,lado:1,tipo:'cartel',texto:'AV. QUITO / SAN MARTÍN',detalle:'ESTADIO GEORGE CAPWELL'},
 {distancia:482000,lado:-1,tipo:'capwell',separacion:86},
 {distancia:512000,lado:1,tipo:'cartel',texto:'AV. DE LAS AMÉRICAS',detalle:'AEROPUERTO'},
 {distancia:549000,lado:-1,tipo:'aeropuerto',separacion:78},
 {distancia:585000,lado:1,tipo:'cartel',texto:'AV. PEDRO MENÉNDEZ GILBERT',detalle:'RETORNO A META'},
];
export function enPuente(d:number,margen=0){return cercaCruce(d,margen);}
