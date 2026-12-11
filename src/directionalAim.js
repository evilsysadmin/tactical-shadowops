import {idleAtlasFrames,idleDirection} from './directionalIdle.js';
// Visual-only weapon families. Unknown categories never select an unrelated
// authored family. Fire mode, damage and attachments do not change the class.
export function weaponPoseClass(weapon){
 switch(weapon?.category){
  case 'pistols':return 'pistol';
  case 'smgs':return 'smg';
  case 'rifles':return 'rifle';
  default:return null;
 }
}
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
export function loadDirectionalAim(scene,base,loaded){
 for(const {key,url} of directionalAimTargets(base)){
  const image=new Image();let done=false;
  const finish=ok=>{
   if(done)return;done=true;clearTimeout(timer);image.onload=image.onerror=null;
   if(!ok)return;
   const frames=idleAtlasFrames(image.naturalWidth,image.naturalHeight);
   if(!frames)return;
   const textureKey='premium-aim-'+key;
   try{
    const texture=scene.textures.addImage(textureKey,image);
    if(!texture)return;
    for(const f of frames)if(!texture.add(f.name,0,f.x,f.y,f.w,f.h))throw Error('aim frame registration failed');
    loaded.add(key);
   }catch(error){scene.textures.remove(textureKey);console.warn('[directional aim]',key,error);}
  };
  const timer=setTimeout(()=>finish(false),8000);
  image.crossOrigin='anonymous';image.onload=()=>finish(true);image.onerror=()=>finish(false);image.src=url;
 }
}
