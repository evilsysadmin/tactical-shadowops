// Curated newest-first journal. Add a stable ID for each player-facing PR.
// Reuse the ID only for the same change; never copy raw commit messages.
export const PLAYER_RELEASE_JOURNAL=Object.freeze([
 {id:'main-menu-saves',kind:'new',text:'El menú principal permite continuar, guardar y cargar tres ranuras locales, empezar otra partida y ajustar el sonido. El clic derecho queda reservado al juego.'},
 {id:'parts-on-the-gun',kind:'improvement',text:'El silenciador y la mira se ven puestos en el dibujo del arma.'},
 {id:'fit-parts',kind:'improvement',text:'Cada arma enseña sus huecos: cañón, mira y cargador. Pulsa uno en el despliegue, la ficha o el almacén y monta la pieza. Caben las tres a la vez.'},
 {id:'fair-press',kind:'improvement',text:'El periódico ya no manda al hospital a quien solo dormisteis o se rindió, ni llama tiroteo a una alarma.'},
 {id:'awake-on-the-floor',kind:'improvement',text:'Quien se rinde sigue despierto. Si nadie le vigila se levanta, y para arrastrarlo antes hay que dejarlo inconsciente.'},
 {id:'floor-reach',kind:'improvement',text:'El suelo muestra hasta dónde llega cada operativo: en verde aún le quedan AP para disparar; en ámbar, no.'},
 {id:'betran-board',kind:'new',text:'Betran, un mosso sin cara, os atiende por un foro privado. Y si la liáis por España, se conecta Quiroga, guardia civil.'},
 {id:'linked-cases',kind:'new',text:'Muchos golpes en la misma ciudad llaman la atención. Y si la liáis en dos ciudades de un mismo país, la policía ata cabos.'},
 {id:'practice-doubles',kind:'improvement',text:'Las aptitudes solo suben con XP. Lo que habéis practicado en el último encargo lleva un + y sube el doble.'},
 {id:'one-paper-a-day',kind:'improvement',text:'Varios golpes el mismo día salen en el mismo periódico. El más sonado, en portada.'},
 {id:'they-go-round',kind:'new',text:'Quien viene sin pistola ya no corre hacia la vuestra: os rodea, espera en la esquina y os busca la espalda.'},
 {id:'gangs-without-guns',kind:'improvement',text:'Los pandilleros vienen con navajas, bates, puños americanos o cuchillos que lanzan. La pipa la lleva el jefe.'},
]);
