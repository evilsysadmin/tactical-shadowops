// Guard barks: a short line over a guard whenever its alert state changes, so
// players can read what each guard is doing. Pure: the renderer draws them.
export const BARKS=Object.freeze({
 suspect:['¿Eh?','¿Quién anda ahí?','He visto algo…','¿Hay alguien?'],
 investigate:['¿Qué ha sido eso?','Voy a echar un vistazo.','Reviso la zona.','Algo no cuadra.'],
 combat:['¡Contacto!','¡Alto ahí!','¡Intrusos!','¡Fuego!'],
 calm:['Nada. Falsa alarma.','Habrá sido el viento.','Todo despejado.','Vuelvo a la ronda.']
});
export const BARK_SECONDS=2.2;
export function barkFor(prev,mode,seed=0){
 if(prev===mode||mode==='down'||prev==null)return null;
 const kind=mode==='combat'?'combat':mode==='suspect'?(prev==='combat'?null:'suspect'):mode==='investigate'?(prev==='patrol'?'investigate':null):mode==='patrol'&&(prev==='investigate'||prev==='suspect')?'calm':null;
 if(!kind)return null;
 const lines=BARKS[kind];return lines[Math.abs(Math.floor(seed))%lines.length];
}
