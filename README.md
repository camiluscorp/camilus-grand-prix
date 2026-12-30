# Camilus Grand Prix — 2.20.1

Videojuego personal de carreras de monoplazas desarrollado con React, TypeScript, Vite, Tailwind CSS y Three.js. Ocho circuitos en Ecuador: cinco callejeros de ficción, dos recreaciones de trazados reales y un óvalo de competición ficticio en Ambato. La edición 2.1 sustituyó la estética de bloques del prototipo 2.0 por un escenario 3D con mayor detalle, conservando la simulación y la interfaz anterior.

## Ejecutar en Windows

1. Extraer el ZIP en una **carpeta nueva**; no copiarla dentro de otro `src`.
2. Abrir en Visual Studio Code la carpeta `camilus-grand-prix` que contiene `package.json`.
3. En la terminal PowerShell:

```powershell
npm ci
npm run dev
```

Abrir la URL que indica Vite (normalmente http://localhost:5173).

La versión utilizada para la compilación fue Node.js 24.24.0 y npm 11.21.3. El ZIP no contiene node_modules ni dist; incluye el lockfile para instalar las dependencias. El juego se puede jugar sin servicios externos; los récords en línea requieren Firebase configurado.

### Compilación

```powershell
npm run build
npm run preview
```

Se recomienda un navegador actualizado con aceleración por hardware y WebGL 2. Si no se puede inicializar WebGL, se conserva el renderizador Canvas 2D de respaldo (que no muestra el nuevo arte 3D).

## Novedades 2.20.1 — Todos los podios en el ranking global

- El Top 10 de campeonatos ahora consulta el grupo de colecciones `podios` en Firestore. Cada documento corresponde a un campeonato finalizado en oro, plata o bronce. Un jugador puede aparecer varias veces, con distintos puntos, fechas, posiciones o incluso el mismo puntaje en campeonatos diferentes.
- El ranking ordena por puntos DESC, posición final ASC, victorias DESC y fecha de registro ASC. En igualdad exacta conserva ambos documentos (el ID es distinto). La numeración del ranking es independiente de la medalla.
- **No hay migración ni duplicación de datos existentes.** Los documentos de 2.20.0 guardados en `historial_campeonatos/{uid}/podios/{campeonatoId}` aparecen en el ranking automáticamente si cumplen sus criterios y están entre los diez primeros. La colección `ranking_campeonatos/{uid}` continúa como resumen del mejor resultado para compatibilidad y para la tarjeta personal; no es la fuente del Top 10 nuevo. No se borra ni sustituye ningún historial.
- Mis podios sigue mostrando todos los resultados del UID del navegador (25 por página y opción Ver más podios), con identificación del UID para diagnóstico. Si existen registros consultados con estructura incompleta se informa sin modificarlos. El historial de podios participa ahora en el ranking global y los resultados se pueden consultar públicamente por jugadores autenticados, con límite de diez documentos por consulta global; la escritura continúa limitada al propietario y los podios son inmutables.
- El resultado del campeonato se encola cuando se cruza la meta del cuarto GP (o se registra su resultado final), antes de esperar la ceremonia. Se conserva el ID de la temporada y no se duplica el documento.
- Se refuerza el almacenamiento local: cada nuevo podio cuenta con un respaldo individual por ID, con su fecha, puntos y calendario originales. Si la cola compartida se pierde por recargar o por otra pestaña, los respaldos pendientes se recuperan. Una confirmación de Firebase marca el respaldo como publicado y evita reenviarlo. Los datos confirmados siguen en Firestore; no se generan podios ficticios.
- El ranking de vueltas rápidas, mecánicas, pistas, podios, pilotos y reparaciones permanecen funcionando como antes.

### Actualizar desde 2.20.0 sin perder los datos

1. Conserva tu archivo .env.local, la misma API key, el proyecto Firebase `camilus-grand-prix` y la misma dirección web de GitHub Pages. No borres los datos de navegación ni la autenticación anónima.
2. En Firebase Console → Firestore Database → Rules, pega el contenido completo del nuevo firestore.rules y pulsa Publicar.
3. En Firestore Database → Indexes, crea **un nuevo índice compuesto** (los anteriores se conservan):

   | ID de colección | Alcance | Campos, en orden |
   |---|---|---|
   | podios | Collection group / Grupo de colecciones | puntos DESC, posicion ASC, victorias DESC, registradoEn ASC |

   A diferencia de los índices de vueltas rápidas y de la versión anterior, este índice tiene alcance **Grupo de colecciones**, no Colección. Espera a que esté habilitado. Alternativamente, desde la raíz del proyecto: `npx firebase-tools deploy --only firestore:rules,firestore:indexes --project camilus-grand-prix`. No borres índices o documentos existentes.
4. Ejecuta `npm ci` y `npm run dev`. Abre Récords → Campeonatos → Ranking global y pulsa Actualizar. Si ya tenías campeonatos de 87 y 100 puntos guardados, ambos deben participar en el Top 10 (si están entre los diez primeros). Mis podios debe mostrar ambos, si pertenecen al mismo UID. No crees otro registro de 87 puntos manualmente si ya existe.
5. Abre Mis podios → Identificación de este navegador para verificar el UID si el historial no muestra un resultado. En la consola Firebase, confirma la ruta `historial_campeonatos/{ese-UID}/podios/{id-del-campeonato}`. Si el resultado pertenece a otro UID, seguirá formando parte del ranking global, sin mezclarse con los podios personales de otra identidad. Si faltan campos o hay otro problema, conservar el documento y revisar sus metadatos; no reconstruir fecha ni resultados sin evidencia.
6. Compila con `npm run build`, copia el contenido de dist a docs si ese es tu método de publicación y sube a GitHub Pages como antes.

Las pruebas locales con Firebase Emulator Suite comprueban que el mismo jugador conserva 87 y 100 puntos y otros podios, que el Top 10 consulta las subcolecciones y que no se permite alterar el historial. No requieren acceder a la base de datos real ni escribir datos de prueba en ella.

## Novedades 2.20.0 — Récords en línea

- Acceso a **Récords en línea** desde el selector de modos y la cabecera del menú, sin perder los datos introducidos.
- Top 10 por cada uno de los ocho circuitos: nombre, escudería, mejor tiempo en milisegundos, modo, fecha y hora del cruce que consiguió la vuelta y versión. El tiempo se toma del cronómetro real; el cruce de salida no cuenta. Solo se publica después de terminar una carrera sin descalificación; los modos simple y campeonato comparten la misma clasificación por pista. Las reparaciones existentes no invalidan los resultados.
- Top 10 de campeonatos: únicamente el mejor podio de cada identidad, ordenado por puntos descendentes, posición final ascendente, victorias descendentes y fecha de publicación ascendente. Se almacenan todos los podios de los cuatro GP en el historial personal, con paginación de 25. El puesto del ranking no es el puesto del campeonato.
- Firebase Auth anónima identifica a cada navegador/dispositivo por UID. Cambiar el nombre visible no crea una identidad nueva; no se fusionan jugadores por nombre. Si se borran los datos del navegador o se cambia de dispositivo/origen, se obtiene normalmente otro UID.
- Firestore usa transacciones para comparar y actualizar solo mejoras, guardar los podios sin duplicarlos y actualizar el ranking de campeonatos de forma atómica. Los empates exactos conservan el registro anterior. Se registran fecha del evento (reloj del dispositivo) y fecha de publicación del servidor. La visualización usa la zona horaria del dispositivo.
- La cola local conserva resultados pendientes cuando Firebase no está configurado, está sin conexión o no acepta las escrituras. Reintenta al recuperar conexión, abrir Récords o actualizar. Si el navegador bloquea el almacenamiento local, la cola solo dura hasta cerrar/recargar la página. El juego no espera la red para terminar la carrera.
- No hay datos ficticios en el ranking. Si no hay resultados, aparece un estado vacío. Si Firebase falla, se muestra un estado informativo. El módulo SDK se carga bajo demanda.
- Se mantienen los 20 pilotos, los 10 equipos, los 8 circuitos, el podio de campeonato y todas las funcionalidades de la versión 2.19.0.

### Configurar Firebase (proyecto camilus-grand-prix)

Estas instrucciones incluyen los índices de 2.20.1; las novedades del apartado anterior prevalecen sobre la descripción histórica de 2.20.0.

Ya están incluidos los datos de identificación web que facilitó el propietario, excepto la API key real. No debes instalar Firebase por separado: ya está en package.json y package-lock.json.

1. En Firebase Console, confirma que el proyecto **camilus-grand-prix** tiene Cloud Firestore Standard y la base predeterminada creada, y Authentication → Sign-in method → Anonymous habilitado.
2. Extrae el ZIP y ejecuta:

   ```powershell
   npm ci
   Copy-Item .env.example .env.local
   ```

   En macOS/Linux usa `cp .env.example .env.local`. Edita **.env.local** y reemplaza las x por el valor real de `apiKey` de Firebase → Project settings → General → Your apps → configuración del SDK. No anexes comillas ni claves privadas. El archivo .env.local se ignora en Git. Vite integra las variables VITE_ en el JavaScript del navegador: no guardes secretos de servidor en ellas. La API key web identifica el proyecto, no sustituye las reglas de autorización.

3. Publica reglas e índices de Firestore. Opción recomendada desde el directorio del proyecto (requiere iniciar sesión con una cuenta autorizada de Firebase):

   ```powershell
   npx firebase-tools login
   npx firebase-tools deploy --only firestore:rules,firestore:indexes --project camilus-grand-prix
   ```

   Revisa el proyecto de destino antes de confirmar. **No usar modo de prueba ni abrir las reglas a escrituras públicas.** No autorices el borrado de índices ajenos si ya tienes datos. La opción manual es copiar el contenido completo de firestore.rules a Firestore → Rules y publicar; en Firestore → Indexes crea los tres índices compuestos de firestore.indexes.json:

   | ID colección | Ámbito | Campos en orden |
   |---|---|---|
   | pilotos | Collection | tiempoMs ASC, registradoEn ASC |
   | ranking_campeonatos | Collection | puntos DESC, posicion ASC, victorias DESC, registradoEn ASC |
   | podios | Collection group | puntos DESC, posicion ASC, victorias DESC, registradoEn ASC |

   Espera a que los tres índices estén habilitados. El emulador no exige índices compuestos, por eso deben publicarse también en el proyecto real. No es necesario crear colecciones o documentos manualmente.

4. Ejecuta `npm run dev`. Entra a Récords y comprueba que el ranking está vacío (sin error) o contiene registros existentes. Finaliza una carrera válida, luego vuelve a Récords; debe aparecer el tiempo guardado en Firebase. Una vuelta más lenta no debe reemplazarlo. Finaliza un campeonato del podio para ver su resultado en Mis podios. Si el proyecto aún no está configurado, los récords quedan pendientes localmente y la carrera funciona normalmente.
5. Para GitHub Pages ejecuta `npm run build` después de introducir la API key; despliega el contenido de dist en la carpeta o rama que uses para Pages. Se conserva base: "/camilus-grand-prix/". Si tu pipeline de GitHub compila el proyecto en vez de publicar el dist local, define VITE_FIREBASE_API_KEY en el entorno del paso de compilación (por ejemplo mediante variables de GitHub Actions). No subas .env.local.

### Estructura y seguridad

- `records_vueltas/{circuitoId}/pilotos/{uid}`: una mejor vuelta por identidad y circuito.
- `historial_campeonatos/{uid}/podios/{campeonatoId}`: podios inmutables y fuente del ranking global de 2.20.1; Mis podios filtra por la identidad del propietario.
- `ranking_campeonatos/{uid}`: un mejor podio por identidad, con referencia al historial.
- Los rankings permiten consultas autenticadas de hasta 10 documentos. El historial propio permite hasta 25 por consulta. Las reglas impiden crear o sobrescribir registros de otro UID, borrar registros, empeorar un récord o cambiar una temporada ya registrada. Solo los nombres/apodos y resultados del ranking son visibles a otros jugadores autenticados. El juego no solicita datos personales adicionales.
- La lógica del juego se ejecuta en el cliente; las reglas validan estructura, propiedad y mejoras, pero no pueden garantizar que los resultados provengan de una partida legítima. Para un ranking competitivo con premios sería necesario verificar las partidas en un servidor confiable. El código público de un juego web también puede inspeccionarse. Usa límites/cuotas y monitorea las operaciones en Firebase.

### Pruebas de la versión

```sh
npm run build
npm run test:parrilla
npm run test:campeonato
npm run test:records
```

Pruebas de interfaz adicionales en tests/records_ui.py (configuración vacía, cola y móvil) y tests/records_firebase.py (Auth, Firestore, reglas y rankings con datos de un proyecto demo local). Para reproducir la segunda, inicia los emuladores en una terminal con una versión de Firebase CLI compatible con tu Java (se probó CLI 15.0.0 y Java 21):

```sh
npx firebase-tools@15.0.0 emulators:start --only auth,firestore --project demo-camilus-gp --config firebase.test.json
```

En otra terminal, inicia Vite con `VITE_FIREBASE_EMULATORS=true` (PowerShell: `$env:VITE_FIREBASE_EMULATORS="true"; npm run dev`; macOS/Linux: `VITE_FIREBASE_EMULATORS=true npm run dev`). La prueba requiere Python y Playwright con Chromium; configura CAMILUS_TEST_URL con la URL local y CHROMIUM_PATH si utilizas un ejecutable personalizado. Ejecuta `python tests/records_firebase.py`. El modo emulador está restringido al desarrollo y no se habilita en la compilación de producción. No ejecutar la prueba contra la base de datos real.

## Novedades 2.19.0 — Ceremonia de premiación del campeonato

- Al terminar los cuatro GP, el jugador recibe una ceremonia exclusiva si su **clasificación acumulada de pilotos** es 1.º, 2.º o 3.º. Si queda fuera del podio, se presenta directamente la clasificación final de pilotos y constructores, sin celebración.
- Podio de oro, plata y bronce, pilotos con colores de sus escuderías, entrega de copa, medallas, trofeos levantados, champán animado y fuegos artificiales. Escenario original Canvas 2D optimizado para PC y móvil, sin otro contexto WebGL ni recursos externos.
- Duración de 12 segundos, con botón para ver la clasificación final en cualquier momento; respeta la preferencia de movimiento reducido.
- Si la clasificación tiene puestos compartidos, los pilotos del mismo puesto reciben el mismo metal. No se modifica el sistema de puntos, el desempate, los títulos de constructores ni el podio individual de cada GP. Si se cancelan las cuatro fechas antes de largar, no hay ceremonia.

## Novedades 2.18.3 — Visibilidad de la conducción móvil

- El mensaje de meta utiliza una capa flexible centrada sin transformaciones, para evitar desplazamientos por diferencias de CSS entre navegadores.
- Las alertas de reparación, pits y restauración del monoplaza se colocan en una franja fija y compacta debajo de la imagen de la pista (también en horizontal). El aviso no tapa el circuito y su aparición no mueve los controles.
- En escritorio se conserva la presentación sobre la vista de conducción. No cambian los umbrales de integridad, el easter egg ni la lógica del campeonato.

## Novedades 2.18.2 — Alertas de integridad y continuidad del torneo

- Al bajar del 50 % de integridad, los circuitos callejeros recomiendan reparar (o avisan si no quedan comodines); los oficiales indican solicitar pits.
- El aviso de meta y conducción automática se centra dentro de la vista de conducción móvil.
- Se conserva la restauración especial del monoplaza, sin modificar las sanciones.
- Abandonar o ser descalificado en un GP del campeonato lleva al calendario actual, conserva sus puntos y permite continuar con la siguiente fecha. El jugador obtiene cero puntos; los rivales puntúan según su orden real al abandonar, con la excepción de una fecha cancelada antes de la largada (cero puntos para todos).
- El calendario muestra el progreso y permite consultar las clasificaciones o finalizar el torneo con confirmación.

## Novedades 2.18.1 — Retorno rápido a los circuitos

- Al finalizar una carrera simple, se conserva la pantalla de resultados y, cuando corresponde, el podio. El botón principal **Elegir circuito** (también en la barra móvil y en el menú de carrera) abre directamente el catálogo de las ocho pistas, sin repetir la selección de modo, piloto ni escudería y sin un diálogo de confirmación.
- Se mantienen el nombre del piloto, dorsal, escudería, última pista seleccionada, vueltas, dificultad, penalizaciones, gráficos y los ajustes de audio vigentes al salir. Se puede elegir otro circuito y modificar los ajustes antes de preparar la siguiente carrera.
- El botón **Cambiar modo** del catálogo abre la pantalla inicial de modos. En un regreso rápido, al pulsar Continuar con un nombre válido se pasa directamente a la selección de circuitos o al calendario, conservando piloto y escudería. Los pasos de piloto y escudería siguen siendo editables.
- La opción **Reiniciar** permite repetir el mismo circuito. Si se abandona una carrera simple todavía sin finalizar desde el menú de carrera, se solicita confirmación y se vuelve igualmente al catálogo. El campeonato mantiene su navegación, puntuación, podios y clasificación acumulada de la versión 2.18.0.
- No se modifica el motor de conducción, la IA, los circuitos ni las reglas de reparación. Las pruebas de navegador validan el flujo de retorno tras podio y descalificación, la conservación de la configuración y el cambio de modo, tanto en escritorio como en móvil emulado.

## Novedades 2.18.0 — Carrera simple y campeonato

- Nuevo primer paso **Modo de juego**, con dos tarjetas que utilizan capturas del propio videojuego. Se conserva el flujo de piloto, escudería, circuito y ajustes.
- **Carrera simple:** conserva los ocho circuitos ordenados por dificultad, selección libre, de 1 a 10 vueltas y la clasificación/podio por carrera.
- **Campeonato:** cuatro circuitos distintos sorteados mediante Fisher–Yates entre los ocho disponibles. Es posible repetir el sorteo antes de iniciar; después quedan fijos el calendario, la escudería, la identidad de los 20 pilotos y la configuración. Una vuelta predeterminada por GP; opciones de 1, 2, 3 o 5 vueltas.
- Se conservan las configuraciones de dificultad, gráficos y audio. El límite de penalizaciones se aplica únicamente a los circuitos callejeros. Cada GP empieza con monoplaza, cronometraje, rivales, semáforo, comodines y pits nuevos; las modificaciones de audio durante un GP se mantienen en el siguiente.
- **Puntuación de Gran Premio completa:** 25, 18, 15, 12, 10, 8, 6, 4, 2 y 1 para las diez primeras posiciones. Del 11.º al 20.º y descalificados: cero. Sin carreras sprint ni punto adicional por vuelta rápida. Los constructores suman los puntos de sus dos pilotos.
- El resultado se toma de la clasificación real del motor al finalizar el jugador (o al ser descalificado): por tiempos de meta entre los que ya terminaron y por avance de pista para los demás. No se inventan tiempos ni se prolonga la simulación para esperar a los otros 19 coches. El podio y sus siete segundos, así como la desaceleración original de diez segundos, se conservan.
- Tras cada GP se muestra el resultado acumulado de pilotos y constructores (posición, puntos del último GP y total), calendario y siguiente GP. La tabla destaca al jugador y su equipo, con pestañas en móvil, y permite consultar el detalle de todos los GP ya disputados.
- Los empates se resuelven por mayor número de victorias, segundos puestos, terceros puestos, etc. Si la igualdad es exacta se comparte el puesto; es una adaptación arcade porque el juego no dispone de sesiones de clasificación cronometrada.
- Pantalla de ambos campeones al final del cuarto GP, con pirotecnia durante siete segundos si el jugador gana uno o ambos títulos. Se impide repetir un GP con resultado ya registrado; los reinicios del GP actual siguen disponibles antes de que finalice.
- El campeonato es una sesión en memoria. El progreso se mantiene entre GP, pero abandonar el campeonato (con confirmación) o recargar la página termina la sesión. Se mantiene el guardado local del nombre del jugador.
- Nuevos módulos de dominio en `src/utilidades/campeonato/` y pantallas en `src/componentes/campeonato/`. No hay dependencias nuevas; no se modifican trazados, física, IA, obstáculos ni controles multitáctiles.
- Pruebas: `npm run test:campeonato` valida sorteos sin repetición, puntuación, registros reales del cronómetro, descalificación, idempotencia y desempates; `npm run test:parrilla` comprueba la regresión de los ocho circuitos. Con Vite en ejecución y Playwright para Python: `python tests/campeonato_ui.py` prueba la navegación completa de ambos modos en escritorio y móvil emulado, controlando las posiciones de meta y reduciendo las esperas **solo en el navegador de pruebas**, sin añadir ganchos de prueba al código de producción.

- Validación de esta entrega: compilación TypeScript/Vite correcta; 80 parrillas, 300 sorteos y dos campeonatos integrados (PC/móvil emulado) completados mediante posiciones controladas; menú en cuatro tamaños, ocho minimapas y siete disposiciones del HUD, reparación multitáctil en vertical/horizontal y solicitud/cancelación de pits. Las pruebas de navegador de esta versión se ejecutaron con el renderizador de respaldo Canvas 2D. No se han realizado pruebas en teléfonos físicos ni cuatro carreras completas conducidas manualmente. Se conservan la advertencia por tamaño del paquete de Three.js y los cuatro avisos de lint preexistentes.

## Controles y competición

- Acelerar: flecha arriba / W; frenar: flecha abajo / S.
- Dirección: flechas izquierda y derecha / A y D.
- Pausar/continuar: Escape o botones en pantalla.
- Reiniciar: restaura la parrilla, cronómetro y daños.
- Veinte pilotos (jugador y diecinueve rivales, diez escuderías de dos coches), cantidad configurable de vueltas al circuito seleccionado, clasificación, cronómetros, marchas automáticas y sistema de colisiones/daños arcade.
- La secuencia de salida usa los cinco grupos de luces originales; la física comienza cuando se completa la espera de cinco segundos de simulación.
- El manejo original se conserva; la fase 2.3 añade detección de obstáculos urbanos, penalizaciones e IA de evasión.

## Novedades 2.17.4 — Reparación multitáctil

- Reparar y solicitar/cancelar pits responden directamente al contacto de cualquier dedo mediante Pointer Events, incluso si otro dedo mantiene el acelerador o la dirección.
- Se evita la doble ejecución por el click de compatibilidad posterior al toque. Ratón, teclado y accesibilidad mantienen la activación normal de los botones.
- Los botones conservan sus condiciones de disponibilidad, cantidad de comodines y las reglas de pits. No se altera la física, el HUD ni la configuración de los circuitos.
- Se amplían las instrucciones de conducción móvil indicando que no es necesario soltar el acelerador para reparar o solicitar pits.
- Prueba opcional: `python tests/controles_multitactiles.py` con Vite y Playwright (Chromium) comprueba contactos táctiles simultáneos en pantallas horizontal y vertical, reparación con daños reales, consumo de un único comodín, solicitud/cancelación de pits y compatibilidad con ratón y teclado. La prueba emula contactos en el navegador; no sustituye las pruebas en dispositivos físicos.

## Novedades 2.17.3 — HUD de conducción integrado

- La integridad del monoplaza, los comodines y las penalizaciones se muestran dentro de la vista de conducción. En escritorio, el panel aparece debajo del minimapa; en móvil, a la izquierda del escenario y con el mapa a la derecha.
- Se mantienen los colores de integridad según daños (verde, ámbar y rojo), la barra de progreso, el número de comodines y las oportunidades de penalización configuradas.
- Circuitos oficiales: el panel muestra las paradas y el estado de pits, sin comodines ni penalizaciones urbanas. Los botones mantienen las reglas originales, incluida la reparación exclusiva en pits.
- Botón de reparación o pits en el panel de escritorio; en móvil, los controles táctiles se mantienen en la barra superior. Las teclas R y P no cambian.
- El minimapa usa un canvas 2D independiente con los trazados, sectores y marcadores originales; funciona tanto en WebGL como en Canvas 2D. No se duplica el motor 3D. El semáforo se mantiene junto al mapa en escritorio y en la barra superior móvil.
- Las advertencias móviles se muestran en la zona central inferior cuando aparecen para evitar cubrir la telemetría o el horizonte. Las estadísticas de carrera siguen debajo, sin repetir los indicadores de daños.
- No se modifican la física, las colisiones, los obstáculos ni las reglas de competición.
- Prueba opcional: `python tests/hud_carrera.py` con Vite y Playwright comprueba los ocho minimapas, telemetría, límites de penalización y acceso a pits en PC y móvil. `CAMILUS_TEST_WEBGL=1` prueba además el renderizado WebGL y `CAMILUS_TEST_REPARAR=1` simula un impacto y una reparación.

## Novedades 2.17.2 — Identidad en el alerón

- Alerón trasero personalizado con el nombre del piloto en mayúsculas y el dorsal sin «#», en un solo renglón. El dorsal tiene su propio panel; el fondo oscuro y el acento de la escudería favorecen la lectura.
- El tamaño del nombre se adapta al espacio disponible sin cortarlo ni superponerlo al dorsal.
- Se utiliza la identidad efectiva de los veinte pilotos, tanto en el motor 3D como en el renderizador Canvas 2D y los monoplazas del podio. Se conserva la agrupación de mallas de los rivales.
- Sin cambios en los circuitos, obstáculos, hitboxes, físicas o reglas de competición.
- Prueba opcional con Playwright: `python tests/identidad_aleron.py` verifica los 200 rótulos de diez configuraciones de parrilla, nombres largos, compacto 3D y dibujo Canvas 2D.

## Novedades 2.17.1 — Ajuste del nombre del circuito

- Se unifica la denominación **Riobamba Parque Industrial GP** con el resto de circuitos. No se modifica el trazado ni la jugabilidad.

## Novedades 2.17.0 — Visibilidad de obstáculos y progresión de circuitos

- Renombrado **Riobamba Urbano GP → Riobamba Parque Industrial GP**, conservando el trazado real recreado, los pits y su ID interno.
- Catálogo ordenado por dificultad estimada: Ambato Oval GP, Riobamba Parque Industrial GP, Yahuarcocha GP, Riobamba Street GP, Quito Capital GP, Guayaquil Eight GP, Tena Amazon GP y Quito Pico y Placa GP. Ambato queda preseleccionado como pista de inicio. La etiqueta de nivel de una pista es orientativa; no modifica la física ni la dificultad configurable de penalizaciones.
- Modelos de obstáculos urbanos ampliados exclusivamente en el renderizado 3D y Canvas 2D: peatones +45 %, perros +65 %, vacas +28 %, autos +18 %, buses +12 % y baches +55 %. El público decorativo, los buses estacionados y la fauna ornamental conservan su tamaño.
- Nuevo indicador rojo invertido con contorno blanco y oscuro, centrado encima de cada peligro real proyectado en pantalla. Se mantiene legible a distancia, incluso con calidad gráfica baja; avisa hasta 400 m en 3D y dentro de la distancia de proyección en Canvas 2D. Puede anticipar obstáculos que aún están ocultos por el entorno. Si la perspectiva agrupa varias alertas, la más próxima conserva su posición y las lejanas se separan hacia arriba con una línea hacia el peligro. No señala rivales, decoración ni peligros ya superados o penalizados.
- Sin cambios en hitboxes, posiciones, velocidad de los obstáculos, daños o número de oportunidades. Los circuitos de competición mantienen reparación exclusiva en pits y no tienen obstáculos urbanos.
- Pruebas de menú ordenado, escala de los seis tipos de obstáculo, indicador lejano y desaparición tras impactos/fin de carrera; se conserva la prueba de regresión de las 80 parrillas. Con Vite en ejecución y Playwright para Python instalado, ejecutar `python tests/visibilidad_obstaculos.py` (WebGL por software y Canvas 2D; `CAMILUS_TEST_WEBGL=0` permite probar solo Canvas 2D).

## Novedades 2.16.0 — Nueva selección de carrera

- Preparación de carrera organizada en cuatro pasos: **Piloto → Escudería → Circuito → Carrera**. La navegación permite regresar o cambiar de paso conservando las selecciones; el nombre válido sigue siendo obligatorio.
- Cabecera compacta y progreso visible. La guía completa de conducción está disponible desde cualquier paso y se adapta a las reglas del circuito seleccionado.
- Garaje de diez equipos en tarjetas compactas, con un único panel de rendimiento para la escudería seleccionada: velocidad, aceleración, frenado, agarre, dorsal y compañero.
- Parrilla de los 20 pilotos (incluye las 19 biografías) en una ventana independiente; los mapas de los ocho circuitos conservan cuatro columnas en escritorio y dos en móvil. Las leyendas y sectores completos se consultan bajo demanda.
- Configuración de vueltas, dificultad, penalizaciones, gráficos y audio junto al resumen de salida. En circuitos de competición, se informa de reparación exclusiva en pits y no aparecen opciones de penalización urbana.
- Navegación inferior accesible durante el desplazamiento, especialmente en móvil. Restablecer ajustes recupera los valores originales de carrera sin perder nombre, escudería ni circuito.
- El botón «Preparar carrera» aplica los valores al motor existente. Se mantienen los ocho circuitos, la física, los diez equipos, los veinte pilotos, las reglas de pits/obstáculos, el podio y los controles de conducción.
- Prueba opcional de interfaz: con Vite en ejecución, instalar Playwright para Python (`python -m pip install playwright` y `python -m playwright install chromium`), ejecutar `python tests/menu_seleccion.py`. Puede configurarse `CAMILUS_TEST_URL` si Vite usa otro puerto. Comprueba los cuatro pasos en 1180, 768, 390 y 320 px y el acceso a la carrera con Canvas 2D.

## Novedades 2.15.0 — Identidad de los pilotos

- Registro obligatorio de nombre o apodo al inicio, de 2 a 30 caracteres válidos. Admite tildes, espacios y signos habituales de nombres; elimina espacios redundantes.
- El último nombre registrado se recuerda únicamente en el navegador (localStorage), se puede modificar en el menú y se conserva al restablecer la configuración. No requiere cuentas ni servicios externos.
- 19 perfiles ficticios: nombre, nacionalidad, bandera, ciudad de origen, edad, descripción y estilo de conducción (atacante, técnico, calculador, constante o velocista). Los estilos ajustan ligeramente el ritmo, el margen de tráfico y la decisión de rebase de la IA; se mantienen las características mecánicas de cada escudería.
- El jugador ocupa el primer dorsal de su escudería. Si elige otra distinta de Camilus Racing, el piloto desplazado ocupa el dorsal #1 libre, manteniendo las 19 identidades y los diez equipos de dos coches sin duplicados.
- Identidad y compañero visibles en el registro, los dos nombres en el garaje y una galería desplegable de perfiles. Clasificación y podio muestran el nombre del piloto y la escudería por separado.
- Los personajes son originales y ficticios, sin representar pilotos reales ni sus historiales deportivos.
- Las pruebas `npm run test:parrilla` comprueban también validación de nombres, 19 perfiles únicos en las 80 parrillas, conservación de la identidad en clasificación/podio, velocidades y carreras automatizadas.

## Novedades 2.14.0 — Parrilla de 20 monoplazas

- Diez escuderías seleccionables, dos dorsales por equipo. El jugador sustituye el primer piloto del equipo elegido; el segundo permanece como compañero controlado por IA.
- Tres niveles (puntero, media parrilla, en desarrollo), con velocidades máximas entre 298 y 340 km/h, aceleración, frenado y agarre distintos. Los dos vehículos comparten especificaciones y los pilotos IA tienen pequeñas diferencias de ritmo.
- Parrilla escalonada de 20 plazas; se conserva el reto de partir desde la última posición. Todos los circuitos comparten la nueva parrilla y clasificación.
- IA de adelantamiento y distancia de seguridad adaptadas al tráfico de 19 rivales. El modo de dificultad mantiene su función original sobre las penalizaciones urbanas.
- Garaje compacto con fichas de rendimiento y dorsales; clasificación desplazable con compañero identificado y podio con los dorsales de los tres ganadores.
- Los coches no visibles siguen simulándose. Las piezas 3D de los rivales se agrupan por material para reducir llamadas de dibujo, conservando las ruedas y la apariencia original.
- Las reglas de reparación, los ocho circuitos y la ceremonia de la versión anterior se conservan. Los pits continúan siendo exclusivos del jugador.
- Pruebas de regresión: ejecuta `npm run test:parrilla` para verificar las 80 parrillas, 1.680 resultados simulados, velocidades, tráfico y tres carreras completas automatizadas de una vuelta en Ambato. Las pruebas del motor no constituyen una medición de FPS en dispositivos reales.

## Novedades 2.13.0 — Podio de ganadores

- Ceremonia de premiación compartida en los ocho circuitos. Una vez finalizada la desaceleración, solo aparece si el jugador terminó en 1.º, 2.º o 3.º; las posiciones 4.º a 8.º y las descalificaciones conservan el resultado habitual sin celebración.
- Podio 2.º–1.º–3.º, con colores de los equipos, modelo de monoplaza y piloto en 3D cuando la calidad gráfica y WebGL lo permiten. El modo de respaldo usa la ilustración 2D de los vehículos.
- Juegos pirotécnicos animados de forma visual, sin sonido adicional. Pantalla de 7 segundos, cierre automático y botón «Ver resultados» para omitirla. Respeta la preferencia de movimiento reducido.
- Utiliza el orden registrado al cruzar la meta del jugador, tal como la tabla de clasificación. No inventa tiempos de pilotos aún en pista ni modifica cronómetro, conducción, daños, reglas o resultados.
- La presentación se activa una sola vez por carrera y cancela sus recursos al cerrar o reiniciar.

## Novedades 2.12.1 — Tungurahua en erupción

- Columna animada de ceniza que asciende desde el cráter del Tungurahua y se expande en una gran fumarola en forma de hongo. Partículas reutilizadas con texturas procedurales, deriva, expansión y pequeñas pulsaciones.
- Resplandor incandescente en el cráter. Se reajusta la perspectiva del volcán para que la columna sea visible desde la pista.
- Representación animada simplificada para Canvas 2D. Efecto exclusivamente escénico: no cambia el trazado, los peraltes, los pits ni la física de los ocho circuitos.

## Novedades 2.12.0 — Ambato Oval GP

- Óvalo original cerrado de 3,55 km, con sentido antihorario, dos rectas largas, dos cortas y cuatro curvas de 230 m de radio. No reproduce Indianapolis ni corresponde a un circuito real homologado de Ambato.
- Cuatro curvas con peralte de hasta 14°; transiciones de 45 m, geometría real 3D y orientación del monoplaza según el asfalto. El peralte reduce de forma arcade el desplazamiento lateral y la limitación de velocidad de los rivales.
- Modo de competición oficial dentro del juego: sin obstáculos urbanos ni comodines. Pits interiores a la izquierda, servicio completo de 3 s y límite de 80 km/h. Se conserva la asistencia de acceso, parada y reincorporación.
- Mallas de seguridad, muros continuos en el exterior, tribunas con espectadores, boxes, semáforo y parrilla de salida.
- Ambientación original alusiva a la Catedral de Ambato, parque Montalvo, estadio Bellavista, Quinta de Juan León Mera (Atocha), los Tres Juanes, Parque de las Flores, frutas y volcán Tungurahua. Ubicaciones estilizadas y no georreferenciadas; espectadores estáticos.
- Se conserva el catálogo de cuatro circuitos por fila en escritorio y los siete trazados anteriores. Canvas 2D de respaldo con peralte visual simplificado.
- Referencias: [atractivos turísticos del GAD Ambato](https://ambato.gob.ec/atractivos-turisticos/), [Atocha y Quinta de Juan León Mera](https://ambato.gob.ec/atocha-rincon-magico-del-ecuador-con-nuevo-rostro-para-el-turismo/), [referencia visual de la Catedral](https://www.lahora.com.ec/tungurahua/Alcaldesa-propone-que-Ambato-sea-sede-de-la-proxima-Asamblea-Constituyente-20250425-0069.html). No se redistribuyen fotografías externas.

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

- En Yahuarcocha GP y Riobamba Parque Industrial GP no se asignan comodines de reparación: ni al iniciar ni al reiniciar una carrera. La tecla R y la reparación instantánea no funcionan en estas pistas.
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
| Riobamba Parque Industrial GP | 2,50 km | Circuito semipermanente del parque industrial |

- Los dos nuevos circuitos recrean el contorno de los mapas de referencia, con meta, sectores, guardarraíles, tribunas, bordillos y un carril de pits físicamente separado, señalizado y transitable.
- Yahuarcocha incluye la laguna, colinas, vegetación y zona de boxes permanente. Riobamba Parque Industrial GP incorpora el Mercado Mayorista, galpones, referencias a las calles del circuito y boxes temporales.
- Se mantienen las colisiones y los daños por conducción, pero en los circuitos de competición no hay baches, cruces de peatones, animales ni tráfico urbano. Tampoco hay penalizaciones por esos eventos; en los cuatro circuitos ficticios se conserva su funcionamiento.
- Máximo cuatro circuitos por fila en escritorio; dos en pantallas intermedias y uno en teléfonos estrechos.

### Paradas en pits

1. En Yahuarcocha o Riobamba Parque Industrial GP, durante la carrera presiona **P** o pulsa **Solicitar pits** (botón **Pits** en móvil). Es posible cancelar otra vez mientras la solicitud está pendiente.
2. Al acercarte a la entrada, la asistencia toma los controles, frena y dirige el coche al carril de pits.
3. Se aplica un límite de 80 km/h. Al llegar al box, el coche se detiene durante tres segundos y recupera el 100 % de integridad. Desde la versión 2.10.1, los circuitos oficiales solo permiten la reparación en pits.
4. El coche sale por el carril de incorporación; al completar la maniobra se devuelve el control al jugador.
5. El cronómetro y los diecinueve rivales siguen avanzando durante el servicio. Los rivales permanecen en la pista en esta versión; solo el jugador puede entrar a pits.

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
