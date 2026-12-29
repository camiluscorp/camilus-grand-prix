import {useEffect,useRef,useState} from 'react';
import {ChevronRight,Medal,Trophy} from 'lucide-react';
import {METALES,type ResultadoPodioCampeonato,type PuestoMedalla} from '../../utilidades/campeonato/podio';
import {animarPremiacion} from './escenaPremiacion';
import {animarFuegos} from '../carrera/podio/fuegosArtificiales';
import '../../estilos/podioCampeonato.css';

const DURACION=12000;
interface Props {podio:ResultadoPodioCampeonato;onCerrar:()=>void}

export default function PodioCampeonato({podio,onCerrar}:Props){
 const dialogo=useRef<HTMLDialogElement>(null),escena=useRef<HTMLCanvasElement>(null),fuegos=useRef<HTMLCanvasElement>(null);
 const cerrarRef=useRef(onCerrar);
 const [fase,setFase]=useState<'entrega'|'trofeos'|'champan'>('entrega');
 const [reducido,setReducido]=useState(false);
 useEffect(()=>{cerrarRef.current=onCerrar;},[onCerrar]);
 useEffect(()=>{
  const modal=dialogo.current,canvas=escena.current,pirotecnia=fuegos.current;
  if(!modal||!canvas||!pirotecnia)return;
  if(!modal.open)modal.showModal();
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  setReducido(reduce);
  const pararEscena=animarPremiacion(canvas,podio,reduce);
  let pararFuegos=()=>{};
  const temporizadores:number[]=[];
  if(reduce){setFase('trofeos');pararFuegos=animarFuegos(pirotecnia,true);}
  else{
   temporizadores.push(window.setTimeout(()=>{setFase('trofeos');pararFuegos=animarFuegos(pirotecnia,false);},4500));
   temporizadores.push(window.setTimeout(()=>setFase('champan'),6200));
  }
  temporizadores.push(window.setTimeout(()=>cerrarRef.current(),DURACION));
  return ()=>{temporizadores.forEach(id=>window.clearTimeout(id));pararEscena();pararFuegos();if(modal.open)modal.close();};
 },[podio]);
 const jugador=podio.jugador,puesto=jugador.puesto as PuestoMedalla,metal=METALES[puesto];
 const titulo=puesto===1?'¡Campeón del campeonato!':puesto===2?'¡Subcampeón del campeonato!':'¡Tercer lugar del campeonato!';
 return <dialog ref={dialogo} className="dialogo-campeones" aria-labelledby="titulo-podio-campeonato"
  onCancel={e=>{e.preventDefault();onCerrar();}} data-fase={fase}>
  <div className="premiacion-interior">
   <header className="premiacion-cabecera">
    <div className="premiacion-marca"><Trophy size={17} aria-hidden="true"/> CAMILUS GRAND PRIX <span>·</span> PODIO DEL CAMPEONATO</div>
    <h2 id="titulo-podio-campeonato" style={{color:metal.claro}}>{titulo}</h2>
    <div className="premiacion-resultado">
     <Medal size={19} style={{color:metal.claro}} aria-hidden="true"/>
     <strong style={{color:metal.claro}}>{metal.nombre}</strong>
     <span>· {jugador.piloto.perfil.nombre} · {jugador.puntos} pts</span>
    </div>
   </header>
   <div className="premiacion-escena" aria-label="Ceremonia de premiación de los tres primeros puestos">
    <div className="premiacion-luces" aria-hidden="true"/>
    <canvas ref={fuegos} className="premiacion-pirotecnia" aria-hidden="true"/>
    <canvas ref={escena} className="premiacion-personajes" aria-hidden="true"/>
    <div className="premiacion-fase" role="status">{reducido?'Ceremonia de premiación':fase==='entrega'?'Entrega de trofeos y medallas':fase==='trofeos'?'¡Levanta tu trofeo!':'¡Champán para celebrar!'}</div>
   </div>
   <div className="premiacion-placas">
    {podio.escalones.map(({puesto:r,pilotos})=><article key={r} className={'premiacion-placa premiacion-metal-'+r+(pilotos.some(f=>f.piloto.perfil.tipo==='jugador')?' premiacion-jugador':'')} data-puesto={r} aria-label={r+'º puesto · '+METALES[r].nombre}>
      <div className="premiacion-metal"><Medal size={17} aria-hidden="true"/><strong>{r}º · {METALES[r].nombre}</strong></div>
      {pilotos.length?pilotos.map(f=><div className="premiacion-piloto" key={f.piloto.id} data-id={f.piloto.id} style={{borderColor:f.piloto.color}}>
       <div className="premiacion-nombre">{f.piloto.perfil.tipo==='ia'&&<span>{f.piloto.perfil.bandera} </span>}{f.piloto.perfil.nombre}{f.piloto.perfil.tipo==='jugador'&&<span className="premiacion-tu">TÚ</span>}</div>
       <small>{f.piloto.nombre}</small><b>{f.puntos} pts</b>
      </div>):<small className="premiacion-sin-puesto">Puesto compartido en la clasificación</small>}
    </article>)}
   </div>
   <footer className="premiacion-pie">
    <p>Clasificación acumulada · 4 Grandes Premios</p>
    <button type="button" autoFocus className="podio-resultados" onClick={onCerrar}>Ver clasificación final <ChevronRight size={18} aria-hidden="true"/></button>
   </footer>
   <div className="premiacion-cuenta" aria-hidden="true"><div style={{animationDuration:DURACION+'ms'}}/></div>
  </div>
 </dialog>;
}
