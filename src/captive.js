import {planHaul,planMark} from './missionPlan.js';
// A man wanted alive does not stay asleep all the way to the van. A few rounds
// after somebody starts pulling he comes round: he shouts, and he pulls back.
// He can be put out again, for less time each time, and a head only takes so
// many blows. Whoever gave himself up walks along and says nothing.
export const STIRS=4,STIRS_LEAST=2,SHOUT_REACH=6,PULLS_BACK=2,HUSH_AP=2;
export const TOO_MANY=Object.freeze([0,15,35,60]);
const whole=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
export const validCaptive=c=>c===undefined||!!c&&whole(c.calm,0,STIRS)&&whole(c.blows,0,20);
export const captiveMark=state=>planHaul(state)&&!planMark(state).surrendered?planMark(state):null;
export const captiveAwake=state=>!!captiveMark(state)&&state.plan.captive?.calm===0;
export const hushOdds=state=>TOO_MANY[Math.min(TOO_MANY.length-1,state?.plan?.captive?.blows??0)];
// Starts with the first pull.
export function startCaptive(state){if(captiveMark(state)&&!state.plan.captive)state.plan.captive={calm:STIRS,blows:0};}
// Once per round: nothing, 'stirs' one round before, 'wakes', or 'shouts'.
export function advanceCaptive(state){
 const c=captiveMark(state)&&state.plan.captive;if(!c)return null;
 if(c.calm===0)return 'shouts';
 c.calm--;return c.calm===0?'wakes':c.calm===1?'stirs':null;
}
// The same blow always ends the same way, whatever is tried first.
export function hushCaptive(state,roll){
 const c=state.plan.captive,odds=hushOdds(state);c.blows++;
 if(roll%100<odds){planMark(state).dead=true;return 'dead';}
 c.calm=Math.max(STIRS_LEAST,STIRS-c.blows);return 'quiet';
}
export function captiveNotice(state){
 const c=captiveMark(state)&&state.plan.captive;if(!c)return '';
 return c.calm===0?state.plan.name.toUpperCase()+' GRITA':c.calm===1?state.plan.name.toUpperCase()+' SE REMUEVE':'';
}
