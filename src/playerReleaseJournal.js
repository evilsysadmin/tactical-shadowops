// Curated newest-first journal. Add a stable ID for each player-facing PR.
// Reuse the ID only for the same change; never copy raw commit messages.
export const PLAYER_RELEASE_JOURNAL=Object.freeze([
 {id:'turn-news',kind:'improvement',text:'Al recuperar el turno, la barra cuenta lo que ha pasado mientras tanto en vez de repetir a quién le toca.'},
 {id:'helped-up',kind:'new',text:'Un rival noqueado puede despertar si un compañero lo encuentra. Escóndelo, o quítale el arma antes de irte.'},
 {id:'loot-rises',kind:'improvement',text:'Al registrar a alguien, lo que le quitas sube del cuerpo línea a línea: arma, tarjeta, botiquín, balas o dinero.'},
 {id:'wild-aim',kind:'improvement',text:'Los matones, moteros y milicianos sin instrucción disparan a bulto desde lejos. De cerca, y sus mejores tiradores, siguen siendo peligrosos.'},
 {id:'words-apart',kind:'fix',text:'En pleno tiroteo, el daño, las penalizaciones y lo que dice cada uno ya no se pisan: se colocan para poder leerse.'},
 {id:'wall-tops',kind:'improvement',text:'Los muros vistos desde arriba toman el color de cada sitio: madera en la villa, tierra en la mina, caoba en el hotel.'},
 {id:'briefing-fits',kind:'fix',text:'En la ficha del encargo, con gente contratada, los dos operativos vuelven a verse enteros sin tener que bajar.'},
 {id:'puntuales-showdown',kind:'new',text:'Los Puntuales se cansan de dejar notas: quien ya se los haya cruzado y tenga nombre recibirá una cita. Una noche, los dos.'},
 {id:'fame-costs',kind:'improvement',text:'La fama cuesta: en los encargos caros la escuadra se lleva su parte y el sobre del mes incluye tapadera y silencio.'},
 {id:'rivals-notice',kind:'new',text:'Si registráis un mueble, el que pase lo verá revuelto. Por 1 AP más se deja como estaba. Y ahora dicen qué han visto.'},
 {id:'takedown-seen',kind:'improvement',text:'Los derribos y las peleas a golpes se ven: embestida, golpe y caída, con la cámara acercándose un instante.'},
 {id:'wall-materials',kind:'improvement',text:'Cada sitio tiene sus paredes y sus puertas: estuco, mármol, ladrillo, adobe, chapa… y madera donde vive gente.'},
]);
