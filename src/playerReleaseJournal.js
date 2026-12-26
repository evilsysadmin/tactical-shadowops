// Curated newest-first journal. Add a stable ID for each player-facing PR.
// Reuse the ID only for the same change; never copy raw commit messages.
export const PLAYER_RELEASE_JOURNAL=Object.freeze([
 {id:'adaptive-room-camera',kind:'improvement',text:'En combate, la cámara encuadra automáticamente la habitación en escritorio.'},
 {id:'reserve-room-fit',kind:'fix',text:'El almacén se adapta a la ventana y deja más espacio a su contenido.'},
 {id:'reserve-crate-overlay',kind:'improvement',text:'El almacén de reserva se abre sobre la estancia y recupera las imágenes que no cargan.'},
 {id:'squad-equipment-protection',kind:'new',text:'La escuadra dispone de equipamiento de protección que se puede gestionar en la guarida.'},
]);
