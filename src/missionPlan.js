// What a contract asks for when it is not a folder on a desk. The same building
// plays differently: charges in any order, a way out from the inside, or one
// man who will not wait, sometimes wanted in one piece: alive he has to be
// brought along, dead a photograph is enough. A plan belongs to the contract, never to the map.
import {validCaptive} from './captive.js';
import {joined,ownOf,validErrand,errandDone,errandRight,errandObjective,errandAsks,errandRequirement,errandResult,deedOf} from './errands.js';
export const PLAN_KINDS=Object.freeze(['sabotage','breakout','hunt','errand','swoop','tail']);
const whole=(n,least)=>Number.isSafeInteger(n)&&n>=least,tile=p=>Array.isArray(p)&&p.length===2&&p.every(n=>whole(n,0));
// He hears shooting: no more waiting than it takes to grab his coat.
export const HUNT_PANIC=2,HUNT_PACE=Object.freeze({walk:1.7,run:2.5});
// Goods on the move: whatever is not taken before they leave is gone.
export const SWOOPS=Object.freeze({
 convoy:Object.freeze({label:'Asalto a un convoy',mark:'CARGA',act:'Sacar la carga',spot:'Carga del convoy',done:'Descargado',hands:'carga fuera en',clock:'ARRANCAN EN',late:'Han apartado el tronco. El convoy se ha ido.',ask:'El convoy está parado ante un tronco que no se cayó solo. Sacad la carga de ',left:' turnos lo habrán apartado.',result:'Carga'}),
 exchange:Object.freeze({label:'Un intercambio ajeno',mark:'MALETA',act:'Coger la maleta',spot:'Maleta',done:'Vacío',hands:'maleta en mano, de',clock:'SE DAN LA MANO EN',late:'Se han dado la mano y cada uno se ha ido por su lado, con lo suyo.',ask:'Unos traen la mercancía y otros el dinero. Queremos las dos maletas: ',left:' turnos habrán terminado de contar.',result:'Maletas'}),
 train:Object.freeze({label:'Robar un tren',mark:'SACA',act:'Coger la saca',spot:'Saca de correo',done:'Cogida',hands:'saca al hombro, de',clock:'ARRANCA EN',late:'El tren ha arrancado con vosotros dentro. En la próxima estación os esperan.',ask:'El tren espera vía libre en un apeadero. Coged lo que va en ',left:' turnos arrancará.',result:'Correo'}),
 cove:Object.freeze({label:'Desembarco',mark:'FARDOS',act:'Cargar los fardos',spot:'Fardos',done:'Cargados',hands:'fardos recogidos en',clock:'PATRULLERA EN',late:'Un foco barre la arena. La patrullera ha llegado antes que vosotros a la senda.',ask:'La mercancía ya está en la arena, y otros la vigilan. Recoged los fardos de ',left:' turnos pasará la patrullera.',result:'Fardos'}),
 blackout:Object.freeze({label:'Un apagón a medida',mark:'CAJA',act:'Vaciar la caja',spot:'Caja de seguridad',done:'Vacía',hands:'caja vacía en',clock:'VUELVE LA LUZ EN',late:'Ha vuelto la luz, y con ella los cierres.',ask:'Alguien ha cortado la luz de toda la manzana. Sin corriente, las cajas se abren a mano: ',left:' turnos volverá.',result:'Cajas'}),
 rivals:Object.freeze({label:'Otros van a por lo mismo',mark:'BOTÍN',act:'Cogerlo antes que ellos',spot:'Botín',done:'Ya no está',hands:'botín en mano, de',clock:'AMANECE EN',late:'Ha amanecido. Lo que queda ya no se puede sacar.',short:'Los otros se han llevado demasiado. No queda con qué cobrar.',ask:'Otra cuadrilla ya ha mandado a uno de los suyos. Llevaos más que él: hay tres cosas, en ',left:' turnos amanecerá.',result:'Botín'})
});
const swoopOf=plan=>plan?.kind==='swoop'&&Object.hasOwn(SWOOPS,plan.haul??'')?SWOOPS[plan.haul]:null;
export const handsOn=plan=>deedOf(plan)??swoopOf(plan);
// Who walks his own way tonight, whatever the rest of the house does.
export const TAIL_REACH=9,TAIL_CLOSE=4.5,WALKS=Object.freeze({rivals:2.1,tail:1.5});
export const planWalker=plan=>plan&&(plan.kind==='hunt'||plan.kind==='tail'||plan.haul==='rivals')&&Number.isSafeInteger(plan.guard)?plan.guard:null;
const mine=state=>chargesOf(state).filter(c=>c.hacked&&!c.lost).length,lost=state=>chargesOf(state).filter(c=>c.lost).length;
export const planShort=state=>state.plan?.need>0&&chargesOf(state).length-lost(state)<state.plan.need;
const places=(list,least=1)=>Array.isArray(list)&&list.length>=least&&new Set(list.map(c=>c.id)).size===list.length&&list.every(c=>typeof c.id==='string'&&typeof c.room==='string'&&tile([c.x,c.y]));
export function validPlan(plan){
 if(plan?.kind==='swoop')return Object.hasOwn(SWOOPS,plan.haul??'')&&whole(plan.leaves,3)&&places(plan.charges)&&(plan.haul!=='rivals'||whole(plan.guard,0)&&whole(plan.need,1)&&plan.need<=plan.charges.length);
 if(plan?.kind==='tail')return whole(plan.guard,0)&&whole(plan.need,1)&&typeof plan.name==='string'&&typeof plan.meets==='string'&&Array.isArray(plan.stops)&&plan.stops.length>1&&plan.stops.every(tile);
 if(plan?.kind==='errand')return validErrand(plan,places);
 if(plan?.kind==='sabotage')return whole(plan.fuse,2)&&Array.isArray(plan.charges)&&plan.charges.length>1&&new Set(plan.charges.map(c=>c.id)).size===plan.charges.length&&plan.charges.every(c=>typeof c.id==='string'&&typeof c.room==='string'&&tile([c.x,c.y]));
 if(plan?.kind==='breakout')return whole(plan.quiet,1)&&typeof plan.room==='string'&&Array.isArray(plan.starts)&&plan.starts.length===2&&plan.starts.every(tile);
 return plan?.kind==='hunt'&&whole(plan.guard,0)&&whole(plan.leaves,2)&&typeof plan.name==='string'&&typeof plan.room==='string'&&(plan.bring===undefined||plan.bring===true&&plan.deadPays>0&&plan.deadPays<=1);
}
export const createCharges=plan=>plan.charges.map(c=>({id:c.id,x:c.x+.5,y:c.y+.5,room:c.room,hacked:false,...(whole(c.steps,2)?{steps:c.steps}:{})}));
export function createPlan(plan){
 if(plan.kind==='sabotage')return {kind:plan.kind,fuse:plan.fuse,left:null};
 if(plan.kind==='swoop')return {kind:plan.kind,haul:plan.haul,left:plan.leaves,...(plan.haul==='rivals'?{guard:plan.guard,need:plan.need}:{})};
 if(plan.kind==='tail')return {kind:plan.kind,guard:plan.guard,name:plan.name,meets:plan.meets,need:plan.need,left:null,stop:0,seen:0};
 if(plan.kind==='errand')return {kind:plan.kind,deed:plan.deed,left:null,...(plan.unarmed?{unarmed:true}:{}),...(plan.right?{right:plan.right,tell:plan.tell,hint:plan.hint,known:false}:{})};
 if(plan.kind==='breakout')return {kind:plan.kind,room:plan.room,left:plan.quiet,found:false,...(plan.trail?{trail:true}:{})};
 return {kind:plan.kind,guard:plan.guard,name:plan.name,room:plan.room,left:plan.leaves,leaving:false,...(plan.bring?{bring:true,deadPays:plan.deadPays}:{})};
}
// A saved mission keeps its own clock, but never another contract's plan.
export function validPlanSnapshot(raw,expected){
 if(!expected||!raw)return !expected&&!raw;
 return raw.kind===expected.kind&&raw.deed===expected.deed&&raw.haul===expected.haul&&raw.right===expected.right&&raw.need===expected.need&&raw.guard===expected.guard&&raw.bring===expected.bring&&raw.deadPays===expected.deadPays&&validCaptive(raw.captive)&&(raw.left===null||whole(raw.left,0));
}
const chargesOf=state=>state?.security?.charges??[];
export const chargesLeft=state=>chargesOf(state).filter(c=>!c.hacked).length;
export const planMark=state=>state?.plan?.kind==='hunt'?state.guards[state.plan.guard]??null:null;
export const planDone=state=>state.plan.kind==='errand'?errandDone(state.plan,chargesOf(state)):state.plan.kind==='tail'?state.plan.met===true:state.plan.need?mine(state)>=state.plan.need:['sabotage','swoop'].includes(state.plan.kind)?chargesLeft(state)===0:state.plan.kind==='hunt'?!(planMark(state)?.hp>0):true;
export const planRight=state=>state?.plan?.kind!=='errand'||errandRight(state.plan,chargesOf(state));
// Down and breathing: worth the whole fee, if he gets to the door.
export const planHaul=state=>!!state?.plan?.bring&&planDone(state)&&planMark(state).dead!==true;
export const HAND_OVER=2.4;
export const planDelivered=(state,exit)=>{if(!planHaul(state))return true;const m=planMark(state);return !m.stashed&&Math.hypot(m.x-exit.x,m.y-exit.y)<HAND_OVER;};
// The door is worth heading for: nothing left to do, or he is in tow.
export const planReady=(state,exit)=>planDone(state)&&(planDelivered(state,exit)||planMark(state).draggedBy!=null);
export const planCapture=state=>!state?.plan?.bring||!planDone(state)?null:planHaul(state)?'alive':'dead';
// Nobody pays the same for a photograph in Europe. Further away they do.
export const planFee=(plan,report,fee)=>plan?.bring&&report?.capture==='dead'?Math.floor(fee*plan.deadPays):fee;
// Once per new round. Returns what has just happened, if anything.
export function advancePlan(state){
 const plan=state?.plan;if(!plan||plan.left===null||plan.left===0||['hunt','swoop'].includes(plan.kind)&&planDone(state))return null;
 plan.left--;if(plan.left>0)return null;
 return plan.kind==='swoop'?'late':plan.kind==='sabotage'?'blast':plan.kind==='breakout'?'found':'leaves';
}
export function panicPlan(state){
 const plan=state?.plan;if(plan?.kind!=='hunt'||!state.compromised||plan.panicked||planDone(state))return false;
 plan.panicked=true;if(!plan.leaving)plan.left=Math.min(plan.left,HUNT_PANIC);return true;
}
const turns=n=>n+(n===1?' TURNO':' TURNOS');
export function planCountdown(state){
 const plan=state?.plan;if(!plan)return '';
 if(plan.kind==='swoop')return planDone(state)?'':swoopOf(plan).clock+' '+turns(plan.left);
 if(plan.kind==='tail')return planDone(state)?'':'A LA VISTA '+Math.min(plan.seen,plan.need)+'/'+plan.need;
 if(plan.kind==='sabotage')return plan.left===null?'':'EXPLOSIÓN · '+turns(plan.left);
 if(plan.kind==='breakout')return plan.found?'OS BUSCAN':(plan.trail?'SIN RASTRO':'SIN DESCUBRIR')+' · '+turns(plan.left);
 return planDone(state)?'':plan.leaving?'SE MARCHA':'SE VA EN '+turns(plan.left);
}
export function planObjective(state){
 const plan=state.plan,all=chargesOf(state).length;
 if(plan.kind==='swoop')return planDone(state)?'LO TENÉIS TODO · SALID':swoopOf(plan).mark+' '+(plan.need?mine(state)+'/'+plan.need:(all-chargesLeft(state))+'/'+all);
 if(plan.kind==='tail')return planDone(state)?'YA SABEMOS CON QUIÉN · VOLVED':'SEGUID A '+plan.name.toUpperCase();
 if(plan.kind==='errand')return errandObjective(plan,chargesOf(state));
 if(plan.kind==='sabotage')return planDone(state)?'CARGAS PUESTAS · SALID':'CARGAS '+(all-chargesLeft(state))+'/'+all;
 if(plan.kind==='breakout')return plan.trail?'CRUZAD AL OTRO LADO':'SALID DE AQUÍ';
 if(planHaul(state))return 'VIVO · ARRASTRADLO A LA SALIDA';
 return planDone(state)?'HECHO · VOLVED':'BUSCAD A '+plan.name.toUpperCase();
}
// Places the client has told the crew about. Never where anybody is now.
export function planPlaces(sim){
 const s=sim.state,plan=s.plan;
 if(plan?.kind==='errand')return planDone(s)?[]:chargesOf(s).filter(c=>!c.hacked&&(!plan.known||c.id===plan.right)).map(c=>({id:'charge-'+c.id,x:c.x,y:c.y,label:plan.known?ownOf(plan):deedOf(plan).mark}));
 if(plan?.kind==='swoop')return chargesOf(s).filter(c=>!c.hacked).map(c=>({id:'charge-'+c.id,x:c.x,y:c.y,label:swoopOf(plan).mark}));
 if(plan?.kind==='tail'&&!planDone(s)){const [x,y]=s.guards[plan.guard].points[0];return [{id:'mark',x:x+.5,y:y+.5,label:'SALE DE AQUÍ'}];}
 if(plan?.kind==='sabotage')return chargesOf(s).filter(c=>!c.hacked).map(c=>({id:'charge-'+c.id,x:c.x,y:c.y,label:'CARGA'}));
 if(plan?.kind==='hunt'&&!planDone(s)){const [x,y]=planMark(s).points[0];return [{id:'mark',x:x+.5,y:y+.5,label:'SUELE ESTAR AQUÍ'}];}
 return [];
}
// The line drawn on the briefing sheet: every charge by the nearest way, the
// place where the marked man is usually found, or the way out.
export function planRoute(sim){
 if(typeof sim.path!=='function')return null;
 const left=sim.state.plan.kind==='breakout'?[sim.state.agents[0]]:[...planPlaces(sim)],route=[];let at=sim.exit;
 while(left.length){
  const next=left.map(p=>({p,way:sim.path(at,p)})).filter(w=>w.way?.length).sort((a,b)=>a.way.length-b.way.length)[0];
  if(!next)break;
  route.push(...(route.length?next.way.slice(1):next.way));at=next.p;left.splice(left.indexOf(next.p),1);
 }
 return route.length?route:null;
}
const list=words=>words.length<2?words.join(''):words.slice(0,-1).join(', ')+' y '+words.at(-1);
export function planBriefing(state,exitRoom){
 const plan=state.plan;
 if(plan.kind==='tail')return {objective:plan.name+' tiene una cita esta noche. Seguidle sin que se gire, con '+plan.need+' turnos a la vista como poco, y averiguad con quién habla.',extraction:'Cuando se dé la mano con alguien, salid los dos por '+exitRoom+'. Ni un rasguño a nadie.'};
 if(plan.kind==='swoop')return {objective:joined(swoopOf(plan).ask+list(chargesOf(state).map(c=>c.room))+'. En '+plan.left+swoopOf(plan).left),extraction:'Con todo encima, salid los dos por '+exitRoom+'.'};
 if(plan.kind==='errand')return errandAsks(plan,chargesOf(state).map(c=>c.room),exitRoom);
 if(plan.kind==='sabotage')return {objective:'Poned una carga en '+list(chargesOf(state).map(c=>c.room))+', en el orden que queráis. Con la última empieza la cuenta: '+plan.fuse+' turnos para estar fuera.',extraction:'Los dos en '+exitRoom+' antes de que todo salte.'};
 if(plan.trail)return {objective:joined('Cruzad la raya de noche, de '+plan.room+' al otro lado. En '+plan.left+' turnos alguien dará con vuestras huellas.'),extraction:'Pasad los dos hasta '+exitRoom+'.'};
 if(plan.kind==='breakout')return {objective:'Empezáis dentro: '+plan.room+'. No hay nada que recoger. En '+plan.left+' turnos pasarán a veros y no estaréis.',extraction:'Salid los dos por '+exitRoom+'.'};
 if(plan.bring)return {objective:'Traed a '+plan.name+', que suele estar en '+plan.room+'. Se marcha en '+plan.left+' turnos por '+exitRoom+'; si oye jaleo, antes.',extraction:plan.deadPays<1?'Vivo, arrastradlo hasta '+exitRoom+'. Muerto basta una foto, pero solo pagan el '+Math.round(plan.deadPays*100)+' %.':'Vivo, arrastradlo hasta '+exitRoom+'. Muerto basta una foto, y pagan lo mismo.'};
 return {objective:plan.name+' suele estar en '+plan.room+'. Dejadlo fuera de combate, como queráis. Se marcha en '+plan.left+' turnos por '+exitRoom+'; si oye jaleo, antes.',extraction:'Cuando esté hecho, salid los dos por '+exitRoom+'.'};
}
export const planStart=state=>state.plan.kind==='tail'?state.plan.name+' sale ya. Ni muy cerca ni muy lejos.':state.plan.kind==='swoop'?swoopOf(state.plan).label+'. El reloj corre para ellos.':state.plan.kind==='errand'?deedOf(state.plan).label+'. Que mañana nadie note nada.':state.plan.kind==='sabotage'?'Colocad las '+chargesOf(state).length+' cargas y salid antes de que salten.':state.plan.kind==='breakout'?'Estáis dentro y aún no lo saben. Salid los dos.':state.plan.bring?'Traed a '+state.plan.name+' antes de que se marche.'+(state.plan.deadPays<1?' Mejor vivo.':' Vivo o muerto.'):'Encontrad a '+state.plan.name+' antes de que se marche.';
export const planResult=(state,success)=>{
 const plan=state.plan,all=chargesOf(state).length;
 if(plan.kind==='tail')return ['Seguimiento',planDone(state)?plan.meets:'Sin cita',planDone(state)];
 if(plan.need)return [swoopOf(plan).result,mine(state)+' para vosotros, '+lost(state)+' para ellos',planDone(state)];
 if(plan.kind==='swoop')return [swoopOf(plan).result,(all-chargesLeft(state))+' de '+all+(planDone(state)?'':' · Se fueron con el resto'),planDone(state)];
 if(plan.kind==='errand')return errandResult(plan,chargesOf(state),success);
 if(plan.kind==='sabotage')return ['Cargas',(all-chargesLeft(state))+' de '+all+(success?' · Todo por los aires':''),success];
 if(plan.kind==='breakout')return plan.trail?['Frontera',success?'Al otro lado los dos':'No cruzasteis',success]:['Encerrona',success?'Fuera los dos':'No salisteis',success];
 if(success&&plan.bring)return [plan.name,planHaul(state)?'Entregado con vida':'Muerto · Foto hecha',planHaul(state)||plan.deadPays===1];
 return [plan.name,plan.gone?'Se marchó':planDone(state)?'Fuera de combate':'Sigue en pie',planDone(state)];
};
export const PLAN_LABELS=Object.freeze({sabotage:'Sabotaje',breakout:'Salir de una encerrona',hunt:'Un hombre marcado'});
export const planLabel=plan=>handsOn(plan)?handsOn(plan).label:plan.kind==='tail'?'Seguir a alguien':plan.trail?'Cruzar una frontera':plan.bring?(plan.deadPays<1?'Captura: mejor vivo':'Vivo o muerto'):PLAN_LABELS[plan.kind];
export function planRequirement(plan){
 if(plan.kind==='tail')return 'Seguir a '+plan.name+' hasta su cita sin que se entere';
 if(plan.need)return 'Llevarse al menos '+plan.need+' de '+plan.charges.length+' antes que los otros';
 if(plan.kind==='swoop')return 'Llevarse '+(plan.charges.length===2?'las dos cosas':'las '+plan.charges.length+' cargas')+' antes de '+plan.leaves+' turnos';
 if(plan.kind==='errand')return errandRequirement(plan);
 return plan.kind==='sabotage'?'Colocar las '+plan.charges.length+' cargas y salir antes de la explosión':plan.trail?'Cruzar la frontera los dos':plan.kind==='breakout'?'Sacar a los dos operativos del edificio':plan.bring?'Traer vivo a '+plan.name+', o una foto si ha muerto ('+(plan.deadPays<1?'se paga el '+Math.round(plan.deadPays*100)+' %':'se paga igual')+')':'Dejar fuera de combate a '+plan.name+' antes de que se marche';
}
