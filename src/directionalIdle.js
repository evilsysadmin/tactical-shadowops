import {POLICE_LOOKS,policeForce} from './policeForce.js';
import {RIVAL_SHEET,RIVAL_FIRE_SHEET,RIVAL_FIRE_KEYS,rivalFireFrames,rivalMotionFrames,rivalMotionPose,STAFF_SHEET,staffGaitFrames,staffGaitPose} from './rivalMotion.js';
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
// Only the elite detail wears the combat uniform: gangs, bikers, site guards,
// bodyguards and soldiers each have their own clothes. These sheets ship with the game (public/art/enemies)
// and are requested only when a crew member is on the map.
const CREW_ART=Object.freeze({thug:'street_thug','gang-soldier':'street_soldier',lieutenant:'street_lieutenant',
 police:'police_officer','private-guard':'private_guard',bodyguard:'bodyguard',soldier:'soldier',biker:'biker',militia:'militia',zealot:'zealot',warlord:'warlord',
 'hotel-staff':'hotel_staff','office-worker':'office_worker','dock-worker':'dock_worker',housekeeper:'housekeeper',secretary:'secretary'});
export const crewArtKey=profileId=>typeof profileId==='string'&&Object.hasOwn(CREW_ART,profileId)?CREW_ART[profileId]:null;
// Other people in the same job, so a crew is not a row of twins. Cosmetic only.
const CREW_LOOKS=Object.freeze({thug:['street_thug_b','street_thug_c'],'gang-soldier':['street_soldier_b'],biker:['biker_b'],
 'private-guard':['private_guard_b'],bodyguard:['bodyguard_b'],soldier:['soldier_b'],militia:['militia_b','militia_c']});
export function crewArtKeys(profileId){
 if(profileId==='police')return [...policeForce().looks];
 const base=crewArtKey(profileId);
 return base?[base,...(Object.hasOwn(CREW_LOOKS,profileId)?CREW_LOOKS[profileId]:[])]:[];
}
// Colleagues take turns through the available looks. It depends only on the
// roster order, so a resumed mission shows the same faces.
// The person drawn at full length, for the body search: same look as on the field.
export function crewFigure(profileId,look=0){const keys=crewArtKeys(profileId);return keys.length?keys[look%keys.length]+'_figure.webp':null;}
export function crewLook(guards,guard){
 const at=guards.indexOf(guard);let n=0;
 for(let i=0;i<at;i++)if(guards[i].profile?.id===guard.profile?.id)n++;
 return n;
}
// Every look also has one 256 x 256 drawing of the same person lying down.
const FALLEN='_down',LOW='_crouch';
export const crewFrames=(width,height)=>width===256&&height===256?[{name:'down',x:0,y:0,w:256,h:256}]:rivalMotionFrames(width,height)??staffGaitFrames(width,height)??rivalFireFrames(width,height)??idleAtlasFrames(width,height);
// Bystanders have a crouching drawing; whoever fights has a whole motion sheet.
const UNARMED=new Set(['hotel_staff','office_worker','dock_worker','housekeeper','secretary']);
const extra=key=>UNARMED.has(key)?key+LOW:key+RIVAL_SHEET;
const fireKey=key=>key+RIVAL_FIRE_SHEET;
export function crewIdleTargets(root=(import.meta.env?.BASE_URL||'/')+'art/enemies'){
 return [...new Set([...Object.keys(CREW_ART).flatMap(crewArtKeys),...POLICE_LOOKS])].flatMap(key=>[{key,url:root+'/'+key+'_idle_8.webp'},{key:key+FALLEN,url:root+'/'+key+FALLEN+'.webp'},{key:extra(key),url:root+'/'+extra(key)+(UNARMED.has(key)?'_8':'')+'.webp'},...(UNARMED.has(key)?[{key:key+STAFF_SHEET,url:root+'/'+key+STAFF_SHEET+'.webp'}]:[]),...(RIVAL_FIRE_KEYS.includes(key)?[{key:fireKey(key),url:root+'/'+fireKey(key)+'.webp'}]:[])]);
}
// One authored stance covers walking and the start of a fall; `fall` runs from
// 0 to 1. On the floor the lying drawing takes over, mirrored to match the side
// the person was facing. Until it loads, the stance is laid on its side.
export function crewGuardPose(profileId,angle,loaded,{down=false,fall=null,look=0,low=false,motion=null}={}){
 const keys=crewArtKeys(profileId),key=[keys[look%keys.length],keys[0]].find(k=>loaded.has(k));
 if(!key)return null;
 const lying=fall!==null&&fall<1?Math.max(0,fall):down?1:0;
 if(lying>=.55&&loaded.has(key+FALLEN))return {texture:'premium-idle-'+key+FALLEN,frame:'down',rotation:(1-lying)*.5,flip:Math.cos(angle)<0};
 if(motion&&!lying&&loaded.has(key+RIVAL_SHEET))return rivalMotionPose('premium-idle-'+key+RIVAL_SHEET,angle,{...motion,low:motion.braced??low,fireKey:key,fireTexture:loaded.has(fireKey(key))?'premium-idle-'+fireKey(key):null});
 if(motion?.moving&&!lying&&loaded.has(key+STAFF_SHEET))return staffGaitPose('premium-idle-'+key+STAFF_SHEET,angle,motion);
 if(low&&!lying&&loaded.has(key+LOW))return {texture:'premium-idle-'+key+LOW,frame:idleDirection(angle),rotation:0,low:true};
 return {texture:'premium-idle-'+key,frame:idleDirection(angle),rotation:lying*Math.PI/2};
}
export function idleKeysForSquad(actors){
 return new Set([...KEYS,...equippedWeaponArtKeys(actors),...(actors??[]).flatMap(a=>crewArtKeys(a?.profile?.id)).flatMap(key=>[key,key+FALLEN,extra(key),...(UNARMED.has(key)?[key+STAFF_SHEET]:[]),...(RIVAL_FIRE_KEYS.includes(key)?[fireKey(key)]:[])])]);
}
export function loadDirectionalIdle(scene,base,loaded,agents=[],ImageClass=globalThis.Image){
 const targets=directionalIdleTargets(base);
 return createDirectionalArtLoader(scene,{targets:targets.length?[...targets,...crewIdleTargets()]:[],loaded,prefix:'premium-idle-',framesFor:crewFrames,keysForSquad:idleKeysForSquad,agents,ImageClass});
}
