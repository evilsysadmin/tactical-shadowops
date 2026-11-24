// R2 bucket root already represents shadowops-rpg; object keys start at sprites/v1.
export const DEFAULT_SPRITE_BASE='https://pub-57af87cf68dd40d9abc4f4c8f214a3f8.r2.dev/sprites/v1';
export const SHEETS={vega:'vega_tactical_operative_sprite_sheet.webp',echo:'echo_tactical_operative_sprite_sheet.webp',guard:'security_guard_sprite_sheet.webp',props:'tactical_props_sprite_sheet.webp'};
export const spriteUrl=(base,key)=>base.replace(/\/+$/,'')+'/'+SHEETS[key];
// Source frames are hand-checked against the generated 1254px sheets.
// Standing/crouched NE frames share the same facing; no mixing opposite directions.
export const ACTOR_FRAMES={
 idle:[45,35,250,260],walkA:[350,35,250,260],walkB:[660,35,250,260],aim:[945,35,280,260],
 crouch:[45,350,250,260],crouchAim:[970,365,250,245],sneakA:[350,350,250,260],sneakB:[660,350,250,260],
 down:[950,960,290,294]
};
export const PROP_FRAMES={desk:[650,75,225,240],cabinet:[90,345,170,300],crate:[340,390,265,225],dossier:[665,380,225,240],lowCabinet:[950,660,270,270],server:[360,640,225,300]};
export function actorPose(p,angle,moving,shooting=false){
 const step=Math.floor((p.stride||0)*4)%2;
 if(p.hp===0)return {frame:'down',rotation:0,size:44};
 if(p.crouch){if(shooting||p.target!=null)return {frame:'crouchAim',rotation:angle-.24,size:44};if(moving)return {frame:step?'sneakB':'sneakA',rotation:angle+Math.PI/4,size:44};return {frame:'crouch',rotation:angle-Math.PI/2,size:44};}
 if(shooting||p.mode==='combat'||p.target!=null)return {frame:'aim',rotation:angle+Math.PI/4,size:44};
 if(moving)return {frame:step?'walkB':'walkA',rotation:angle+Math.PI/4,size:44};
 return {frame:'idle',rotation:angle-Math.PI/2,size:44};
}
export function actorKey(p,hostile){return hostile?'guard':p.name==='Echo'?'echo':'vega';}
export function propFor(x,y){return ['desk','cabinet','crate','lowCabinet','server'][(x+2*y)%5];}
export function registerSheet(scene,key,image){
 if(image.naturalWidth!==1254||image.naturalHeight!==1254)return false;
 const texture=scene.textures.addImage('premium-'+key,image);
 if(!texture)return false;
 for(const [name,[x,y,w,h]] of Object.entries(key==='props'?PROP_FRAMES:ACTOR_FRAMES))texture.add(name,0,x,y,w,h);
 return true;
}
export function loadPremium(scene,base,onChange){
 const loaded=new Set();
 if(base==='off'){onChange(loaded,true);return;}
 let pending=Object.keys(SHEETS).length;
 for(const key of Object.keys(SHEETS)){
  const image=new Image();let done=false;
  const finish=ok=>{if(done)return;done=true;clearTimeout(timer);image.onload=image.onerror=null;
   if(ok){try{if(registerSheet(scene,key,image))loaded.add(key);else console.warn('[sprites] invalid sheet dimensions or texture:',key,image.naturalWidth,image.naturalHeight);}catch(error){console.warn('[sprites] texture registration failed:',key,error);}}else console.warn('[sprites] unavailable:',key,spriteUrl(base,key));
   pending--;onChange(loaded,pending===0);
  };
  const timer=setTimeout(()=>finish(false),8000);
  image.crossOrigin='anonymous';
  image.onload=()=>finish(true);image.onerror=()=>finish(false);image.src=spriteUrl(base,key);
 }
}
export function fitFrame(sprite,size){
 const frame=sprite.frame;const scale=size/Math.max(frame.realWidth,frame.realHeight);sprite.setScale(scale);
}
