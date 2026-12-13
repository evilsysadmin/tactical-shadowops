import {IDLE_DIRECTIONS,idleDirection} from './directionalIdle.js';
import {weaponPoseClass} from './directionalAim.js';
import {weaponDefinition} from './loadout.js';
// The simulation records cumulative actual travel in tile units. Preserve the
// legacy half-tile gait cycle, now with four authored poses instead of two.
export const WALK_CYCLE_DISTANCE=.5;
const WALK_KEYS=Object.freeze(['vega','echo']);
// Only enable independently authored, reported uploaded weapon variants.
const WEAPON_WALK=Object.freeze([{actor:'vega',family:'pistol'},{actor:'vega',family:'smg'},{actor:'vega',family:'rifle'},{actor:'echo',family:'pistol'},{actor:'echo',family:'smg'},{actor:'echo',family:'rifle'}]);
export const DEFAULT_WALK_SPRITE_BASE='https://pub-f0be1794299649a098887e77cc80047e.r2.dev/sprites/walk-v1';
export function directionalWalkTargets(base=DEFAULT_WALK_SPRITE_BASE){
 if(typeof base!=='string'||!base.trim()||base.trim()==='off')return [];
 const root=base.trim().replace(/\/+$/,'');
 return [...WALK_KEYS.map(key=>({key,url:root+'/'+key+'_walk_8x4.webp'})),...WEAPON_WALK.map(({actor,family})=>({key:actor+'-'+family,url:root+'/'+actor+'_walk_'+family+'_8x4.webp'}))];
}
export function walkAtlasFrames(width,height){
 if(!Number.isInteger(width)||!Number.isInteger(height)||height!==width*2||width%4||width<256)return null;
 const cell=width/4;
 return IDLE_DIRECTIONS.flatMap((dir,row)=>Array.from({length:4},(_,col)=>({name:dir+'-'+col,x:col*cell,y:row*cell,w:cell,h:cell})));
}
export function walkPhase(stride){
 if(!Number.isFinite(stride)||stride<=0)return 0;
 return Math.floor((stride%WALK_CYCLE_DISTANCE)/WALK_CYCLE_DISTANCE*4);
}
export function directionalWalkPose(key,pose,angle,stride,loaded,family){
 if(!WALK_KEYS.includes(key)||!['walkA','walkB'].includes(pose.frame))return null;
 const variant=WEAPON_WALK.find(v=>v.actor===key&&v.family===family);
 const preferred=variant?key+'-'+family:key;
 const selected=loaded.has(preferred)?preferred:key;
 if(!loaded.has(selected))return null;
 return {texture:'premium-walk-'+selected,frame:idleDirection(angle)+'-'+walkPhase(stride),rotation:0};
}
// Keep the full target catalog for CI. Runtime requests generic fallback
// plus the families actually equipped in either slot, not the whole catalog.
export function walkKeysForSquad(agents){
 const keys=new Set(WALK_KEYS);
 for(const actor of agents??[]){
  const key=actor?.name==='Vega'?'vega':actor?.name==='Echo'?'echo':null;
  if(!key)continue;
  for(const slot of ['primary','secondary']){
   const family=weaponPoseClass(weaponDefinition(actor.loadout?.slots?.[slot]?.weapon));
   if(WEAPON_WALK.some(v=>v.actor===key&&v.family===family))keys.add(key+'-'+family);
  }
 }
 return keys;
}
export function loadDirectionalWalk(scene,base,loaded,agents=[],ImageClass=globalThis.Image){
 const targets=new Map(directionalWalkTargets(base).map(t=>[t.key,t.url]));
 const requested=new Set();
 function ensure(squad){
 for(const key of walkKeysForSquad(squad)){
  const url=targets.get(key);
  if(!url||requested.has(key)||loaded.has(key))continue;
  requested.add(key);
  const image=new ImageClass();let done=false;
  const finish=ok=>{
   if(done)return;done=true;clearTimeout(timer);image.onload=image.onerror=null;
   if(!ok)return;
   const frames=walkAtlasFrames(image.naturalWidth,image.naturalHeight);
   if(!frames)return;
   const textureKey='premium-walk-'+key;
   try{
    const texture=scene.textures.addImage(textureKey,image);
    if(!texture)return;
    for(const f of frames)if(!texture.add(f.name,0,f.x,f.y,f.w,f.h))throw Error('walk frame registration failed');
    loaded.add(key);
   }catch(error){scene.textures.remove(textureKey);console.warn('[directional walk]',key,error);}
  };
  const timer=setTimeout(()=>finish(false),8000);
  image.crossOrigin='anonymous';image.onload=()=>finish(true);image.onerror=()=>finish(false);image.src=url;
 }
 }
 ensure(agents);
 return ensure;
}
