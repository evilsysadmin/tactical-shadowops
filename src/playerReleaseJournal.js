// Curated newest-first journal. Add a stable ID for each player-facing PR.
// Reuse the ID only for the same change; never copy raw commit messages.
export const PLAYER_RELEASE_JOURNAL=Object.freeze([
 {id:'dossier-faces',kind:'improvement',text:'En la ficha y al repartir equipo, cada mercenario es por fin la misma persona que en su retrato.'},
 {id:'hideout-titles',kind:'improvement',text:'La guarida estrena cabecera: el dinero y la reputación de un vistazo, y el cliente que os busca da la cara sin tapar nada.'},
 {id:'loading-emblem',kind:'improvement',text:'El almacén y el mercado esperan a tener sus dibujos: verás el emblema unos segundos en vez de dibujos provisionales.'},
 {id:'title-only-back',kind:'fix',text:'La portada solo sale al volver al juego tras cerrar el navegador, caducar la sesión o un buen rato fuera. Al recargar, sigues donde estabas.'},
 {id:'sight-range',kind:'new',text:'Se dispara hasta donde alcanza la vista. Pasado el alcance óptimo, cada 2 casillas restan un 10 % de daño y 7 de acierto. Los perdigones caen mucho antes.'},
 {id:'chata-note',kind:'fix',text:'El encargo de La Chata cabe entero en pantalla, con su botón a la vista.'},
 {id:'rivals-use-cover',kind:'new',text:'Los veteranos corren a cubrirse. Cada novato es distinto: unos se cubren, otros se bloquean y otros salen corriendo.'},
 {id:'civilian-pockets',kind:'new',text:'Hay civiles en más escenarios y llevan dinero: redúcelos y regístralos. Lo que saques, es tuyo.'},
 {id:'any-calibre-loot',kind:'improvement',text:'Ya puedes llevarte la munición de cualquier calibre, aunque no sea la del arma que empuñas.'},
 {id:'notice-in-field',kind:'fix',text:'El aviso de versión nueva también se ve en plena misión, como una etiqueta pequeña en la esquina.'},
 {id:'fallen-size',kind:'fix',text:'Los caídos ya no parecen gigantes: tienen el tamaño de los que siguen en pie.'},
 {id:'squad-repainted',kind:'improvement',text:'Vega, Echo y los seis mercenarios, repintados: ropa con pliegues, caras y botas de verdad al correr, agacharse, apuntar y disparar.'},
]);
