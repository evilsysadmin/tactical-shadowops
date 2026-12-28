import {assetUrl} from './assetUrl.js';
import {idleAtlasFrames,idleDirection} from './directionalIdle.js';
import {walkAtlasFrames,walkPhase} from './directionalWalk.js';
import {createDirectionalArtLoader} from './directionalArtLoading.js';
import {activeWeapon} from './loadout.js';
import {heldFrame} from './heldWeapon.js';
import {MOTION_SHEETS,motionFrames,motionPose} from './crewMotion.js';
import {recruitmentContacts} from './mercenaryRecruitment.js';
import {campaignServiceIdentity} from './campaignIdentity.js';
// The crew as their portraits show them, in worn field clothes. The hands
// are drawn empty: the weapon each one really carries goes over the figure.
// The sheets ship with the game; older art only stands in until they load.
const FOUNDERS=['vega','echo'];
export const SQUAD_ART=Object.freeze([...FOUNDERS,...recruitmentContacts.map(row=>row.id)]);
// Whose figure to draw: a hired mercenary looks like themselves whatever seat
// they fill; an unnamed replacement borrows the look of the seat.
export function squadArtKey(agent){
 const id=campaignServiceIdentity(agent),hired=id?.startsWith('merc-')?id.slice(5):null;
 return hired&&SQUAD_ART.includes(hired)?hired:agent?.name==='Echo'?'echo':'vega';
}
// The founders' portraits are published elsewhere; everyone else's ships here.
export const portraitUrl=(key,root=(import.meta.env?.BASE_URL||'/')+'art/crew')=>!SQUAD_ART.includes(key)||FOUNDERS.includes(key)?null:assetUrl(root+'/'+key+'_portrait.webp');
const SHEETS=Object.freeze({idle:'_idle_8',walk:'_walk_8x4',crouch:'_crouch_8',down:'_down'});
// The founders move with sheets of their own; recruits still have the first ones.
const MOVING=Object.freeze({...MOTION_SHEETS,down:SHEETS.down});
const sheetsOf=key=>FOUNDERS.includes(key)?MOVING:SHEETS;
export function squadArtTargets(root=(import.meta.env?.BASE_URL||'/')+'art/crew'){
 return SQUAD_ART.flatMap(key=>Object.entries(sheetsOf(key)).map(([pose,file])=>({key:key+'-'+pose,url:root+'/'+key+file+'.webp'})));
}
export const squadFrames=(w,h)=>w===512&&h===512?[{name:'down',x:0,y:0,w,h}]:w===h?motionFrames(w,h):w===h*2?idleAtlasFrames(w,h):walkAtlasFrames(w,h);
export const squadKeys=agents=>new Set((agents??[]).map(squadArtKey).flatMap(key=>Object.keys(sheetsOf(key)).map(pose=>key+'-'+pose)));
export function loadSquadArt(scene,loaded,agents=[],ImageClass=globalThis.Image){
 return createDirectionalArtLoader(scene,{targets:squadArtTargets(),loaded,prefix:'premium-crew-',framesFor:squadFrames,keysForSquad:squadKeys,agents,ImageClass});
}
// `fall` runs from 0 to 1 while someone drops; the lying drawing takes over
// halfway, mirrored to the side they were facing.
export function squadPose(key,pose,angle,stride,loaded,{down=false,fall=null,fx}={}){
 if(!SQUAD_ART.includes(key))return null;
 const lying=fall!==null&&fall<1?Math.max(0,fall):down?1:0;
 if(lying>=.55)return loaded.has(key+'-down')?{texture:'premium-crew-'+key+'-down',frame:'down',rotation:(1-lying)*.5,flip:Math.cos(angle)<0}:null;
 if(FOUNDERS.includes(key)){const moving=motionPose(key,pose,angle,stride,loaded,lying?undefined:fx);return moving&&{...moving,rotation:lying*Math.PI/2};}
 const sheet=/^(crouch|sneak)/.test(pose.frame)?'crouch':/^walk/.test(pose.frame)?'walk':'idle';
 if(!loaded.has(key+'-'+sheet))return null;
 return {texture:'premium-crew-'+key+'-'+sheet,frame:idleDirection(angle)+(sheet==='walk'?'-'+walkPhase(stride):''),rotation:lying*Math.PI/2,crouched:sheet==='crouch'};
}
// Raised only while firing or aiming; carried low the rest of the time.
export function squadWeapon(agent,pose){
 if(!(agent?.hp>0)||agent.downed||agent.hack||agent.dragging!=null||agent.carrying!=null)return null;
 const model=agent.loadout?.weapon?activeWeapon(agent.loadout):null,frame=model&&heldFrame(model.id);
 return frame?{frame,raised:/aim/i.test(pose.frame),pistol:model.category==='pistols'}:null;
}
// How far the weapon moves from its usual spot to rest in these hands: a pistol
// hangs from one hand held out ahead, and a crouching figure sits lower.
// Vega crouches with the arm close to the body.
export function squadGrip(held,angle,crouched,key){
 const side=Math.abs(Math.cos(angle)),low=held.raised?.02:.07;
 return {x:held.pistol?Math.cos(angle)*(crouched&&key==='vega'?-.05:.05):0,y:(crouched?.09:0)+(held.pistol?side*low:0),scale:held.pistol?.78:.95};
}
