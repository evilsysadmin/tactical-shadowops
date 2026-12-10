// Directional idle art has a fixed screen-up body axis. No world rotation of
// the bitmap: heading is baked into each authored pose. The legacy atlas
// remains authoritative for every other pose and missing directional assets.
export const IDLE_DIRECTIONS=Object.freeze(['e','se','s','sw','w','nw','n','ne']);
const KEYS=['vega','echo','guard'];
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
export function directionalIdlePose(key,pose,angle,loaded){
 if(!KEYS.includes(key)||pose.frame!=='idle'||!loaded.has(key))return null;
 return {texture:'premium-idle-'+key,frame:idleDirection(angle),rotation:0};
}
export function loadDirectionalIdle(scene,base,loaded){
 if(typeof base!=='string'||!base.trim()||base==='off')return;
 for(const key of KEYS){
  const image=new Image();let done=false;
  const finish=ok=>{
   if(done)return;done=true;clearTimeout(timer);image.onload=image.onerror=null;
   if(!ok)return;
   const frames=idleAtlasFrames(image.naturalWidth,image.naturalHeight);
   if(!frames)return;
   const textureKey='premium-idle-'+key;
   try{
    const texture=scene.textures.addImage(textureKey,image);
    if(!texture)return;
    for(const f of frames)if(!texture.add(f.name,0,f.x,f.y,f.w,f.h))throw Error('idle frame registration failed');
    loaded.add(key);
   }catch(error){scene.textures.remove(textureKey);console.warn('[directional idle]',key,error);}
  };
  const timer=setTimeout(()=>finish(false),8000);
  image.crossOrigin='anonymous';image.onload=()=>finish(true);image.onerror=()=>finish(false);
  image.src=base.trim().replace(/\/+$/,'')+'/'+key+'_idle_8.webp';
 }
}
