import {stillArmed} from './heldRival.js';
// Somebody put to sleep without a shot is only asleep. A colleague who finds him
// shakes him for a round and the next one he is up: sore, warned, and with bare
// hands if he was searched meanwhile. Hide him, or be quick. Game balance only.
export const HELP_UP=Object.freeze({reach:1.6,hp:40,fists:'nudillos'});
export const sleeps=g=>g?.asleep===true&&g.hp===0&&!g.dog&&!g.shotDown&&!g.dead&&!g.finished&&!g.surrendered&&!g.stashed&&!g.released&&!g.woken&&!g.face?.duel&&g.draggedBy==null;
const free=(o,g)=>o!==g&&o.hp>0&&!o.dog&&!o.engaged&&!o.outside&&!o.fleeing&&!o.dozing&&o.mode!=='combat'&&o.mode!=='suspect';
// Who is beside him with nothing better to do, and sees none of the squad.
export const helperFor=(g,guards,{sight,busy=()=>false})=>guards.filter(o=>free(o,g)&&Math.hypot(o.x-g.x,o.y-g.y)<=HELP_UP.reach&&sight(o,g)&&!busy(o)).sort((p,q)=>Math.hypot(p.x-g.x,p.y-g.y)-Math.hypot(q.x-g.x,q.y-g.y))[0]??null;
export function standUp(g){
 const bare=g.searched===true||!stillArmed(g);
 g.hp=Math.min(HELP_UP.hp,g.maxHp??HELP_UP.hp);g.woken=true;g.alerted=true;g.discovered=false;g.route=[];
 for(const k of ['asleep','shaken','downSpot'])delete g[k];
 if(bare&&!(g.inventory?.equipment??[]).some(e=>e?.group==='weapons'&&e.quantity>0))g.steel=HELP_UP.fists;
 return bare;
}
