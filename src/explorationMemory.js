import {OBSERVATION_RANGE} from './guardKnowledge.js';
import {FOG_EYES} from './openSky.js';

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
   if(x===Math.floor(a.x)&&y===Math.floor(a.y)||Math.hypot(p.x-a.x,p.y-a.y)<=OBSERVATION_RANGE*(sim.inFog?.(a,p)?FOG_EYES:1)&&sim.sight(a,p)&&!sim.smokeBlocks(a,p))visible.add(y*w+x);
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
// The same shade as a small picture, SHADE_CELL dots per tile: it fades from one
// floor tile to the next, stops dead at the walls, and a shelf is as well known
// as the best known floor next to it. "face" is how much of a wall's tile shows
// its front, which is as dark as the floor it looks onto.
export const SHADE_CELL=8;
export function terrainMap(sim,memory,face=0){
 const {w,h}=sim,wall=(x,y)=>x<0||y<0||x>=w||y>=h||sim.cell(x,y)==='#',own=new Float32Array(w*h),R=SHADE_CELL;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!wall(x,y))own[y*w+x]=terrainShade(y*w+x,memory);
 const shade=own.slice();
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!wall(x,y)&&own[y*w+x]&&sim.opaque?.(x,y))for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]])if(!wall(x+u,y+v)&&!sim.opaque(x+u,y+v))shade[y*w+x]=Math.min(shade[y*w+x],own[(y+v)*w+x+u]);
 const at=(x,y,mine)=>wall(x,y)?mine:shade[y*w+x],out=new Uint8ClampedArray(w*R*h*R);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  if(wall(x,y)){const a=face&&!wall(x,y+1)?shade[(y+1)*w+x]*.6:0;if(a)for(let j=Math.round(R*(1-face));j<R;j++)for(let i=0;i<R;i++)out[(y*R+j)*w*R+x*R+i]=a*255;continue;}
  const mine=shade[y*w+x];
  for(let j=0;j<R;j++)for(let i=0;i<R;i++){
   const u=(i+.5)/R-.5,v=(j+.5)/R-.5,sx=Math.sign(u),sy=Math.sign(v),fu=Math.abs(u),fv=Math.abs(v),side=at(x+sx,y,mine),up=at(x,y+sy,mine),far=wall(x+sx,y)&&wall(x,y+sy)?mine:at(x+sx,y+sy,(side+up)/2);
   out[(y*R+j)*w*R+x*R+i]=255*((mine*(1-fu)+side*fu)*(1-fv)+(up*(1-fu)+far*fu)*fv);
  }
 }
 return {alpha:out,width:w*R,height:h*R};
}

// The plan canvas uses object-fit:contain; ignore letterbox gutters and
// return only actual explored/visible tile centers. Never mutate memory here.
export function knownPlanPoint(sim,rect,clientX,clientY){
 if(!rect||![rect.left,rect.top,rect.width,rect.height,clientX,clientY,sim.w,sim.h].every(Number.isFinite)||rect.width<=0||rect.height<=0||sim.w<=0||sim.h<=0)return null;
 const scale=Math.min(rect.width/sim.w,rect.height/sim.h);
 const x=(clientX-rect.left-(rect.width-sim.w*scale)/2)/scale;
 const y=(clientY-rect.top-(rect.height-sim.h*scale)/2)/scale;
 if(x<0||y<0||x>=sim.w||y>=sim.h)return null;
 const tx=Math.floor(x),ty=Math.floor(y),index=ty*sim.w+tx;
 if(sim.cell(tx,ty)==='#'||(!exploredTerrain(sim).has(index)&&!visibleTerrain(sim).has(index)))return null;
 return {x:tx+.5,y:ty+.5};
}
