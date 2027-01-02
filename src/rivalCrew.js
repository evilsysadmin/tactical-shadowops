// The other people. Jobs nobody hurries to are done by somebody, and it is
// always the same two: Los Puntuales. They write to gloat, they remember, and
// once they have a taste for the crew's work one of them may be inside already,
// in a borrowed uniform, the night the crew does hurry. Nothing here is stored:
// it all follows from the jobs that went and from how the meetings ended.
import {turncoats} from './loyalty.js';
import {rushLeft} from './rushJobs.js';
export const RIVALS=Object.freeze({name:'Los Puntuales',ids:Object.freeze(['mirlo','salitre']),chance:55});
const SIGN=Object.freeze({mirlo:'mirlo',salitre:'salitre'});
const mix=text=>{let h=2166136261;for(const ch of text)h=Math.imul(h^ch.charCodeAt(0),16777619);h=Math.imul(h^(h>>>15),0x5bd1e995);return (h^(h>>>13))>>>0;};
const faces=record=>record?.mercenary?.faces??{},dead=(record,id)=>faces(record)[id]?.end==='dead';
// One night they stop leaving notes and name a place. It happens once: whoever
// loses it stops getting up early for other people's work.
export const DUEL=Object.freeze({id:'rook-on-time',from:45});
export const duelWon=record=>record?.mercenary?.closed?.[DUEL.id]?.success===true;
const alive=record=>RIVALS.ids.filter(id=>!dead(record,id));
export const rivalsLeft=record=>duelWon(record)?[]:alive(record);
// They only bother with people they have looked in the eye, and who count.
export const duelReady=record=>!duelWon(record)&&alive(record).length>0&&(record?.mercenary?.reputation??0)>=DUEL.from&&RIVALS.ids.some(id=>faces(record)[id]);
// Everybody they can bring, which may include somebody who used to eat here.
export const duelTonight=(record,job)=>job?.id!==DUEL.id?[]:[...alive(record),...turncoats(record).slice(0,1).map(t=>'ex-'+String(t.id).replace(/^merc-/,''))];
// The crew only knows of them once they have been beaten to something.
export const rivalsKnown=record=>!!(record?.rush?.gone?.length||turncoats(record).length||RIVALS.ids.some(id=>faces(record)[id]));
export const whoElse=record=>rivalsKnown(record)&&rivalsLeft(record).length?RIVALS.name:'otra gente';
// One of them, if tonight's job is one they wanted as well.
export function rivalTonight(record,job,run){
 if(!job||rushLeft(record,job.id)===null||!record?.rush?.gone?.length)return null;
 const left=rivalsLeft(record).filter(id=>!(faces(record)[id]&&run-faces(record)[id].run<2)),roll=mix('puntuales|'+run+'|'+job.id);
 return left.length&&roll%100<RIVALS.chance?left[(roll>>>8)%left.length]:null;
}
const TOOK=Object.freeze({
 mirlo:['«{t}». Ya está hecho. De nada.','Hemos pasado por «{t}». La puerta la hemos dejado cerrada, que somos gente educada.','¿«{t}» era vuestro? No ponía nombre.','Lo de «{t}» ha sido un paseo. Os habría gustado.'],
 salitre:['{t}: hecho, cobrado y cenado.','El cliente de «{t}» pregunta por vosotros. Le hemos dicho que estabais durmiendo.','«{t}». Cuarenta minutos, contando el aparcamiento.','Otra vez tarde. «{t}» ya no está.']
});
const MET=Object.freeze({
 mirlo:{up:'Casi os tengo. Os movéis bien para ser tan impuntuales.',down:'Me duele hasta el alias. Esta me la apunto.'},
 salitre:{up:'Os vi. Me visteis. Dejémoslo en empate.',down:'Despertar en el suelo de un trabajo ajeno. Qué vergüenza. Qué frío.'}
});
const ALONE=Object.freeze({mirlo:'Salitre no va a volver a escribir. No tengo nada gracioso que decir.',salitre:'Mirlo ya no contesta. Ahora el que madruga soy yo.'});
// What they have written, oldest first. Each line stands for something that
// really happened, so the thread can be read again and never changes.
export function rivalMessages(record,titleOf=()=>null){
 const out=[],left=alive(record),last=Math.max(0,...RIVALS.ids.map(id=>faces(record)[id]?.run??0));
 for(const g of record?.rush?.gone??[]){
  const title=titleOf(g.id),roll=mix(g.id+'|'+g.run),from=RIVALS.ids[roll%2];if(!title||faces(record)[from]?.end==='dead'&&faces(record)[from].run<=g.run)continue;
  out.push({from:SIGN[from],run:g.run,text:TOOK[from][(roll>>>4)%TOOK[from].length].replace('{t}',title)});
 }
 for(const id of RIVALS.ids){
  const met=faces(record)[id];if(!met)continue;
  if(MET[id][met.end])out.push({from:SIGN[id],run:met.run+.5,text:MET[id][met.end]});
  else if(met.end==='dead'&&left.length===1)out.push({from:SIGN[left[0]],run:met.run+.5,text:ALONE[left[0]]});
 }
 for(const t of turncoats(record))if(left.length)out.push({from:SIGN[left[0]],run:t.run,text:t.name+' ya está con nosotros. Dice que aquí se cobra a su hora. Le hemos puesto silla.'});
 if(duelReady(record))out.push({from:SIGN[left[0]],run:last+.7,text:left.length>1?'Nos cansa llegar siempre los primeros y que no haya nadie a quien contárselo. Rook tiene la dirección. Sed puntuales.':'Esto se arregla en persona. Rook tiene la dirección. Sed puntuales.'});
 if(duelWon(record)&&left.length)out.push({from:SIGN[left[0]],run:record.mercenary.closed[DUEL.id].run+.6,text:'De acuerdo. El despertador, para vosotros. Nosotros vamos a dormir hasta las once.'});
 return out.sort((a,b)=>a.run-b.run);
}
