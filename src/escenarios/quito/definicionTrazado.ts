// Circuito arcade cerrado. Las avenidas y monumentos se condensan artísticamente;
// no es un recorrido GPS ni reproduce sus distancias reales.
interface Tramo { nombre:string; longitud:number; giro:number; inicio:number; fin:number }
const mitad=[
  [600,0],[120,35],[380,0],[120,-35],[440,0],[150,90],[550,0],[150,45],[360,0],[150,45],
] as const;
let acumulado=0;
export const TRAMOS_QUITO:readonly Tramo[]=[...mitad,...mitad].map(([metros,grados])=>{
  const inicio=acumulado; acumulado+=metros*100;
  return {nombre:grados?'Curva':'Recta',longitud:metros*100,giro:grados*Math.PI/180,inicio,fin:acumulado};
});
export const LONGITUD_QUITO=acumulado;
export const SECTORES_QUITO=[
 {nombre:'Naciones Unidas',inicio:0,fin:72_000,color:'#61c7eb'},
 {nombre:'La Carolina',inicio:72_000,fin:122_000,color:'#83d7a5'},
 {nombre:'10 de Agosto',inicio:122_000,fin:181_000,color:'#f6d36e'},
 {nombre:'Alonso / El Recreo',inicio:181_000,fin:302_000,color:'#f19a73'},
 {nombre:'Av. Occidental',inicio:302_000,fin:424_000,color:'#b6a3ee'},
 {nombre:'Mitad del Mundo',inicio:424_000,fin:483_000,color:'#f5cb58'},
 {nombre:'Oriental / Metropolitano',inicio:483_000,fin:LONGITUD_QUITO,color:'#67c9ab'},
] as const;
