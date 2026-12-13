import {idleAtlasFrames,idleDirection} from './directionalIdle.js';
import {createDirectionalArtLoader,equippedWeaponArtKeys} from './directionalArtLoading.js';
export {weaponPoseClass} from './directionalArtLoading.js';
const AIM_FAMILIES=Object.freeze({vega:Object.freeze(['pistol','smg','rifle']),echo:Object.freeze(['pistol','smg','rifle'])});
export const DEFAULT_AIM_SPRITE_BASE='https://pub-f0be1794299649a098887e77cc80047e.r2.dev/sprites/aim-v1';
export function directionalAimTargets(base=DEFAULT_AIM_SPRITE_BASE){
 if(typeof base!=='string'||!base.trim()||base.trim()==='off')return [];
 const root=base.trim().replace(/\/+$/,'');
 return Object.entries(AIM_FAMILIES).flatMap(([key,families])=>families.map(family=>({key:key+'-'+family,url:root+'/'+key+'_aim_'+family+'_8.webp'})));
}
export function directionalAimPose(key,pose,angle,family,loaded){
 if(!Object.hasOwn(AIM_FAMILIES,key)||pose.frame!=='aim'||!AIM_FAMILIES[key].includes(family))return null;
 const id=key+'-'+family;
 if(!loaded.has(id))return null;
 return {texture:'premium-aim-'+id,frame:idleDirection(angle),rotation:0};
}
export function loadDirectionalAim(scene,base,loaded,agents=[],ImageClass=globalThis.Image){
 return createDirectionalArtLoader(scene,{targets:directionalAimTargets(base),loaded,prefix:'premium-aim-',framesFor:idleAtlasFrames,keysForSquad:equippedWeaponArtKeys,agents,ImageClass});
}
