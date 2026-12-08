import {OBSERVATION_RANGE} from './guardKnowledge.js';

// Only terrain cells seen by a living, conscious operative are remembered.
// Camera position, selected unit, enemies and security data are never inputs.
export function visibleTerrain(sim){
 const {w,h,state}=sim,visible=new Set();
 for(const a of state.agents){
  if(!(a.hp>0)||a.downed||a.hidden!=null||!Number.isFinite(a.x)||!Number.isFinite(a.y))continue;
  const minX=Math.max(0,Math.floor(a.x-OBSERVATION_RANGE)),maxX=Math.min(w-1,Math.floor(a.x+OBSERVATION_RANGE));
  const minY=Math.max(0,Math.floor(a.y-OBSERVATION_RANGE)),maxY=Math.min(h-1,Math.floor(a.y+OBSERVATION_RANGE));
  for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
   if(sim.cell(x,y)==='#')continue;
   const p={x:x+.5,y:y+.5};
   if(x===Math.floor(a.x)&&y===Math.floor(a.y)||Math.hypot(p.x-a.x,p.y-a.y)<=OBSERVATION_RANGE&&sim.sight(a,p)&&!sim.smokeBlocks(a,p))visible.add(y*w+x);
  }
 }
 return visible;
}
export function exploredTerrain(sim){
 const values=sim.state.exploredTiles;
 return new Set(Array.isArray(values)?values.filter(n=>Number.isSafeInteger(n)&&n>=0&&n<sim.w*sim.h):[]);
}
export function rememberTerrain(sim){
 const visible=visibleTerrain(sim),explored=exploredTerrain(sim);
 for(const n of visible)explored.add(n);
 const next=[...explored].sort((a,b)=>a-b);
 const old=sim.state.exploredTiles;
 if(!Array.isArray(old)||old.length!==next.length||next.some((n,i)=>n!==old[i]))sim.state.exploredTiles=next;
 return {visible,explored};
}
export function terrainShade(index,{visible,explored}){
 return visible.has(index)?0:explored.has(index)?.24:.56;
}
