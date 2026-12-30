import {HOME} from './worldMap.js';
// Work the same town again and again and somebody at the station says the word
// gang. Quiet work takes longer to notice; noise draws the line by itself. Loud
// nights in two towns of one country end up on the same desk.
export const REMEMBERS=6,LOUD_CASE=25,AGAIN=5,LOUDER=.25,SHARED=.4;
const COUNTRY=Object.freeze({[HOME.city]:'es','Madrid':'es','Valencia':'es','Marbella':'es','Perpiñán':'fr','Marsella':'fr'});
export const countryOf=city=>COUNTRY[city]??city;
export function normalizeTrail(raw,settled){
 const seen=new Set();
 return (Array.isArray(raw)?raw:[]).filter(c=>typeof c?.city==='string'&&/^[\p{L} ]{2,24}$/u.test(c.city)&&Number.isSafeInteger(c.run)&&c.run>0&&c.run<=settled&&c.run>settled-REMEMBERS&&!seen.has(c.run)&&seen.add(c.run))
  .slice(-REMEMBERS).map(c=>({run:c.run,city:c.city,...(c.loud===true?{loud:true}:{})}));
}
// An errand nobody noticed is not a case. `noise` is what the night was worth in full.
export function trailAfter(raw,{run,city,noise=0,errand=false}){
 const old=normalizeTrail(raw,run).filter(c=>c.run!==run);
 return city&&!(errand&&!noise)?normalizeTrail([...old,{run,city,...(noise>=LOUD_CASE?{loud:true}:{})}],run):old;
}
// Towns of the same country whose loud nights the police read together.
export function linkedTowns(trail,city){
 const list=Array.isArray(trail)?trail:[];if(!list.some(c=>c.loud&&c.city===city))return [];
 return [...new Set(list.filter(c=>c.loud&&c.city!==city&&countryOf(c.city)===countryOf(city)).map(c=>c.city))];
}
// What the pattern adds to a night: more here, and a share in the linked towns.
export function patternHeat(trail,run,city,gain){
 const before=trail.filter(c=>c.run!==run&&c.city===city),again=trail.some(c=>c.run===run)?Math.min(3,Math.max(0,before.length-1))*AGAIN:0;
 const here=again+(gain?Math.round(gain*LOUDER*Math.min(3,before.filter(c=>c.loud).length)):0),share=Math.round(gain*SHARED);
 return {here,elsewhere:share&&trail.some(c=>c.run===run&&c.loud)?Object.fromEntries(linkedTowns(trail,city).map(t=>[t,share])):{}};
}
