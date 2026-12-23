import type { EstadoRenderizado, EstadoMotor } from '../../modelos/MotorGrafico';
import type { SenalSalida } from '../carrera/semaforoSalida';
import { CONDUCCION } from '../../constantes/conduccion';
import { obtenerEscenarioActivo } from '../../escenarios/escenarioActivo';

export function crearAudioCarrera() {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  const comp = ctx.createDynamicsCompressor();
  master.connect(comp).connect(ctx.destination);
  master.gain.value = 0;
  const motor = ctx.createOscillator(), armonico = ctx.createOscillator();
  const filtro = ctx.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 1100;
  const nivelMotor = ctx.createGain(); nivelMotor.gain.value = 0;
  motor.type = 'sawtooth'; armonico.type = 'triangle';
  motor.connect(filtro); armonico.connect(filtro); filtro.connect(nivelMotor).connect(master);
  motor.start(); armonico.start();
  const ruido = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const datos = ruido.getChannelData(0); for(let i=0;i<datos.length;i++) datos[i]=Math.random()*2-1;
  function ambiente(tipo: BiquadFilterType, frecuencia: number) {
    const fuente=ctx.createBufferSource(); fuente.buffer=ruido; fuente.loop=true;
    const f=ctx.createBiquadFilter(); f.type=tipo; f.frequency.value=frecuencia;
    const g=ctx.createGain(); g.gain.value=0; fuente.connect(f).connect(g).connect(master); fuente.start(); return g;
  }
  const publico=ambiente('bandpass', 650), ruedas=ambiente('highpass', 1800), aficion=ambiente('bandpass',310);
  let volumen=.55, silencio=false, anterior: EstadoRenderizado | undefined, luces=0, salida=false, impactos=0, danos=0, terminada=false;
  let estadoAnterior: EstadoMotor='detenido';
  const suave=(p:AudioParam,v:number)=>p.setTargetAtTime(v,ctx.currentTime,.045);
  function tono(hz:number,duracion:number,nivel=.13, final=hz, tipo:OscillatorType='sine', retraso=0) {
    const t=ctx.currentTime+retraso, o=ctx.createOscillator(), g=ctx.createGain(); o.type=tipo;
    o.frequency.setValueAtTime(hz,t); o.frequency.exponentialRampToValueAtTime(final,t+duracion);
    g.gain.setValueAtTime(.001,t); g.gain.linearRampToValueAtTime(nivel,t+.012); g.gain.exponentialRampToValueAtTime(.001,t+duracion);
    o.connect(g).connect(master); o.start(t); o.stop(t+duracion+.02); o.onended=()=>{o.disconnect();g.disconnect();};
  }
  function golpe(bache:boolean) {
    const t=ctx.currentTime, s=ctx.createBufferSource(), f=ctx.createBiquadFilter(), g=ctx.createGain(); s.buffer=ruido;
    f.type='lowpass'; f.frequency.value=bache?220:950; g.gain.setValueAtTime(.32,t); g.gain.exponentialRampToValueAtTime(.001,t+.25);
    s.connect(f).connect(g).connect(master); s.start(); s.stop(t+.27); s.onended=()=>{s.disconnect();f.disconnect();g.disconnect();};
  }
  return {
    activar(){void ctx.resume().catch(()=>{});},
    configurar(v:number,m:boolean){volumen=v;silencio=m; if(m) suave(master.gain,0);},
    actualizar(e:EstadoRenderizado, fase:EstadoMotor, senal:SenalSalida, penal:{impactos:number;ultimo:string|null}, dano:number, finalizada:boolean, descalificada:boolean){
      const activa=fase==='ejecutando'||fase==='desacelerando';
      if(fase==='detenido'){anterior=undefined;luces=0;salida=false;impactos=0;danos=0;terminada=false;}
      suave(master.gain,!silencio&&(activa||fase==='finalizado')?volumen:0);
      const marcha=Math.max(1,Math.min(8,e.marcha));
      const inferior=marcha===1?0:CONDUCCION.marchas[marcha-2];
      const rpm=Math.max(0,Math.min(1,(e.velocidad-inferior)/(CONDUCCION.marchas[marcha-1]-inferior)));
      const hz=48+rpm*125; suave(motor.frequency,hz); suave(armonico.frequency,hz*2.01); suave(filtro.frequency,550+rpm*1800);
      suave(nivelMotor.gain,activa ? .075+e.velocidad/340*.055:0);
      const circuito=obtenerEscenarioActivo(),p=((e.posicion%circuito.longitud)+circuito.longitud)%circuito.longitud;
      const intensidad=Math.max(0,...(circuito.zonasAficion??[]).map(z=>{const distancia=Math.abs(p-z);return Math.max(0,1-Math.min(distancia,circuito.longitud-distancia)/14000);}));
      // Aliento sintetizado no verbal; aumenta al pasar por las tribunas.
      suave(publico.gain,activa ? .035+intensidad*.075:0);
      suave(aficion.gain,activa?intensidad*(.035+.028*Math.sin(ctx.currentTime*9)**2):0);
      suave(ruedas.gain,activa&&e.velocidad>25?(e.frenando ? .12:Math.min(.11,Math.abs(e.inclinacion)*.06+ (e.fueraPista ? .045:0))):0);
      if(activa){
        if(senal.luces>luces) tono(520,.13);
        if(senal.salida&&!salida) tono(880,.32,.17);
        if(anterior&&anterior.marcha!==e.marcha&&senal.salida) tono(140,.12,.07,65,'triangle');
      }
      if(activa||fase==='finalizado'){
        if(penal.impactos>impactos){golpe(penal.ultimo==='bache');tono(440,.18,.15,260,'square');}
        else if(dano>danos+.01) golpe(false);
        if(finalizada&&!terminada){if(descalificada){tono(220,.4,.15,100,'triangle');}else{[523,659,784].forEach((f,i)=>tono(f,.23,.12,f,'triangle',i*.16));} terminada=true;}
      }
      if(activa||fase==='finalizado'){anterior={...e};luces=senal.luces;salida=senal.salida;impactos=penal.impactos;danos=dano;}
      if(fase==='pausado'&&estadoAnterior!=='pausado') suave(master.gain,0);
      estadoAnterior=fase;
    },
    cerrar(){void ctx.close().catch(()=>{});}
  };
}
