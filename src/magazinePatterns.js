import {BEST_FIRST} from './ammoJam.js';
// Each operative's preferred load per weapon, remembered between missions
// and visits: the order of the magazine and the reserve by quality.
export const MAGAZINE_PATTERNS_KEY='tactical-shadowops.magazine-patterns.v1';
const MAX_PATTERNS=64;
const safe=n=>Number.isSafeInteger(n)&&n>=0?n:0;
export const patternKey=need=>need?.owner&&need?.key&&need?.weapon?need.owner+':'+need.key+':'+need.weapon:null;
function cleanPattern(p){
 if(!p||typeof p!=='object')return null;
 const magazine=(Array.isArray(p.magazine)?p.magazine:[]).filter(q=>BEST_FIRST.includes(q)).slice(0,200);
 const reserve={};for(const q of BEST_FIRST)if(safe(p.reserve?.[q]))reserve[q]=Math.min(p.reserve[q],1000);
 return {magazine,reserve};
}
export function readPatterns(storage){
 try{
  const raw=JSON.parse(storage?.getItem(MAGAZINE_PATTERNS_KEY)??'{}'),out={};
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return {};
  for(const [k,p] of Object.entries(raw).slice(-MAX_PATTERNS)){const c=cleanPattern(p);if(typeof k==='string'&&k.length<200&&c)out[k]=c;}
  return out;
 }catch{return {};}
}
export function writePattern(storage,need,load){
 const key=patternKey(need);if(!key)return false;
 const all=readPatterns(storage);delete all[key];
 const clean=load?cleanPattern(load):null;if(clean)all[key]=clean;
 const kept=Object.fromEntries(Object.entries(all).slice(-MAX_PATTERNS));
 try{storage?.setItem(MAGAZINE_PATTERNS_KEY,JSON.stringify(kept));return true;}catch{return false;}
}
export const patternsFor=(storage,needs)=>{const all=readPatterns(storage);return (needs??[]).map(n=>all[patternKey(n)]??null);};
