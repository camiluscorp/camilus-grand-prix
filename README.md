# Camilus Grand Prix — 2.11.2

Videojuego personal de carreras de monoplazas desarrollado con React, TypeScript, Vite, Tailwind CSS y Three.js. Siete circuitos en Ecuador: cinco de ficción inspirados en Riobamba, Quito, Tena, Puerto Misahuallí y Guayaquil, más dos recreaciones de trazados reales de competición. La edición 2.1 sustituyó la estética de bloques del prototipo 2.0 por un escenario 3D con mayor detalle, conservando la simulación y la interfaz anterior.

## Ejecutar en Windows

1. Extraer el ZIP en una **carpeta nueva**; no copiarla dentro de otro `src`.
2. Abrir en Visual Studio Code la carpeta `camilus-grand-prix` que contiene `package.json`.
3. En la terminal PowerShell:

```powershell
npm ci
npm run dev
```

Abrir la URL que indica Vite (normalmente http://localhost:5173).

La versión utilizada para la compilación fue Node.js 24.24.0 y npm 11.21.3. El ZIP no contiene node_modules ni dist; incluye el lockfile para instalar las dependencias. No requiere servicios externos en tiempo de ejecución.

### Compilación

```powershell
npm run build
npm run preview
```

Se recomienda un navegador actualizado con aceleración por hardware y WebGL 2. Si no se puede inicializar WebGL, se conserva el renderizador Canvas 2D de respaldo (que no muestra el nuevo arte 3D).

## Controles y competición

- Acelerar: flecha arriba / W; frenar: flecha abajo / S.
- Dirección: flechas izquierda y derecha / A y D.
- Pausar/continuar: Escape o botones en pantalla.
- Reiniciar: restaura la parrilla, cronómetro y daños.
- Ocho pilotos (jugador y siete rivales), cantidad configurable de vueltas al circuito seleccionado, clasificación, cronómetros, marchas automáticas y sistema de colisiones/daños arcade.
- La secuencia de salida usa los cinco grupos de luces originales; la física comienza cuando se completa la espera de cinco segundos de simulación.
- El manejo original se conserva; la fase 2.3 añade detección de obstáculos urbanos, penalizaciones e IA de evasión.

## Novedades 2.11.2 — Quito Pico y Placa GP: Guajaló y movilidad urbana

- Nuevo paso superior de Guajaló con rampa ascendente, tablero del puente, rampa descendente, señalización, pilares, murales y vía transversal en el nivel inferior.
- Orden del sector sur: paso superior de Guajaló → Quicentro Sur → Campus Sur de la Universidad Politécnica Salesiana, frente al estadio Gonzalo Pozo Ripalda de Aucas → estación Morán Valverde del Metro a un costado del campus.
- 19 pasarelas peatonales elevadas distribuidas a lo largo del recorrido, con escaleras a ambos lados, barandas y espectadores estáticos. Son elementos escénicos sin colisiones.
- Buses urbanos azules para ambos circuitos de Quito. Pico y Placa incluye 12 paradas decorativas con buses rotulados: Transplaneta, Catar, Bellavista, Victoria, Águila Dorada, Guadalajara, Monserrat, Paquisha, Mariscal Sucre, 6 de Diciembre, Metrotrans y Vencedores de Pichincha. La asignación de operadoras a paradas y obstáculos es ficticia.
- Se conserva la optimización de geometría, cámara y descarte por distancia, junto con los siete circuitos, 20 obstáculos y tres comodines en Pico y Placa. Los oficiales mantienen la reparación exclusiva en pits.
- El Canvas 2D de respaldo incorpora representación simplificada de los nuevos pasos elevados, buses y paradas.
- Referencias: [intercambiador de Guajaló](https://www.quitoinforma.gob.ec/2025/04/15/arte-urbano-y-recuperacion-del-espacio-publico-embellecen-el-intercambiador-de-guajalo/) y [Plan de Negocios de Metro de Quito, 2024](https://metrodequito.gob.ec/wp-content/uploads/2024/09/PGN.pdf#page=24). Los escenarios son modelos estilizados originales, no una reproducción a escala de Quito.

## Novedades 2.11.1 — Quito Pico y Placa GP: escenarios y fluidez

- Nuevo monumento del Ciclista de una rueda, con gorra verde, camiseta turquesa, pantalón naranja, pedestal y redondel; es una reinterpretación arcade original, no una copia exacta de la obra.
- TelefériQo con estación de mayor tamaño, cabinas, cables y torres en la ladera despejada. Mirador de Guápulo con parqueadero, vehículos estacionados y señalización.
- En el intercambiador General Rumiñahui el circuito pasa por el tablero superior de la avenida Simón Bolívar; el tráfico y la autopista transversal se representan en el nivel inferior.
- Sector sur: Universidad Politécnica Salesiana (Campus Sur), estadio Gonzalo Pozo Ripalda de Aucas, Quicentro Sur y estación Morán Valverde del Metro de Quito, con volúmenes, rótulos y colores distintivos. La posición se condensa para el recorrido ficticio.
- Mayor relieve, con elevaciones relativas de 14 a 173 m y pendientes aproximadas de +14,4 % / −22,0 %; no son mediciones topográficas reales.
- Corrección de continuidad angular: eje periódico interpolado mediante spline cúbica, tangente continua y cámara de persecución suavizada en Pico y Placa. La física, los obstáculos y el minimapa utilizan el mismo eje.
- Los bloques urbanos se construyen antes de la carrera, los lotes estáticos de la carretera y el relieve se subdividen espacialmente, se descartan lotes fuera del radio visible y se precalcula el dibujo estático del minimapa. El modo Canvas 2D de respaldo incorpora versiones simplificadas de los nuevos hitos.
- Se conservan los siete circuitos, los 20 puntos de obstáculos y los tres comodines del circuito ficticio. No se alteran las reglas de pits de los autódromos oficiales.
- Referencias visuales: [escultura del Ciclista](https://gk.city/2025/10/02/esculturas-de-quito-como-se-escribe-la-ciudad-en-piedra-hierro-y-bronce/), [Campus Sur de UPS](https://www.ups.edu.ec/en/contactos) y [fachada Quicentro Sur](https://x.com/QuicentroSur/status/1514748837981741064).

## Novedades 2.11.0 — Quito Pico y Placa GP

Nuevo circuito ficticio callejero de **14,20 km por vuelta**, basado en el mapa de límites de la restricción vehicular proporcionado por el usuario (febrero de 2021). Se representa de forma horizontal, con el norte a la derecha, como en el mapa de referencia. No es una ruta GPS, una medición oficial del perímetro ni una indicación de la regulación vigente.

- Recorrido estilizado por la avenida Mariscal Sucre (Occidental), el sector del Panecillo, los túneles San Diego, San Roque y San Juan, el TelefériQo, El Condado, Córdova Galarza, la Escuela Superior de Policía, Los Narcisos y el puente Villorita.
- Retorno por el intercambiador Carapungo, la Simón Bolívar (Oriental), el redondel del Ciclista, Parque Metropolitano Guangüiltagua, Guápulo, el intercambiador General Rumiñahui, Guajaló y Morán Valverde.
- Túneles 3D con interior, luces, portales y murales geométricos originales; se atraviesan tres pasos independientes, con longitudes condensadas.
- Monumento estilizado de la Virgen del Panecillo sobre una colina, con alas, pedestal y corona; bosque, miradores, barrios, taludes, guardarraíles y redondeles decorativos junto al carril; pasos elevados en Carapungo y General Rumiñahui.
- Elevación continua (6 a 101 metros relativos al modelo), pendiente visible en el minimapa y efecto arcade suave de subida/bajada sobre la velocidad de piloto y rivales. La altitud y las pendientes no provienen de un levantamiento topográfico.
- 20 puntos configurables de baches, peatones, autos, buses y perros; se conservan penalizaciones según dificultad, advertencias y tres comodines de reparación por carrera. Sin pits.
- Se mantiene el catálogo de hasta cuatro circuitos por fila y los seis escenarios previos, incluidos los dos oficiales con reparación exclusiva en pits.
- El Canvas 2D de respaldo mantiene el trazado, señales de túneles, pendiente y representación simplificada de los hitos.

Referencias documentales y visuales (no se redistribuyen sus imágenes):
- [AMT, Resolución SM-2021-0277, art. 15: límites de Pico y Placa](https://www.amt.gob.ec/files/ResolucionPicoyPlaca/sm-2021-0277_instructivo.pdf).
- [EPMTPQ, Rendición de cuentas 2014, Corredor Sur Occidental y túneles](https://pasajeros.quito.gob.ec/wp-content/uploads/2024/08/Informe_Rendicion_de_Cuentas.pdf).
- [El Telégrafo, portal del túnel San Juan](https://www.eltelegrafo.com.ec/noticias/nacionales/44/cierre-vial-por-un-siniestro-de-transito-dentro-del-tunel-de-san-juan).
- [Ecuavisa, portal del túnel San Roque](https://www.ecuavisa.com/quito/quito-los-conductores-temen-pasar-por-el-tunel-de-san-roque-donde-sujetos-exigen-dinero-para-no-danar-los-autos-20240306-0002.html).
- [Postcards & Places, Virgen del Panecillo](https://www.postcardsandplaces.com/stories/5-top-landmarks-in-quito-ecuador).
- [TelefériQo, acceso desde la Occidental](https://teleferico.com.ec/como-llegar/).
- [UCE, Av. Simón Bolívar, Redondel del Ciclista, Guápulo y Parque Metropolitano](https://www.dspace.uce.edu.ec/bitstreams/147085ff-f547-4f93-8bd3-b203be7757a7/download).

## Novedades 2.10.1 — Reparación exclusiva en pits

- En Yahuarcocha GP y Riobamba Urbano GP no se asignan comodines de reparación: ni al iniciar ni al reiniciar una carrera. La tecla R y la reparación instantánea no funcionan en estas pistas.
- El menú de configuración, las instrucciones y las barras de escritorio y móvil muestran exclusivamente el servicio de pits en los circuitos oficiales. La parada mantiene su funcionamiento asistido y recupera el 100 % de integridad tras tres segundos de servicio.
- En los cuatro circuitos ficticios se conservan los tres comodines de reparación, el botón Reparar y la tecla R.

## Novedades 2.10.0 — Circuitos de competición y pits

| Circuito | Longitud | Tipo |
|---|---:|---|
| Riobamba Street GP | 4,20 km | Ficticio, callejero |
| Quito Capital GP | 6,04 km | Ficticio, callejero |
| Tena Amazon GP | 9,04 km | Ficticio, urbano y selvático |
| Guayaquil Eight GP | 6,30 km | Ficticio, figura de ocho |
| Yahuarcocha GP | 3,592 km | Autódromo de Ibarra |
| Riobamba Urbano GP | 2,50 km | Circuito semipermanente del parque industrial |

- Los dos nuevos circuitos recrean el contorno de los mapas de referencia, con meta, sectores, guardarraíles, tribunas, bordillos y un carril de pits físicamente separado, señalizado y transitable.
- Yahuarcocha incluye la laguna, colinas, vegetación y zona de boxes permanente. Riobamba Urbano incorpora el Mercado Mayorista, galpones, referencias a las calles del circuito y boxes temporales.
- Se mantienen las colisiones y los daños por conducción, pero en los circuitos de competición no hay baches, cruces de peatones, animales ni tráfico urbano. Tampoco hay penalizaciones por esos eventos; en los cuatro circuitos ficticios se conserva su funcionamiento.
- Máximo cuatro circuitos por fila en escritorio; dos en pantallas intermedias y uno en teléfonos estrechos.

### Paradas en pits

1. En Yahuarcocha o Riobamba Urbano, durante la carrera presiona **P** o pulsa **Solicitar pits** (botón **Pits** en móvil). Es posible cancelar otra vez mientras la solicitud está pendiente.
2. Al acercarte a la entrada, la asistencia toma los controles, frena y dirige el coche al carril de pits.
3. Se aplica un límite de 80 km/h. Al llegar al box, el coche se detiene durante tres segundos y recupera el 100 % de integridad. Desde la versión 2.10.1, los circuitos oficiales solo permiten la reparación en pits.
4. El coche sale por el carril de incorporación; al completar la maniobra se devuelve el control al jugador.
5. El cronómetro y los siete rivales siguen avanzando durante el servicio. Los rivales permanecen en la pista en esta versión; solo el jugador puede entrar a pits.

La geometría de pista es una digitalización aproximada de los diagramas, ajustada por longitud de arco, no una reproducción topográfica ni una homologación deportiva. Los paisajes e instalaciones son modelos 3D estilizados; no se reproduce la elevación real. La ubicación exacta de los pits y sus reglas de servicio son decisiones del videojuego. El trazado semipermanente de Riobamba corresponde a la variante histórica documentada en el parque industrial, no a todos los recorridos urbanos que se hayan disputado en la ciudad.

Referencias de trazado y ambiente:
- [Overcut — Yahuarcocha, circuito de 3,592 km](https://overcut.gg/es/tracks/yahuarcocha).
- [Acelerando — Circuito urbano de Riobamba, parque industrial](https://acelerando.com.ec/el-circuito-urbano-de-la-ciudad-de-riobamba-abre-sus-puertas-este-2-de-julio/).
- [Acelerando — Actividad deportiva en Yahuarcocha](https://acelerando.com.ec/regresa-la-actividad-deportiva-a-yahuarcocha-con-el-nacional-de-circuitos-2016/).
- Mapas aportados por el usuario. No se distribuyen las imágenes de referencia dentro del proyecto.

## Novedades 2.3 — Vida urbana y penalizaciones

- Espectadores en ambas aceras, grupos con brazos levantados y banderas. Son figuras decorativas fuera de la calzada.
- Peatones, perros y vacas cruzan de un lado a otro. Los peatones utilizan pasos cebra. En algunas vueltas también cruzan autos particulares y un bus con el rótulo ficticio «COOP. PURUHÁ».
- Los eventos se distribuyen en puntos definidos del circuito: el bus aparece solo en la primera vuelta y los autos aparecen en algunas vueltas. Los cruces se activan al aproximarse el jugador; no son tráfico aleatorio continuo.
- Baches con apariencia irregular y grietas, efecto de vibración, reducción de velocidad y daño. No se modifica físicamente la malla del asfalto.
- Tres oportunidades: cada impacto con un obstáculo urbano, incluidos los baches, consume una. El primer impacto deja dos, el segundo deja una y el tercero descalifica inmediatamente. Se muestra un aviso rojo con el tipo de obstáculo y las oportunidades restantes; el HUD mantiene el contador. Los obstáculos no suman múltiples penalizaciones por un mismo contacto.
- La advertencia amarilla indica el próximo obstáculo y su distancia. Las colisiones normales contra rivales y barreras siguen aplicando el sistema de daños anterior, sin consumir oportunidades.
- Los rivales intentan evitar el tráfico urbano; no reciben las penalizaciones del jugador. No se muestran lesiones ni violencia gráfica.
- Reiniciar restablece el contador. Si se completa la carrera normalmente, se mantiene la desaceleración automática de diez segundos de la versión 2.2; si hay descalificación termina inmediatamente.
- Configuración general en `src/constantes/obstaculos.ts` y distribución de Riobamba en `src/escenarios/riobamba/obstaculos.ts`. La simulación común reside en `src/motor/obstaculos/`.

## Novedades 2.2

- Semáforo HUD de cinco grupos al lado izquierdo del minimapa. Se enciende progresivamente, usa exactamente la misma señal que el pórtico de meta y al apagarse indica ¡SALIDA! durante dos segundos de simulación. Se oculta después para una vista limpia.
- Tras cruzar la última meta, el tiempo, las vueltas, los daños y la clasificación se conservan en el instante oficial. El vehículo continúa automáticamente durante 10 segundos de tiempo activo real, reduce su velocidad hasta cero, ajusta sus marchas y se centra gradualmente en el carril más próximo. Los rivales continúan visualmente con la IA de tráfico sin afectar los resultados.
- El jugador no puede intervenir en el acelerador, freno ni dirección durante la desaceleración; puede pausar, continuar o reiniciar. Se muestra el aviso de meta, la posición alcanzada y los segundos restantes; el diálogo final aparece cuando el vehículo se detiene.
- Ajustes configurables en `src/constantes/carrera.ts`: `segundosSalida` y `segundosDesaceleracion`. Los módulos nuevos están en `src/motor/carrera/semaforoSalida.ts` y `src/motor/carrera/desaceleracion.ts`.

## Cambios gráficos 2.1

- Cámara de persecución más cercana; carrocería de secciones curvas, pontones, alerones, halo, escape, llantas, suspensión, neumáticos con perfil redondeado y rotación según el desplazamiento.
- Asfalto granuloso, aceras con juntas, líneas discontinuas, bordillos rojo/blanco, parrilla y damero de meta.
- Fachadas tridimensionales con puertas arqueadas, ventanas con marcos, balcones, molduras, cubiertas de teja y segunda línea de manzanas.
- Catedral y Parque Maldonado con monumento, Colegio Maldonado y Parque Sucre con monumento, Estación del Ferrocarril con andén y locomotora, Parque Guayaquil y Estadio Olímpico.
- Faroles, árboles, jardineras, bancos, vallas, fuente y carteles urbanos verdes con flechas; tribunas con figuras de aficionados y estructura de meta metálica con luces conectadas a la secuencia de salida.
- Iluminación hemisférica y solar, sombras de contacto y proyectadas, niebla, cielo procedural y relieve distante del Chimborazo.
- Las geometrías repetidas se instancian por bloque; los bloques se crean según el avance y se ocultan fuera de la zona de visualización.

## Organización

```text
src/
  componentes/                      # Interfaz React existente
  constantes/                       # Configuración de la simulación
  escenarios/
    ContratoEscenario.ts
    ContratoEscenario3D.ts
    escenarioActivo.ts
    escenario3DActivo.ts              # Registro de constructores 3D
    riobamba/
      configuracion.ts               # Distribución original de sectores
      definicionTrazado.ts
      trazado.ts
      minimapa.ts
      escenario3D.ts                 # Composición de la ciudad
      ciudad3D.ts                    # Colocación / bloques
      arquitectura3D.ts             # Edificios / monumentos arquitectónicos
      mobiliario3D.ts                # Parques / tribunas / señales / luces
      pista3D.ts
      paisaje3D.ts
      vidaUrbana3D.ts                # Espectadores, peatones, animales y tráfico
      obstaculos.ts                  # Puntos de cruce y baches
      arquitectura.ts                # Alternativa de respaldo 2.5D
      renderizado.ts
      competicionVisual.ts
  hooks/useMotorGrafico.ts
  modelos/
  motor/
    actualizacion.ts
    fisica.ts
    carrera/
    colisiones/
    obstaculos/                      # Estado, desplazamientos, impactos y render 2D
    rivales/
    tresD/
      motor3D.ts                     # Cámara, luces y puente a Canvas
      monoplaza3D.ts                 # Modelos originales reutilizables
      texturas.ts                    # Materiales procedurales
      visual.ts                      # Geometrías y agrupación
public/
  imagenes/circuitos/riobamba/
    CREDITOS.md
    3d/chimborazo-relieve.webp
```

Para otra ciudad, crear un directorio nuevo dentro de `src/escenarios/`, implementar los contratos de escenario y registrar el constructor 3D en `escenario3DActivo.ts`. Los autos y la simulación son comunes.

## Créditos y alcance

Las fotografías heredadas se mantienen con sus atribuciones individuales en [CREDITOS.md](public/imagenes/circuitos/riobamba/CREDITOS.md). El relieve del volcán deriva de la fotografía de Eduardo Navas (CC BY-SA 2.0) y se entrega bajo esa misma licencia. No se incorporaron modelos descargados de terceros. Los nuevos edificios, vehículos y vegetación son modelos procedurales estilizados, no reconstrucciones fotogramétricas exactas ni equivalentes a una producción comercial de alta gama. Las posiciones de los lugares son ficticias, al servicio del circuito. Antes de una distribución comercial, conservar los avisos de licencia y revisar derechos de terceros sobre los recursos que correspondan.

## Verificación

Se comprobó la compilación completa de TypeScript y Vite y se inspeccionaron imágenes del render 3D en Chromium con WebGL mediante el renderizador de software. Se revisaron las vistas de la parrilla, meta, Catedral, Colegio, estación y estadio. Para 2.3 también se revisaron las vistas del público, peatón, bache, bus y vaca. En una sesión de navegador con obstáculos colocados temporalmente delante del jugador se comprobó el aviso rojo tras el primer impacto y la descalificación en el tercero. La configuración temporal no se incluye en el ZIP. No se añadieron pruebas automatizadas. No se verificó un rendimiento específico de FPS en Windows ni se completó una carrera entera en un equipo de destino. Vite puede advertir sobre el tamaño del paquete JavaScript de Three.js; no impide la compilación.

## Versión 2.4.0 — Fase 10: audio

Audio sintetizado mediante Web Audio API, sin archivos externos ni dependencias nuevas. Se activa al iniciar la carrera. El volumen y silencio se controlan sobre los indicadores. Motor según marcha y velocidad, ruido de público estilizado, frenado, derrape, impactos, baches, penalizaciones, salida y llegada/descalificación. Al pausar se silencia; al reiniciar se restablecen los eventos sonoros. El audio es procedural, no una grabación real de F1.

## Fase 11 — Menú principal (2.5.0)

Al abrir el juego, selecciona el equipo, las vueltas (1–10), el límite de impactos, la calidad gráfica y el volumen. La dificultad establece un límite inicial de impactos (10/7/5/3/1), que puede personalizarse; no modifica la IA. Riobamba es el único circuito disponible. Preparar carrera abre la pantalla de carrera existente; pulsa Iniciar para comenzar. Volver al menú requiere confirmación y descarta la partida. Los ajustes del menú se mantienen durante la sesión, no tras recargar. Los cambios de volumen durante la carrera no se guardan en el menú.

Configuración central: `src/constantes/configuracionPartida.ts`. Los valores iniciales de vueltas e impactos provienen de `carrera.ts` y `obstaculos.ts`. Calidad baja desactiva sombras y antialiasing, media usa sombras 1024 y alta 2048. No se agregaron dependencias ni pruebas automatizadas.

## Versión 2.6 — Garaje y comodines
Menú visual con tarjetas de equipos y circuitos. Riobamba sigue siendo el único circuito jugable. Pulsa R o Reparar durante la carrera para recuperar hasta 50 puntos de integridad; tres usos por carrera, sin borrar penalizaciones. Configura cantidad y recuperacion en src/constantes/comodines.ts.

## Versión 2.6.1 — Adaptación móvil

- Interfaz de carrera adaptable: en pantallas táctiles la pista aparece primero, con barra de vuelta, posición, integridad, oportunidades y semáforo. Los detalles (sonido, clasificación, daños y estadísticas) siguen disponibles más abajo.
- En vertical, botones grandes bajo la pista; en horizontal, dirección a la izquierda y pedales a la derecha, sin cubrir el canvas. Respeta las áreas seguras de pantallas con notch. No se obliga a girar el teléfono ni se bloquea el zoom del menú.
- Controles por Pointer Events con captura independiente de cada dedo: mantener acelerador y dirección al mismo tiempo; liberar dedos individualmente. Se cancelan al perder foco, cambiar orientación, ocultar pestaña, pausar o terminar.
- Botón verde **Reparar** con contador en la barra táctil, disponible si hay daños, quedan comodines y se está compitiendo. El atajo R de escritorio se conserva; la reparación no borra penalizaciones.
- Botones táctiles de inicio/pausa/continuación, reinicio, nueva carrera y regreso al menú; también permanecen los controles de teclado originales.
- El audio se inicia con el botón de inicio, sin necesitar reproducción automática.
- Three.js: calidad media por defecto en dispositivos táctiles, resolución interna aproximada 960×540 (75% por eje); en baja, 768×432 y sin sombras; alta conserva 1280×720. El HUD conserva la resolución base para sus dibujos. Se conserva Canvas 2D de respaldo si WebGL no está disponible o se pierde el contexto. Se reduce el renderizado estático a 8 FPS cuando no hay carrera activa.
- Objetivo: navegadores modernos Safari iOS/iPadOS y Chrome Android con Pointer Events, Canvas y WebGL 2. No se ha comprobado la ejecución en teléfonos físicos ni se garantiza una cifra de FPS.

### Abrir desde el teléfono durante el desarrollo (Windows)

Con ambos equipos conectados a la misma red local de confianza, en la raíz del proyecto:

```powershell
npm ci
npm run dev -- --host 0.0.0.0
ipconfig
```

Abre en el teléfono `http://IP-DE-TU-PC:5173` (usa la IPv4 de la interfaz que comparte red con el teléfono y el puerto real indicado por Vite). Si Windows pregunta por acceso a la red, habilita solo la red privada de confianza. Cierra el servidor de desarrollo al terminar. No es necesario publicarlo en Internet.

Verificación: compilación TypeScript y Vite completada, sin añadir pruebas automatizadas ni dependencias. La revisión visual en navegador no se pudo ejecutar porque el binario de Chromium no está instalado en el entorno de esta revisión.


## Versión 2.6.2 — Avisos, guía y mapa de circuitos

- Avisos de obstáculos de mayor tamaño y contraste: amarillo con nombre y distancia en metros; cambia a naranja cuando quedan 75 m o menos. La anticipación general de 260 m se conserva. La penalización roja tiene prioridad y muestra las oportunidades restantes. Los avisos no capturan eventos táctiles ni de ratón.
- La guía «Cómo jugar» está visible en el menú y debajo de la clasificación de carrera. Incluye teclado, botones táctiles, multitáctil, semáforo, comodines y descalificación. Los controles anteriores no cambian.
- El catálogo utiliza el componente `src/componentes/menu/MapaCircuito.tsx`. Cada escenario declara `vistaCircuito` en su contrato con puntos del trazado, sectores, ubicación, tipo, posición y dirección de meta. Riobamba obtiene sus datos de `PUNTOS_MAPA`, `SECTORES_RIOBAMBA` y `puntoMapa`; no se usa una imagen genérica. El encabezado principal tampoco usa la imagen genérica.
- Para un escenario futuro, implementar `vistaCircuito` con sus propios datos y registrarlo en `escenarioActivo.ts`. Su tarjeta generará su propio mapa; para hacerlo jugable habrá que implementar y registrar también el escenario y habilitar su selección. Riobamba sigue siendo el único circuito disponible.
- No se modificaron la física, los daños, las cantidades de comodines, las penalizaciones, el audio, ni el trazado. La representación del circuito corresponde al circuito ficticio del videojuego y no a una cartografía exacta de las calles reales.
- Validación: compilación completa TypeScript y Vite correcta, mapa SVG generado y revisado visualmente. No se añadió ninguna dependencia ni prueba automatizada. La revisión de la interfaz completa en navegador y teléfonos sigue pendiente.


## Versión 2.6.3 — Menú unificado
- Menú de carrera en PC y móvil con pausa automática, sonido, instrucciones y retorno al menú principal.
- Guía visual inicial y diálogo de ayuda durante la carrera. Cerrar el diálogo mantiene la pausa hasta reanudar explícitamente.

## Versión 2.6.4 — Circuito prioritario

- Indicadores de carrera, integridad, comodines y penalizaciones debajo de la zona de conducción.
- En móvil se conserva la barra compacta de acciones y el semáforo, sin duplicar la cabecera de escritorio.
- Se mantienen los controles táctiles junto al circuito y el menú unificado.

## Versión 2.6.5 — Cabecera unificada

- Marca, circuito, versión y menú en una sola cabecera durante la carrera.
- Menú principal conserva su encabezado original.
- Cabecera adaptable y un único acceso al menú también en móvil.


## Versión 2.7.0 — Quito Capital GP

- Nuevo circuito urbano de 6,04 km por vuelta, con siete sectores y trazado cerrado.
- Selección de Riobamba Street GP y Quito Capital GP en el menú inicial; distancia actualizada según la pista y las vueltas.
- Ambientación 3D original y estilizada: avenidas Naciones Unidas, 10 de Agosto, Alonso de Angulo, Occidental y Oriental; parque La Carolina, parque Metropolitano, accesos al Metro de Quito, centro comercial El Recreo y monumento de la Mitad del Mundo.
- Edificios de altura, barrios, parques, montaña andina y señalización procedurales. No se descargan imágenes ni modelos de terceros para Quito.
- Minimap y catálogo calculados desde el trazado de simulación; obstáculos y renderizador 2D propios.
- Se mantiene la lógica común de rivales, controles táctiles, reparación, penalizaciones, vueltas y cronometraje.
- Las distancias, disposición y arquitectura son interpretaciones ficticias para el videojuego, no un recorrido GPS ni reconstrucciones exactas.

### Publicación en GitHub Pages

La base de Vite queda configurada como `/camilus-grand-prix/`. Ajustarla si el repositorio tiene otro nombre. Compilar con `npm ci` y `npm run build`; publicar el contenido de `dist` directamente en `docs` y seleccionar la rama `main` / carpeta `docs` en Settings → Pages. Conservar los créditos de Riobamba.


## Versión 2.8.0 — Tena Amazon GP

- Tercer circuito seleccionable: 9,04 km por vuelta, ocho sectores; Riobamba y Quito conservan sus trazados.
- Avenidas y calles inspiradas en 15 de Noviembre, Francisco de Orellana, 9 de Octubre, Juan León Mera y Abdón Calderón; Parque Central, malecón, Parque Amazónico La Isla y Puerto Misahuallí con su plaza y playa de los monos.
- Cuatro puentes 3D transitables sobre cauces procedurales inspirados en los ríos Tena, Pano, Misahuallí y Napo, con estructuras diferenciadas y agua animada bajo el tablero.
- Vegetación amazónica, ceibos, palmeras, plataneras, sotobosque, casas, mercados, palafitos, canoas y paisaje de colinas.
- Fauna decorativa animada: guacamayos, tucanes, monos, tapires, capibaras y mariposas. No participa en las colisiones ni consume oportunidades.
- Obstáculos urbanos propios, mapa, sectores, estilo Canvas 2D de respaldo y catálogo de tres circuitos adaptable a escritorio y móvil.
- Código modular en `src/escenarios/tena/`; sin dependencias nuevas ni archivos externos de modelos.
- Trazado ficticio y comprimido: la arquitectura, puentes, orden de los lugares y distancias no son una reconstrucción exacta de Tena o Puerto Misahuallí.
- Validación: compilación de TypeScript y Vite, revisión visual de ocho escenas 3D en Chromium y comprobación geométrica del cierre del circuito, así como de la calzada y el agua bajo los cuatro puentes. No se garantiza el rendimiento en teléfonos físicos ni se completó una carrera íntegra.


## Versión 2.9.0 — Guayaquil Eight GP

- Cuarto circuito seleccionable: 6,30 km por vuelta y ocho sectores, con un trazado original de figura ocho asimétrica y un paso elevado real de 9 m sobre el otro tramo. No es una réplica de Suzuka ni de la red vial real de Guayaquil.
- El motor 3D compartido admite una altura y pendiente opcionales para la pista, el jugador, los rivales y la cámara. Riobamba, Quito y Tena conservan el nivel y los trazados originales. Las colisiones se siguen resolviendo mediante la distancia longitudinal de carrera, de modo que ambas ramas se mantienen independientes.
- Monumental (Barcelona Sporting Club): modelo elíptico de graderías amarillas, fachada, acceso con carteles, cancha, reflectores y marquesinas. Capwell (Club Sport Emelec): modelo rectangular con fachada azul, franjas metálicas y cuatro torres.
- Tribunas de carrera con hinchas de la Sur Oscura, pancartas y banderas animadas amarillas/negras. El audio de público sintetizado no verbal aumenta al aproximarse; no utiliza grabaciones, cánticos ni canciones de terceros.
- Av. 9 de Octubre, Parque Centenario, Parque Seminario (iguanas decorativas sin colisión), Catedral Metropolitana, Torre Morisca, Hemiciclo La Rotonda, paseo del Malecón 2000, río Guayas con embarcaciones, rueda La Perla animada, Puerto Santa Ana, Las Peñas y faro, aeropuerto José Joaquín de Olmedo con terminal y aeronaves decorativas. Los estadios y lugares son interpretaciones procedurales, no reproducciones exactas.
- Catálogo adaptable de cuatro circuitos, minimapa con el cruce superior destacado, 15 obstáculos urbanos y renderizador Canvas 2D de respaldo (perspectiva simplificada; no reproduce plenamente las dos alturas ni los hitos 3D).
- Módulos nuevos en `src/escenarios/guayaquil/`. Sin dependencias nuevas. Base Vite de GitHub Pages sin cambios.
- Compilación completa TypeScript y Vite correcta; revisión de 12 vistas 3D en Chromium, cierre del trazado, separación vertical de dos calzadas por rayos, selección de los cuatro circuitos, inicio y pausa de Guayaquil, regreso al menú y revisión de interfaz táctil emulada sin errores JavaScript. Se conserva la advertencia por tamaño del paquete JavaScript de Three.js y cuatro avisos de lint preexistentes. No se ha medido el rendimiento en dispositivos físicos ni completado una carrera íntegra.

### Referencias visuales de Guayaquil

Se consultaron estas páginas como referencias de arquitectura y ambiente; no se copiaron ni redistribuyeron sus fotografías. Los modelos, texturas y pancartas nuevos son procedurales. Los nombres de clubes, estadios y lugares identifican los elementos que inspiran el escenario; no se incluyen escudos oficiales.

- [Alcaldía de Guayaquil: Malecón 2000](https://guayaquil.gob.ec/malecon-2000-guayaquil-naturaleza-entretenimiento/)
- [Alcaldía de Guayaquil: Parque Seminario](https://guayaquil.gob.ec/parque-seminario-punto-encuentro-familias-emprendedores/)
- [Alcaldía de Guayaquil: Las Peñas y Puerto Santa Ana](https://guayaquil.gob.ec/turismo-dia-pone-guayaquil-ruta-miles-excursionistas/)
- [Estadio Monumental — galería de referencia](https://stadiumdb.com/stadiums/ecu/estadio_monumental_isidro_romero_carbo)
- [Estadio George Capwell — galería de referencia](https://stadiumdb.com/stadiums/ecu/estadio_george_capwell)
- [El Universo: Sur Oscura](https://www.eluniverso.com/deportes/2013/09/13/nota/1434801/sur-oscura-barra-barcelona-cumple-18-anos-existencia/)
- [Expreso: Torre Morisca](https://www.expreso.ec/guayaquil/torre-morisca-emblematico-edificio-cumple-92-anos-161469.html)
- [Expreso: Terminal aeroportuaria](https://www.expreso.ec/actualidad/economia/tagsa-20-anos-servicio-ciudad-pais-208954.html)
