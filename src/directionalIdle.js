import {createDirectionalArtLoader,equippedWeaponArtKeys} from './directionalArtLoading.js';
// Directional idle art has a fixed screen-up body axis. No world rotation of
// the bitmap: heading is baked into each authored pose. The legacy atlas
// remains authoritative for every other pose and missing directional assets.
export const IDLE_DIRECTIONS=Object.freeze(['e','se','s','sw','w','nw','n','ne']);
const KEYS=['vega','echo','guard','guard_elite','guard_heavy','guard_technical'];
// Enable only authored and published actor/family variants. Generic directional
// idle remains the fallback until the remaining families are ready.
const WEAPON_IDLE=Object.freeze([{actor:'vega',family:'pistol'},{actor:'vega',family:'smg'},{actor:'vega',family:'rifle'},{actor:'echo',family:'pistol'},{actor:'echo',family:'smg'},{actor:'echo',family:'rifle'}]);
// Existing encounter profiles select cosmetic art only, never gameplay rules.
export function guardIdleKey(profileId){
 switch(profileId){
  case 'security':return 'guard_heavy';
  case 'specialist':return 'guard_technical';
  case 'veteran':return 'guard_elite';
  default:return 'guard';
 }
}
export const DEFAULT_IDLE_SPRITE_BASE='https://pub-f0be1794299649a098887e77cc80047e.r2.dev/sprites/idle-v1';
export function directionalIdleTargets(base=DEFAULT_IDLE_SPRITE_BASE){
 if(typeof base!=='string'||!base.trim()||base.trim()==='off')return [];
 const root=base.trim().replace(/\/+$/,'');
 return [...KEYS.map(key=>({key,url:root+'/'+key+'_idle_8.webp'})),...WEAPON_IDLE.map(({actor,family})=>({key:actor+'-'+family,url:root+'/'+actor+'_idle_'+family+'_8.webp'}))];
}
export function idleDirection(angle){
 if(!Number.isFinite(angle))return 'e';
 const index=Math.round(angle/(Math.PI/4));
 return IDLE_DIRECTIONS[((index%8)+8)%8];
}
export function idleAtlasFrames(width,height){
 if(!Number.isInteger(width)||!Number.isInteger(height)||width!==height*2||height%2||height<128)return null;
 const cell=height/2;
 return IDLE_DIRECTIONS.map((name,i)=>({name,x:i%4*cell,y:Math.floor(i/4)*cell,w:cell,h:cell}));
}
export function directionalIdlePose(key,pose,angle,loaded,profileId,family){
 // Guards do not have matching walk sheets. Keep the equipped/profile
 // silhouette while walking rather than switch to the generic legacy guard.
 const guardWalk=key==='guard'&&(pose.frame==='walkA'||pose.frame==='walkB');
 if(!KEYS.includes(key)||(pose.frame!=='idle'&&!guardWalk))return null;
 const variant=WEAPON_IDLE.find(v=>v.actor===key&&v.family===family);
 const preferred=key==='guard'?guardIdleKey(profileId):variant?key+'-'+family:key;
 const selected=loaded.has(preferred)?preferred:key;
 if(!loaded.has(selected))return null;
 return {texture:'premium-idle-'+selected,frame:idleDirection(angle),rotation:0};
}
export function idleKeysForSquad(agents){
 return new Set([...KEYS,...equippedWeaponArtKeys(agents)]);
}
export function loadDirectionalIdle(scene,base,loaded,agents=[],ImageClass=globalThis.Image){
 return createDirectionalArtLoader(scene,{targets:directionalIdleTargets(base),loaded,prefix:'premium-idle-',framesFor:idleAtlasFrames,keysForSquad:idleKeysForSquad,agents,ImageClass});
}
