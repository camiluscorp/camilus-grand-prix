import * as T from 'three';
import { Recursos3D,agruparEstaticos,aleatorio } from '../../motor/tresD/visual';
import type { TexturasUrbanas } from '../../motor/tresD/texturas';
import { puntoMapa,posicionCircuito } from './trazado';
import { ELEMENTOS_RIOBAMBA,CIRCUITO_RIOBAMBA } from './configuracion';
import type { ElementoRiobamba } from './configuracion';
import { ArquitecturaRiobamba } from './arquitectura3D';
import { MobiliarioRiobamba } from './mobiliario3D';
import { persona } from './vidaUrbana3D';
import { BOCACALLES_RIOBAMBA, CRUCES_RIOBAMBA } from './obstaculos';

export function pose(d:number,l=0){
  const a=puntoMapa(d),b=puntoMapa(d+100),c=puntoMapa(d-100);
  const ang=Math.atan2(b.y-c.y,b.x-c.x);
  return {x:a.x/100-Math.sin(ang)*l,z:a.y/100+Math.cos(ang)*l,ang};
}
const TAMANO_BLOQUE=12_000;
export function crearCiudadRiobamba(escena:T.Scene,r:Recursos3D,t:TexturasUrbanas){
  const arq=new ArquitecturaRiobamba(r,t);
  const mob=new MobiliarioRiobamba(r,t),bloques=new Map<number,T.Group>(),elementos=new Map<number,ElementoRiobamba[]>();
  const total=CIRCUITO_RIOBAMBA.longitud,numero=Math.ceil(total/TAMANO_BLOQUE);
  const luces:T.MeshStandardMaterial[]=[];
  const extras:ElementoRiobamba[]=[
    {distancia:2800,lado:-1,tipo:'cartel',texto:'AV. DANIEL LEÓN BORJA',detalle:'META ↑'},
    {distancia:4300,lado:1,tipo:'cartel',texto:'ESTACIÓN DEL TREN ↑',detalle:'CENTRO HISTÓRICO ↑'},
    {distancia:146_000,lado:-1,tipo:'cartel',texto:'CATEDRAL ←',detalle:'PARQUE MALDONADO →'},
    {distancia:244_000,lado:1,tipo:'cartel',texto:'COLEGIO MALDONADO →',detalle:'PARQUE SUCRE ←'},
  ];
  const base=ELEMENTOS_RIOBAMBA.filter(e=>!(e.tipo==='cartel'&&e.distancia===5000));
  const anchoEspecial:Partial<Record<ElementoRiobamba['tipo'],number>>={tribuna:25,catedral:20,colegio:29,estacion:43,parqueMaldonado:36,parqueSucre:36,parqueGuayaquil:36,estadio:35};
  // Rellenar huecos fuera de la huella geométrica, no fuera de un radio fijo.
  for(let d=1500;d<total;d+=1600)for(const lado of [-1,1] as const){
    if(!base.some(e=>e.lado===lado&&e.distancia===d&&['fachada','avenida'].includes(e.tipo))&&!base.some(e=>e.lado===lado&&anchoEspecial[e.tipo]!==undefined&&Math.abs(e.distancia-d)<anchoEspecial[e.tipo]!*100))base.push({distancia:d,lado,tipo:'fachada'});
  }
  for(const e of [...base,...extras]){const i=Math.floor(posicionCircuito(e.distancia)/TAMANO_BLOQUE);if(!elementos.has(i))elementos.set(i,[]);elementos.get(i)!.push(e);}
  function construir(i:number){
    const bruto=new T.Group();
    for(const e of elementos.get(i)??[]){
      const g=new T.Group(),tipo=e.tipo,l=e.lado;
      if (['fachada','avenida','arbol','farol','palmera'].includes(tipo) && BOCACALLES_RIOBAMBA.some(c=>Math.abs(c.distancia-e.distancia)<1400)) continue;
      let separacion=16.35;
      if(tipo==='farol'||tipo==='arbol'||tipo==='palmera')separacion=10.05;
      if(tipo==='cartel')separacion=9.65;
      if(tipo==='portico')separacion=0;
      if(tipo==='catedral')separacion=19.2;
      if(tipo==='colegio'||tipo==='estacion'||tipo==='tribuna'||tipo==='estadio')separacion=18.2;
      if(tipo.startsWith('parque'))separacion=23;
      const p=pose(e.distancia,l*separacion);
      g.position.set(p.x,0,p.z);g.rotation.y=-p.ang+(l===1?Math.PI:0);bruto.add(g);
      if(tipo==='portico'||tipo==='cartel')g.rotation.y=-p.ang-Math.PI/2;
      if(tipo==='fachada'||tipo==='avenida'){
        arq.fachada(g,Math.floor(e.distancia)+l*731);
        // Mobiliario independiente, delante de la fachada.
        const d=e.distancia+410,q=pose(d,l*9.8),v=new T.Group();v.position.set(q.x,.05,q.z);v.rotation.y=-q.ang+(l===1?Math.PI:0);bruto.add(v);
        if(![...ELEMENTOS_RIOBAMBA,...extras].some(a=>a.tipo==='cartel'&&a.lado===l&&Math.abs(a.distancia-d)<850)){
          if(Math.floor(e.distancia/1600)%2===0)mob.farol(v);else mob.arbol(v,0,0,Math.floor(e.distancia),tipo==='avenida');
        }
        if(Math.floor(e.distancia/1600)%3===0)mob.jardinera(v,2.2,0,Math.floor(e.distancia));
      }else if(tipo==='catedral')arq.catedral(g);
      else if(tipo==='colegio')arq.colegio(g);
      else if(tipo==='estacion')arq.estacion(g);
      else if(tipo.startsWith('parque'))mob.parque(g,tipo);
      else if(tipo==='tribuna'||tipo==='estadio')mob.tribuna(g,tipo==='estadio');
      else if(tipo==='farol'||tipo==='arbol'||tipo==='palmera'){
        if(![...ELEMENTOS_RIOBAMBA,...extras].some(a=>a.tipo==='cartel'&&a.lado===l&&Math.abs(a.distancia-e.distancia)<850)){
          if(tipo==='farol')mob.farol(g);else mob.arbol(g,0,0,Math.floor(e.distancia),tipo==='palmera');
        }
      }
      else if(tipo==='monumento')mob.monumento(g,0,0,false);
      else if(tipo==='cartel')mob.senal(g,[e.texto??'',...(e.detalle?[e.detalle]:[])]);
      else if(tipo==='portico')luces.push(...mob.portico(g));
    }
    // Segunda línea de manzanas: da continuidad al tejido urbano detrás
    // de plazas y permite leer las curvas sin una extensión de césped vacía.
    for(let d=i*TAMANO_BLOQUE+2000;d<Math.min(total,(i+1)*TAMANO_BLOQUE);d+=3400)for(const lado of [-1,1] as const){
      if(BOCACALLES_RIOBAMBA.some(c=>Math.abs(c.distancia-d)<2000))continue;
      const q=pose(d,lado*(43+(Math.floor(d/3400)%2)*9)),fondo=new T.Group();
      fondo.position.set(q.x,0,q.z);fondo.rotation.y=-q.ang+(lado===1?Math.PI:0);bruto.add(fondo);arq.edificioFondo(fondo,Math.floor(d)+lado*517);
    }
    // Público sobre la vereda, orientado hacia la pista y agrupado por manzana.
    const rng=aleatorio(i*631+17);
    for(let d=i*TAMANO_BLOQUE+900;d<Math.min(total,(i+1)*TAMANO_BLOQUE);d+=1800)for(const lado of [-1,1] as const){
      if(BOCACALLES_RIOBAMBA.some(c=>Math.abs(c.distancia-d)<1400)||CRUCES_RIOBAMBA.some(c=>Math.abs(c.distancia-d)<500))continue;
      const cantidad=2+Math.floor(rng()*4);
      for(let j=0;j<cantidad;j++){
        const q=pose(d+j*110,lado*(8.40+rng()*.9)),fig=persona(r,Math.floor(rng()*100000),true).grupo;
        fig.position.set(q.x,.13,q.z);fig.rotation.y=-q.ang+(lado>0?Math.PI:0)+(rng()-.5)*.65;bruto.add(fig);
      }
    }
    const lote=agruparEstaticos(bruto);escena.add(lote);bloques.set(i,lote);return lote;
  }
  return {
    actualizar(d:number,cantidadLuces:number){
      const actual=Math.floor(posicionCircuito(d)/TAMANO_BLOQUE);
      const visibles=new Set<number>();
      for(let k=-1;k<=3;k++){const j=(actual+k+numero)%numero;visibles.add(j);if(!bloques.has(j))construir(j);}
      bloques.forEach((b,j)=>{b.visible=visibles.has(j);});
      luces.forEach((m,i)=>{const activo=i<cantidadLuces;m.color.set(activo?'#ff301e':'#441b1d');m.emissiveIntensity=activo?1.1:0;});
    }
  };
}
