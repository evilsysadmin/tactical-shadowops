# Tactical ShadowOps — Black Envelope

**Dirección de juego vigente:** Tactical ShadowOps es exclusivamente por turnos. Las referencias al tiempo real que aparecen en el historial técnico siguiente describen funciones antiguas, no un modo disponible. Los guardados activos de ese modo se archivan sin convertirlos; el historial de carrera se conserva.

**Operaciones:** elige Nueva operación (N) para generar un expediente, patrullas y puertas diferentes mediante un código BE-NNNN compartible con `?op=NNNN`. R repite el mismo código; Clásica recupera la misión original. Cambiar de modalidad conserva el código. Los récords son locales, separados por código y modalidad, con un máximo global por modalidad; se conserva el récord clásico anterior.

Prototipo 0.29 de espionaje táctico cenital, independiente del resto de ShadowOps. Prioridad: diversión, control, feedback y rejugabilidad antes de infraestructura.

## Jugar localmente

Con `make`: `make play` abre el juego, `make try PR=1229` abre una PR sin cambiar de rama y con su propia partida, `make test` pasa las pruebas y `make db` juega guardando en un Mongo local con Docker (`make db-show` enseña lo guardado). `make` a secas lista todo.

```sh
npm install
npm run dev
```

Abre la URL de Vite. Node 20+ recomendado. Pruebas de simulación: `npm test`. Build: `npm run build`. Smoke real en Chromium: `npx playwright install chromium && npm run test:browser` después del build. CI guarda capturas durante tres días.

## Controles

El combate es por turnos. Espacio finaliza el turno; reiniciar y recargar conservan este sistema.

Seleccionar agente (clic o 1/2), pulsar suelo para ordenar desplazamiento, Espacio para pausar/reanudar, 3 para seleccionar todo el equipo, C para activar/desactivar sigilo de la selección, Mayús+clic o Q para encadenar destinos, X para cancelar órdenes de la selección, E para abrir/cerrar una puerta próxima (Alt+clic para elegirla), y R para reiniciar. Las puertas cerradas bloquean visión; los agentes y vigilantes esperan brevemente al cruzarlas. El mobiliario bloquea visión y rutas. Recupera el expediente y extrae ambos agentes en la zona verde. Los conos de vigilancia bloqueados por paredes muestran la detección. Al llenar el medidor de exposición se activa el combate; la misión falla si un agente queda fuera de combate. Pulsa un vigilante visible y cercano para ordenar un ataque; las órdenes de movimiento o detener cancelan el ataque. Se puede completar sin combatir.

La rueda amplía hacia el cursor; los botones +/− y Vista completa controlan el zoom. Arrastra con botón derecho o activa Desplazar vista (también táctil). Flechas para desplazar.

H marca un punto de espera al final de la ruta actual o en la posición presente si no hay ruta. Añade destinos posteriores con Q/Mayús+clic. G libera simultáneamente a los agentes marcados, únicamente cuando todos están listos. H desmarca una selección ya marcada; una orden nueva sin encadenar, ataque o detener cancela su espera. El tiempo de la misión y los vigilantes siguen activos mientras esperan.

## Alcance

Phaser + Vite, JavaScript ESM (migración a TypeScript pendiente). Simulación separada del render, sin backend ni autenticación; CI de tests y build. Sprites premium WebP alojados en R2 (cuatro sheets, recortes manuales, animación según distancia recorrida, orientación y estado), con fallback vectorial por sheet si falla el CDN. Las puertas conservan la representación cenital geométrica hasta tener arte con perspectiva adecuada. El mobiliario y expediente usan texturas de R2. Los guardias se detienen al sospechar, investigan durante un tiempo limitado la última posición vista y vuelven a patrullar. Tonos sintetizados. Combate arcade inicial con salud, cadencia abstracta, trazos e impactos. Rutas de agentes suavizadas con margen de colisión, pasos explícitos en puertas y rotación visual interpolada. Debriefing con rango, puntuación y récord local (prioriza sigilo y salud por encima de tiempo). Progresión RPG inicial: ver «Carrera de los operativos». El smoke de navegador verifica el arranque, los controles y la vista móvil; la valoración humana de jugabilidad sigue pendiente.

## Arte / R2

Los cuatro atlas premium WebP están en el bucket público `tactical-shadowops-assets`, en la región UE, bajo `sprites/v3/`. URL base: `https://pub-f0be1794299649a098887e77cc80047e.r2.dev/sprites/v3`. `VITE_SPRITE_BASE` permite cambiar la URL (o `off` para desactivar texturas). Los atlas usan celdas 3×3 con recortes según las dimensiones reales. Los WebP locales viven en `public/sprites/v3/`, excluidos de Git. Para desarrollo offline, ejecuta `VITE_SPRITE_BASE=/sprites/v3 npm run dev`.

La guarida con Echo y Vega usa la clave exacta `art/hideout/v2/hideout-crew.webp` del mismo bucket (sin sufijos de descarga como `(2)`). Tras subirla, ejecuta `node scripts/check-hideout-art.mjs`: distingue la panorámica nueva de la antigua y devuelve error si falta alguna. En CI se informa sin bloquear el despliegue; el cliente sigue usando la panorámica anterior si la nueva falla.

La interfaz compacta prioriza el mapa y deja los controles detallados en una ayuda plegable. El prefijo de R2 ya está confirmado; cada atlas usa una única URL exacta y un límite de 8 s. CI informa del estado HTTP y CORS. El escenario se dibuja una vez en una capa estática, con pavimentos por zonas, grano determinista, sombras, iluminación ambiental y paredes con bordes expuestos; la geometría de colisión no cambia.

Las puertas muestran retracción durante su progreso real de apertura, con marco y luces de estado; las acciones manuales mantienen la respuesta instantánea de la simulación. El marcador de extracción se limita al pavimento transitable dentro de su radio y la señal del expediente pulsa suavemente. Se respeta `prefers-reduced-motion` en esos pulsos. CI, cuando consigue descargar los cuatro WebP reales, puede capturar el arte con una interceptación CORS exclusivamente de prueba, etiquetada `real-art-cors-test`; esto no certifica CORS público ni introduce un proxy en producción.

El interior de Black Envelope usa una distribución artística explícita: acceso/seguridad, dirección, logística y archivo; cuatro muebles en sus casillas F originales y ocho módulos empotrados exclusivamente dentro de huellas de pared existentes. Alfombras, líneas de suelo y rótulos son decorativos. El mobiliario se pinta en una capa estática que solo se refresca al recibir el atlas de objetos, no por frame. No cambia la geometría de navegación ni la visión.

Los muros se muestran como caras estrechas y continuas sobre una huella oscura no transitable. El mobiliario tiene escalas diferentes y un escritorio ancho ocupa dos casillas bloqueadas (11 piezas, 12 casillas). El pavimento de oficina usa juntas alternadas, con menos variación cuadrada por casilla. No se modifica el mapa lógico: las franjas oscuras siguen bloqueando movimiento y visión.

La capa `geometry.js` compila el mapa actual en obstáculos rectangulares indexados espacialmente y permite rectángulos fraccionarios con bloqueo de movimiento/visión independiente. La navegación de centros, la comprobación de holgura, la visibilidad y los conos usan sus consultas; las puertas mantienen su estado dinámico. Black Envelope conserva sus huellas actuales y BFS sigue siendo discreto. La futura arquitectura fina requerirá actualizar el planificador y el arte en conjunto; no se habilitan obstáculos fraccionarios en la misión todavía.

Los agentes aceptan destinos con coordenadas libres cuando existe holgura suficiente. Se prioriza un segmento directo seguro; si no existe, se usa BFS y suavizado, conservando los centros obligatorios de las puertas. Los clics demasiado cerca de una pared se ajustan al centro de la casilla transitable; los obstáculos rechazan la orden. Las órdenes encadenadas y los puntos de espera conservan sus coordenadas exactas. La patrulla de los vigilantes y el mapa de colisión no cambian en esta versión.

La geometría usa intersecciones analíticas segmento-rectángulo en lugar de muestreo discreto para visión, rayos y holgura de desplazamiento. El barrido utiliza un margen cuadrado conservador de 0.28 unidades y conserva el bloqueo especial de puertas para atajos. La misión y el BFS siguen usando el mapa existente; los muros finos aún no se activan en Black Envelope.

La navegación local de agentes incorpora A* en una malla de 0.25 unidades, con ocho direcciones, nodos y enlaces cacheados, holgura exacta en todos los segmentos y simplificación posterior. La posición final sigue siendo libre. Los tramos que atraviesan puertas conservan el planificador anterior y sus centros obligatorios; las patrullas y geometría de Black Envelope no cambian. La malla fina ya se prueba sobre obstáculos fraccionarios independientes del mapa.

Black Envelope activa ocho tramos centrales con paredes físicas de 0.25 unidades (12 px a escala base) en lugar de una unidad completa. Se recuperan seis unidades cuadradas de suelo; el render usa las mismas cotas que la colisión. Las posiciones libres a ambos lados se pueden seleccionar y conectar al planificador discreto únicamente por un centro accesible del mismo lado. Los cruces por puertas conservan sus centros y tiempos. Perímetro, intersecciones, muebles y otras paredes mantienen las huellas originales; la opción `thinWalls:[]` recupera la geometría anterior para pruebas de paridad.

La división horizontal entre acceso y logística usa también obstáculos de 0.25 unidades. Ahora hay 16 tramos estrechos y 12 unidades cuadradas de superficie geométrica recuperada en total. Los márgenes horizontales y verticales comparten navegación y render; la unión central y las huellas de mobiliario permanecen sólidas. La puerta (4,6) conserva su comportamiento.

Cuatro muebles independientes (escritorio, caja, archivador y servidor) usan dimensiones físicas rectangulares propias en `furniture.js`, compartidas entre render, colisión y visión. El atlas conserva proporciones dentro de esas huellas conservadoras; el fallback dibuja la misma superficie. Los márgenes libres se pueden usar siempre que exista holgura suficiente; los muebles empotrados conservan su huella de pared. Para recuperar toda la geometría inicial en pruebas, usa `makeSim(MAP,{thinWalls:[],furniture:[]})`.

La consola táctica se sitúa debajo del mapa: tarjetas de agentes con salud y estado real, órdenes con atajos, ejecución/pausa y cámara. Las puertas solo se habilitan cuando una selección puede alcanzarlas, compartiendo el predicado de interacción de la simulación; reinicio y diagnóstico del arte quedan secundarios. No cambia el modo de juego actual. El modo opcional por turnos/AP será una iteración independiente, con puntos por agente y control de fin de turno.

Modo opcional experimental por turnos desde el selector Modalidad (reinicia la misión). Cada agente recibe 6 AP por ronda. Movimiento: 1 AP cada 1.5 unidades (1 en sigilo), redondeado hacia arriba, más 1 AP por puerta cerrada en la ruta; postura y puerta manual 1 AP, disparo individual 2 AP. Los agentes actúan por separado; no se pueden encadenar, sincronizar ni cancelar acciones pagadas. Durante la acción animada los guardias no avanzan; al terminar turno actúan 1.2 s, con un disparo máximo por guardia, y se resuelve detección. Se restauran AP al volver a la fase de jugador. El tiempo real sigue siendo predeterminado. Récords separados por modalidad. No hay todavía vista previa de coste ni overwatch.

En turnos, el cursor previsualiza la ruta exacta y su coste antes de ordenar el movimiento; verde si hay AP, rojo si no. La consola muestra distancia, puertas cerradas y AP restantes. En táctil, dos toques próximos confirman el destino. La previsualización usa exactamente el mismo planificador y coste que la orden y no gasta AP ni modifica el estado; tiempo real no cambia. Todavía no hay mapa completo de alcance ni previsualización de disparo.

En turnos, el escenario permanece limpio: al señalar un destino, se muestra exclusivamente su ruta candidata y coste AP contextual, con los detalles de protección en la previsualización. No se dibuja ni se calcula un mapa global de destinos durante el renderizado.

En turnos, pasar el cursor sobre un vigilante muestra el coste del ataque, distancia, restricciones y daño determinista previsto (incluida salud restante y neutralización). El mismo predicado de simulación autoriza el disparo. En táctil, un segundo toque sobre el mismo vigilante confirma; no se cobra AP al previsualizar. Tiempo real y valores de combate actuales se mantienen; todavía no hay cobertura ni tiradas de precisión.

En turnos, la cobertura direccional usa la geometría de obstáculos: visión bloqueada impide el ataque (total); una trayectoria central libre que roza un obstáculo próximo al objetivo, del lado del atacante, reduce el daño al 50% (parcial). Sin cobertura el daño no cambia. Ambos bandos usan la misma regla determinista; la previsualización muestra el tipo y el daño resultante. No se acumulan coberturas y no hay tiradas de precisión todavía. Tiempo real conserva su combate anterior.

La previsualización de movimiento muestra protección frente a los vigilantes vivos en sus posiciones actuales: expuestos, parcialmente protegidos, bloqueados por visión y fuera de alcance. Un anillo exterior indica el peor caso de los enemigos en alcance. «VISTO» avisa si un vigilante observado vería el destino ahora, según postura, iluminación, humo y disfraz. «CÁMARA» avisa de sensores activos y alimentados que ven el destino en su ángulo actual. No predice sus movimientos ni puertas que puedan abrirse durante la ruta o el turno enemigo. El cálculo se realiza únicamente para el destino previsualizado, no para toda la malla de alcance, y no modifica AP ni reglas de combate.

Overwatch (O), exclusivo de turnos, reserva 2 AP individuales para un único disparo automático contra el vigilante vivo más cercano con alcance y visión durante la fase enemiga. Comprueba al inicio y después de los movimientos de los vigilantes, aplica las mismas coberturas y activa alarma. Puede cancelar y recuperar AP durante la fase propia; los AP restantes son utilizables. La reserva caduca al inicio de la siguiente ronda. No hay arco de puntería ni reacción enemiga equivalente todavía. Se marca en tarjeta y escenario; tiempo real no cambia.

En turnos, vigilantes vivos con 50 HP o menos y contacto visible pueden elegir una posición cercana que mejore el intercambio de cobertura sin empeorar su protección ni su capacidad de ataque. Evalúan una vez por ronda, usan desplazamiento real y solo disparan al detenerse. No atraviesan obstáculos ni eligen destinos ocupados; si no hay mejora permanecen con su lógica habitual. El anillo azul indica reposicionamiento. No hay persecución omnisciente, planificación de escuadrón ni cambios en tiempo real. Umbral y puntuación son parámetros experimentales de balance.

## Carrera de los operativos

Cada operativo acumula un historial de servicio persistente (local, clave versionada `tactical-shadowops:career:v1`; `career.js` aísla lectura/escritura para sustituirla después por un backend remoto). Al terminar una operación, el informe muestra la XP obtenida, ascensos y habilidades mejoradas.

- **XP** solo por resultados reales: despliegue 10, éxito 30, extracción limpia 25, extracción fantasma 20, cada neutralización 15, portador del expediente 10, intel secundaria 15. Una misión fallida sigue sumando despliegue y neutralizaciones reales.
- **Extracción fantasma**: extracción limpia sin cuerpos descubiertos ni alarma general. Suma +100 puntos y +20 XP por operativo. El informe muestra los derribos, los cuerpos descubiertos y si saltó la alarma general.
- **Rangos**: Recluta (0), Agente (100), Especialista (250), Veterano (500), Élite (900). De momento son solo distintivos.
- **Habilidades** (base 50, máximo 85) que se aprenden con el uso, derivadas de los totales de servicio:
  - Resistencia: daño recibido y misiones completadas → +1 HP máximo por punto sobre 50.
  - Puntería: disparos y neutralizaciones → +12% de daño a 80 (previsualización y disparo idénticos).
  - Sigilo: extracciones limpias, éxitos y derribos individuales (+1 punto por derribo registrado, hasta el límite de habilidad) → la detección crece un 12% más despacio a 80. El ruido de derribo se reduce un 1% por punto sobre 50 (hasta un 35%).
  - Medicina: salud recuperada → +1 de curación por botiquín o reanimación cada 5 puntos sobre 50.
  - Inteligencia: puertas manejadas y terminales hackeados → puertas y hackeo un 30% más rápidos a 80; en turnos el hackeo cuesta 1 AP menos cada 15 puntos sobre 50.
- Un recluta (todo a 50) juega exactamente igual que antes. La puntuación de salud del informe se normaliza a 100 por operativo.

## Sistemas de seguridad

Black Envelope (clásica y operaciones BE-NNNN) tiene dos sensores de movimiento en las entradas del ala este (Dirección y Archivo). Barren con un cono determinista según el tiempo de misión. Si captan a un operativo, suben su exposición igual que un vigilante y envían una vez por contacto al vigilante de patrulla más cercano a investigar. Agachado reduce su alcance un 30%. En turnos solo actúan durante la fase enemiga, como los vigilantes.

El terminal de seguridad de Logística desactiva ambos sensores. Terminal (F) junto a él: 3 AP en turnos (mínimo 1 con Inteligencia) o 2,4 s quieto en tiempo real (moverse interrumpe el hackeo). Cada hackeo da 10 XP y mejora la Inteligencia. El Almacén industrial tiene su propio perfil: un sensor vigila el paso abierto entre la nave y el ala de Control/Archivo y otro la puerta del Archivo; el terminal está en Control (puerta con cerradura electrónica, también accesible por el paso), el ordenador en la nave y el panel de alarma en Carga.

Derribo (T): pegado por detrás o de lado (a 1,15 casillas o menos) a un vigilante que no te ve y no está alerta, lo neutralizas sin disparar. Cuesta 2 AP en turnos y es instantáneo en tiempo real. No compromete la misión ni la calificación limpia, pero el forcejeo hace un ruido leve (radio 1,6) que pueden oír vigilantes muy cercanos.

Cuerpos: un vigilante que ve a un compañero abatido (en su cono de visión, a 4,3 casillas o menos) registra la zona durante 6 s. Si queda algún panel de alarma activo, además declara la alarma general. Cada cuerpo se descubre una sola vez y descubrirlo no compromete la misión. Conviene hackear los paneles o derribar lejos de las rutas de patrulla.

Señuelo (V): cada operativo lleva 2. Con V se entra en modo apuntar y un clic en un punto visible (a 6 casillas o menos) lanza el señuelo: hace ruido allí (radio 4,5) y los vigilantes que lo oyen van a investigar ese punto, sin delatar a quien lo lanza. Cuesta 1 AP en turnos y es instantáneo en tiempo real. Sirve para apartar a un vigilante de su ruta o atraerlo hacia un derribo.

Arrastrar: junto a un cuerpo, T lo agarra (1 AP en turnos). El operativo se agacha y avanza muy despacio, a 0,6 casillas/s en tiempo real y media casilla por AP en turnos, con el cuerpo detrás. T de nuevo lo suelta. El cuerpo se puede descubrir en cualquier momento si entra en el campo visual de un vigilante, también mientras lo arrastras.

Terminal (F) es la acción técnica común. Además del terminal, sirve para:
- **Ordenadores** (Archivo en Black Envelope, Biolab en Helix): descargan las rutas de patrulla de todos los vigilantes vivos, que se dibujan en el mapa durante el resto de la misión.
- **Cerraduras electrónicas** (puerta de la sala limpia en Helix, luz roja): los operativos no pueden abrirlas ni planificar rutas a través de ellas hasta hackearlas desde una casilla adyacente; los vigilantes pasan con tarjeta.

Mismo coste en AP y tiempo que el terminal; cada hackeo cuenta para XP e Inteligencia.

## Audio de campo

Audio (`combatAudio.js`, `fieldAudio.js`, `musicAudio.js`) con paneo por posición y señales ligadas a cambios reales de la simulación. Una pieza ambiental original, generada por código, acompaña la misión y gana tensión ante sospecha/combate. Los controles independientes de Música y Efectos ajustan el volumen y se guardan en este navegador. Disparos, pisadas, voces de daño/caída y la capa principal del golpe corporal usan grabaciones CC0 con variaciones; bajos de impacto, rebotes, avisos, voces de alerta y ambiente se generan en tiempo real.
- Pasos de los operativos (más suaves agachados) y de los vigilantes a 6 unidades o menos de un operativo vivo.
- Informes y ecos grabados para pistola, subfusil y fusil; los impactos y rebotes mantienen sus capas propias.
- Pisadas grabadas con cambios de tono/volumen para distinguir movimiento normal, sigiloso y guardias.
- Gruñidos grabados para daño y KIA; las voces de sospecha y alarma conservan la síntesis por formantes.
- Puertas (servo), sensor que detecta (doble pitido) y terminal comprometido (arpegio).
- Máximo 6 señales por fotograma (los pasos son los primeros en descartarse). El primer fotograma de cada misión no suena; respeta el interruptor de sonido y el briefing.

Créditos y procedencia de las grabaciones: [`public/audio/sfx/SOURCES.md`](public/audio/sfx/SOURCES.md).

## Escenarios

Registro único en `scenarios.js` (identidad, nombre, fábrica, salas y clave de récord). Black Envelope conserva sus códigos BE-NNNN; los escenarios diseñados son fijos y tienen su propio identificador y récords.

- **Black Envelope** (`black-envelope`): oficinas, operaciones con semilla.
- **Almacén industrial** (`warehouse-v1`).
- **Laboratorio Helix** (`lab-v1`, `?scenario=lab-v1`): siete salas. Sala de servidores con dos filas de racks que dan cobertura parcial, sala limpia con el expediente y una única puerta vigilada por sensor, pasillo con bancadas y un sensor de largo alcance, vestuario como ruta alternativa, y almacén, biolab y oficina de seguridad con el terminal que desactiva ambos sensores. Suelo técnico perforado, iluminación por sala y cuatro patrullas.

## Obstáculos en la ruta (turnos)

La previsualización de movimiento nunca atraviesa muros, tabiques ni muebles (cubierto por test en los tres escenarios). Cada punto de la ruta que exige una acción se marca en el mapa con su coste:
- Puerta cerrada: rombo ámbar «Puerta +1 AP» (se abre al llegar; incluido en el total).
- Cerradura electrónica: la ruta se detiene en la puerta con «Hackear · N AP»; no se puede mover hasta hackearla con Terminal (F) desde una casilla adyacente.
- Vigilante parado en la ruta: cruz roja; la orden se rechaza.

## Alarma general

Los paneles de alarma (Acceso en Black Envelope, Vestuario en Helix) controlan la escalada. Si la exposición de un operativo se llena mientras queda un panel activo, se declara **alarma general**: todos los vigilantes que no están en combate acuden a investigar la posición del contacto, patrullan más rápido (1,45 frente a 1,15) y la detección crece un 25% más deprisa. Suena una sirena y el HUD lo indica. Hackear un panel con Terminal (F) antes de ser descubiertos impide la escalada; durante la alarma general, la silencia (la misión sigue contando como comprometida).

## Perks de rango

Cada ascenso desbloquea una ventaja fija (sin azar) que se aplica igual en la previsualización y en la ejecución:

| Rango | Perk | Efecto |
|---|---|---|
| Agente | Recarga rápida | Recargar cuesta 1 AP en vez de 2 |
| Especialista | Ojo de halcón | +1 u de alcance con cualquier arma |
| Veterano | Iniciativa | 7 AP por ronda (barra de AP con 7 marcas) |
| Élite | Fantasma | Moverse agachado cuesta lo mismo que correr (el sigilo no cambia) |

Los perks se derivan del rango guardado en la carrera, así que no hay que migrar datos. El dossier los lista, el briefing indica cuántos tiene cada operativo y el informe de misión avisa cuando un ascenso desbloquea uno.
## Espaciado de unidades

Dos unidades nunca terminan un movimiento en el mismo punto (separación mínima 0,6 u). Un destino está ocupado si hay un operativo (de pie, caído o que ya se dirige allí) o un vigilante vivo. En turnos la orden se rechaza sin gastar AP y el mapa marca quién ocupa la posición; en tiempo real el operativo se coloca en la casilla libre contigua más cercana.

## Recargar la página

Una misión desplegada sobrevive a Ctrl+R: se guarda en `localStorage` al salir de la página (y cada 2 s) y, al volver con la misma URL (escenario y operación), se reanuda tal cual. En tiempo real vuelve en pausa. Terminar, reiniciar o cambiar de escenario descarta la partida guardada.

## Mapas en ficheros

Todos los escenarios se cargan desde `src/maps/*.json`. Un mapa es un **grid ASCII** dibujado tal cual, más lo que se coloca encima:

| Carácter | Significado |
|---|---|
| `#` | muro |
| `.` | suelo |
| `+` | puerta (añade `locks` para cerradura electrónica) |
| `F` | mueble: una entrada en `furniture` por cada `F` |
| `E` | extracción (exactamente una) |
| `D` | expediente (exactamente uno) |

Además: `thinWalls` (tabiques finos sobre casillas `#`), `builtins` (muebles empotrados en muro), `patrols` (bucles de casillas), `security` (sensores con `facing` en grados, terminales y sus `links`, ordenadores, paneles de alarma, cerraduras), `rooms` (rótulos), `zones` + `floor` (tipo de suelo por rectángulos), `lights` (focos; afectan a la detección) e `interior` (alfombras, marcas, detalles). `src/levels.js` valida el fichero al cargar y falla con un mensaje claro (fila de ancho distinto, `F` sin mueble, patrulla sobre un muro, enlace a un sensor inexistente…). Para añadir un mapa: crea el JSON e impórtalo en `levels.js`; el botón de selección y la opción del desplegable se generan solos, y un test comprueba que el expediente y la salida son alcanzables y que la escuadra quieta no es detectada al empezar. El **Consulado** (`maps/consulate.json`) se ha creado solo así, sin tocar código: dos rutas al despacho (puerta con cerradura electrónica o puerta vigilada por un sensor), el terminal que apaga los sensores en Comunicaciones y un foco en el pasillo. El **Hotel Meridian** (`maps/hotel.json`) también es solo datos: ocho estancias (muelle de servicio, vestíbulo con alfombra, suite presidencial, cocina, pasillo, despensa, lavandería y seguridad), dos accesos a la suite (cerradura electrónica desde el vestíbulo o puerta sur vigilada por un sensor), un conducto de la lavandería a la suite y el cuadro eléctrico del vestíbulo en la despensa. El **Banco Aurelia** (`maps/bank.json`) sube la seguridad: cinco vigilantes, dos cerraduras electrónicas (la **cámara acorazada** con el expediente y la dirección), dos paneles de alarma, un sensor en el pasillo y otro dentro de la cámara, el terminal en Servidores, el ordenador de patrullas en Dirección y un conducto del archivo a la cámara. **Muelle 9** (`maps/docks.json`) abre con un muelle de carga amplio y lleno de cajas, con un vigilante y un sensor en la zona baja. Tiene almacén, oficinas con el ordenador de patrullas y una sala de radio con el terminal que apaga los dos sensores. La **capitanía**, con el expediente, está cerrada con cerradura electrónica, y un conducto la conecta con el taller, cuyo cuadro eléctrico apaga los focos del muelle. Black Envelope añade un bloque `operations` con los datos de su generador de operaciones: sitios del expediente, extracciones alternativas, puertas que pueden empezar abiertas y bucles de refuerzo. El cargador comprueba que todos caen sobre suelo, de modo que un mueble mal colocado no puede anular variantes en silencio. Ángulos de sensor: `facing` y `phase` en grados; `sweep` y `arc` en radianes.

## Ruido y sigilo

**Cuadros eléctricos:** cada mapa tiene un cuadro (icono amarillo con un rayo) que alimenta los focos de algunas salas. Hackearlo (F) provoca un **apagón**: esas salas se oscurecen, sus focos dejan de contar y agacharse vuelve a reducir la distancia a la que te ven. Pero el vigilante libre más cercano va a revisarlo y, si llega, **restablece la luz**. En los mapas se declaran en `security.breakers` con las zonas que alimentan.

**Disfraz:** con clic derecho sobre un vigilante derribado, *Ponerse el uniforme* (2 AP). Disfrazado (el operativo se ve con tono caqui y su estado dice «Disfrazado»), vigilantes y cámaras **solo te descubren a 1,6 casillas o menos**, o si haces algo sospechoso: arrastrar un cuerpo, llevar el expediente o hackear. **Disparar o ser detectado rompe el disfraz.** Cada cuerpo tiene un uniforme.

**Conductos de ventilación:** cada mapa tiene un conducto entre dos rejillas del suelo (Black Envelope: Logística ↔ Dirección; Almacén: Carga ↔ Archivo; Laboratorio: Almacén ↔ Seguridad; Consulado: Almacén ↔ Archivo). Sobre una rejilla, clic derecho → *Entrar en el conducto* (2 AP) y sales agachado por la otra; una línea de puntos muestra la salida. Los vigilantes no los usan y no se puede pasar arrastrando un cuerpo. En los mapas se declaran en `vents` (`a`, `b`, `rooms`).

**Frases de los vigilantes:** cuando un vigilante cambia de estado suelta una frase sobre su cabeza durante un par de segundos: sospecha («¿Quién anda ahí?»), investigación («¿Qué ha sido eso?»), combate («¡Contacto!») o vuelta a la calma («Falsa alarma»).

**Distinciones:** al completar una misión, el informe lista cómo la jugaste: *Fantasma*, *Sin bajas*, *Sin rastro* (todos los derribados guardados sin que nadie los encuentre), *Infiltrado* (uniforme), *Ratón de conductos*, *A oscuras* (apagón), *Llave maestra* (tarjeta), *Cortina de humo* y *Nadie se queda atrás* (reanimar o cargar con un compañero abatido). No cambian la puntuación; las que consigues por primera vez en ese mapa salen marcadas como nuevas.

**Puertas que delatan:** las puertas recuerdan quién las abrió. Si un vigilante de patrulla ve una puerta que **abrió un operativo**, va a revisarla y la **cierra** al volver a su ronda. Las que abren los propios vigilantes no levantan sospechas. Cerrar tras de ti (E) evita la visita.

**Deshacer (U o Ctrl+Z):** en modo turnos puedes deshacer las acciones del turno actual, una a una y hasta 8, mientras ningún vigilante haya notado nada desde entonces. Al empezar la fase enemiga el historial se borra.

**Operativo abatido:** a 0 de salud un operativo cae **abatido**, no muerto: suelta el expediente si lo llevaba y se desangra en **3 turnos** (25 s en tiempo real). Su compañero puede **reanimarlo** con el botiquín (clic derecho sobre él, 2 AP): vuelve con 35 de salud base más la bonificación de Medicina del rescatador, hasta la salud máxima del rescatado. La misión falla si se desangra o si caen los dos. Para extraer, los dos tienen que llegar a la salida. También puedes **cargar con él** (clic derecho, 1 AP): te mueves agachado y lento, como al arrastrar un cuerpo, y si lo llevas hasta la salida con el expediente, la extracción cuenta.

**Granada de humo (B):** cada operativo lleva una. Se lanza como el señuelo, a un punto visible a 6 casillas como máximo (2 AP), y crea una nube de 1,6 casillas de radio que dura **3 turnos** (20 s en tiempo real). Al apuntar con el cursor, el círculo marca el área y los conos muestran cómo quedaría cortada la visión antes de gastar AP. Ninguna línea de visión la atraviesa: ni la de los vigilantes, ni la de las cámaras, ni la de los disparos apuntados, tampoco los tuyos. Sirve para cruzar un pasillo vigilado o cortar un tiroteo. Ojo: el primer vigilante de patrulla que vea la nube **se acerca a revisarla** (uno por nube); dentro de ella también va ciego.

**Registrar cuerpos:** con clic derecho sobre un vigilante derribado, *Registrar cuerpo* (1 AP) le quita **12 balas** de reserva y su **tarjeta de acceso**; uno de cada dos vigilantes lleva además un **botiquín** (máximo 3 por operativo). Con tarjeta, las cerraduras electrónicas se abren al instante por 1 AP (F junto a la puerta) en vez de hackearlas; el panel muestra «TARJETA DE ACCESO». Cada cuerpo solo se registra una vez.

**Menú contextual (clic derecho):** sobre un enemigo muestra los modos de disparo y el derribo silencioso; sobre un cuerpo, arrastrarlo (o soltarlo si ya lo llevas); junto a un archivador, esconderse o guardar el cuerpo; y siempre, **recargar**. Las acciones no disponibles salen desactivadas con el motivo (fuera de alcance, AP insuficientes, cargador lleno…).

**Escondites:** cada escenario tiene al menos cuatro archivadores altos repartidos por sus salas, y todos son escondites (marcados con un círculo turquesa). Junto a uno, **T** te mete dentro (1 AP): vigilantes y sensores no te ven hasta que te muevas, hackees, dispares o derribes (puedes emboscar a quien pase al lado). Si llegas arrastrando un cuerpo, **T** lo guarda dentro (1 AP) y nadie lo encontrará; el marcador pasa a ámbar. Cada archivador admite un operativo o un cuerpo.

**Los vigilantes revisan archivadores.** Si un vigilante te ve entrar (o guardar un cuerpo), va directo y lo abre. Además, un vigilante que investiga abre cualquier archivador a 2 casillas o menos de donde se detiene: esconderte junto al ruido que hiciste, o guardar un cuerpo cerca del sitio donde cayó (adonde irá el control de radio), sale caro. Un operativo descubierto queda a la vista; un cuerpo encontrado cuenta como descubierto y, con paneles activos, dispara la alarma general.

**Control de radio:** los vigilantes reportan cada 4 turnos (cada 30 s en tiempo real). Un derribado que nadie ha encontrado no responde: Central envía al compañero libre más cercano **al sitio donde cayó**, no a donde esté el cuerpo ahora, así que arrastrarlo lejos sigue sirviendo. Mientras haya algún derribado pendiente, el panel muestra «Radio en N».

**Luz:** los focos de cada sala no son solo decorativos. Fuera de ellos, agachado te detectan a 3 casillas y de pie a 4,3. Bajo un foco, agacharse pierde su ventaja: te ven a hasta 4,3 casillas como si fueras de pie. El cono dibujado sigue siendo el alcance máximo real. Un contorno cálido fino en el mapa marca dónde empieza cada foco, y la previsualización de movimiento avisa con «Bajo un foco». Un vigilante que ve un cuerpo lo registra aunque también vea a un operativo (por ejemplo, uno que lo arrastra).

Agachado, el operativo se mueve a 0,95 u/s (36% de correr, 2,65 u/s) y no hace ruido. Cada acción ruidosa emite una **burbuja de ruido** visible en el mapa:

| Fuente | Radio |
|---|---|
| Pasos corriendo (cada 0,7 u) | 2,6 u |
| Abrir una puerta | 2,2 u |
| Disparo de pistola / vigilante | 9 u |
| Ráfaga de subfusil | 10 u |

Los muros, tabiques y puertas cerradas reducen el alcance al 55%. Los muebles bajos amortiguan la mitad que un muro: lo reducen al 77,5%. Los vigilantes que patrullan o buscan dentro de la burbuja van a investigar el punto; los que están en combate o ya ven a un operativo no cambian de objetivo. La previsualización de movimiento indica si el desplazamiento es silencioso o audible.

## Briefing

La referencia es una ventana a 1920 de ancho (unos 1920×940 útiles en el navegador). Ahí el briefing ocupa la pantalla completa sin scroll: plano grande a la izquierda, dimensionado por el alto disponible, y objetivos, amenaza y escuadra a la derecha. En pantallas menores se usa un diseño compacto y, si no cabe, hay scroll. En la partida, en escritorio, no hay franjas: el tablero ocupa toda la altura de la ventana (siempre entero y en proporción 20:13) entre dos raíles. El raíl izquierdo tiene la escuadra en vertical y, debajo, las órdenes. El derecho tiene el turno y el objetivo; debajo, «Acabar turno» y la cámara; y abajo del todo, Turnos/Tiempo real, Reiniciar y Ajustes. Los mensajes y la previsualización de movimiento flotan sobre el tablero. En móvil se mantiene la cabecera apilada.
- **Izquierda:** plano de reconocimiento (estructura, puertas, objetivo y extracción), objetivos y evaluación de amenaza.
- **Derecha:** fichas de la escuadra con rango, salud, barras de habilidad, perks y equipo. Cada ficha abre el dossier y la armería.

La inteligencia de seguridad es deliberadamente cualitativa:
- Vigilancia: Baja, Moderada o Alta.
- Seguridad electrónica: Sin indicios, Básica, Reforzada o Avanzada.
- Como mucho, una frase de contexto.

No enumera sensores, terminales ni salas: los sistemas concretos se descubren en la misión.

**Ilustraciones de fondo:** `public/art/start-bg.webp` (selección de misión: sala de operaciones nocturna) y `public/art/briefing-bg.webp` (briefing: mesa con planos y ruta marcada), 1672×941. Se configuran en `PREDEPLOYMENT_ART` de `src/art.js`; sin entrada se usa el fondo táctico procedural. Se ven bajo una viñeta suave y a través del panel translúcido.
