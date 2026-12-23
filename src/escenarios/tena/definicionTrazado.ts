// Circuito ficticio cerrado, inspirado en el cantón Tena y Puerto Misahuallí.
// Distancias de la simulación en cm; no representa un recorrido geográfico real.
interface Tramo {nombre:string;longitud:number;giro:number;inicio:number;fin:number}
const mitad=[
 [650,0],[140,45],[550,0],[140,-45],[520,0],[140,-40],
 [480,0],[140,40],[350,0],[180,90],[1050,0],[180,90],
] as const;
let acumulado=0;
export const TRAMOS_TENA:readonly Tramo[]=[...mitad,...mitad].map(([metros,grados])=>{
 const inicio=acumulado;acumulado+=metros*100;
 return {nombre:grados?'Curva':'Recta',longitud:metros*100,giro:grados*Math.PI/180,inicio,fin:acumulado};
});
export const LONGITUD_TENA=acumulado;
export const SECTORES_TENA=[
 {nombre:'Av. 15 de Noviembre',inicio:0,fin:79000,color:'#f2c65a'},
 {nombre:'Parque Central',inicio:79000,fin:148000,color:'#f59e75'},
 {nombre:'Malecón / Tena y Pano',inicio:148000,fin:214000,color:'#5dd6ee'},
 {nombre:'La Isla / Selva',inicio:214000,fin:329000,color:'#66d995'},
 {nombre:'Río Misahuallí',inicio:329000,fin:452000,color:'#91b8fa'},
 {nombre:'Puerto Misahuallí',inicio:452000,fin:600000,color:'#f7b65c'},
 {nombre:'Río Napo',inicio:600000,fin:666000,color:'#6bc3e9'},
 {nombre:'Retorno amazónico',inicio:666000,fin:LONGITUD_TENA,color:'#a6d861'},
] as const;
