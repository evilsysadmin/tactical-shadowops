import {masksWorn,normalizeMasks} from './balaclava.js';
import {coldEnough} from './weather.js';
import {skyIn} from './localSky.js';
// Thin gloves: whatever is touched without them keeps the fingers that touched
// it. In the cold nobody looks at them twice; in July they are a question.
export const GLOVES=Object.freeze({id:'gloves',name:'Guantes finos',price:3,stock:20,talk:14,note:'No dejáis huellas en lo que tocáis. Con calor, unos guantes dan que pensar a la policía.'});
export const PRINT=2,PRINTS_MOST=12;
export const GLOVES_PICTURE='data:image/svg+xml,'+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 90'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop stop-color='#54504a'/><stop offset='.55' stop-color='#2b2825'/><stop offset='1' stop-color='#151311'/></linearGradient><g id='h'><path d='M15 82c0-9 1-16-2-23C9 50 3 43 5 39c2-3 7-1 10 4l5 7c1-12 0-24 1-34 0-5 7-5 7 0l2 23c1-10 1-22 3-31 1-5 8-4 8 1l-1 31c2-9 4-19 6-26 2-5 8-3 7 2l-5 28c3-6 5-11 8-15 3-4 8-1 6 4-4 10-7 21-9 31-1 7-2 12-2 18z' fill='url(#g)' stroke='#0c0b0a' stroke-width='1.2'/><path d='M15 75h36M21 57c7 3 17 3 25 0M24 40v9M35 38v11M45 42l-2 9' fill='none' stroke='#857c6e' stroke-width='1' stroke-opacity='.6'/></g></defs><use href='#h' transform='translate(2 2) rotate(-6 30 50)'/><use href='#h' transform='matrix(-1 0 0 1 118 2) rotate(-6 30 50)'/></svg>");
export const applyGloves=(agents,raw)=>normalizeMasks(raw).seats.forEach((on,i)=>{if(agents[i])agents[i].gloved=on;});
// Each thing is counted once, however many times it is handled.
export function leavePrint(state,agent,key){
 if(!agent||agent.gloved)return false;const held=Array.isArray(state.prints)?state.prints:[];if(held.includes(key)||held.length>=64)return false;state.prints=[...held,key];return true;
}
export const printHeat=count=>Number.isFinite(count)&&count>0?Math.min(PRINTS_MOST,count*PRINT):0;
// How many of them would have to explain their hands in that town today.
export const glovesOdd=(wallet,city,at=new Date())=>city&&!coldEnough(skyIn(city,at))?masksWorn({masks:wallet?.gloves}):0;
