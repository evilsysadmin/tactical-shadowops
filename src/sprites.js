import {actorArtOriginX} from './actorArtAnchor.js';
// Tactical Shadowops uses its own public R2 bucket. Atlas assets are versioned
// independently so older deployments can keep using sprites/v1.
export const DEFAULT_SPRITE_BASE='https://pub-f0be1794299649a098887e77cc80047e.r2.dev/sprites/v3';
export const SHEETS={vega:'vega_tactical_operative_sprite_sheet.webp',echo:'echo_tactical_operative_sprite_sheet.webp',guard:'security_guard_sprite_sheet.webp',props:'tactical_props_sprite_sheet.webp'};
export const spriteUrl=(base,key)=>base.replace(/\/+$/,'')+'/'+SHEETS[key];
// New generated sheets use regular 3x3 atlases. Cell order is shared by all
// three character sheets; the two unused prop cells stay transparent.
export const ACTOR_FRAMES={idle:[45,35,250,260],walkA:[350,35,250,260],walkB:[660,35,250,260],aim:[945,35,280,260],crouch:[45,350,250,260],crouchAim:[970,365,250,245],sneakA:[350,350,250,260],sneakB:[660,350,250,260],down:[950,960,290,294]};
export const ACTOR_CELLS={idle:0,walkA:1,walkB:2,crouch:3,crouchAim:4,sneakA:5,sneakB:6,aim:7,down:8};
export const PROP_FRAMES={largeDesk:[900,60,348,275],desk:[650,75,225,240],cabinet:[90,345,170,300],crate:[340,390,265,225],dossier:[665,380,225,240],lowCabinet:[950,660,270,270],server:[360,640,225,300]};
export const PROP_CELLS={largeDesk:0,desk:1,cabinet:2,crate:3,dossier:4,lowCabinet:5,server:6};
// Visible content of each prop in the v3 sheet (1536×1024), measured from its
// alpha. Cells carry wide transparent margins (a crate fills 49 % × 70 % of
// its cell), so registering whole cells drew every piece smaller than the
// footprint it blocks. Frames are cut to the content plus a small margin.
export const PROP_CONTENT_SHEET=[1536,1024];
export const PROP_CONTENT={largeDesk:[81,18,388,320],desk:[634,92,275,235],cabinet:[1190,16,146,322],crate:[143,402,250,240],dossier:[630,394,280,263],lowCabinet:[1109,416,314,212],server:[175,704,187,298]};
// Second drop of obstacles: one 256 px square cell each, already trimmed.
export const OBSTACLE_FRAMES=Object.freeze(['barrels','pallets','sandbags','tyres','sofa','poolTable','barCounter','jukebox','planter','barrier','safe','generator','toolChest','motorbike','parkedCar','railWagon']);
// Written by the sheet packer: drawn width and height as parts of the cell.
export const OBSTACLE_SIZE=Object.freeze({barrels:[0.969,0.703],pallets:[0.895,0.969],sandbags:[0.969,0.781],tyres:[0.926,0.969],sofa:[0.969,0.531],poolTable:[0.969,0.66],barCounter:[0.969,0.879],jukebox:[0.598,0.969],planter:[0.828,0.969],barrier:[0.969,0.598],safe:[0.875,0.969],generator:[0.969,0.867],toolChest:[0.863,0.969],motorbike:[0.969,0.625],parkedCar:[0.969,0.65],railWagon:[0.969,0.234375]});
export const PROP_CONTENT_MARGIN=.02;
export function propContentFrame(name,width,height){
 const cell=atlasFrame('props',name,width,height),content=PROP_CONTENT[name];
 if(!cell||!content)return cell;
 const sx=width/PROP_CONTENT_SHEET[0],sy=height/PROP_CONTENT_SHEET[1];
 const pad=Math.round(Math.min(cell[2],cell[3])*PROP_CONTENT_MARGIN);
 const x=Math.max(cell[0],Math.floor(content[0]*sx)-pad),y=Math.max(cell[1],Math.floor(content[1]*sy)-pad);
 const right=Math.min(cell[0]+cell[2],Math.ceil((content[0]+content[2])*sx)+pad),bottom=Math.min(cell[1]+cell[3],Math.ceil((content[1]+content[3])*sy)+pad);
 return [x,y,right-x,bottom-y];
}
export function atlasFrame(key,name,width,height){
 const index=(key==='props'?PROP_CELLS:ACTOR_CELLS)[name];
 if(index===undefined)return null;
 const col=index%3,row=Math.floor(index/3),x=Math.floor(col*width/3),y=Math.floor(row*height/3);
 const right=Math.floor((col+1)*width/3),bottom=Math.floor((row+1)*height/3);
 return [x,y,right-x,bottom-y];
}
// Presentation scale only: atlas cells include transparent padding.
export const ACTOR_DISPLAY_SIZE=56;
export function actorPose(p,angle,moving,shooting=false,hostile=false){
 const step=Math.floor((p.stride||0)*4)%2;
 // Vega's art faces north from behind; Echo and guard art faces south from the
 // front. Convert the world heading to each atlas's authored facing direction.
 const atlasFacing=p.name==='Vega'?-Math.PI/2:Math.PI/2;
 const rotation=angle-atlasFacing;
 if(p.hp===0)return {frame:'down',rotation:0,size:ACTOR_DISPLAY_SIZE};
 // Guards do not yet have authored directional aim art. Keep a living guard
 // upright in combat instead of selecting the ambiguous legacy aim cell.
 // Real shots still drive recoil, tint and tracers independently of pose.
 if(hostile&&(shooting||p.mode==='combat'||p.target!=null))return {frame:moving&&!shooting?(step?'walkB':'walkA'):'idle',rotation,size:ACTOR_DISPLAY_SIZE};
 if(p.crouch){if(shooting||p.target!=null)return {frame:'crouchAim',rotation,size:ACTOR_DISPLAY_SIZE};if(moving)return {frame:step?'sneakB':'sneakA',rotation,size:ACTOR_DISPLAY_SIZE};return {frame:'crouch',rotation,size:ACTOR_DISPLAY_SIZE};}
 if(shooting||p.mode==='combat'||p.target!=null)return {frame:'aim',rotation,size:ACTOR_DISPLAY_SIZE};
 if(moving)return {frame:step?'walkB':'walkA',rotation,size:ACTOR_DISPLAY_SIZE};
 return {frame:'idle',rotation,size:ACTOR_DISPLAY_SIZE};
}
export function actorKey(p,hostile){return hostile?'guard':p.name==='Echo'?'echo':'vega';}
export function registerSheet(scene,key,image){
 if(!SHEETS[key]||image.naturalWidth<900||image.naturalHeight<900)return false;
 const texture=scene.textures.addImage('premium-'+key,image);
 if(!texture)return false;
 for(const name of Object.keys(key==='props'?PROP_CELLS:ACTOR_CELLS)){
  const [x,y,w,h]=key==='props'?propContentFrame(name,image.naturalWidth,image.naturalHeight):atlasFrame(key,name,image.naturalWidth,image.naturalHeight);
  texture.add(name,0,x,y,w,h);
 }
 return true;
}
export function registerObstacles(scene,image){
 const cols=4,cell=image.naturalWidth/cols;if(!Number.isInteger(cell)||cell<128)return false;
 const texture=scene.textures.addImage('premium-obstacles',image);if(!texture)return false;
 // Each drawing sits centred in its cell with its real width and height noted.
 OBSTACLE_FRAMES.forEach((name,i)=>{const [w,h]=OBSTACLE_SIZE[name].map(n=>Math.round(n*cell));texture.add(name,0,(i%cols)*cell+Math.floor((cell-w)/2),Math.floor(i/cols)*cell+Math.floor((cell-h)/2),w,h);});
 return true;
}
export function loadObstacles(scene,url,onReady){
 const image=new Image();image.crossOrigin='anonymous';
 image.onload=()=>{try{if(registerObstacles(scene,image))onReady();}catch(error){console.warn('[sprites] obstacles:',error);}};
 image.onerror=()=>console.warn('[sprites] unavailable: obstacles');image.src=url;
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

// Authored directional poses already encode their silhouette and stride.
// Preserve the same cell footprint across idle/walk/aim. Legacy art keeps
// its procedural motion and fall effects; neither affects simulation.
// The lying drawings fill their whole cell; at the standing size a fallen
// body would be twice as big as whoever dropped it.
export const LYING_SCALE=.58;
export function applyActorFrame(sprite,{texture,frame,size,directional=false,falling=false,fallProgress=0,motionScale=1}){
 if(sprite.texture.key!==texture)sprite.setTexture(texture,frame);
 else if(sprite.frame.name!==frame)sprite.setFrame(frame);
 // The world position remains the simulation center. Compensate only the
 // measured horizontal art registration, and restore center on fallback.
 const originX=directional&&!falling?actorArtOriginX(texture,frame):.5;
 if(sprite.originX!==originX||sprite.originY!==.5)sprite.setOrigin(originX,.5);
 const factor=falling?1-.12*Math.sin(Math.PI*fallProgress):directional?1:motionScale;
 fitFrame(sprite,size*factor*(directional&&frame==='down'?LYING_SCALE:1));
}
