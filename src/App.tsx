import { useState, useEffect } from 'react';
import Encabezado from './componentes/interfaz/Encabezado';
import PiePagina from './componentes/interfaz/PiePagina';
import PantallaCarrera from './componentes/carrera/PantallaCarrera';
import MenuPrincipal from './componentes/menu/MenuPrincipal';
import { aplicarConfiguracion, CONFIGURACION_INICIAL } from './constantes/configuracionPartida';
import type { ConfiguracionPartida } from './constantes/configuracionPartida';
export default function App() {
 const [config, setConfig] = useState(CONFIGURACION_INICIAL);
 const [enCarrera, setEnCarrera] = useState(false);
 function comenzar(c: ConfiguracionPartida) { aplicarConfiguracion(c); setConfig(c); setEnCarrera(true); }
 function volver() { if(window.confirm('¿Volver al menú? Se perderá la carrera actual.')) setEnCarrera(false); }
 useEffect(()=>{window.scrollTo(0,0);},[enCarrera]);
 return <div className={`app-gp flex min-h-screen flex-col bg-slate-900 ${enCarrera?'app-en-carrera':''}`}>
 {!enCarrera && <div className="cabecera-app"><Encabezado/></div>}
 <main className="contenido-app mx-auto w-full max-w-6xl flex-1 px-4 py-6">{enCarrera ? <PantallaCarrera volumenInicial={config.volumen} silencioInicial={config.silencio} onVolver={volver}/> : <MenuPrincipal inicial={config} comenzar={comenzar}/>}</main><PiePagina/></div>;
}
