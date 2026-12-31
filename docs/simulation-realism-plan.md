# Plan de simulación: distancias y combate

## Diagnóstico

Los siete mapas actuales miden 20 × 13 casillas. No hay una equivalencia canónica documentada entre casillas y metros. El catálogo asigna 4,5 casillas a la Glock 17, 3,5 a la Škorpion y 6 al MP5 como parámetros de juego, no como medidas reales. El disparo normal en turnos acierta siempre si el objetivo está a la vista y dentro del límite; el disparo apuntado usa una probabilidad de juego. En tiempo real existe otro comportamiento de disparo. Las municiones y el rasgo «Ojo de halcón» también modifican el límite de alcance.

Por tanto, cambiar cifras aisladas o agrandar visualmente los mapas no establece una simulación física. Tampoco se debe presentar una distancia efectiva como una garantía de impacto ni como el alcance máximo del proyectil.

## Primer experimento propuesto

1. Construir un escenario piloto más amplio, manteniendo las misiones existentes y sus partidas. Definir explícitamente su escala espacial, contrastándola con puertas, muebles, operativos y tiempos de desplazamiento antes de fijarla para todo el juego.
2. Separar los datos verificados de cada variante de los parámetros simulados: modelo y calibre, configuraciones de cargador y modos; indicar fuentes, variantes y datos desconocidos. La capacidad de una unidad debe representar su cargador concreto.
3. Diseñar el disparo normal y el apuntado para que visibilidad, cobertura, distancia, postura y habilidad influyan de forma coherente, sin prometer porcentajes empíricos que no estén fundamentados. El límite de interacción y la probabilidad de impacto deben ser conceptos distintos.
4. Revisar movimiento, visión, patrullas, cámaras, sonido, refuerzos, interfaz y combate en turnos y en tiempo real bajo la misma escala. Evitar que multiplicar las casillas altere inadvertidamente tiempos, puertas o rutas.
5. Validar con pruebas de determinismo, munición, línea de visión, cobertura, rutas, accesibilidad y partidas existentes; comparar capturas y sesiones reales antes de trasladar el modelo a otras misiones.

## Referencias iniciales

- [Glock 17, especificaciones del fabricante](https://us.glock.com/en/products/law-enforcement/pistols/g17): dimensiones y cargador estándar; no establece una probabilidad de impacto para Tactical.
- [Škorpion vz. 61, Česká zbrojovka](https://www.czfirearms.com/en-us/news/vz-61-skorpion-the-pdw-founding-father): contexto de diseño y modos; una distancia de diseño no equivale a un resultado garantizado en combate.

Las cifras de referencias son para contrastar modelos, no para copiar directamente al balance sin definir escala, postura, condiciones y variante.

## Dirección de combate y cobertura

- Sustituir el límite de alcance actual por una distancia de referencia para rendimiento, una probabilidad de impacto que varíe gradualmente con distancia, arma, habilidad y condiciones, y una resolución de daño condicionada a un impacto real. La distancia de referencia no garantiza acertar ni significa que el proyectil desaparezca al superarla.
- No adoptar −10 % o −20 % de daño por casilla como dato físico: hasta definir la escala y el tipo de munición, son únicamente opciones de balance. En distancias cortas la pérdida de rendimiento no debe modelarse automáticamente como una caída lineal por cada casilla.
- La cobertura es direccional y depende de la geometría y de cada atacante: un objeto puede bloquear el tiro por completo o dejar una parte del objetivo expuesta. Distinguir cobertura física de ocultación visual. No calcular daño si el obstáculo detiene el disparo; mostrar el bloqueo y el impacto correspondiente.
- Proponer una acción accesible «Buscar cobertura»: evaluar posiciones alcanzables frente a amenazas observadas, previsualizar destino, coste y protección antes de confirmar. Respetar muros, puertas, puntos ocupados, AP, fases y controles táctiles; si no existe un punto válido, indicarlo. No revelar enemigos ocultos ni prometer protección frente a ángulos no conocidos.
- Mostrar en la previsualización la probabilidad estimada, la cobertura y el daño posible **si acierta**, no un resultado asegurado. La previsualización nunca debe tirar dados ni cambiar la partida. Cada disparo comprometido consume munición y resuelve impacto de forma reproducible, con efectos visuales coherentes; aplicar el mismo contrato a guardias, overwatch, ráfagas y ambos modos de juego.
- La cobertura actual ya es direccional: en turnos reduce el daño de la cobertura parcial al 50 % y la total bloquea la visión; el destino puede previsualizar la protección frente a amenazas observadas. No existe aún una orden directa para buscarla y el fuego normal no tiene probabilidad real de fallo. Estas reglas se deben sustituir de forma gradual y probar con las partidas existentes.

## Manejo del arma y puntería del operativo

- Añadir a cada variante un atributo de manejo comprensible en su ficha: describe su facilidad de encare y control, no una probabilidad de impacto universal ni una medida científica. Peso, tamaño, configuración y estado pueden informar la valoración, pero no se deben inventar mediciones ni presentar el resultado como dato del fabricante.
- Diferenciar manejo de precisión intrínseca cuando existan datos suficientes: un arma puede ser fácil de llevar y difícil de estabilizar, o precisa y poco ágil. Hasta contrastar las variantes, usar valoraciones de diseño etiquetadas como tales, no una clasificación presuntamente real.
- El cálculo de impacto combina arma y configuración visibles, habilidad de puntería del operativo, distancia, postura, movimiento y cobertura. Los factores y sus efectos deben poder inspeccionarse en la previsualización, sin revelar características de una unidad sin analizar.
- Actualmente la habilidad «Puntería» incrementa el daño base (`damageFactor`) y también interviene en el disparo apuntado. Migrarla a efectos sobre adquisición y probabilidad de impacto requiere revisar los beneficios, textos y pruebas del juego, sin alterar los niveles guardados ni atribuir más energía al proyectil por tener un tirador más experto.
- Validar por separado las variantes, cargadores y modos del catálogo, el efecto de accesorios y piezas, y el comportamiento en turnos y en tiempo real antes de afirmar fidelidad real. Las cifras de ejemplo son hipótesis de diseño hasta contrastarlas y probarlas.

## Rivales: nivel y variación individual

- Tipo y nivel son cosas distintas: el tipo (matón, segurata, escolta, soldado…) decide ropa, arma y carácter; el nivel (novato, veterano, élite) decide lo bueno que es.
- Cada unidad parte de los atributos de su tipo, suma los de su nivel y añade una variación pequeña y estable por semilla de misión: dos veteranos no son idénticos, y recargar la partida no los cambia.
- Efectos: puntería en la probabilidad de impacto; reacción en el tiempo hasta detectar y en dar el alto; velocidad al desplazarse; temple en la moral y en cuándo busca cobertura.
- El jugador no ve cifras exactas de entrada: el nivel se intuye y se confirma con reconocimiento.

## Civiles

- No hostiles. Si ven a la escuadra, un arma o un cuerpo, se asustan y huyen hacia un guardia, teléfono o alarma; hay un margen visible para impedirlo.
- Se pueden evitar (visión y ruido, como los guardias), o reducir sin matar desde cerca. Reducidos, quedan quietos y pueden ser descubiertos.
- Se pueden registrar una vez reducidos, igual que un cuerpo. No llevan armas: llevan objetos útiles según su puesto, como llaves, tarjetas de acceso o un pendrive.
- Un civil puede ser el objetivo: «consigue el pendrive del contable» sin matarlo y, según el cliente, sin que se dé la alarma. El objeto lo lleva una persona concreta que se mueve, así que hay que localizarla.
- Nunca dejar la misión sin salida: si el portador huye o muere, el objeto debe seguir siendo recuperable o el contrato fallar de forma explícita.
- Herir o matar a un civil penaliza contrato y reputación, y puede hacerlo fallar según el cliente.
- Dependen del lugar: personal y huéspedes en el hotel, empleados en el banco y el consulado, estibadores en el muelle; ninguno en la campaña hasta equilibrarla.

## Más escenarios

- Priorizar lugares que cambien la forma de jugar, no solo la decoración: club de moteros (rivales agresivos, pocas cámaras), centro comercial de noche (seguratas, pasillos largos), cuartel (soldados, focos), chalé (escoltas, jardín).
- El almacén ampliado de 26 × 17 sirve de prueba para mapas mayores que 20 × 13.
