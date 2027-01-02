import {HELD_MUZZLES} from './heldMuzzles.js';
import {rousedRival} from './rivalMotion.js';
import {steelOf} from './rivalSteel.js';
import {enemyWeaponModel} from './enemyGameDamage.js';
import {createDirectionalArtLoader} from './directionalArtLoading.js';
// The weapon in a rival's hands, drawn over their figure. Presentation only.
// One sheet (scripts/build-held-weapons.py): equal cells, grip on one point.
export const HELD_CELL=Object.freeze({w:104,h:60,gripX:30,gripY:24,columns:5});
const ORDER=['glock17','p226','sidearm','usp','kyonshang','star-bm','torque-38','cobre-9','beretta-81','rata-9','mp5','p90','mp7','veil-4','uzi','r870','zabala-12','ak47','scar-l','five-seven','tt33','makarov','beretta-950','baby-25','ppk','sw-10','detective','cz82','aps','cz52','ppsh','ruger-57','ucp','cpw','m4a1','g36c','sks','vz58','spas12','mustang-380','bersa-380','beretta-84','m1911','p220','glock21','python-357','gp100','sw-19','sw-29','redhawk','deagle-44','p38','luger','hipower','mark-2','c96','webley','saa','fn1910','astra-600','sw-36','glock19','p320','hk45','cz75','p22','lcp-380','star-s','astra-cub','mab-d','beretta-70','zastava-70','ballester','llama-38','taurus-82','p99','usp-compact','px4','fn509','cz-p10','p365'];
const SAME=Object.freeze({'glock17-22':'glock17','beretta-92fs-22':'sidearm',service:'glock17'});
export function heldFrame(id){
 const name=Object.hasOwn(SAME,id)?SAME[id]:id;
 return ORDER.includes(name)?name:null;
}
// What a rival without a gun is holding, on a sheet of its own.
const STEEL_ORDER=['navaja','cuchillo','machete','bate','tubo','cadena','cuchillos','nudillos'];
export function steelFrames(width,height){
 if(width!==HELD_CELL.w*3||height!==HELD_CELL.h*3)return null;
 return STEEL_ORDER.map((name,i)=>({name,x:i%3*HELD_CELL.w,y:Math.floor(i/3)*HELD_CELL.h,w:HELD_CELL.w,h:HELD_CELL.h}));
}
export function heldFrames(width,height){
 if(width!==HELD_CELL.w*HELD_CELL.columns||height!==HELD_CELL.h*Math.ceil(ORDER.length/HELD_CELL.columns))return null;
 return ORDER.map((name,i)=>({name,x:i%HELD_CELL.columns*HELD_CELL.w,y:Math.floor(i/HELD_CELL.columns)*HELD_CELL.h,w:HELD_CELL.w,h:HELD_CELL.h}));
}
// Long guns are carried in the hands; a pistol leaves its holster only once
// its owner is roused, so a drawn pistol is itself a warning.
export function heldWeapon(guard){
 if(!(guard?.hp>0)||guard.surrendered||guard.mode==='subdued'||guard.mode==='down')return null;
 const steel=steelOf(guard),up=rousedRival(guard);if(steel)return up||!['navaja','nudillos','cuchillos'].includes(steel.id)?{frame:steel.id,raised:up,steel:true}:null;
 const model=enemyWeaponModel(guard),frame=model&&heldFrame(model.id);
 if(!frame)return null;
 const raised=rousedRival(guard);
 return raised||model.category!=='pistols'?{frame,raised}:null;
}
// With a motion sheet the arms decide whether the weapon is up, not the mood.
export function heldInMotion(guard,raised){
 const held=heldWeapon(guard);
 return held&&{held:{...held,raised},scale:held.steel||enemyWeaponModel(guard).category==='pistols'?.78:.95};
}
// Where it goes for a figure of `size` facing `angle`. The field is seen from
// above at a slant, so pointing up or down the screen foreshortens the weapon.
export function heldPose(angle,size,raised,recoil=0){
 const c=Math.cos(angle),s=Math.sin(angle),vx=c*(raised?1:.8),vy=s*.62+(raised?0:.5);
 const flip=c<-1e-6,scale=size/256*1.15;
 return {x:c*size*.09-s*size*.045,y:size*(-.05+s*.03+(raised?0:.03)),rotation:Math.atan2(vy,vx)-(raised?c*recoil:0),flip,
  scaleX:scale*Math.max(.55,Math.min(1,Math.hypot(vx,vy))),scaleY:scale,behind:s<-.35,
  originX:HELD_CELL.gripX/HELD_CELL.w,originY:flip?1-HELD_CELL.gripY/HELD_CELL.h:HELD_CELL.gripY/HELD_CELL.h};
}
// Project the barrel tip through the same scale, flip and rotation as the weapon sprite.
export function heldMuzzle(frame,pose,scale,x,y){
 const tip=HELD_MUZZLES[frame];if(!tip)return null;
 const dx=tip[0]*pose.scaleX*scale,dy=tip[1]*pose.scaleY*scale*(pose.flip?-1:1),c=Math.cos(pose.rotation),s=Math.sin(pose.rotation);
 return {x:x+dx*c-dy*s,y:y+dx*s+dy*c};
}
export function createHeldWeapons(){
 const sprites=new Map(),loaded=new Set(),muzzles=new Map();let scene=null;
 return {
  load(target,root=(import.meta.env?.BASE_URL||'/')+'art/enemies'){
   scene=target;createDirectionalArtLoader(scene,{targets:[{key:'weapons',url:root+'/held-weapons.webp'}],loaded,prefix:'premium-held-',framesFor:heldFrames,keysForSquad:()=>['weapons']});
   createDirectionalArtLoader(scene,{targets:[{key:'steel',url:root+'/held-steel.webp'}],loaded,prefix:'premium-held-',framesFor:steelFrames,keysForSquad:()=>['steel']});
  },
  // Called once per frame before the figures: whoever is not drawn stays hidden.
  begin(){muzzles.clear();for(const sprite of sprites.values())sprite.setVisible(false);},
  muzzle(actor){return muzzles.get(actor)??null;},
  draw(guard,{x,y,angle,size,tint=null,held=heldWeapon(guard),alpha=1,scale=1,hand=null,recoil=0,bodyRotation=0}){
   const sheet=held?.steel?'steel':'weapons';if(!held||!scene||!loaded.has(sheet))return;
   let sprite=sprites.get(guard);
   if(!sprite){sprite=scene.add.image(0,0,'premium-held-'+sheet,held.frame);sprites.set(guard,sprite);}
   const p=heldPose(angle,size,held.raised,held.steel?0:recoil*(scale<.9?.20:.10));
   const cos=Math.cos(bodyRotation),sin=Math.sin(bodyRotation);
   const grip=hand?{x:(hand.x*cos-hand.y*sin)*size,y:(hand.x*sin+hand.y*cos)*size}:p;
   if(held.raised&&!held.steel){const tip=heldMuzzle(held.frame,p,scale,x+grip.x,y+grip.y);if(tip)muzzles.set(guard,tip);}
   sprite.setTexture('premium-held-'+sheet,held.frame).setOrigin(p.originX,p.originY).setFlipY(p.flip).setPosition(x+grip.x,y+grip.y).setRotation(p.rotation).setScale(p.scaleX*scale,p.scaleY*scale).setDepth(p.behind?1.99:2.01).setAlpha(alpha).setVisible(true);
   if(tint!==null)sprite.setTint(tint);else sprite.clearTint();
  },
  clear(){for(const sprite of sprites.values())sprite.destroy();sprites.clear();muzzles.clear();}
 };
}
