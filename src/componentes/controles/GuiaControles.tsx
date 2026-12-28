import { Keyboard, Smartphone, ChevronLeft, ChevronRight, ArrowUp, ArrowDown, Wrench, Pause, Flag, AlertTriangle } from 'lucide-react';
import { COMODINES } from '../../constantes/comodines';

const FILAS=[
  {accion:'Acelerar',teclas:['W','↑'],movil:'Pedal verde',Icono:ArrowUp,color:'text-emerald-300'},
  {accion:'Frenar',teclas:['S','↓'],movil:'Pedal rojo',Icono:ArrowDown,color:'text-red-300'},
  {accion:'Girar a la izquierda',teclas:['A','←'],movil:'Izquierda',Icono:ChevronLeft,color:'text-slate-100'},
  {accion:'Girar a la derecha',teclas:['D','→'],movil:'Derecha',Icono:ChevronRight,color:'text-slate-100'},
  {accion:'Reparar',teclas:['R'],movil:'Reparar',Icono:Wrench,color:'text-emerald-300'},
  {accion:'Solicitar pits',teclas:['P'],movil:'Pits',Icono:Flag,color:'text-cyan-300'},
  {accion:'Pausar / continuar',teclas:['Esc'],movil:'Pausa / Seguir',Icono:Pause,color:'text-amber-300'},
];

export default function GuiaControles({ compacta=false, oficial=false }: {compacta?:boolean; oficial?:boolean}) {
  const filas = FILAS.filter(row => oficial ? row.accion !== 'Reparar' : row.accion !== 'Solicitar pits');
  return <section className={`guia-controles ${compacta?'guia-compacta':''}`} aria-label="Instrucciones de conducción">
    <div className="guia-titulo"><Flag size={30}/><div><p>04 / GUÍA DEL PILOTO</p><h3>¡Prepárate para la carrera!</h3><span>Domina los controles y conquista el circuito.</span></div></div>
    <div className="guia-columnas">
      <div className="guia-plataforma">
        <h4><Keyboard size={22}/> Computadora</h4>
        <div className="guia-visual-teclado" aria-hidden="true"><kbd>↑</kbd><div><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd></div></div>{filas.map(row=><div className="guia-fila" key={row.accion}><span>{row.accion}</span><div className="guia-teclas">{row.teclas.map((t,i)=><kbd key={i}>{t}</kbd>)}</div></div>)}
      </div>
      <div className="guia-plataforma">
        <h4><Smartphone size={22}/> Celular o tablet</h4>
        <div className="guia-visual-movil" aria-hidden="true"><div><ChevronLeft/><ChevronRight/></div><span>🏎</span><div><ArrowUp/><ArrowDown/></div></div>{filas.map(({accion,movil,Icono,color})=><div className="guia-fila" key={accion}><span>{accion}</span><span className={`guia-boton ${color}`}><Icono size={16} aria-hidden="true"/>{movil}</span></div>)}
      </div>
    </div>
    <div className="guia-consejos">
      <p><strong>Salida:</strong> espera a que se apaguen las luces rojas.</p>
      <p><strong>Móvil:</strong> mantén un dedo en Acelerar y usa otro para dirigir o {oficial?"solicitar pits":"reparar"}, sin soltar el acelerador.</p>
      {!oficial&&<p><strong>Comodines:</strong> {COMODINES.cantidad} por carrera, hasta {COMODINES.recuperacion} puntos de integridad por uso. No eliminan penalizaciones.</p>}
      {oficial&&<p><strong>Pits:</strong> única opción de reparación. Solicita la parada con P o el botón Pits para recuperar el 100 % de integridad. El ingreso, el servicio y la salida son asistidos; el cronómetro continúa.</p>}
      {!oficial&&<p className="guia-alerta"><AlertTriangle size={22}/><span><strong>Obstáculos:</strong> en circuitos urbanos ficticios, identifica el triángulo rojo invertido sobre el peligro; frena y esquiva cuando aparezca el aviso amarillo. Los impactos consumen oportunidades; al llegar a cero quedarás descalificado.</span></p>}
    </div>
  </section>;
}
