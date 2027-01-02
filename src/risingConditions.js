import {aimWound,isBleeding,legPace,LIMB} from './limbWounds.js';
import {woundApPenalty} from './woundReadiness.js';
import {weaponJammed} from './loadout.js';
import {COVER_HIT_PENALTY,farPenalty} from './shotModel.js';
// What weighs on an operative rises over their head for a moment, one line on
// top of the other: when it lands, and all together when they take aim. The
// figures are the ones the shot really uses. Presentation only.
export const RISE=Object.freeze({seconds:2.6,step:.16,climb:30,line:16,most:6});
const aim=(n,why)=>n>0?'−'+n+' a dar · '+why:'';
// Every lasting trouble as a number that only grows when it gets worse.
export function troubles(agent,{kick=0,wear=0}={}){
 if(!(agent?.hp>0)||agent.downed)return [];
 const slow=Math.round((1-legPace(agent))*100),arm=aimWound(agent),ap=woundApPenalty(agent);
 return [
  {key:'jam',value:weaponJammed(agent.loadout)?1:0,text:'Encasquillada'},
  {key:'kick',value:kick,text:aim(kick,'retroceso'),aim:true},
  {key:'arm',value:arm,text:aim(arm,'brazo herido'),aim:true},
  {key:'wear',value:wear,text:aim(wear,'arma gastada'),aim:true},
  {key:'legs',value:slow,text:'−'+slow+' % de paso · pierna herida'},
  {key:'ap',value:ap,text:'−'+ap+' AP · malherido'},
  {key:'bleed',value:isBleeding(agent)?1:0,text:'−'+LIMB.bleed+' de vida por turno · sangra'}
 ].filter(t=>t.value>0);
}
// What this one shot has against it, on top of what the shooter carries.
export function shotTroubles(plan,{scatter=false}={}){
 if(!plan?.visible)return [];const far=farPenalty(plan.distance,plan.optimal,scatter);
 return [{key:'far',value:far,text:aim(far,'lejos')},{key:'cover',value:plan.cover==='partial'?COVER_HIT_PENALTY:0,text:aim(COVER_HIT_PENALTY,'a cubierto')}].filter(t=>t.value>0);
}
export function makeRises(){
 let seen=new WeakMap(),aimed=new Map(),live=[];
 const raise=(agent,lines,now)=>{
  live=live.filter(r=>now-r.at<RISE.seconds);const mine=live.filter(r=>r.agent===agent),from=Math.max(now,...mine.map(r=>r.at+RISE.step));
  const fresh=lines.filter(l=>!mine.some(r=>r.text===l.text)).slice(0,RISE.most).map((l,i)=>({agent,text:l.text,at:from+i*RISE.step}));
  live.push(...fresh);return fresh;
 };
 return {
  reset(){seen=new WeakMap();aimed=new Map();live=[];},
  // The first look at somebody only takes note, so loading a game shows nothing.
  watch(agents,costsOf,now){
   const out=[];
   for(const a of agents){
    const rows=troubles(a,costsOf(a)),old=seen.get(a),gun=a.loadout?.weapon;seen.set(a,{gun,values:new Map(rows.map(r=>[r.key,r.value]))});
    if(old)out.push(...raise(a,rows.filter(r=>r.value>(old.values.get(r.key)??0)&&(r.key!=='wear'||old.gun!==gun)),now));
   }
   return out;
  },
  // Once per turn and target: sweeping the pointer over them is not news.
  aim(agent,target,round,costs,plan,now,options){
   const key=round+'|'+target;if(aimed.get(agent)?.has(key))return [];
   const rows=[...troubles(agent,costs).filter(t=>t.aim),...shotTroubles(plan,options)];if(!rows.length)return [];
   if(aimed.get(agent)?.round!==round)aimed.set(agent,Object.assign(new Set(),{round}));aimed.get(agent).add(key);
   return raise(agent,rows,now);
  },
  // Each newer line pushes the ones before it further up.
  frame(now,reduced=false){
   live=live.filter(r=>now-r.at<RISE.seconds);
   return live.map(r=>{const age=now-r.at,t=age/RISE.seconds,above=live.filter(o=>o.agent===r.agent&&o.at>r.at&&now>=o.at).length;
    return {rise:r,alpha:age<0?0:Math.min(1,age/.1)*(t<.7?1:Math.max(0,1-(t-.7)/.3)),up:above*RISE.line+(reduced?0:RISE.climb*(1-(1-Math.max(0,t))**2)),scale:reduced||age<0?1:1+.35*Math.max(0,1-age/.14)};});
  },
  count:()=>live.length
 };
}
// Where a line goes, all in screen pixels: over the head, or falling from the
// feet when there is no room above; never off the side nor under the crew cards.
export const CARDS=Object.freeze({right:226,bottom:172}),HEADROOM=150;
export function riseSpot({x,y,up,width,zoom=1,viewWidth}){
 const down=y-34*zoom-HEADROOM<0,top=down?y+(46+up)*zoom:y-(34+up)*zoom,half=width/2,left=top-20<CARDS.bottom?CARDS.right:6;
 return {x:Math.max(left+half,Math.min(viewWidth-6-half,x)),y:top,down};
}
