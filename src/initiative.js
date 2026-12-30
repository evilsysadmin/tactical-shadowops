import {legSpeed} from './limbWounds.js';
// Combat order: whoever is quicker goes first. Outside combat nothing changes,
// the squad moves and then everyone else. Game balance only.
export const SPEED_BASE=50;
export const operativeSpeed=a=>(Number.isFinite(a?.speed)?a.speed:SPEED_BASE)-legSpeed(a);
export const guardSpeed=g=>(Number.isFinite(g?.ability?.mobility)?g.ability.mobility:SPEED_BASE)-legSpeed(g);
// A rival who heard the shooting and is hunting the squad is still in the fight.
export const fighting=g=>g?.hp>0&&!g.outside&&(g.engaged===true||g.mode==='combat'||g.alerted===true&&g.mode==='investigate');
const able=a=>a?.hp>0&&!a.downed;
// Blocks for one round, or null when nobody is fighting. Neighbours of one side
// share a block, so two operatives in a row still play together. The closing
// block (`env`) also runs everyone who is not in the fight, cameras included.
// Rounds follow each other without a pause, so the order is a wheel: it opens
// with the quickest operative, and rivals quicker still close the round, just
// before that operative's next moment. Nobody acts twice in a row.
export function initiativeOrder(agents,guards){
 const rivals=(guards??[]).map((g,index)=>({side:'guards',index,speed:guardSpeed(g),on:fighting(g)})).filter(r=>r.on);
 const squad=(agents??[]).map((a,index)=>({side:'squad',index,speed:operativeSpeed(a),on:able(a)})).filter(r=>r.on);
 if(!rivals.length||!squad.length)return null;
 // Ties go to the squad, then to the usual order.
 const line=[...squad,...rivals].sort((p,q)=>q.speed-p.speed||(p.side===q.side?p.index-q.index:p.side==='squad'?-1:1));
 const first=line.findIndex(e=>e.side==='squad'),wheel=[...line.slice(first),...line.slice(0,first)];
 const blocks=[];
 for(const {side,index} of wheel){const last=blocks.at(-1);if(last?.side===side)last.members.push(index);else blocks.push({side,members:[index]});}
 if(blocks.at(-1).side==='guards')blocks.at(-1).env=true;else blocks.push({side:'guards',members:[],env:true});
 return blocks;
}
const listed=(order,index)=>order.findIndex(b=>b.side==='guards'&&b.members.includes(index));
export const guardSlot=(order,index)=>{const at=listed(order,index);return at<0?order.length-1:at;};
export const guardActs=(turn,index)=>!turn.order||guardSlot(turn.order,index)===turn.slot;
// One entry per fighter, for the screen.
export function initiativeLine(turn){
 return (turn?.order??[]).flatMap((b,slot)=>b.members.map(index=>({side:b.side,index,state:slot<turn.slot?'done':slot===turn.slot?'now':'next'})));
}
