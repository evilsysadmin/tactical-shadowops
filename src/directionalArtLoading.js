import {assetUrl,attemptUrl} from './assetUrl.js';
import {weaponDefinition} from './loadout.js';
import {directionalArtMetrics} from './directionalArtMetrics.js';
// Visual-only weapon families. Unknown categories never select an unrelated
// authored family. Fire mode, damage and attachments do not change the class.
export function weaponPoseClass(weapon){
 switch(weapon?.category){
  case 'pistols':return 'pistol';
  case 'smgs':return 'smg';
  // Two-handed long guns share the shoulder pose.
  case 'shotguns':
  case 'rifles':return 'rifle';
  default:return null;
 }
}

// Both slots are requested so switching an equipped weapon needs no new fetch.
export function equippedWeaponArtKeys(agents){
 const keys=new Set();
 for(const actor of agents??[]){
  const key=actor?.name==='Vega'?'vega':actor?.name==='Echo'?'echo':null;
  if(!key)continue;
  for(const slot of ['primary','secondary']){
   const family=weaponPoseClass(weaponDefinition(actor.loadout?.slots?.[slot]?.weapon));
   if(family)keys.add(key+'-'+family);
  }
 }
 return keys;
}
// A refused or slow request is asked for again: the session behind the art may
// have been renewing at that very moment, and giving up would leave everyone in
// the stand-in uniform for the whole mission. A picture that arrives broken is
// not retried. Registered art stays resident so a weapon switch never
// invalidates a texture in use.
export const ART_RETRY_DELAYS=Object.freeze([1500,4000,10000,20000,40000,60000]);
export function createDirectionalArtLoader(scene,{targets,loaded,prefix,framesFor,keysForSquad,agents=[],ImageClass=globalThis.Image,later=(run,ms)=>{const t=setTimeout(run,ms);t?.unref?.();}}){
 const urls=new Map(targets.map(t=>[t.key,t.url])),requested=new Set();
 const metrics=directionalArtMetrics(scene),kind=prefix.slice('premium-'.length,-1);
 function ensure(squad){
  for(const key of keysForSquad(squad)){
   const url=urls.get(key);
   if(!url||requested.has(key)||loaded.has(key))continue;
   requested.add(key);request(key,url);
  }
 }
 function request(key,url,attempt=0){
  const textureKey=prefix+key;
  metrics.request(textureKey,kind);
  const image=new ImageClass();let done=false;
  const finish=(ok,reason='network')=>{
   if(done)return;done=true;clearTimeout(timer);image.onload=image.onerror=null;
   if(!ok){
    metrics.failed(textureKey,reason);
    const wait=ART_RETRY_DELAYS[attempt];
    if(wait!==undefined)later(()=>{if(!loaded.has(key))request(key,url,attempt+1);},wait);
    return;
   }
   const frames=framesFor(image.naturalWidth,image.naturalHeight);
   if(!frames){metrics.failed(textureKey,'dimensions');return;}
   try{
    const texture=scene.textures.addImage(textureKey,image);
    if(!texture){metrics.failed(textureKey,'registration');return;}
    for(const f of frames)if(!texture.add(f.name,0,f.x,f.y,f.w,f.h))throw Error('directional frame registration failed');
    loaded.add(key);
    metrics.loaded(textureKey,image.naturalWidth,image.naturalHeight);
   }catch(error){metrics.failed(textureKey,'registration');scene.textures.remove(textureKey);console.warn('[directional art]',textureKey,error);}
  };
  const timer=setTimeout(()=>finish(false,'timeout'),15000);
  image.crossOrigin='anonymous';image.onload=()=>finish(true);image.onerror=()=>finish(false);image.src=attemptUrl(assetUrl(url),attempt);
 }
 ensure(agents);
 return ensure;
}
