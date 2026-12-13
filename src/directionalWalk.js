import {IDLE_DIRECTIONS,idleDirection} from './directionalIdle.js';
import {createDirectionalArtLoader,equippedWeaponArtKeys} from './directionalArtLoading.js';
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
// Keep full target enumeration for the R2 health probe.
export function walkKeysForSquad(agents){
 return new Set([...WALK_KEYS,...equippedWeaponArtKeys(agents)]);
}
export function loadDirectionalWalk(scene,base,loaded,agents=[],ImageClass=globalThis.Image){
 return createDirectionalArtLoader(scene,{targets:directionalWalkTargets(base),loaded,prefix:'premium-walk-',framesFor:walkAtlasFrames,keysForSquad:walkKeysForSquad,agents,ImageClass});
}
