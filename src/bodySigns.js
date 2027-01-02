import {sleeps} from './helpUp.js';
// What a body on the floor says from afar: shot, it stains the floor; only put
// to sleep, it breathes; being shaken awake, it stirs. Looks only.
export const STAIN=Object.freeze({color:0x3d0b0d,edge:0x5a1416,seconds:3.2,drops:9});
const part=(seed,n)=>{const v=Math.sin(seed*127.1+n*311.7)*43758.5453;return v-Math.floor(v);};
export const bodySign=(guard,round=0)=>{
 if(!guard||guard.hp!==0||guard.stashed||guard.dog)return null;
 if(guard.shotDown||guard.dead)return 'stain';
 return sleeps(guard)?Number.isInteger(guard.shaken)&&guard.shaken>=round-1?'stirring':'asleep':null;
};
// The same body always leaves the same stain, and it spreads as it cools.
export function stainDrops(seed,grown=1){
 const k=.35+.65*Math.max(0,Math.min(1,grown));
 return Array.from({length:STAIN.drops},(_,n)=>{const a=part(seed,n)*Math.PI*2,far=n?11+part(seed,n+20)*12:0;return {dx:Math.cos(a)*far*k,dy:Math.sin(a)*far*k*.7,r:(n?3+part(seed,n+40)*6:15)*k};});
}
// Three letters, one after another, each rising and fading.
export function breaths(time,still=false){
 return [0,1,2].map(n=>{const t=still?(n+1)/4:((time/3.6+n/3)%1+1)%1;return {dx:10+t*15,dy:-8-t*27,size:2+t*2.8,alpha:Math.sin(Math.PI*t)*.85};});
}
