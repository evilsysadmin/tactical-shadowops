// Nobody walks a round all night without stopping: a cigarette, a look at the
// phone, two of them leaning together for a word. While it lasts they see and
// hear less. Dealt by the deployment, so loading the night again deals the same.
import {idle} from './nightEvents.js';
export const BREAKS=Object.freeze({
 smoke:Object.freeze({rounds:3,sight:3.1,hearing:.8,label:'Fuma un cigarro'}),
 phone:Object.freeze({rounds:2,sight:1.9,hearing:.7,label:'Mira el móvil'}),
 chat:Object.freeze({rounds:3,sight:2.7,hearing:.55,label:'Está de charla'})
});
export const CHAT_REACH=3.4;
const KEEN=new Set(['zealot','warlord','bodyguard','police']);
function mix(values){let n=2166136261;for(const v of values)n=Math.imul(n^v,16777619);n=Math.imul(n^(n>>>15),0x5bd1e995);return (n^(n>>>13))>>>0;}
export function plantBreaks(state,seed){
 if(state?.mode!=='turns'||!Number.isSafeInteger(seed)||state.raid||state.siege||state.eliminateAll)return false;
 state.breaks={seed:seed>>>0};return true;
}
// The round at which each of them next feels like stopping. Seasoned people
// hold out longer; some never stop at all.
const wait=(state,g,i,round)=>mix([state.breaks.seed,i+1,round])%5+({rookie:3,veteran:6,elite:9}[g.rank]??4);
const ready=(state,g,i)=>idle(state,g,i)&&!g.break&&!g.masked&&!KEEN.has(g.profile?.id)&&!g.face&&!g.closeDoor;
export const onBreak=g=>!!g?.break&&Object.hasOwn(BREAKS,g.break.kind)&&g.hp>0&&g.mode==='patrol'&&!g.engaged&&!g.alerted&&!g.surrendered&&!g.dozing;
export const breakSight=g=>onBreak(g)?BREAKS[g.break.kind].sight:Infinity;
export const breakHearing=g=>onBreak(g)?BREAKS[g.break.kind].hearing:1;
export const breakLabel=(g,round)=>onBreak(g)?BREAKS[g.break.kind].label+' · '+Math.max(1,g.break.until-round)+(g.break.until-round>1?' turnos':' turno'):'';
// Once per round, before the squad's turn. `fits` says whether a spot is fit to
// stop in (never in a doorway); `sight` whether two of them see each other.
export function advanceBreaks(state,{fits=()=>true,sight=()=>true}={}){
 if(!state.breaks||state.mode!=='turns')return [];
 const round=state.turn.round,began=[];
 state.guards.forEach((g,i)=>{
  if(g.break&&(!onBreak(g)||round>=g.break.until||g.break.with!=null&&!onBreak(state.guards[g.break.with]))){delete g.break;g.breakAt=round+wait(state,g,i,round);}
 });
 // The alarm is ringing: nobody is thinking about cigarettes.
 if(state.lockdown||state.compromised)return began;
 state.guards.forEach((g,i)=>{
  if(!ready(state,g,i))return;
  if(!Number.isInteger(g.breakAt)){g.breakAt=round+wait(state,g,i,0);return;}
  if(round<g.breakAt||!fits(g))return;
  const other=state.guards.findIndex((o,j)=>j!==i&&ready(state,o,j)&&Math.hypot(o.x-g.x,o.y-g.y)<=CHAT_REACH&&fits(o)&&sight(g,o)),roll=mix([state.breaks.seed,i+1,round,7])%100;
  const start=(who,kind,mate)=>{who.break={kind,until:round+BREAKS[kind].rounds,...(mate!=null?{with:mate}:{})};who.route=[];began.push({guard:state.guards.indexOf(who),kind});};
  if(other>=0){const o=state.guards[other];start(g,'chat',other);start(o,'chat',i);g.angle=Math.atan2(o.y-g.y,o.x-g.x);o.angle=Math.atan2(g.y-o.y,g.x-o.x);}
  else start(g,roll<55?'smoke':'phone');
 });
 return began;
}
// What two of them talk about. Each pair goes through its own conversation.
export const CHATS=Object.freeze([
 Object.freeze(['¿Viste el partido?','No me hables del partido.','El árbitro, vamos.','Siempre es el árbitro.']),
 Object.freeze(['Mi cuñado vende un coche.','¿El rojo?','El que no arranca.','Entonces no lo vende.']),
 Object.freeze(['¿A ti te han pagado?','La mitad.','A mí me dicen que mañana.','Eso me dijeron ayer.']),
 Object.freeze(['Qué frío hace aquí.','Pues ponte a andar.','Ya he andado.','Se nota.']),
 Object.freeze(['¿Tú has oído algo?','A ti, toda la noche.','Digo fuera.','Fuera no pasa nada nunca.']),
 Object.freeze(['Mi hija quiere ser notaria.','¿Notaria?','Dice que no madrugan.','Chica lista.']),
 Object.freeze(['¿Te queda café?','Se lo ha acabado el nuevo.','Otra vez el nuevo.','Otra vez.']),
 Object.freeze(['En mi pueblo esto no pasa.','¿El qué?','Nada. No pasa nada.','Aquí tampoco.']),
 Object.freeze(['Yo esto lo dejo en marzo.','Eso dijiste el año pasado.','Era otro marzo.','Ya.'])
]);
export function chatLine(g,i,step,seed=0){
 if(!onBreak(g)||g.break.kind!=='chat')return null;
 const first=i<g.break.with,talk=CHATS[mix([seed,Math.min(i,g.break.with)+1,g.break.until])%CHATS.length];
 const line=step%2===(first?0:1)?talk[step]:null;return line??null;
}
