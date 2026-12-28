// Curated newest-first journal. Add a stable ID for each player-facing PR.
// Reuse the ID only for the same change; never copy raw commit messages.
export const PLAYER_RELEASE_JOURNAL=Object.freeze([
 {id:'crew-motion',kind:'improvement',text:'Vega y Echo corren, se agachan, apuntan, disparan y encajan los tiros con dibujos nuevos, y llevan el arma en la mano.'},
 {id:'more-long-guns',kind:'new',text:'Siete armas más: M4A1, G36C, SKS, vz. 58, SPAS-12, CPW y HK UCP. Ya hay al menos tres opciones para cada calibre.'},
 {id:'more-handguns',kind:'new',text:'Diez armas más: revólveres Smith & Wesson y Colt, PPK, Stechkin, CZ, PPSh-41 y otras. Hay al menos tres por cada calibre de pistola.'},
 {id:'range-dummies',kind:'improvement',text:'La guía de calibres enseña el daño en maniquíes de tiro y solo las armas de tu inventario que usan ese calibre.'},
 {id:'crate-boards',kind:'improvement',text:'Al sacar un arma del cajón de reserva queda sobre la madera, con sus notas a tiza, también si aún está sin analizar.'},
 {id:'cover-side',kind:'fix',text:'Al cubrirte tras una caja o un mueble, el lado que señalas es el lado donde te pones, aunque haya otra caja pegada.'},
 {id:'open-magazines',kind:'improvement',text:'Antes de desplegar ves cada cargador abierto con sus balas: toca una para sacarla o una caja para llenarlo. El encargo es ahora una nota del cliente.'},
 {id:'rivals-in-cover',kind:'improvement',text:'Los rivales se agachan de verdad cuando algo los cubre o les clavas en su sitio, y quien se rinde o se esconde se queda de rodillas.'},
 {id:'proud-crew',kind:'improvement',text:'Al preparar la carga cada operativo posa de pie y de frente, y al pasar por un arma ves toda su ficha comparada con la que lleva.'},
 {id:'spare-magazines',kind:'new',text:'Los cargadores de repuesto son ahora objetos: cómpralos a los brokers, sácalos de armas repetidas y cuelga en cada operativo los que quieras.'},
 {id:'weapon-sketch',kind:'improvement',text:'Inspeccionar un arma enseña ahora una nota de taller: el arma en el centro y, a mano alrededor, cómo está, cuánto pega y hasta dónde llega.'},
 {id:'hideout-gear',kind:'improvement',text:'Las estadísticas, las operaciones libres y el progreso local pasan del pie de la guarida a un engranaje.'},
]);
