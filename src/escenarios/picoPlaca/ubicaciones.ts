import {HITOS,HITOS_SUR,LONGITUD,META,enTunel,pose,distanciaPista} from './trazado';
import {OBSTACULOS} from './obstaculos';
import {OPERADORAS_QUITO} from '../quito/busesQuito';

const distanciaCircular=(a:number,b:number)=>Math.min(Math.abs(a-b),LONGITUD-Math.abs(a-b));
const hitos=[...Object.values(HITOS),...Object.values(HITOS_SUR),META];
function sitioLibre(d:number,margen:number){
 return d>10000&&d<LONGITUD-7000&&!enTunel(d,margen)&&
 !hitos.some(h=>distanciaCircular(d,h)<margen+2500)&&
 !OBSTACULOS.some(o=>distanciaCircular(d,o.distancia)<margen+1000);
}
// Cada pasarela se alinea a la tangente del eje; se evitan portales, cruces
// jugables y los corredores inmediatos de los grandes monumentos.
const candidatos=[45000,89000,155500,241000,315000,405000,479000,558000,612000,690000,765000,835000,884500,1045000,1120000,1200000,1295000,1366000,1401000];
function segura(d:number){
 if(!sitioLibre(d,4200))return false;
 // Comprobar las dos escaleras, a ambos lados de la calzada, de extremo a extremo.
 for(const l of [-1,1]){
  const p=pose(d,l*16.5),q=pose(d+l*2300,l*16.5);
  if(distanciaPista(p.x,p.z)<12.6||distanciaPista(q.x,q.z)<12.6)return false;
 }
 return true;
}
export const PASARELAS=candidatos.flatMap(d=>{
 for(const cambio of [0,-2000,2000,-4000,4000,-6000,6000])if(segura(d+cambio))return [{d:d+cambio}];
 return [];
});
const paradas=[68000,103000,302000,385000,458000,545000,675000,795000,870000,1065000,1165000,1390000];
export const PARADAS_BUS=paradas.flatMap((d,i)=>{
 for(const cambio of [0,-3000,3000,-6000,6000,-9000,9000]){
  const x=d+cambio,l=i%2===0?1:-1;
  if(!sitioLibre(x,2500)||PASARELAS.some(p=>distanciaCircular(x,p.d)<5000))continue;
  const p=pose(x,l*18.8);if(distanciaPista(p.x,p.z)<15.5)continue;
  return [{d:x,l,indice:i%OPERADORAS_QUITO.length}];
 }
 return [];
});
export function cercaPasarela(d:number,margen=3600){return PASARELAS.some(p=>distanciaCircular(d,p.d)<margen);}
export function cercaParada(d:number,l:number,margen=1600){return PARADAS_BUS.some(p=>p.l===l&&distanciaCircular(d,p.d)<margen);}
