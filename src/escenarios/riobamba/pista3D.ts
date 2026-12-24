import {PLAZAS_PARRILLA} from '../../constantes/rivales';
import * as T from 'three';
import {dividirMallaEstatica} from '../../motor/tresD/lotesEspaciales';
import { Recursos3D } from '../../motor/tresD/visual';
import type { TexturasUrbanas } from '../../motor/tresD/texturas';
import { pose } from './ciudad3D';
import { BOCACALLES_RIOBAMBA,CRUCES_RIOBAMBA } from './obstaculos';
import { CIRCUITO_RIOBAMBA } from './configuracion';
import type {PosicionEscenario3D} from '../ContratoEscenario3D';
import type {PuntoObstaculo} from '../../modelos/Obstaculo';

export function crearPistaRiobamba(escena:T.Scene,r:Recursos3D,t:TexturasUrbanas,
  trazado:{pose:(d:number,l:number)=>PosicionEscenario3D;circuito:{longitud:number;posicionMeta:number};bocacalles:readonly PuntoObstaculo[];cruces:readonly PuntoObstaculo[];lotesEspaciales?:boolean}={pose, circuito:CIRCUITO_RIOBAMBA, bocacalles:BOCACALLES_RIOBAMBA, cruces:CRUCES_RIOBAMBA}) {
  const {pose,circuito:CIRCUITO_RIOBAMBA,bocacalles:BOCACALLES_RIOBAMBA,cruces:CRUCES_RIOBAMBA}=trazado;
  const total=CIRCUITO_RIOBAMBA.longitud, paso=200;
  type Datos={v:number[],uv:number[]};
  function segmento(datos:Datos,d:number,f:number,l:number,u:number,y:number,escala=2){
    const a=pose(d,l),b=pose(d,u),c=pose(f,l),e=pose(f,u);
    datos.v.push(a.x,(a.y??0)+y,a.z,b.x,(b.y??0)+y,b.z,c.x,(c.y??0)+y,c.z,b.x,(b.y??0)+y,b.z,e.x,(e.y??0)+y,e.z,c.x,(c.y??0)+y,c.z);
    datos.uv.push(l/escala,d/100/escala,u/escala,d/100/escala,l/escala,f/100/escala,u/escala,d/100/escala,u/escala,f/100/escala,l/escala,f/100/escala);
  }
  function malla(datos:Datos,mat:T.MeshStandardMaterial){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(datos.v,3));g.setAttribute('uv',new T.Float32BufferAttribute(datos.uv,2));g.computeVertexNormals();
    // Todas las franjas son horizontales; las normales deben mirar arriba.
    const n=g.getAttribute('normal');for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,0);
    if(trazado.lotesEspaciales&&datos.v.length===0){g.dispose();return;}
    mat.side=T.DoubleSide;
    for(const geo of trazado.lotesEspaciales?dividirMallaEstatica(g):[g]){const m=new T.Mesh(geo,mat);m.receiveShadow=true;if(trazado.lotesEspaciales)m.userData.lotePicoPlaca=1050;escena.add(m);}
  }
  function banda(l:number,u:number,y:number,mat:T.MeshStandardMaterial,escala=2){
    const datos:Datos={v:[],uv:[]};for(let d=0;d<total;d+=paso)segmento(datos,d,Math.min(d+paso,total),l,u,y,escala);malla(datos,mat);
  }
  banda(-7,7,.0,r.material('#8f939d',.95,0,t.asfalto),3.4);
  const acera=r.material('#c6c2b8',.92,0,t.acera);
  banda(-12.10,-7.30,.10,acera,2.4);banda(7.30,12.10,.10,acera,2.4);
  const blanca=r.material('#efefeb',.72),roja=r.material('#dc3834',.73);
  for(const lado of [-1,1]){
    const a:Datos={v:[],uv:[]},b:Datos={v:[],uv:[]};
    for(let d=0;d<total;d+=140){const des=Math.min(d+140,total);const m=Math.round(d/140)%2===0?a:b;
      segmento(m,d,des,Math.min(lado*7,lado*7.32),Math.max(lado*7,lado*7.32),.125);
      // Frente vertical del bordillo.
      const x=pose(d,lado*7),z=pose(des,lado*7);
      m.v.push(x.x,x.y??0,x.z,z.x,z.y??0,z.z,x.x,(x.y??0)+.125,x.z,z.x,z.y??0,z.z,z.x,(z.y??0)+.125,z.z,x.x,(x.y??0)+.125,x.z);
      m.uv.push(0,0,1,0,0,1,1,0,1,1,0,1);
    }malla(a,blanca);malla(b,roja);
    banda(lado*6.75-.075,lado*6.75+.075,.013,blanca);
  }
  for(const l of [-2.3,2.3]){
    const lineas:Datos={v:[],uv:[]};for(let d=0;d<total;d+=1000)segmento(lineas,d,Math.min(d+430,total),l-.065,l+.065,.013);malla(lineas,blanca);
  }
  // Marcas de parrilla y damero de meta, no intervienen en la física.
  const cuadros:Datos={v:[],uv:[]},negros:Datos={v:[],uv:[]};
  for(let fila=0;fila<2;fila++)for(let col=0;col<20;col++){const inicio=CIRCUITO_RIOBAMBA.posicionMeta+fila*70;segmento((fila+col)%2?cuadros:negros,inicio,inicio+70,-7+col*.7,-7+(col+1)*.7,.022);}
  for(const plaza of PLAZAS_PARRILLA){const d=CIRCUITO_RIOBAMBA.posicionMeta-plaza.distanciaMeta,l=plaza.lateral*7;segmento(cuadros,d-245,d-225,l-1.1,l+1.1,.018);segmento(cuadros,d-245,d+235,l-1.1,l-1.02,.018);segmento(cuadros,d-245,d+235,l+1.02,l+1.1,.018);}
  // Pasos de cebra y bocacalles que abren paso al tráfico urbano.
  const cebras:Datos={v:[],uv:[]},calles:Datos={v:[],uv:[]};
  for(const cruce of CRUCES_RIOBAMBA)for(let x=-6.5;x<6.5;x+=1.15)segmento(cebras,cruce.distancia-110,cruce.distancia+110,x,x+.55,.025);
  for(const c of BOCACALLES_RIOBAMBA){segmento(calles,c.distancia-550,c.distancia+550,-36,-7,.131,3.4);segmento(calles,c.distancia-550,c.distancia+550,7,36,.131,3.4);}
  malla(calles,r.material('#8f939d',.95,0,t.asfalto));malla(cebras,blanca);
  malla(cuadros,blanca);malla(negros,r.material('#191c23'));
}
