import type {RefObject} from 'react';
import {AlertTriangle,Flag,Wrench,Check,X} from 'lucide-react';
import {COMODINES} from '../../constantes/comodines';
import type {PenalizacionesCarrera} from '../../modelos/Obstaculo';
import type {VistaPits} from '../../motor/pits/pits';
import type {SenalSalida} from '../../motor/carrera/semaforoSalida';
import {dimensionesMinimapaHUD} from '../../motor/carrera/minimapaHUD';
import {obtenerEscenarioActivo} from '../../escenarios/escenarioActivo';
import EstadoMonoplaza from './EstadoMonoplaza';
import BotonAccionTactil from '../controles/BotonAccionTactil';

interface Props {
  mapaRef:RefObject<HTMLCanvasElement|null>;
  senal:SenalSalida;
  pulsarMapa:()=>void;
  danos:number;
  comodines:number;
  permitirComodines:boolean;
  repararDisponible:boolean;
  reparar:()=>void;
  penalizaciones:PenalizacionesCarrera;
  maximoImpactos:number;
  pits:VistaPits|null;
  pitsDisponible:boolean;
  etiquetaPits:string;
  pedirPits:()=>void;
}

export default function HudCarrera(p:Props){
  const escenario=obtenerEscenarioActivo();
  const {ancho,alto}=dimensionesMinimapaHUD(escenario);
  const disponibles=p.penalizaciones.restantes;
  return <>
    <div className="hud-carrera" aria-label="Telemetría de conducción">
      <BotonAccionTactil className="hud-mapa-interactivo" ejecutar={p.pulsarMapa} aria-label={`Mapa de ${escenario.nombre}`}>
      <canvas ref={p.mapaRef} className="hud-minimapa" width={ancho} height={alto} role="img" aria-label={`Minimapa en tiempo real de ${escenario.nombre}`}/>
      </BotonAccionTactil>
      <aside className="hud-panel" aria-label="Estado del vehículo">
        <EstadoMonoplaza danos={p.danos}/>
        {p.permitirComodines&&<section className="hud-seccion hud-reparacion" aria-label="Comodines de reparación">
          <div className="hud-fila"><span className="hud-etiqueta"><Wrench aria-hidden="true"/>Comodines</span>
            <strong className="hud-disponibles" aria-live="polite">{p.comodines}/{COMODINES.cantidad}</strong>
          </div>
          <div className="hud-subfila hud-acciones-escritorio">
            <div className="hud-fichas" aria-hidden="true">
              {Array.from({length:COMODINES.cantidad},(_,i)=><span key={i} className={i<p.comodines?'':'hud-ficha-usada'}>{i<p.comodines?<Check/>:<X/>}</span>)}
            </div>
            <BotonAccionTactil className="hud-boton hud-boton-reparar" disabled={!p.repararDisponible} ejecutar={p.reparar}
              title={`Recupera hasta ${COMODINES.recuperacion} puntos de integridad`} aria-label="Reparar monoplaza con comodín">Reparar <kbd>R</kbd></BotonAccionTactil>
          </div>
        </section>}
        {!escenario.oficial&&<section className="hud-seccion hud-penalizaciones" aria-label="Penalizaciones">
          <div className="hud-fila"><span className="hud-etiqueta"><AlertTriangle aria-hidden="true"/>Penalizaciones</span>
            <strong className={p.penalizaciones.impactos?'hud-impactos':'hud-sin-impactos'} aria-live="polite">{p.penalizaciones.impactos}/{p.maximoImpactos}</strong>
          </div>
          <div className="hud-subfila hud-oportunidades">
            <div className="hud-segmentos" aria-hidden="true" style={{gridTemplateColumns:`repeat(${p.maximoImpactos},minmax(0,1fr))`}}>
              {Array.from({length:p.maximoImpactos},(_,i)=><i key={i} className={i<p.penalizaciones.impactos?'hud-segmento-perdido':''}/>)}
            </div>
            <small className={disponibles===0?'hud-impactos':''}>{disponibles} {disponibles===1?'oportunidad':'oportunidades'}</small>
          </div>
        </section>}
        {p.pits&&<section className="hud-seccion hud-pits" aria-label="Pits">
          <div className="hud-fila"><span className="hud-etiqueta"><Flag aria-hidden="true"/>Pits</span>
            <strong className="hud-disponibles">{p.pits.paradas} {p.pits.paradas===1?'parada':'paradas'}</strong>
          </div>
          <small className="hud-info-pits" aria-live="off">{p.etiquetaPits||(p.pits.disponible?`Entrada a ${p.pits.distancia} m`:'Sin parada disponible')}</small>
          <div className="hud-subfila hud-acciones-escritorio">
            <BotonAccionTactil className="hud-boton hud-boton-pits" disabled={!p.pitsDisponible} ejecutar={p.pedirPits} aria-label={p.pits.fase==='solicitado'?'Cancelar solicitud de pits':'Solicitar pits'}>
              {p.pits.fase==='solicitado'?'Cancelar pits':'Solicitar pits'} <kbd>P</kbd>
            </BotonAccionTactil>
          </div>
        </section>}
      </aside>
    </div>
    {p.senal.visible&&<div className="hud-semaforo" aria-label={p.senal.salida?'Salida':`Semáforo de salida: ${p.senal.luces} luces`}>
      <strong>SEMÁFORO DE SALIDA</strong>
      <div className="hud-luces" aria-hidden="true">{Array.from({length:5},(_,i)=><span key={i} className={i<p.senal.luces?'encendida':''}><i/><i/></span>)}</div>
      <small className={p.senal.salida?'hud-disponibles':''}>{p.senal.salida?'¡SALIDA!':p.senal.iniciada?'ESPERA LAS LUCES':'EN PARRILLA'}</small>
    </div>}
  </>;
}
