// Curated newest-first journal. Add a stable ID for each player-facing PR.
// Reuse the ID only for the same change; never copy raw commit messages.
export const PLAYER_RELEASE_JOURNAL=Object.freeze([
 {id:'rival-faces',kind:'new',text:'Al registrar un cuerpo ves al rival de cuerpo entero, con la misma ropa que llevaba en el mapa.'},
 {id:'hang-spare',kind:'improvement',text:'Cada arma del cajón del almacén lleva a la vista «Colgar en el bastidor». Si hay un hueco libre, va directa.'},
 {id:'lighter-start',kind:'improvement',text:'La guarida carga bastante menos la primera vez: los dibujos del mapa esperan a que prepares un encargo.'},
 {id:'field-kit',kind:'new',text:'Inventario de campo rehecho: tu operativo de cuerpo entero, sus armas, mochila, chaleco y bolsillos, y a la vista la tarjeta de acceso y las balas apartadas.'},
 {id:'kick-reach',kind:'improvement',text:'Potencia a cambio de coz: dentro de cada clase, el arma que más cocea alcanza más lejos; las mansas son para distancias cortas.'},
 {id:'shotgun-pace',kind:'improvement',text:'Las escopetas revientan a bocajarro, pero cada cartucho cuesta 3 AP: dos disparos por turno, no tres.'},
 {id:'closed-cases',kind:'improvement',text:'En la mesa de encargos, los casos cerrados se guardan en una caja de cartón. Ábrela para repasarlos.'},
 {id:'more-obstacles',kind:'new',text:'Más sitios donde cubrirse y más variados: bidones, sacos terreros, palés, neumáticos, sofás, billares, motos, generadores…'},
 {id:'dossier-faces',kind:'improvement',text:'En la ficha y al repartir equipo, cada mercenario es por fin la misma persona que en su retrato.'},
 {id:'hideout-titles',kind:'improvement',text:'La guarida estrena cabecera: el dinero y la reputación de un vistazo, y el cliente que os busca da la cara sin tapar nada.'},
 {id:'loading-emblem',kind:'improvement',text:'El almacén y el mercado esperan a tener sus dibujos: verás el emblema unos segundos en vez de dibujos provisionales.'},
 {id:'title-only-back',kind:'fix',text:'La portada solo sale al volver al juego tras cerrar el navegador, caducar la sesión o un buen rato fuera. Al recargar, sigues donde estabas.'},
]);
