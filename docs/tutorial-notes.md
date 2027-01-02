# Apuntes para un tutorial en partida nueva

Recogidos jugando una carrera seguida desde cero, ocho golpes. Son apuntes: el
tutorial todavía no está en el juego. Van por el momento en que hace falta cada
cosa, no por sistemas, y ninguno adelanta tramas, nombres ni requisitos.

## Cómo debería contarse

- Dentro del primer golpe, con Vega y Echo hablando. Nada de ventanas de texto.
- Una cosa cada vez y solo cuando toca. Si el jugador ya la ha hecho, se calla.
- Se puede apagar desde el principio y solo sale en partida nueva.
- El primer encargo (almacén, tres rivales, una puerta electrónica) sirve tal cual.

## Antes de salir

| Momento | Lo que no se sabe solo |
|---|---|
| Elegir pasado | Cada rasgo da algo y quita algo, y es para siempre. |
| La mesa | El mapa son los encargos; lo que pide el cliente además del objetivo decide si se cobra. |
| Briefing | Se puede entrar por la puerta o por una ventana. La salida no cambia. |
| Briefing | Las balas salen del almacén, no aparecen solas: 28 entre los dos al empezar. |

## Primer turno

| Momento | Lo que no se sabe solo |
|---|---|
| Nada más empezar | Cada uno tiene 6 puntos por turno. Zona verde: llega y aún puede disparar. Zona dorada: llega sin nada más. |
| Mover | Al pasar el ratón se ve la ruta y lo que cuesta; el clic da la orden. En táctil, el segundo toque confirma. |
| Cambiar de operativo | Teclas 1 y 2, o su retrato. Los puntos no se guardan para el turno siguiente. |
| Acabar turno | Nadie lo termina por ti: Espacio. |

## Primer guardia

| Momento | Lo que no se sabe solo |
|---|---|
| Se ve su cono | Agachado (C) tarda más en verte. Fuera del cono, no te ve. |
| Está de espaldas | Derribo (T): silencioso, con un porcentaje. Si falla, pelea y ruido. |
| Cae | El cuerpo se registra y se esconde. Si lo encuentran, avisan. |
| Te ha visto | Disparar cuesta 2 puntos. De cerca se acierta; de lejos se gastan balas. |
| Se encasquilla | Recargar (R) la despeja. Un arma gastada se encasquilla más. |

## Puertas, cámaras y objetivo

| Momento | Lo que no se sabe solo |
|---|---|
| Puerta electrónica | Hay que pegarse a ella y usar Terminal (F), o llevar una tarjeta. |
| Cámara | Se apaga desde un terminal, se inutiliza o se pasa cuando mira a otro lado. |
| Coger la carpeta | El golpe acaba cuando los dos están en la salida, no al cogerla. |
| Papeles opcionales | Se pagan aparte, un cuarto de lo que vale el encargo. |

## Al volver

| Momento | Lo que no se sabe solo |
|---|---|
| Informe | El ruido, las bajas y los casquillos bajan el pago y suben el heat. |
| Guarida | Heat alto: la policía os encuentra. Baja con el tiempo y con trabajos limpios. |
| Enfermería | Una herida se paga o se descansa; si no, se sale tocado. |
| Mercado | Comprar balas antes del siguiente golpe. Se puede salir sin ninguna. |
| Periódico | Sale al día siguiente y solo se lee en la ciudad del golpe. |

## Dónde se atasca un novato

1. Sale al segundo golpe sin balas: avisa el juego, pero no dónde se compran.
2. Roba la carpeta sin cumplir lo que pedía el cliente y cobra cero. Ahora se
   recuerda en el briefing y se cuenta durante la misión.
3. Con dos pistolas de .25 hacen falta cinco o seis impactos por rival. Conviene
   enseñar el derribo antes que el disparo.
4. El segundo encargo fácil no siempre existe: si falla, el juego debe ofrecer
   uno pequeño para levantarse. Lo hace, y se nota poco.

## Qué hay ya en el juego

`src/firstNight.js`: lecciones en el campo (mover, cambiar, acabar turno,
agacharse, derribo, cuerpo, puerta, encasquillada, disparar, salida) y avisos en
la guarida y el briefing. Solo en partida nueva y durante los tres primeros golpes.
