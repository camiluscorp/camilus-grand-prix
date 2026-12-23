import { LONGITUD_QUITO } from './definicionTrazado';
export const CIRCUITO_QUITO={
 nombre:'Quito Capital GP', longitud:LONGITUD_QUITO, posicionMeta:12_000,
 horizonte:.42, distanciaCercana:1800, distanciaVisible:36_000, segmento:200,
} as const;
export type TipoElementoQuito='torres'|'barrio'|'carolina'|'metro'|'recreo'|'ecuador'|'metropolitano'|'cartel'|'portico'|'tribuna';
export interface ElementoQuito {distancia:number; lado:-1|1; tipo:TipoElementoQuito; texto?:string; detalle?:string}
export const ELEMENTOS_QUITO:readonly ElementoQuito[]=[
 {distancia:5000,lado:1,tipo:'cartel',texto:'AV. NACIONES UNIDAS',detalle:'QUITO CAPITAL GP'},
 {distancia:12000,lado:1,tipo:'portico'},
 {distancia:15000,lado:-1,tipo:'tribuna'},
 {distancia:32000,lado:1,tipo:'torres'},
 {distancia:47000,lado:-1,tipo:'cartel',texto:'PARQUE LA CAROLINA'},
 {distancia:79000,lado:-1,tipo:'carolina'},
 {distancia:93000,lado:1,tipo:'metro',texto:'METRO DE QUITO',detalle:'IÑAQUITO'},
 {distancia:126000,lado:1,tipo:'cartel',texto:'AV. 10 DE AGOSTO'},
 {distancia:142000,lado:-1,tipo:'torres'},
 {distancia:186000,lado:1,tipo:'cartel',texto:'AV. ALONSO DE ANGULO',detalle:'EL RECREO →'},
 {distancia:204000,lado:1,tipo:'recreo'},
 {distancia:224000,lado:-1,tipo:'metro',texto:'METRO DE QUITO',detalle:'EL RECREO'},
 {distancia:255000,lado:1,tipo:'barrio'},
 {distancia:307000,lado:1,tipo:'cartel',texto:'AV. OCCIDENTAL',detalle:'LADERAS DEL PICHINCHA'},
 {distancia:348000,lado:-1,tipo:'barrio'},
 {distancia:428000,lado:1,tipo:'cartel',texto:'MITAD DEL MUNDO',detalle:'LATITUD 0° 0′ 0″'},
 {distancia:449000,lado:1,tipo:'ecuador'},
 {distancia:488000,lado:-1,tipo:'cartel',texto:'AV. ORIENTAL',detalle:'PARQUE METROPOLITANO'},
 {distancia:510000,lado:-1,tipo:'metropolitano'},
 {distancia:554000,lado:1,tipo:'cartel',texto:'PARQUE METROPOLITANO',detalle:'RETORNO A META'},
 {distancia:567000,lado:1,tipo:'metropolitano'},
];
