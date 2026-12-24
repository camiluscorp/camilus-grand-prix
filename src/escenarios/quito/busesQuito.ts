/** Rotulación arcade basada en operadoras enumeradas por Metro de Quito
 * en su Plan General de Negocios, Expansión e Inversión 2024.
 * No representa una asignación real de rutas ni logotipos oficiales. */
export const OPERADORAS_QUITO=[
 'TRANSPLANETA','CATAR','BELLAVISTA','VICTORIA','ÁGUILA DORADA',
 'GUADALAJARA','MONSERRAT','PAQUISHA','MARISCAL SUCRE','6 DE DICIEMBRE',
 'METROTRANS','VENCEDORES DE PICHINCHA'
] as const;
const AZULES=['#1466bc','#176bc6','#135db0','#1161ad','#185eae','#1267b6'] as const;
export interface EstiloBus {rotulo:string;color:string}
export function busQuito(indice:number):EstiloBus{
 const i=((indice%OPERADORAS_QUITO.length)+OPERADORAS_QUITO.length)%OPERADORAS_QUITO.length;
 return {rotulo:OPERADORAS_QUITO[i]!,color:AZULES[i%AZULES.length]!};
}
export function busQuitoPorId(id:string):EstiloBus{
 const [punto,vuelta='0']=id.split(':');
 // Los encuentros jugables iniciales garantizan las operadoras pedidas;
 // en vueltas posteriores se alternan las demás.
 const inicial:Record<string,number>={'pp-teleferico-bus':0,'pp-guajalo-bus':1,'quito-bus-alonso':2};
 let n=inicial[punto!]??Array.from(punto??'').reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,0)%OPERADORAS_QUITO.length;
 n+=Number(vuelta)*3;
 return busQuito(n);
}
