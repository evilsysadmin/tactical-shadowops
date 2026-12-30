import {jobSite} from './worldMap.js';
import {HOME_ZONE,ZONES,localTime} from './travel.js';
// The van stops, somebody has the last word, and the night begins. And at the
// end it leaves in a hurry. Both are short and any key or click ends them.
export const SCENE_KEY='tactical-shadowops.van-scenes.v1';
const PLACES=Object.freeze({
 'warehouse-v1':'warehouse','warehouse-expanded-v1':'warehouse','biker-club-v1':'warehouse','biker-den-v1':'warehouse','docks-v1':'docks',
 'villa-v1':'country','radio-station-v1':'country','mountain-fort-v1':'desert','desert-town-v1':'desert','sahel-mine-v1':'desert','barracks-v1':'lab','lab-v1':'lab'
});
export const arrivalPlace=id=>Object.hasOwn(PLACES,id)?PLACES[id]:/^(facility|datacenter|lab)/.test(id??'')?'lab':/^warehouse/.test(id??'')?'warehouse':'city';
const LINES=Object.freeze({
 Rook:['Entráis, lo cogéis y salís. Yo no os conozco de nada.','Si os paran, la furgoneta es robada. Bueno, es que es robada.','Tenéis hasta que el vigilante se acabe el bocadillo.'],
 Iris:['Con cuidado, por favor. Mañana aquí tiene que parecer un día normal.','Nadie tiene por qué despertarse.','Lo que veáis ahí dentro, no lo habéis visto.'],
 Cipher:['No toquéis nada que no sea lo mío.','Os oigo bien. A partir de aquí, no me habléis.','Lo que busco no pesa. Lo que hay alrededor, sí.'],
 Ferran:['La calle estará tranquila un rato. No preguntéis por qué.','Si alguno se pone nervioso, que no seáis vosotros.','Yo no he estado aquí. Vosotros tampoco.'],
 Mantis:['Objetivo a la vista. El resto es cosa vuestra.','Se paga el resultado. El ruido lo ponéis vosotros.','Dentro no hay nadie que nos importe.']
});
const OWN=['Echo: «¿Motor en marcha?» Vega: «Motor en marcha.»','Vega: «Diez minutos.» Echo: «Siempre dices diez minutos.»','Echo: «Huele a que va a llover.» Vega: «Está lloviendo.»'];
const AWAY=Object.freeze({
 clean:['«Conduce despacio. No ha pasado nada.»','«¿Has cerrado la puerta?» «Con llave y todo.»'],
 loud:['«¡Dale, dale, dale!»','«Eso se ha oído desde Francia.»'],
 hurt:['«Aprieta ahí. No te duermas.»','«Te dije que a la izquierda.» «Mi izquierda.»']
});
const pick=(list,n)=>list[Math.abs(Math.trunc(n)||0)%list.length];
export function arrivalScene(job,scenario,run,now=new Date()){
 const city=jobSite(job)?.label??jobSite(job)?.city??null,zone=ZONES[jobSite(job)?.city]??HOME_ZONE;
 const lines=job&&Object.hasOwn(LINES,job.client)?LINES[job.client]:null;
 return {art:arrivalPlace(scenario),place:city,time:localTime(zone,now),speaker:lines?job.client:null,line:lines?pick(lines,run):pick(OWN,run)};
}
export function getawayScene(report,scenario,run){
 if(!report?.success)return null;
 const mood=report.health<140?'hurt':report.ghost||report.clean?'clean':'loud';
 return {art:arrivalPlace(scenario)==='desert'?'leave-desert':'leave',place:null,time:null,speaker:null,line:pick(AWAY[mood],run),mood};
}
export function scenesOff(store){try{return store?.getItem(SCENE_KEY)==='off';}catch{return false;}}
