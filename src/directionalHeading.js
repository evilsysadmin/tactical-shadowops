// Cosmetic quantization only: the simulation and legacy rotation still
// use their own continuous headings. Retain the current authored sector
// until the angle leaves its nominal 22.5-degree half-width plus 4 degrees.
const STEP=Math.PI/4;
export const HEADING_HYSTERESIS=4*Math.PI/180;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const validIndex=i=>Number.isInteger(i)&&i>=0&&i<8;
export function stableHeadingIndex(angle,previous){
 if(!Number.isFinite(angle))return validIndex(previous)?previous:0;
 const normalized=wrap(angle);
 if(validIndex(previous)&&Math.abs(wrap(normalized-previous*STEP))<=STEP/2+HEADING_HYSTERESIS)return previous;
 return ((Math.round(normalized/STEP)%8)+8)%8;
}
export function makeDirectionalHeading(){
 const headings=new WeakMap();
 return {sample(actor,angle){
  if(!(actor.hp>0)||actor.downed){
   headings.delete(actor);
   return stableHeadingIndex(angle)*STEP;
  }
  const index=stableHeadingIndex(angle,headings.get(actor));
  headings.set(actor,index);
  return index*STEP;
 }};
}
