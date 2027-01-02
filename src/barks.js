// Guard barks: a short line over a guard whenever its alert state changes, so
// players can read what each guard is doing. Pure: the renderer draws them.
export const BARKS=Object.freeze({
 suspect:['¿Eh?','¿Quién anda ahí?','He visto algo…','¿Hay alguien?'],
 investigate:['¿Qué ha sido eso?','Voy a echar un vistazo.','Reviso la zona.','Algo no cuadra.'],
 combat:['¡Contacto!','¡Alto ahí!','¡Intrusos!','¡Fuego!'],
 halt:['¡Alto! ¡Quieto ahí!','¡Alto! ¡Manos arriba!','¡Alto! ¡Ni un paso más!','¡Alto! ¡Seguridad!'],
 calm:['Nada. Falsa alarma.','Habrá sido el viento.','Todo despejado.','Vuelvo a la ronda.']
});
// Underworld crews talk like a gang, not a security detail.
export const STREET_BARKS=Object.freeze({
 suspect:['¿Eh? ¿Quién va?','¿Hay alguien ahí?','Me ha parecido oír algo…','Como sea un gato…'],
 investigate:['¿Qué ha sido eso?','Voy a ver qué pasa.','Esto me da mala espina.','Como sea la pasma…'],
 combat:['¡Nos han encontrado!','¡A por ellos!','¡Dispara, dispara!','¡Que no salgan de aquí!'],
 halt:['¡Eh, tú! ¡Quieto!','¡Alto ahí, colega!','¡Ni te muevas!','¡Quieto o te frío!'],
 calm:['Nada, serán ratas.','Estoy viendo fantasmas.','Bah, aquí no hay nadie.','Vuelvo a lo mío.']
});
export const POLICE_BARKS=Object.freeze({
 suspect:['¿Quién hay ahí?','Ahí se mueve algo.','Atento a la derecha…','He visto a alguien.'],
 investigate:['Avanzamos.','Central, estamos dentro.','Registrad las salas.','Cubridme.'],
 combat:['¡Policía! ¡Al suelo!','¡Tirad las armas!','¡Disparos, disparos!','¡Pedid refuerzos!'],
 halt:['¡Policía! ¡Alto!','¡Las manos donde las vea!','¡Al suelo, ahora!','¡Alto o disparo!'],
 calm:['Aquí no hay nadie.','Sala despejada.','Seguimos.','Central, sin novedad.']
});
// Bystanders are never a threat, and sound like it.
export const CIVILIAN_BARKS=Object.freeze({
 scared:['¡Ay, madre!','¿Quiénes sois?','¡No me hagáis nada!','Yo no he visto nada…'],
 fleeing:['¡Socorro!','¡Seguridad!','¡Ayuda, están dentro!','¡Que alguien llame!']
});
export function civilianBark(prev,mode,seed=0){
 const lines=prev!=null&&prev!==mode&&Object.hasOwn(CIVILIAN_BARKS,mode)?CIVILIAN_BARKS[mode]:null;
 return lines?lines[Math.abs(Math.floor(seed))%lines.length]:null;
}
import {isUnderworld} from './enemyProfiles.js';
// What exactly caught his eye.
export const SEEN_BARKS=Object.freeze({
 door:['Esa puerta estaba cerrada.','¿Quién ha dejado esto abierto?','Yo cerré esa puerta.'],
 drawer:['Aquí han estado rebuscando.','¿Quién ha tocado esto?','Esto no estaba así.'],
 safe:['¡Han reventado la caja!','¡Nos han robado!','La caja… ¡hay alguien dentro!'],
 smoke:['¿Y ese humo?','¿Se está quemando algo?','Eso no es niebla.'],
 body:['¡Eh! ¡Hombre caído!','¡Le han dado!','¡Despierta! Mierda…'],
 camera:['Se han cargado la cámara.','Esa cámara no se ha roto sola.','Cámara rota. Mal asunto.']
});
export const BARK_SECONDS=2.2;
// A guard giving the halt says so instead of a firing line.
export function barkFor(prev,mode,seed=0,profileId=null,{halt=false,why=null}={}){
 if(prev===mode||mode==='down'||prev==null)return null;
 const kind=mode==='combat'?(halt?'halt':'combat'):mode==='suspect'?(prev==='combat'?null:'suspect'):mode==='investigate'?(prev==='patrol'?'investigate':null):mode==='patrol'&&(prev==='investigate'||prev==='suspect')?'calm':null;
 if(!kind)return null;
 const seen=kind==='investigate'&&Object.hasOwn(SEEN_BARKS,why??'')?SEEN_BARKS[why]:null;if(seen)return seen[Math.abs(Math.floor(seed))%seen.length];
 const lines=(profileId==='police'?POLICE_BARKS:isUnderworld(profileId)?STREET_BARKS:BARKS)[kind];return lines[Math.abs(Math.floor(seed))%lines.length];
}
