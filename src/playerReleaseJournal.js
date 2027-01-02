// Curated newest-first journal. Add a stable ID for each player-facing PR.
// Reuse the ID only for the same change; never copy raw commit messages.
export const PLAYER_RELEASE_JOURNAL=Object.freeze([
 {id:'mission-clock',kind:'new',text:'Un reloj discreto cuenta el tiempo dentro de cada golpe: «1:15 desde la entrada». El parte final también lo recoge.'},
 {id:'field-aim',kind:'improvement',text:'Apuntar ya no abre otra imagen: la cámara se acerca y eliges dónde darle sobre el propio rival. Al señalarlo ves acierto y daño encima de él.'},
 {id:'continue-home',kind:'fix',text:'«Continuar» lleva siempre a la guarida, no al tablón de operaciones libres.'},
 {id:'traits-landscape',kind:'fix',text:'Con el móvil apaisado ya se puede elegir el pasado de Vega y Echo: el botón de empezar no tapa las cartas.'},
 {id:'guided-first-job',kind:'new',text:'En partida nueva, Vega y Echo os van contando el primer golpe sobre la marcha. Se apaga con una casilla o con «Ya me apaño».'},
 {id:'rising-penalties',kind:'new',text:'Lo que os pesa en combate sube sobre la cabeza de cada uno: retroceso, brazo herido, distancia, cobertura. Con su cifra, al ocurrir y al apuntar.'},
 {id:'hush-key',kind:'improvement',text:'Cuando el hombre al que os lleváis vivo se pone a gritar, la tecla T y su botón lo duermen otra vez, sin buscarlo en el menú.'},
 {id:'distant-sounds',kind:'new',text:'Mientras todo está en calma, a veces se oye la noche de fuera: un perro, un tren de mercancías, la tele de alguien. Suena una vez y se calla.'},
 {id:'crew-loyalty',kind:'new',text:'Los fichajes llevan la cuenta: si cobran tarde o vuelven heridos piden más, y un día se van. Podéis darles su parte. Hay quien acaba con la competencia.'},
 {id:'skylight',kind:'new',text:'En algunos edificios ya se entra por el tragaluz: caéis junto al trabajo y lejos de la salida. El cristal se oye, salvo que llueva.'},
 {id:'captive-struggles',kind:'improvement',text:'Quien va vivo se despierta por el camino: grita, tira y hay que volver a dormirlo. Cada golpe dura menos y puede ser el último. El que se rinde, calla.'},
 {id:'bounty-hunter',kind:'new',text:'Si os buscan mucho, alguien puede poneros precio: os sigue de ciudad en ciudad y una noche entra por vuestra puerta. Se le para, se le paga o se le despista.'},
]);
