import {gameShotRoll} from './aimedShot.js';
// Going down is not dying. A round to the head kills; the rest mostly wounds,
// and more so the less it overdoes it. Fictional game balance only.
export const LETHAL=Object.freeze({base:25,overkill:1.5,most:85,blade:35,limb:5,critical:25});
const n=v=>Number.isFinite(v)&&v>0?v:0;
export const deathChance=({zone=null,over=0,blade=false,critical=false}={})=>zone==='head'?100:zone==='arms'||zone==='legs'?LETHAL.limb:blade?LETHAL.blade:Math.min(LETHAL.most,LETHAL.base+(critical?LETHAL.critical:0)+n(over)*LETHAL.overkill);
export const dies=(facts,seed,ordinal)=>gameShotRoll(seed??0,ordinal,12)<deathChance(facts);
// Somebody on the floor, still breathing, whom a brute could finish.
export const isWounded=g=>!!g&&g.hp===0&&g.dead!==true;
export const canBeFinished=g=>isWounded(g)&&!g.surrendered&&!g.stashed&&g.draggedBy==null;
export const deadCount=guards=>(guards??[]).filter(g=>g?.hp===0&&g.dead===true).length;
export const finishedCount=guards=>(guards??[]).filter(g=>g?.finished===true).length;
// Only what is on record: reports from before this told nobody apart.
export const deadIn=report=>Number.isSafeInteger(report?.dead)&&report.dead>=0?report.dead:null;
