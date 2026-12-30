import {isUnderworld} from './enemyProfiles.js';
import {jobSite} from './worldMap.js';
// What the town reads the next morning. Papers, people and events are made up.
export const LAST_NIGHT_KEY='tactical-shadowops.last-night.v1';
const PAPERS=Object.freeze({'Barcelona':'El Correo del Besòs','Valencia':'Diario de la Albufera','Marbella':'La Voz del Estrecho','Perpiñán':'Le Petit Catalan du Matin','Marsella':'La Gazette du Vieux-Port','Basilea':'Rheinblatt am Morgen','Luxemburgo':'Le Quotidien des Remparts','Nápoles':'Il Mattino del Porto Vecchio','Belgrado':'Savski Glasnik','Estambul':'Haliç Postası','Londres':'The Thames Evening Mail','Bangkok':'Chao Phraya Herald','Dubái':'Creek Morning News','Buenos Aires':'El Matutino del Riachuelo','Asunción':'La Tarde Guaraní'});
const PLACE=Object.freeze({'black-envelope':'unas oficinas','warehouse-v1':'un almacén','warehouse-expanded-v1':'un almacén','lab-v1':'un laboratorio','consulate-v1':'un consulado','hotel-v1':'un hotel','bank-v1':'un banco','docks-v1':'los muelles','biker-club-v1':'un club de moteros','biker-den-v1':'un local de moteros','mall-v1':'un centro comercial','barracks-v1':'un cuartel','villa-v1':'una villa','radio-station-v1':'una emisora','desert-town-v1':'un pueblo del desierto','mountain-fort-v1':'un fortín','sahel-mine-v1':'una mina'});
const pick=(list,n)=>list[Math.abs(n)%list.length];
const count=(n,one,many)=>n===1?'un '+one:(n<10?['cero','un','dos','tres','cuatro','cinco','seis','siete','ocho','nueve'][n]:String(n))+' '+many;
const start=text=>text.charAt(0).toUpperCase()+text.slice(1);
const whole=n=>Number.isSafeInteger(n)&&n>=0?Math.min(n,99):0;
const place=id=>PLACE[id]??'un edificio de las afueras';
export function lastNight(report,{scenario,job=null,run,police=false,witnesses=0}){
 if(!report||!Number.isSafeInteger(run)||run<1)return null;
 const failed=!report.success&&report.aborted&&!report.playerShots&&!report.shots&&!report.neutralized;if(failed)return null;
 return {version:1,run,scenario:String(scenario??''),job:job?.id??null,success:report.success===true,ghost:report.ghost===true,alarm:report.alarm===true,shots:whole(report.shots),down:whole(report.neutralized),police:police===true,odd:!!job?.odd,...(whole(witnesses)?{witnesses:whole(witnesses)}:{})};
}
export function readLastNight(store,settled){
 try{const v=JSON.parse(store?.getItem(LAST_NIGHT_KEY)??'null');return v?.version===1&&v.run===settled&&typeof v.scenario==='string'?v:null;}catch{return null;}
}
export function keepLastNight(store,night){try{if(night)store?.setItem(LAST_NIGHT_KEY,JSON.stringify(night));return !!night;}catch{return false;}}
// The paper is thrown away once read; what the street saw is not.
export function foldPaper(store,settled){const night=readLastNight(store,settled);return night?keepLastNight(store,{...night,read:true}):false;}
export function pressStory(night,job=null){
 if(!night)return null;
 const city=jobSite(job)?.city??'Barcelona',where=place(night.scenario),n=night.run,down=whole(night.down),shots=whole(night.shots);
 const hurt=down?start(count(down,'hombre','hombres'))+(down===1?' acabó en el hospital':' acabaron en el hospital'):'No hubo heridos';
 let kind,headline,lead,quote;
 if(night.success&&night.ghost){kind='ghost';headline=pick(['Nadie vio nada','Se lo llevaron y dejaron la luz apagada','La policía no se explica qué ha pasado'],n);lead='Alguien entró anoche en '+where+' y salió sin forzar una puerta ni despertar a nadie. Falta un expediente. O eso creen.';quote=pick(['«Yo estaba allí toda la noche.» El vigilante, dos veces.','«Si me dicen que ha sido un fantasma, lo firmo.» Un agente.'],n);}
 else if(night.police){kind='police';headline=pick(['Tiros con la policía en plena calle','Una noche de sirenas'],n);lead='Un asalto a '+where+' terminó a balazos con las patrullas que acudieron al aviso. '+hurt+'. '+(night.success?'Los autores escaparon en una furgoneta vieja.':'Los autores se marcharon con las manos vacías.');quote='«Conducían fatal, pero conducían.» Un vecino.';}
 else if(!night.success){kind='failed';headline=pick(['Asalto chapucero en '+where,'Entraron, se liaron y se fueron'],n);lead='Los ladrones huyeron de '+where+' sin llevarse nada. '+(down?hurt+'.':'Nadie sabe muy bien qué buscaban.');quote='«Se dejaron hasta la linterna.» El encargado.';}
 else if(night.alarm||shots>=8||down>=4){kind='loud';headline=pick(['Batalla campal en '+where,'«Parecía Año Nuevo»','Tiroteo de madrugada'],n);lead='Los vecinos llamaron por decenas. '+hurt+(shots?' y se recogieron casquillos por todas partes':'')+'. El dueño asegura que allí no guardaba nada de valor.';quote=pick(['«Primero uno, luego muchos.» Una vecina.','«Mi perro no ha salido de debajo de la cama.» Un vecino.'],n);}
 else{kind='quiet';headline=pick(['Extraño robo en '+where,'Un golpe rápido y pocas ganas de hablar'],n);lead='Alguien se llevó anoche unos papeles de '+where+'. '+hurt+', pero nadie recuerda ninguna cara.';quote='«Iban con prisa. Educados, eso sí.» Un testigo.';}
 return {kind,city,paper:PAPERS[city]??'El Matinal',headline,lead,quote,scenario:night.scenario,brief:pick(['Se vende furgoneta. Pocos kilómetros confesados.','Perdido gato gris. Responde a «Inspector».','Sorteo: el gordo cae otra vez en otro sitio.','Tiempo: lluvia. Mañana, más.','Compro relojes. No pregunto.'],n)};
}

// Street people who were left standing after a fight: they saw the faces.
export const streetWitnesses=guards=>(guards??[]).filter(g=>g?.hp>0&&!g.outside&&!g.surrendered&&isUnderworld(g.profile?.id)&&(g.engaged||g.mode==='combat'||g.fled)).length;
// They talk. The next crew on the street has heard who was there.
export function witnessBark(night,profileId,mode){
 if(!whole(night?.witnesses)||mode!=='combat'||!isUnderworld(profileId))return null;
 const spot=/^un (almacén|local de moteros|club de moteros|hotel)$/.exec(PLACE[night.scenario]??'')?.[1]??(night.scenario==='docks-v1'?'muelle':null);
 return pick(['¡Son los de anoche!',spot?'¡Son los del '+spot+'!':'¡Son ellos, los de anoche!','¡A esos ya los conocemos!'],night.run);
}
