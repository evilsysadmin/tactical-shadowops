import {turncoatTonight} from './loyalty.js';
import {planWalker} from './missionPlan.js';
import {weaponDefinition} from './loadout.js';
import {normalizeBlamed} from './framing.js';
import {hunterTonight} from './bounty.js';
import {duelTonight,rivalTonight} from './rivalCrew.js';
// People with a name. Now and then one of them is on duty where the crew has
// been sent, and nobody warned them. Whoever walks away remembers it; whoever
// dies does not come back. A few are paid to find the crew, and only turn up
// where it is already being looked for. Everybody here is made up.
const person=(id,name,side,gun,skill,first,up,down)=>Object.freeze({id,name,side,gun,skill,first,up,down});
export const FACES=Object.freeze([
 person('lejia','«Lejía»','street','m1911',64,'¡Veinte años de legionario para acabar aquí!','¡Otra vez la parejita!','¡Me dejasteis en el suelo! ¡Hoy no!'),
 person('nena','«La Nena»','street','sw-36',62,'¡Mi madre me dijo que no abriera a nadie!','¡Os dije que nos veríamos!','¡Todavía me duele la cabeza!'),
 person('tercio','«Tercio»','street','zabala-12',58,'¡Esto lo arreglo yo de un bocinazo!','¡Los de la furgoneta vieja!','¡La última vez me pillasteis comiendo!'),
 person('capitan','«El Capitán»','paid','p220',72,'Contacto. Son buenos. Yo también.','Los conozco. No os separéis.','A mí ya me tumbaron una vez. Cuidado.'),
 person('opositora','«La Opositora»','paid','cz75',70,'¡Me quedan dos exámenes, no me fastidiéis!','¡Vosotros! ¡Suspendí por vuestra culpa!','¡Desperté en un armario! ¿Os parece normal?'),
 person('abuelo','«El Abuelo»','paid','gp100',74,'Me jubilo el viernes. Qué mala suerte tenéis.','Retrasé la jubilación por vosotros.','Me levanté, hijos. Siempre me levanto.'),
 person('perdiguera','«La Perdiguera»','hunter','mp5',72,'Por fin. Me pagan por los dos.','Ya os olía desde la calle.','Ahora es personal. Y me siguen pagando.'),
 person('recibo','«Recibo»','hunter','deagle-44',70,'Traigo una factura a vuestro nombre.','Segundo aviso.','Con recargo por lo de la otra noche.'),
 person('tornillo','«Tornillo»','of-bikers','python-357',72,'¡Mi hermano está dentro por lo que hicisteis vosotros!','¡Aún no me habéis pedido perdón!','¡Me tumbáis, me culpáis! ¿Algo más?'),
 person('corto','«Yuri el Corto»','of-east','makarov',76,'Nosotros no fuimos. Vosotros sí.','Segunda visita. No habrá tercera.','Me levanto despacio. Pero me levanto.'),
 person('tata','«La Tata»','of-street','mustang-380',70,'¡A mis niños no los culpa nadie!','¡Que os he visto, sinvergüenzas!','¡Con lo mayor que soy y me tiráis al suelo!'),
 person('mirlo','«Mirlo»','crew','p220',76,'Buenas noches. Este trabajo ya tiene dueño.','Llegáis tarde. Otra vez.','Hoy no me pilláis mirando a otro lado.'),
 person('salitre','«Salitre»','crew','cz75',74,'¿Vosotros? Qué puntuales, para variar.','Os guardaba el sitio.','La última vez me debéis una siesta.'),
 // Whoever left the crew for the competition (loyalty.js).
 person('ex-marea','Marea','ex','glock19',70,'No he venido a coseros. Hoy no.','Otra vez. Apartaos.','Me curé yo sola. Como siempre.'),
 person('ex-lince','Lince','ex','cz-p10',74,'Esta entrada os la habría enseñado yo.','Seguís pisando igual de fuerte.','La próxima elijo yo el terreno.'),
 person('ex-bruma','Bruma','ex','ppk',68,'Os oigo desde que aparcasteis.','Misma frecuencia, mismos errores.','Se me cortó la señal. Ya ha vuelto.'),
 person('ex-sable','Sable','ex','p226',70,'Ahora trabajo con gente que llega a su hora.','Canal abierto. Hablad rápido.','Tomé nota de todo. También del golpe.'),
 person('ex-brick','Brick','ex','hk45',74,'Nada personal. Bueno, un poco.','Aquí se cobra los viernes.','Tengo la cabeza dura. Ya lo sabíais.'),
 person('ex-lumen','Lumen','ex','p22',66,'Retiraos y hoy no sangra nadie.','Os lo dije por las buenas.','Me he dado los puntos yo misma.')
]);
// Somebody else went down for what the crew did. Each time it was done makes it
// likelier that his people work it out; whoever comes does not come for money.
export const GRUDGE_CHANCE=14,GRUDGE_MOST=40;
export const seeksOut=face=>face.side==='hunter'||face.side.startsWith('of-');
export const faceById=id=>FACES.find(f=>f.id===id)??null;
export const FACE_FROM=12,FACE_CHANCE=28,HUNTED_AT=50,FACE_REST=3,HUNTER_STARTS=4,HUNTER_ARRIVES=6,HUNTER_EVERY=3;
const ENDS=Object.freeze(['up','down','dead']);
const draw=(run,salt)=>{let n=(Math.imul(run+1,0x9e3779b1)^Math.imul(salt+7,0x85ebca6b))>>>0;n=Math.imul(n^(n>>>15),0x5bd1e995);n=Math.imul(n^(n>>>13),0x27d4eb2f);return (n^(n>>>16))>>>0;};
export function normalizeFaces(raw,settled){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return {};
 return Object.fromEntries(FACES.filter(f=>Object.hasOwn(raw,f.id)&&ENDS.includes(raw[f.id]?.end)&&Number.isSafeInteger(raw[f.id].run)&&raw[f.id].run>0&&raw[f.id].run<=settled).map(f=>[f.id,{run:raw[f.id].run,end:raw[f.id].end}]));
}
// Who happens to be there on this deployment, if anybody. The crew is not told.
export function faceTonight(record,job,run){
 const state=record?.mercenary;if(!job||job.odd||job.combat||job.siege||!(state?.reputation>=FACE_FROM)||!Number.isSafeInteger(run))return null;
 const known=normalizeFaces(state.faces,record.settled),free=side=>FACES.filter(f=>f.side===side&&known[f.id]?.end!=='dead'&&!(known[f.id]&&run-known[f.id].run<FACE_REST));
 const pick=(list,salt)=>{const old=list.filter(f=>known[f.id]),from=old.length&&draw(run,salt)%2?old:list;return from.length?from[draw(run,salt+1)%from.length]:null;};
 const angry=Object.entries(normalizeBlamed(state.blamed)).map(([gang,times],i)=>draw(run,11+i)%100<Math.min(GRUDGE_MOST,times*GRUDGE_CHANCE)?pick(free('of-'+gang),21+i):null).find(Boolean);
 const other=rivalTonight(record,job,run);if(other&&!angry)return {id:other,last:known[other]?.end??null};
 // Whoever is on the trail comes in from the street, in his own time.
 const trail=hunterTonight(record,run);if(trail&&!angry)return {id:trail,last:known[trail]?.end??null,arrives:true};
 const former=angry?null:turncoatTonight(record,run);if(former)return {id:former,last:known[former]?.end??null};
 const face=angry??(draw(run,4)%100<FACE_CHANCE?pick(free(job.tier==='street'||job.crew==='bikers'?'street':'paid'),5):null);
 return face?{id:face.id,last:known[face.id]?.end??null}:null;
}
// Everybody with a name who is there tonight: one at most, except the night
// Los Puntuales have asked for.
export function facesTonight(record,job,run){
 const duel=duelTonight(record,job);if(!duel.length){const one=faceTonight(record,job,run);return one?[one]:[];}
 const known=normalizeFaces(record.mercenary?.faces,record.settled);return duel.filter(faceById).map(id=>({id,last:known[id]?.end??null,duel:true}));
}
// Takes the place of one of those on duty, never of the man the job is about.
export function plantFace(state,tonight){
 const face=faceById(tonight?.id);if(!face)return null;
 const free=state.guards.filter((g,i)=>g.hp>0&&!g.dog&&!g.outside&&!g.heist&&!g.face&&g.inventory&&g.profile&&planWalker(state.plan)!==i);
 const holder=free.reduce((best,g)=>!best||(g.profile.level??0)>(best.profile.level??0)?g:best,null);if(!holder)return null;
 const weapon=weaponDefinition(face.gun),skill=face.skill+(tonight.last==='down'?6:0);
 holder.profile={...holder.profile,name:face.name};holder.rank='elite';holder.ability={marksmanship:skill,reflexes:skill-4,mobility:58,nerve:skill};
 holder.inventory={...holder.inventory,equipment:[{group:'weapons',id:face.gun,quantity:1},...holder.inventory.equipment.filter(e=>e.group!=='weapons')],weaponConditions:{[face.gun]:[82]},rounds:10,roundsCaliber:weapon.caliber,roundsQuality:'standard'};
 delete holder.inventory.weaponMarkings;delete holder.steel;
 const slots=Object.fromEntries(Object.entries(holder.bodySlots?.equipment??{}).filter(([k])=>!k.startsWith('weapons:')));
 holder.bodySlots={...holder.bodySlots,equipment:{...slots,['weapons:'+face.gun]:weapon.category==='pistols'?'holster':'hands'}};
 holder.face={id:face.id,...(tonight.last?{last:tonight.last}:{}),...(seeksOut(face)?{hunter:true}:{}),...(tonight.duel?{duel:true,hunter:true}:{})};
 // Dressed for the occasion: the chest holds, so it takes an aimed shot.
 if(tonight.duel)holder.armor='plates';
 if(tonight.arrives){holder.face.arrives=HUNTER_ARRIVES;holder.outside=true;Object.assign(holder,{x:.5,y:.5,points:[[0,0]],index:0,route:[]});}
 return holder;
}
// Those who named the place are up and about from the start.
export const DUEL_STARTS=2,DUEL_EVERY=2;
export const hunterDue=(guard,round)=>{const own=guard?.face?.duel===true,from=own?DUEL_STARTS:HUNTER_STARTS;return guard?.face?.hunter===true&&guard.hp>0&&!guard.outside&&round>=from&&(round-from)%(own?DUEL_EVERY:HUNTER_EVERY)===0;};
// Working as a pair: on even rounds one waits, on odd ones the other, and only
// once they are near enough for the wait to matter.
export const DUEL_NEAR=7;
export function coversMate(guard,guards,round){
 if(!guard?.face?.duel||!guard.lastSeen||Math.hypot(guard.x-guard.lastSeen.x,guard.y-guard.lastSeen.y)>DUEL_NEAR)return false;
 const pair=guards.filter(g=>g.face?.duel&&g.hp>0&&!g.surrendered);return pair.length>1&&(pair.indexOf(guard)+round)%2===0;
}
export const hunterComing=(guard,round)=>guard?.outside===true&&guard.hp>0&&Number.isSafeInteger(guard.face?.arrives)?guard.face.arrives-round:null;
// Said one turn before: a car at the door. Then his name, while he stands.
export function hunterNotice(state){
 const g=(state?.guards??[]).find(o=>o.face?.arrives&&o.hp>0&&!o.surrendered);if(!g)return '';
 return g.outside?hunterComing(g,state.turn?.round??0)<=1?'UN COCHE EN LA ENTRADA':'':faceById(g.face.id).name.toUpperCase()+' OS BUSCA';
}
export function faceLine(guard){const face=faceById(guard?.face?.id);return face?guard.face.last==='down'?face.down:guard.face.last==='up'?face.up:face.first:null;}
// How it ended, if they ever got to know about each other.
export function faceOutcome(state){
 const g=(state?.guards??[]).find(o=>o.face);if(!g||!faceById(g.face.id))return null;
 const end=g.dead?'dead':g.hp<=0?'down':g.engaged||g.alerted||g.mode==='combat'?'up':null;return end?{id:g.face.id,end}:null;
}
// The night of the appointment there are several, and what matters is who stands.
export function duelOutcome(state){
 const all=(state?.guards??[]).filter(g=>g.face?.duel&&faceById(g.face.id));if(!all.length)return null;
 return {up:all.filter(g=>g.hp>0).length,of:all.length,faces:all.map(g=>({id:g.face.id,end:g.dead?'dead':g.hp<=0?'down':'up'}))};
}
export function rememberFaces(raw,report,run){
 const known=normalizeFaces(raw,run);for(const met of [report?.face,...(Array.isArray(report?.duel?.faces)?report.duel.faces.slice(0,4):[])])if(faceById(met?.id)&&ENDS.includes(met.end))known[met.id]={run,end:met.end};
 return known;
}
export const FACE_WORDS=Object.freeze({dead:'No volverá',down:'Fuera de combate · Se acordará',up:'Sigue en pie · Os ha visto'});
