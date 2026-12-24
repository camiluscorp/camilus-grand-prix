import type {PuntoObstaculo} from '../../modelos/Obstaculo';
import {HITOS,TUNELES,LONGITUD,enTunel,posicionCircuito} from './trazado';
const d=(n:number)=>Math.round(posicionCircuito(n)/100)*100%LONGITUD;
const datos:readonly PuntoObstaculo[]=[
 {id:'pp-occidental-peaton',tipo:'peaton',distancia:32000,lado:-1},
 {id:'pp-occidental-bache',tipo:'bache',distancia:61000,lado:1,carril:0},
 {id:'pp-panecillo-auto',tipo:'auto',distancia:d(HITOS.panecillo-14500),lado:1},
 {id:'pp-diego-bache',tipo:'bache',distancia:d(TUNELES[0]!.centro),lado:1,carril:.62},
 {id:'pp-roque-bache',tipo:'bache',distancia:d(TUNELES[1]!.centro),lado:-1,carril:-.62},
 {id:'pp-juan-bache',tipo:'bache',distancia:d(TUNELES[2]!.centro),lado:-1,carril:0},
 {id:'pp-teleferico-bus',tipo:'bus',distancia:d(HITOS.teleferico+21500),lado:-1,vueltas:[1]},
 {id:'pp-occidental-perro',tipo:'perro',distancia:d(HITOS.teleferico+72000),lado:1},
 {id:'pp-condado-auto',tipo:'auto',distancia:d(HITOS.condado-20000),lado:1},
 {id:'pp-condado-peaton',tipo:'peaton',distancia:d(HITOS.condado+20000),lado:-1},
 {id:'pp-policia-bache',tipo:'bache',distancia:d(HITOS.policia-9000),lado:1,carril:.62},
 {id:'pp-villorita-auto',tipo:'auto',distancia:d(HITOS.villorita+17500),lado:-1},
 {id:'pp-carapungo-bache',tipo:'bache',distancia:d(HITOS.carapungo+14500),lado:-1,carril:0},
 {id:'pp-ciclista-auto',tipo:'auto',distancia:d(HITOS.ciclista-19000),lado:1},
 {id:'pp-metropolitano-perro',tipo:'perro',distancia:d(HITOS.metropolitano+21000),lado:-1},
 {id:'pp-guapulo-bache',tipo:'bache',distancia:d(HITOS.guapulo+17000),lado:1,carril:-.62},
 {id:'pp-ruminahui-auto',tipo:'auto',distancia:d(HITOS.ruminahui-18000),lado:-1,vueltas:[1,3]},
 {id:'pp-oriental-bache',tipo:'bache',distancia:d((HITOS.ruminahui+HITOS.guajalo)/2),lado:1,carril:.62},
 {id:'pp-guajalo-bus',tipo:'bus',distancia:d(HITOS.guajalo-16000),lado:1,vueltas:[1]},
 {id:'pp-moran-peaton',tipo:'peaton',distancia:d(HITOS.morVal-12000),lado:1},
];
export const OBSTACULOS=datos.filter(o=>o.tipo==='bache'||!enTunel(o.distancia,2500)).sort((a,b)=>a.distancia-b.distancia);
export const BOCACALLES=OBSTACULOS.filter(o=>o.tipo==='auto'||o.tipo==='bus');
export const CRUCES=OBSTACULOS.filter(o=>o.tipo==='peaton');
