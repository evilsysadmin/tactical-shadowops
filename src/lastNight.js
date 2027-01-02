import {nightSky} from './localSky.js';
import {wordsOf} from './weather.js';
import {isUnderworld} from './enemyProfiles.js';
import {jobSite} from './worldMap.js';
import {linkedTowns} from './linkedCases.js';
import {ferranPrint} from './ferran.js';
import {longShots} from './heat.js';
import {dullNews,obituary,wreck} from './errands.js';
import {faceById} from './oldFaces.js';
import {forceOf} from './policeForce.js';
// What the town reads the next morning. Papers, people and events are made up.
export const LAST_NIGHT_KEY='tactical-shadowops.last-night.v1';
const PAPERS=Object.freeze({'Barcelona':'El Correo del Besòs','Valencia':'Diario de la Albufera','Marbella':'La Voz del Estrecho','Perpiñán':'Le Petit Catalan du Matin','Marsella':'La Gazette du Vieux-Port','Basilea':'Rheinblatt am Morgen','Luxemburgo':'Le Quotidien des Remparts','Nápoles':'Il Mattino del Porto Vecchio','Belgrado':'Savski Glasnik','Estambul':'Haliç Postası','Londres':'The Thames Evening Mail','Bangkok':'Chao Phraya Herald','Dubái':'Creek Morning News','Buenos Aires':'El Matutino del Riachuelo','Asunción':'La Tarde Guaraní'});
const PLACE=Object.freeze({'black-envelope':'unas oficinas','warehouse-v1':'un almacén','warehouse-expanded-v1':'un almacén','lab-v1':'un laboratorio','consulate-v1':'un consulado','hotel-v1':'un hotel','bank-v1':'un banco','docks-v1':'los muelles','night-train-v1':'un tren nocturno','smugglers-cove-v1':'una cala','mountain-pass-v1':'un paso de montaña','coast-road-v1':'la carretera de la costa','biker-club-v1':'un club de moteros','biker-den-v1':'un local de moteros','mall-v1':'un centro comercial','barracks-v1':'un cuartel','villa-v1':'una villa','radio-station-v1':'una emisora','desert-town-v1':'un pueblo del desierto','mountain-fort-v1':'un fortín','sahel-mine-v1':'una mina','garage-v1':'un aparcamiento','rail-yard-v1':'un patio de trenes'});
const PLANS=Object.freeze(['sabotage','breakout','hunt','errand']);
const DAY=/^\d{4}-\d\d-\d\d$/,HOUR=/^([01]\d|2[0-3]):[0-5]\d$/;
export const clockTime=d=>String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
export const today=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
// The presses stop at six. Whatever happens after that is tomorrow's news.
export const PRESS_CLOSES=6;
export const pressDay=(d=new Date())=>{const n=new Date(d);if(n.getHours()>=PRESS_CLOSES)n.setDate(n.getDate()+1);return today(n);};
const pick=(list,n)=>list[Math.abs(n)%list.length];
const count=(n,one,many)=>n===1?'un '+one:(n<10?['cero','un','dos','tres','cuatro','cinco','seis','siete','ocho','nueve'][n]:String(n))+' '+many;
const start=text=>text.charAt(0).toUpperCase()+text.slice(1);
const whole=n=>Number.isSafeInteger(n)&&n>=0?Math.min(n,99):0;
const place=id=>PLACE[id]??'un edificio de las afueras';
// Who needed a doctor, and who only woke up on the floor: knocked out or told
// to lie down. Papers from before kept one figure; with no shots it was these.
function casualties({neutralized,dead,takedowns}){
 const all=whole(neutralized),killed=Math.min(all,whole(dead)),shot=Math.max(0,all-killed-whole(takedowns));return {down:killed+shot,out:all-killed-shot};
}
// Whoever was carried off is not among those left on the floor.
const withoutHim=(n,capture)=>capture!=='alive'?n:n.out>0?{...n,out:n.out-1}:{...n,down:Math.max(0,n.down-1)};
const sorted=n=>n.out===undefined&&!whole(n.shots)&&!n.police?{...n,...casualties({neutralized:n.down,dead:n.dead,takedowns:n.down})}:n;
export function lastNight(report,{scenario,job=null,run,police=false,witnesses=0,at=null,time=null,trail=[]}){
 if(!report||!Number.isSafeInteger(run)||run<1)return null;
 const failed=!report.success&&report.aborted&&!report.playerShots&&!report.shots&&!report.neutralized;if(failed)return null;
 const town=trail.some(c=>c.run===run&&c.loud)?linkedTowns(trail,jobSite(job)?.city??'Barcelona')[0]:null;
 return {version:1,run,scenario:String(scenario??''),job:job?.id??null,success:report.success===true,...(typeof report.deed==='string'&&report.success?{deed:report.deed.slice(0,12),...(report.wrongCup?{wrongCup:true}:{})}:{}),ghost:report.ghost===true,alarm:report.alarm===true,shots:whole(report.shots),...(longShots(report)?{long:true}:{}),...withoutHim(casualties(report),report.capture),...(report.capture==='alive'?{taken:true}:{}),...(report.face?.end==='dead'&&faceById(report.face.id)?{fallen:report.face.id}:{}),...(whole(report.dead)?{dead:Math.min(whole(report.dead),whole(report.neutralized))}:{}),police:police===true,odd:!!job?.odd,...(town?{linked:town}:{}),...(whole(witnesses)?{witnesses:whole(witnesses)}:{}),...(PLANS.includes(report.plan)?{plan:report.plan}:{}),...(whole(report.headshots)?{headshots:whole(report.headshots)}:{}),...(whole(report.bodiesFound)?{bodies:whole(report.bodiesFound)}:{}),...(report.disabledBreakers?.length?{dark:true}:{}),...(report.rescued?{rescued:true}:{}),...(report.compromised===true?{seen:true}:{}),...(Number.isFinite(report.seconds)&&report.seconds>0?{minutes:Math.max(1,Math.min(99,Math.ceil(report.seconds/60)))}:{}),...(DAY.test(at??'')?{at}:{}),...(HOUR.test(time??'')?{time}:{})};
}
// The arrest makes the same edition.
export function blame(store,settled,name){const night=readLastNight(store,settled);return night&&typeof name==='string'?keepLastNight(store,{...night,blamed:name.slice(0,40)}):false;}
export function readLastNight(store,settled){
 try{const v=JSON.parse(store?.getItem(LAST_NIGHT_KEY)??'null');return v?.version===1&&v.run===settled&&typeof v.scenario==='string'?v:null;}catch{return null;}
}
export function keepLastNight(store,night){try{if(night){
 const earlier=filed(store).find(v=>v.run<night.run);if(earlier?.deed==='poison')night={...night,obit:{right:!earlier.wrongCup}};else if(earlier?.deed==='accident')night={...night,obit:{right:true,wreck:true}};
 store?.setItem(LAST_NIGHT_KEY,JSON.stringify(night));fileEdition(store,night);}return !!night;}catch{return false;}}
// Every front page is kept, newest first. A new game starts again from its
// first night, so anything filed from there on belonged to somebody else.
export const PRESS_KEY='tactical-shadowops.press.v1';
export const MOST_EDITIONS=24;
const edition=v=>v?.version===1&&Number.isSafeInteger(v.run)&&v.run>0&&typeof v.scenario==='string';
// Papers from before the day was printed get the day they are first opened.
const dated=v=>DAY.test(v?.at??'')?v:{...v,at:today()};
function filed(store){try{const v=JSON.parse(store?.getItem(PRESS_KEY)??'[]');return Array.isArray(v)?v.filter(edition).slice(0,MOST_EDITIONS):[];}catch{return [];}}
function fileEdition(store,night){store?.setItem(PRESS_KEY,JSON.stringify([night,...filed(store).filter(v=>v.run<night.run)].slice(0,MOST_EDITIONS)));}
export function readEditions(store,settled){
 const last=readLastNight(store,settled);
 try{const kept=filed(store);if(kept.some(v=>!DAY.test(v.at??'')))store.setItem(PRESS_KEY,JSON.stringify(kept.map(dated)));if(last&&!DAY.test(last.at??''))store.setItem(LAST_NIGHT_KEY,JSON.stringify(dated(last)));}catch{/* undated papers are still papers */}
 const list=filed(store).filter(v=>v.run<=settled);
 return last&&!list.some(v=>v.run===last.run)?[last,...list].map(dated):list.map(dated);
}
// One paper a day in each town: every job there before the presses close
// shares it. Nobody sells it anywhere else.
// A loud one takes the front page, because it sells; otherwise they go in the
// order they happened. `cityOf` says where each one was. Newest day first.
export const MOST_INSIDE=3;
export const loudness=n=>whole(n?.dead)*8+(n?.police===true?12:0)+(n?.alarm===true?4:0)+Math.min(20,whole(n?.shots))+whole(n?.down)*2;
const LOUD=12;
export function dailyEditions(nights,cityOf=()=>''){
 const days=[];
 for(const night of nights){
  const city=cityOf(night),same=DAY.test(night?.at??'')?days.find(d=>d.city===city&&d.at===night.at):null;
  if(same)same.nights.push(night);else days.push({city,at:night.at,nights:[night]});
 }
 return days.map(({city,nights})=>{
  const order=[...nights].sort((a,b)=>a.run-b.run),top=order.reduce((a,b)=>loudness(b)>=loudness(a)?b:a),front=loudness(top)>=LOUD?top:order[0];
  return {city,front,inside:order.filter(n=>n!==front)};
 });
}
export function pressEdition({front,inside=[]},jobOf=()=>null){
 const story=pressStory(front,jobOf(front));if(!story||!inside.length)return story;
 // An arrest or a loose print is news whatever else happened that day.
 const special=n=>n.blamed||ferranPrint(jobOf(n),n),told=special(front)?null:inside.find(special);
 // The number is the first one's, so it does not change during the day.
 return {...story,...(told?{note:pressStory(told,jobOf(told)).note}:{}),number:8120+Math.min(front.run,...inside.map(n=>n.run)),
  inside:inside.slice(0,MOST_INSIDE).map(n=>{const s=pressStory(n,jobOf(n));return {headline:s.headline===story.headline?start(place(n.scenario))+', también anoche':s.headline,lead:s.lead.replace(/\banoche\b/,'esa misma noche')};}),
  more:Math.max(0,inside.length-MOST_INSIDE)};
}
// What can be read from here: the papers of this town, the new one apart. One
// bought weeks ago in another town waits until the crew goes back there.
// Nobody reads tomorrow's paper today: it is there once its day has come.
export function papersIn(days,city,now=null){
 const here=days.filter(d=>d.city===city&&(!now||!DAY.test(d.at??'')||d.at<=now)),last=here[0],newest=last?[last.front,...last.inside].reduce((a,b)=>b.run>a.run?b:a):null,fresh=newest&&!newest.read?last:null;
 return {fresh,old:fresh?here.slice(1):here};
}
// The paper is thrown away once read; what the street saw is not.
export function foldPaper(store,settled,day=null){
 const last=readLastNight(store,settled),runs=day?[day.front,...day.inside].map(n=>n.run):last?[last.run]:[];if(!runs.length)return false;
 try{
  if(last&&runs.includes(last.run))store?.setItem(LAST_NIGHT_KEY,JSON.stringify({...last,read:true}));
  store?.setItem(PRESS_KEY,JSON.stringify(filed(store).map(v=>runs.includes(v.run)?{...v,read:true}:v)));return true;
 }catch{return false;}
}
// The columns are written as if everything happened at night. When it did not,
// the desk changes the words, never the facts.
const PARTS=Object.freeze({
 night:{when:'anoche',dawn:'anoche',title:'Tiroteo nocturno',sirens:'Una noche de sirenas',cut:'La calle siguió cortada hasta el amanecer'},
 dawn:{when:'esta madrugada',dawn:'esta madrugada',title:'Tiroteo de madrugada',sirens:'Una noche de sirenas',cut:'La calle siguió cortada hasta el amanecer'},
 morning:{when:'ayer por la mañana',dawn:'ayer por la mañana',title:'Tiroteo a plena luz del día',sirens:'Una mañana de sirenas',cut:'La calle siguió cortada hasta la tarde'},
 afternoon:{when:'ayer por la tarde',dawn:'ayer por la tarde',title:'Tiroteo a media tarde',sirens:'Una tarde de sirenas',cut:'La calle siguió cortada hasta la noche'}
});
export const dayPart=time=>{if(!HOUR.test(time??''))return null;const h=Number(time.slice(0,2));return h<6?'dawn':h<13?'morning':h<21?'afternoon':'night';};
function retold(text,part){
 if(!part||typeof text!=='string')return text;const p=PARTS[part];
 return text.replace(/\besta madrugada\b/g,p.dawn).replace(/\banoche\b/g,p.when).replace('Tiroteo de madrugada',p.title).replace('Una noche de sirenas',p.sirens).replace('La calle siguió cortada hasta el amanecer',p.cut)
  .replace('Yo estaba allí toda la noche','Yo estaba allí todo el turno').replace('El turno de la mañana encontró','El turno siguiente encontró');
}
export function pressStory(raw,job=null){
 const story=writeStory(raw,job),part=dayPart(raw?.time);if(!story||!part)return story;const say=t=>retold(t,part);
 return {...story,headline:say(story.headline),lead:say(story.lead),quote:say(story.quote),story:story.story.map(say),...(story.note?{note:{...story.note,text:say(story.note.text)}}:{})};
}
function writeStory(raw,job=null){
 if(!raw)return null;const night=sorted(raw),out=whole(night.out);
 const city=jobSite(job)?.city??'Barcelona',where=place(night.scenario),n=night.run,down=whole(night.down),shots=whole(night.shots);
 const dead=Math.min(down,whole(night.dead)),alive=down-dead;
 const hurt=dead?start(count(dead,'hombre','hombres'))+(dead===1?' murió':' murieron')+(alive?' y '+(alive===1?'otro acabó':count(alive,'','').trim()+' más acabaron')+' en el hospital':''):down?start(count(down,'hombre','hombres'))+(down===1?' acabó en el hospital':' acabaron en el hospital'):out?start(count(out,'hombre despertó en el suelo','hombres despertaron en el suelo'))+', sin un rasguño':'No hubo heridos';
 let kind,headline,lead,quote;
 const plan=night.success?night.plan:null;
 if(night.ghost&&dead){kind='murder';headline=pick(['Nadie oyó nada','Muerte sin testigos en '+where],n);lead='El turno de la mañana encontró la escena en '+where+'. '+hurt+'. No hay puertas forzadas ni una sola llamada de los vecinos.';quote=pick(['«Había café recién hecho.» El encargado.','«Da más miedo cuando no hay ruido.» Una vecina.'],n);}
 else if(night.success&&night.ghost){kind='ghost';headline=pick(['Nadie vio nada','Se lo llevaron y dejaron la luz apagada','La policía no se explica qué ha pasado'],n);lead='Alguien entró anoche en '+where+' y salió sin forzar una puerta ni despertar a nadie. Falta un expediente. O eso creen.';quote=pick(['«Yo estaba allí toda la noche.» El vigilante, dos veces.','«Si me dicen que ha sido un fantasma, lo firmo.» Un agente.'],n);}
 else if(night.police){kind='police';headline=pick(['Tiros con la policía en plena calle','Una noche de sirenas'],n);lead='Un asalto a '+where+' terminó a balazos con las patrullas que acudieron al aviso. '+hurt+'. '+(night.success?'Los autores escaparon en una furgoneta vieja.':'Los autores se marcharon con las manos vacías.');quote='«Conducían fatal, pero conducían.» Un vecino.';}
 else if(!night.success){kind='failed';headline=pick(['Asalto chapucero en '+where,'Entraron, se liaron y se fueron'],n);lead='Los ladrones huyeron de '+where+' sin llevarse nada. '+(down||out?hurt+'.':'Nadie sabe muy bien qué buscaban.');quote='«Se dejaron hasta la linterna.» El encargado.';}
 else if(night.alarm&&!shots&&!dead){kind='alarm';headline=pick(['Salta la alarma en '+where,'Una alarma, muchas carreras y ningún tiro'],n);lead='La alarma de '+where+' despertó anoche a medio barrio. '+hurt+'. Cuando llegó la primera patrulla ya no quedaba nadie.';quote=pick(['«Pensé que era otra vez el coche del cuarto.» Una vecina.','«Corrían mucho y callaban más.» Un taxista.'],n);}
 else if(night.alarm||shots>=8||down>=4||dead>=2){kind='loud';headline=pick(['Batalla campal en '+where,'«Parecía Año Nuevo»','Tiroteo de madrugada'],n);lead='Los vecinos llamaron por decenas. '+hurt+(shots?' y se recogieron casquillos por todas partes':'')+'. El dueño asegura que allí no guardaba nada de valor.';quote=pick(['«Primero uno, luego muchos.» Una vecina.','«Mi perro no ha salido de debajo de la cama.» Un vecino.'],n);}
 else{kind='quiet';headline=pick(['Extraño robo en '+where,'Un golpe rápido y pocas ganas de hablar'],n);lead='Alguien se llevó anoche unos papeles de '+where+'. '+hurt+', pero nadie recuerda ninguna cara.';quote='«Iban con prisa. Educados, eso sí.» Un testigo.';}
 if(plan&&PLAN_NEWS[plan]&&!(night.ghost&&dead)){const told=PLAN_NEWS[plan](where,night);headline=pick(told.headlines,n);lead=told.lead+' '+(plan==='sabotage'&&!down&&!out?'No hubo heridos':hurt)+'.'+(night.police?' Las patrullas llegaron a tiempo de intercambiar disparos.':'');quote=pick(told.quotes,n);}
 const seen=whole(night.witnesses)>0||night.police===true;
 // A deed nobody noticed is not news. Whoever was seen or heard still is.
 const unseen=night.deed&&night.success&&night.ghost&&!down&&!out,obit=night.obit?[night.obit.wreck===true?wreck(n):obituary(night.obit.right===true,n)]:[];
 if(unseen)return {kind:'nothing',city,paper:PAPERS[city]??'El Matinal',...dullNews(n),story:[pick(BRIEFS,n+2),pick(BRIEFS,n+7)],scenario:night.scenario,run:n,...editionDate(night.at),number:8120+n,weather:paperSky(city,night.at,n),note:null,faces:[],briefs:[...obit,CAT[(n-1)%CAT.length],pick(BRIEFS,n)]};
 return {kind,city,paper:PAPERS[city]??'El Matinal',headline,lead,quote,story:chronicle(night,{where,city,dead,down,out,shots,n}),scenario:night.scenario,run:n,...editionDate(night.at),number:8120+n,weather:paperSky(city,night.at,n),
  note:ferranPrint(job,night)??(night.blamed?arrestNote(forceOf(city).name,where,String(night.blamed).slice(0,40)):pressNote(kind,forceOf(city).name,where,down,n,seen,dead,out,typeof night.linked==='string'?night.linked.slice(0,24):'')),faces:seen&&!night.blamed?[pick(FACES,n),pick(FACES,n+1)]:[],briefs:[...obit,CAT[(n-1)%CAT.length],pick(BRIEFS,n),...(obit.length?[]:[pick(BRIEFS,n+5)])]};
}
// Jobs that were not about a folder are not told as if one were missing.
const PLAN_NEWS=Object.freeze({
 sabotage:(where)=>({headlines:['Explosiones en '+where,'Tres estallidos y una nube de polvo'],lead:'Varias explosiones casi simultáneas destrozaron anoche '+where+'.',quotes:['«Se me cayeron los platos. Los buenos.» Una vecina.','«Alguien sabía muy bien dónde ponerlas.» Un bombero.']}),
 breakout:(where)=>({headlines:['Salieron por la puerta','Mucho ruido por dos que se fueron'],lead:'Dos personas abandonaron anoche '+where+' contra la voluntad de quienes las retenían.',quotes:['«Entrar, entraron invitados.» Un cliente.','«Cuando abrimos ya no había nadie.» Uno que no quiso dar su nombre.']}),
 hunt:(where,night)=>night.taken?{headlines:['Se lo llevaron a él','Falta un hombre en '+where],lead:'Entraron anoche en '+where+', no tocaron la caja y se llevaron a un hombre a rastras. Nadie ha denunciado su desaparición, y eso ya dice algo.',quotes:['«Iba refunfuñando, así que vivo iba.» Una vecina.','«Aquí no falta nadie.» El encargado, sin que le preguntaran.']}:({headlines:['Iban a por uno','Ajuste de cuentas en '+where],lead:'Alguien entró anoche en '+where+' buscando a un hombre concreto, y lo encontró'+(whole(night.dead)?'.':' con vida.'),quotes:['«No miraron ni la caja.» El encargado.','«Tenía la maleta hecha.» Un compañero.']})
});
// The rest of the column: what anybody could have seen, heard or counted.
// Nothing here that only the police know; that stays in their report.
function chronicle(night,{where,city,dead,down,out,shots,n}){
 const lines=[],people=down+out,hour=HOUR.test(night.time??'')?(/^0?1:/.test(night.time)?'Era la ':'Eran las ')+night.time.replace(/^0/,''):'Era tarde';
 lines.push(hour+' cuando '+(night.alarm?'la alarma de '+where+' sacó a los vecinos a los balcones':shots?'en '+where+' se oyó '+(shots===1?'un disparo suelto':shots<5?'un puñado de disparos':'un tiroteo que nadie confundió con petardos'):night.plan==='sabotage'&&night.success?'temblaron los cristales de media calle':'todo seguía en calma en '+where)+'. '+(night.minutes?night.minutes<=3?'En tres minutos se había acabado.':'Según los relojes del barrio, el asunto duró unos '+night.minutes+' minutos.':''));
 if(night.long&&shots)lines.push(pick(['Los vecinos distinguen ya los ruidos, y aquello no eran pistolas. «Eso lo he oído yo en la mili», dice uno.','Los casquillos recogidos no son de pistola. El ayuntamiento ha pedido más patrullas, y esta vez se las han dado.'],n));
 if(night.dark)lines.push('Parte del edificio se quedó sin luz poco antes. La compañía eléctrica asegura que la avería no fue suya.');
 if(people)lines.push((dead?'Las ambulancias hicieron '+(people===1?'un solo viaje, sin prisa':'varios viajes, alguno sin sirena'):down?'Una ambulancia atendió a los heridos en la misma acera':'Los sanitarios repartieron hielo y poco más')+'. '+(people===1?'La única víctima trabajaba':'Las víctimas trabajaban')+' allí, aunque nadie sabe explicar en qué.');
 if(faceById(night.fallen))lines.push('Entre los muertos está '+faceById(night.fallen).name+', a quien en el barrio todos conocían y nadie había visto nunca.');
 if(night.rescued)lines.push('Varios testigos vieron salir a una persona más de las que entraron. Iba por su propio pie.');
 if(whole(night.bodies))lines.push(whole(night.bodies)===1?'Fue un compañero quien encontró al primer caído, detrás de una puerta.':'Sus propios compañeros los fueron encontrando, uno detrás de otro.');
 if(night.police)lines.push('La calle siguió cortada hasta el amanecer y dos coches patrulla acabaron en el taller.');
 else if(night.ghost)lines.push('No hay cristales rotos, ni cerraduras dañadas, ni una sola descripción. El seguro ha pedido que se lo cuenten otra vez.');
 else if(night.seen&&!whole(night.witnesses))lines.push('Hay quien dice haber visto a dos personas. Las descripciones coinciden en que eran dos.');
 if(whole(night.witnesses))lines.push('En el barrio hablan de caras conocidas, pero solo en voz baja y nunca delante de un uniforme.');
 lines.push(pick(['El dueño no ha querido hacer declaraciones y ha cambiado la cerradura.','A mediodía ya habían barrido la entrada. En '+city+' estas cosas se barren pronto.','Este periódico llamó tres veces al responsable. A la tercera contestó un fax.','El bar de enfrente abrió una hora antes y se quedó sin cruasanes.'],n));
 return lines;
}
// What a press office lets out: that it happened, how many were hurt and that
// they are working on it. Whatever else they know, they keep.
const FACES=Object.freeze(['moustache','fringe','bald','curls']);
function arrestNote(name,where,who){
 if(/^los /.test(who))return {from:'Última hora',text:name+(/^Los /.test(name)?' apuntan':' apunta')+' a '+who+' por lo ocurrido en '+where+'. Los casquillos coinciden con los de otros ajustes de cuentas. En su local nadie ha querido hablar.',call:null};
 return {from:'Última hora',text:name+(/^Los /.test(name)?' han detenido':' ha detenido')+' a '+who+' como presunto autor de lo ocurrido en '+where+'. Un arma hallada en el lugar lo relaciona con otros casos. Él lo niega todo.',call:null};
}
function pressNote(kind,name,where,down,n,seen,dead=0,out=0,linked=''){
 const many=/^Los /.test(name),v=(one,more)=>name+' '+(many?more:one),hurt=dead?' Hay '+count(dead,'fallecido','fallecidos')+(down>dead?' y '+count(down-dead,'herido','heridos'):'')+'.':down?' Hay '+count(down,'herido','heridos')+', '+(down===1?'fuera de peligro':'todos fuera de peligro')+'.':out?' '+(out===1?'Una persona fue reducida':start(count(out,'','personas fueron reducidas')))+', sin heridos.':' No hay heridos.';
 const text={murder:v('investiga','investigan')+' una muerte violenta en '+where+'.'+hurt+' El caso está bajo secreto.',ghost:v('ha recibido','han recibido')+' una denuncia por la desaparición de documentos en '+where+'. No consta que se forzara ninguna entrada.',
  police:v('confirma','confirman')+' un intercambio de disparos con sus agentes en '+where+'.'+hurt+' No se facilitarán más detalles.',
  failed:v('investiga','investigan')+' un intento de robo en '+where+'.'+hurt+' Se desconoce el motivo.',
  alarm:v('ha acudido','han acudido')+' esta madrugada a una alarma en '+where+'.'+hurt+' La investigación sigue abierta.',
  loud:v('confirma','confirman')+' un tiroteo esta madrugada en '+where+'.'+hurt+' La investigación está bajo secreto.',
  quiet:v('investiga','investigan')+' un robo ocurrido esta madrugada en '+where+'.'+hurt+' La investigación sigue abierta.'}[kind];
 return {from:'Nota de prensa',text:text+(linked?' No se descarta que sea el mismo grupo que actuó en '+linked+'.':'')+' No hay detenidos.',call:seen?'Si los reconoce, llame a comisaría. Se garantiza el anonimato.':kind==='ghost'?null:pick(['Se ruega a quien viera u oyera algo que llame a comisaría.','Se agradece la colaboración ciudadana.'],n)};
}
const MONTHS=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'],LONG=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'],DAYS=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
// The paper tells the real sky of that town on that night.
function paperSky(city,at,n){
 const [y,m,d]=DAY.test(at??'')?at.split('-').map(Number):[],sky=y?nightSky(city,new Date(y,m-1,d)):null;
 return sky?wordsOf(sky):pick(['Nubes','Sol','Viento'],n);
}
function editionDate(at){
 if(!DAY.test(at??''))return {date:'',tab:''};
 const [y,m,d]=at.split('-').map(Number),day=new Date(y,m-1,d);if(day.getMonth()!==m-1)return {date:'',tab:''};
 return {date:DAYS[day.getDay()]+', '+d+' de '+LONG[m-1]+' de '+y,tab:d+' '+MONTHS[m-1]};
}
// One small story goes on from paper to paper; the rest is filler, as in life.
const CAT=Object.freeze(['Perdido gato gris. Responde a «Inspector».','Sigue sin aparecer «Inspector», gato gris. Se gratifica.','Visto un gato gris en el puerto. No quiso declarar.','«Inspector», visto en la parte de atrás de una furgoneta.','Aparece el gato «Inspector». Se niega a volver a casa.','Dos familias se disputan al gato «Inspector». Él come en tres.','El gato «Inspector» engorda. Nadie se explica cómo.','Perdida gata blanca. Vista por última vez con «Inspector».']);
const BRIEFS=Object.freeze(['Se vende furgoneta. Pocos kilómetros confesados.','Sorteo: el gordo cae otra vez en otro sitio.','Compro relojes. No pregunto.','Cerrajero de urgencias. También de noche. Sobre todo de noche.','Clases de guitarra. El vecino de arriba, que por favor no llame más.','Se alquila local discreto. Abstenerse curiosos.','Cortes de agua el jueves. Y el viernes, por si acaso.','Vendo caja fuerte. Se desconoce la combinación.','Vidente acierta el pasado. Primera visita gratis.','El alcalde inaugura una rotonda. Es la tercera este mes.','Se busca testigo de boda. Se paga la comida.']);

// Street people who were left standing after a fight: they saw the faces.
export const streetWitnesses=guards=>(guards??[]).filter(g=>g?.hp>0&&!g.outside&&!g.surrendered&&isUnderworld(g.profile?.id)&&(g.engaged||g.mode==='combat'||g.fled)).length;
// They talk. The next crew on the street has heard who was there.
export function witnessBark(night,profileId,mode){
 if(!whole(night?.witnesses)||mode!=='combat'||!isUnderworld(profileId))return null;
 const spot=/^un (almacén|local de moteros|club de moteros|hotel)$/.exec(PLACE[night.scenario]??'')?.[1]??(night.scenario==='docks-v1'?'muelle':null);
 return pick(['¡Son los de anoche!',spot?'¡Son los del '+spot+'!':'¡Son ellos, los de anoche!','¡A esos ya los conocemos!'],night.run);
}
