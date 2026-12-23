import { LONGITUD_TENA } from './definicionTrazado';
export const CIRCUITO_TENA={
 nombre:'Tena Amazon GP',longitud:LONGITUD_TENA,posicionMeta:12000,
 horizonte:.42,distanciaCercana:1800,distanciaVisible:36000,segmento:200,
} as const;
export interface PuenteTena {distancia:number;nombre:string;semianchoRio:number;longitud:number;extension:number;tipo:'arco'|'metal'|'concreto'|'atirantado'}
export const PUENTES_TENA:readonly PuenteTena[]=[
 {distancia:164000,nombre:'RÍO TENA',semianchoRio:23,longitud:76,extension:205,tipo:'arco'},
 {distancia:189000,nombre:'RÍO PANO',semianchoRio:18,longitud:62,extension:190,tipo:'metal'},
 {distancia:360000,nombre:'RÍO MISAHUALLÍ',semianchoRio:30,longitud:92,extension:230,tipo:'concreto'},
 {distancia:627000,nombre:'RÍO NAPO',semianchoRio:49,longitud:135,extension:300,tipo:'atirantado'},
];
export function enPuente(d:number,margen=0){const n=CIRCUITO_TENA.longitud;const p=((d%n)+n)%n;return PUENTES_TENA.find(r=>Math.abs(p-r.distancia)<(r.longitud/2+margen)*100);}

export type TipoElementoTena='cartel'|'portico'|'tribuna'|'parque'|'malecon'|'isla'|'plaza'|'playa'|'palafito'|'mercado';
export interface ElementoTena {distancia:number;lado:-1|1;tipo:TipoElementoTena;texto?:string;detalle?:string}
export const ELEMENTOS_TENA:readonly ElementoTena[]=[
 {distancia:4500,lado:1,tipo:'cartel',texto:'AV. 15 DE NOVIEMBRE',detalle:'TENA AMAZON GP'},
 {distancia:12000,lado:1,tipo:'portico'},
 {distancia:15500,lado:-1,tipo:'tribuna'},
 {distancia:36000,lado:1,tipo:'mercado'},
 {distancia:57000,lado:-1,tipo:'cartel',texto:'CENTRO DE TENA',detalle:'JUAN LEÓN MERA'},
 {distancia:82000,lado:1,tipo:'cartel',texto:'CALLE 9 DE OCTUBRE',detalle:'PARQUE CENTRAL'},
 {distancia:98000,lado:-1,tipo:'parque',texto:'PARQUE CENTRAL TENA'},
 {distancia:118000,lado:1,tipo:'cartel',texto:'ABDÓN CALDERÓN'},
 {distancia:149000,lado:1,tipo:'cartel',texto:'AV. FRANCISCO DE ORELLANA',detalle:'MALECÓN DE TENA'},
 {distancia:153000,lado:-1,tipo:'malecon'},
 {distancia:164000-6500,lado:1,tipo:'cartel',texto:'PUENTE SOBRE EL RÍO TENA'},
 {distancia:189000-5500,lado:-1,tipo:'cartel',texto:'PUENTE SOBRE EL RÍO PANO'},
 {distancia:206000,lado:1,tipo:'cartel',texto:'PARQUE AMAZÓNICO LA ISLA'},
 {distancia:230000,lado:1,tipo:'isla'},
 {distancia:281000,lado:-1,tipo:'cartel',texto:'SELVA AMAZÓNICA',detalle:'RESERVA NATURAL'},
 {distancia:307000,lado:1,tipo:'palafito'},
 {distancia:350000,lado:1,tipo:'cartel',texto:'RÍO MISAHUALLÍ',detalle:'PUERTO MISAHUALLÍ →'},
 {distancia:390000,lado:-1,tipo:'palafito'},
 {distancia:457000,lado:1,tipo:'cartel',texto:'BIENVENIDOS A',detalle:'PUERTO MISAHUALLÍ'},
 {distancia:487000,lado:-1,tipo:'plaza'},
 {distancia:516000,lado:1,tipo:'mercado'},
 {distancia:553000,lado:1,tipo:'playa'},
 {distancia:577000,lado:-1,tipo:'cartel',texto:'PLAYA DE LOS MONOS',detalle:'RÍO NAPO'},
 {distancia:616000,lado:1,tipo:'cartel',texto:'PUENTE SOBRE EL RÍO NAPO'},
 {distancia:653000,lado:-1,tipo:'cartel',texto:'REGRESO A TENA',detalle:'VÍA AMAZÓNICA'},
 {distancia:710000,lado:1,tipo:'palafito'},
 {distancia:779000,lado:-1,tipo:'cartel',texto:'TENA',detalle:'AV. 15 DE NOVIEMBRE'},
];
