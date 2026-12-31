// Curated newest-first journal. Add a stable ID for each player-facing PR.
// Reuse the ID only for the same change; never copy raw commit messages.
export const PLAYER_RELEASE_JOURNAL=Object.freeze([
 {id:'accessory-handling',kind:'improvement',text:'Los silenciadores y ópticas conservan el daño base. El equipo añade una penalización de manejo y la munición subsónica mantiene su propio efecto.'},
 {id:'broker-bbs-orders',kind:'new',text:'El portátil BBS permite pedir material a brokers de confianza. Tras el siguiente golpe responden OK o KO. Las compras y ventas se hacen en persona.'},
 {id:'temporary-specialist',kind:'new',text:'Reservad un especialista para un único golpe por la mitad de su tarifa de fichaje. Ocupa una plaza y se marcha al liquidar el encargo.'},
 {id:'rescue-civilian-motion',kind:'improvement',text:'Los civiles que debéis rescatar tienen sprite propio con marcha en ocho direcciones, postura de espera y nombre visible cuando están a la vista.'},
 {id:'security-dog',kind:'new',text:'El aparcamiento tiene un perro de vigilancia que reconoce intrusos por el olfato, ladra y corre hacia ellos. Las puertas cerradas lo frenan.'},
 {id:'varied-sites',kind:'new',text:'Dos nuevos golpes: defendéis un transmisor entre vagones de mercancías y rescatáis a un testigo en un aparcamiento con vehículos y columnas.'},
 {id:'infiltration-plan',kind:'new',text:'Antes de desplegar podéis escoger las posiciones de entrada, la postura y un primer destino de cada operativo en el plano.'},
 {id:'route-watch',kind:'improvement',text:'La previsión de movimiento marca en ámbar los tramos de ruta que ven los rivales y cámaras observados. La protección cuenta el alcance de cada arma.'},
 {id:'gang-pressure',kind:'improvement',text:'Las bandas organizadas mezclan hierro barato y armas blancas, y cuentan con uno o dos rivales extra para buscaros por los costados.'},
 {id:'measured-xp',kind:'improvement',text:'La experiencia por misión es más contenida; neutralizaciones y hackeos tienen un límite de XP por operativo.'},
 {id:'dock-ledger',kind:'new',text:'El manifiesto del muelle enfrenta a dos clientes. Vuestra entrega abre un encargo propio y puede costaros los favores del rival.'},
 {id:'valuable-stock',kind:'new',text:'El almacén muestra móviles, relojes, tarjetas y hojas recuperadas, incluidos compradores y precio. Las navajas de sobra se venden por 5 €, otras hojas por 10 €.'},
]);
