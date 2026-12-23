import { puntoMapa } from './trazado';
export function pose(d:number,l=0){
 const a=puntoMapa(d),b=puntoMapa(d+100),c=puntoMapa(d-100);
 const ang=Math.atan2(b.y-c.y,b.x-c.x);
 return {x:a.x/100-Math.sin(ang)*l,z:a.y/100+Math.cos(ang)*l,ang};
}
