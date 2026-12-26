// Curated newest-first journal. Add a stable ID for each player-facing PR.
// Reuse the ID only for the same change; never copy raw commit messages.
export const PLAYER_RELEASE_JOURNAL=Object.freeze([
 {id:'wounded-crew-armory',kind:'fix',text:'Con alguien herido ya puedes cambiar de arma, comerciar y aceptar encargos antes de desplegar.'},
 {id:'squad-ammo-plain-words',kind:'improvement',text:'Al preparar la escuadra se ve el arma en cada ficha y cuánta munición lleva de verdad.'},
 {id:'fewer-how-to-tips',kind:'improvement',text:'Menos textos de instrucciones en la armería, el inventario y los contactos.'},
 {id:'nexo-catalog-shelf-refresh',kind:'new',text:'El Nexo amplía el catálogo de equipamiento y reorganiza las estanterías.'},
 {id:'inspection-bench-presentation',kind:'improvement',text:'El banco de consulta tiene una presentación visual más clara.'},
 {id:'inspection-back-navigation',kind:'fix',text:'Escape vuelve de la inspección al almacén sin cerrar toda la estancia.'},
 {id:'radio-station-scenario',kind:'new',text:'Nueva misión en la estación de radio, con un objetivo distinto.'},
 {id:'room-focus-peripheral-shade',kind:'improvement',text:'El encuadre automático de la sala suaviza el fondo para destacar la partida.'},
 {id:'rack-bench-quick-access',kind:'improvement',text:'Desde el bastidor puedes abrir el banco de inspección con un solo clic.'},
 {id:'broker-contact-orders',kind:'new',text:'Los contactos del Nexo ofrecen encargos, relaciones de confianza y oportunidades en el mercado.'},
 {id:'quiet-context-help',kind:'improvement',text:'Las instrucciones aparecen al pulsar «?» y los suministros se muestran en cajas.'},
 {id:'adaptive-room-camera',kind:'improvement',text:'En combate, la cámara encuadra automáticamente la habitación en escritorio.'},
]);
