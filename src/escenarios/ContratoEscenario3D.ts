import type { Obstaculo } from '../modelos/Obstaculo';
import type * as T from 'three';
import type { Recursos3D } from '../motor/tresD/visual';
import type { TexturasUrbanas } from '../motor/tresD/texturas';

export interface PosicionEscenario3D { x:number; z:number; ang:number; y?:number; pendiente?:number; peralte?:number }
export interface Escenario3D {
  pose(distancia:number,lateralMetros:number):PosicionEscenario3D;
  actualizar(distancia:number,luces:number,obstaculos?:readonly Obstaculo[]):void;
}
export type ConstructorEscenario3D=(escena:T.Scene,recursos:Recursos3D,texturas:TexturasUrbanas)=>Escenario3D;
