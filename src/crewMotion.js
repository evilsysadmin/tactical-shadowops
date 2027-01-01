import {IDLE_DIRECTIONS,idleDirection} from './directionalIdle.js';
import {CREW_HANDS} from './crewHands.js';
import {FIRE_HANDS} from './fireHands.js';
export const FIRE_SHEET='_fire_8x8';
export const FIRE_CREW=Object.freeze(Object.keys(FIRE_HANDS));
// The crew in motion: a full running cycle, sneaking steps and the stances
// of a fight, all drawn from one articulated body so nobody changes shape
// between them. Presentation only. Each sheet is eight headings by eight cells.
export const MOTION_SHEETS=Object.freeze({walk:'_walk_8x8',run:'_run_8x8',sneak:'_sneak_8x8',stance:'_stance_8x8'});
export const STANCES=Object.freeze(['idle','aim','fire','hit','crouch','crouchaim','crouchfire','half']);
// Tiles covered by one whole cycle, two steps: long at a run, short crouched.
export const MOTION_CYCLE=Object.freeze({walk:1.15,run:1.6,sneak:.85});
const DROP=.13;
export const motionFrames=(w,h)=>w===h&&w%8===0&&w>=1024?IDLE_DIRECTIONS.flatMap((dir,row)=>Array.from({length:8},(_,col)=>({name:dir+'-'+col,x:col*w/8,y:row*h/8,w:w/8,h:h/8}))):null;
export function motionPhase(kind,stride){
 const cycle=MOTION_CYCLE[kind];
 return Number.isFinite(stride)&&stride>0?Math.floor(stride%cycle/cycle*8)%8:0;
}
// Which sheet and column a figure needs now. `fx` is the frame of combat it is
// living: a shot kicks, a wound staggers, getting down passes through halfway.
export function motionCell(pose,stride,{shooting=false,recoil=0,hit=0,dropping=false,walking=false}={}){
 const low=/^(crouch|sneak)/.test(pose.frame),stance=name=>({sheet:'stance',col:STANCES.indexOf(name)});
 if(shooting&&recoil>.35)return stance(low?'crouchfire':'fire');
 if(hit>.25&&!low)return stance('hit');
 if(/aim/i.test(pose.frame))return stance(low?'crouchaim':'aim');
 if(dropping)return stance('half');
 if(/^sneak/.test(pose.frame))return {sheet:'sneak',col:motionPhase('sneak',stride)};
 if(/^walk/.test(pose.frame)){const kind=walking?'walk':'run';return {sheet:kind,col:motionPhase(kind,stride)};}
 return stance(low?'crouch':'idle');
}
// Where the right hand is, as a fraction of the figure's size from its centre.
export function motionHand(key,cell,angle){
 const hands=cell.sheet==='fire'?FIRE_HANDS[key]:CREW_HANDS[key]?.[cell.sheet];
 const at=hands?.[IDLE_DIRECTIONS.indexOf(idleDirection(angle))]?.[cell.col];
 return at?{x:at[0]/1000,y:at[1]/1000}:null;
}
export const fireColumn=(recoil,low=false)=>(low?4:0)+Math.min(3,Math.max(0,Math.round((1-(recoil??0))*3)));
export function motionPose(key,pose,angle,stride,loaded,fx){
 if(!CREW_HANDS[key]||!['run','sneak','stance'].every(name=>loaded.has(key+'-'+name)))return null;
 const low=/^(crouch|sneak)/.test(pose.frame);
 const aiming=/aim/i.test(pose.frame)&&!(fx?.hit>.25&&!low);
 const cycle=loaded.has(key+'-fire')&&FIRE_HANDS[key]&&(fx?.shooting?!fx.reduced:aiming);
 // Until the walking sheet arrives they take the running one.
 if(fx?.walking&&!loaded.has(key+'-walk'))fx={...fx,walking:false};
 const cell=cycle?{sheet:'fire',col:fireColumn(fx?.shooting?fx.recoil:0,low)}:motionCell(pose,stride,fx);
 return {texture:'premium-crew-'+key+'-'+cell.sheet,frame:idleDirection(angle)+'-'+cell.col,rotation:0,crouched:/^(crouch|sneak)/.test(pose.frame),hand:motionHand(key,cell,angle)};
}
// Remembers when each one last went down or got up, in drawing time.
export function makePostures(){
 const seen=new WeakMap();
 return (actor,low,now,reduced=false)=>{
  const was=seen.get(actor);
  if(!was){seen.set(actor,{low,at:-Infinity});return false;}
  if(was.low!==low){was.low=low;was.at=now;}
  return !reduced&&now>=was.at&&now-was.at<DROP;
 };
}
