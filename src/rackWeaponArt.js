import {weaponDefinition} from './loadout.js';
// Compact labels are model-specific. These are game catalog names, not an
// assessment of a real weapon. No hidden model is inferred from a serial.
const SHORT=Object.freeze({service:'Glock 18',sidearm:'Beretta 92',kyonshang:'Kyonshang',glock17:'Glock 17',p226:'P226',usp:'USP',mp5:'MP5',uzi:'Uzi',p90:'P90',mp7:'MP7','veil-4':'Veil-4','cobre-9':'Cobre 9','torque-38':'Torque .38','rata-9':'Rata-9'});
// Add only individually reviewed transparent runtime assets here. Existing
// catalog family cards are deliberately not accepted as model cutouts.
export const APPROVED_RACK_ART=Object.freeze({});
export function rackVisualIdentity(visibleModel){
 const model=weaponDefinition(visibleModel);
 if(!model)return {model:null,label:'Sin identificar',family:'unknown',art:null};
 return {model:model.id,label:SHORT[model.id]??model.name,family:model.category,art:Object.hasOwn(APPROVED_RACK_ART,model.id)?APPROVED_RACK_ART[model.id]:null};
}
// A readable inscription is not a completed identification. Preserve that
// distinction on the compact plaque too, not just in the detailed record.
export function rackPlaqueLabel(unit){
 const identity=rackVisualIdentity(unit.visibleModel);
 if(!unit.itemId?.startsWith('unknown-'))return identity.label;
 if(identity.model)return identity.label+' ?';
 // Brand-only labels originate in stockDisplayItems, never the hidden model.
 const marking=unit.name?.split(' · ')[0];
 return marking&&marking!=='Arma sin identificar'?marking+' ?':'Sin identificar';
}
export function mountRackCutout(sprite,identity){
 if(identity.model)sprite.dataset.visibleModel=identity.model;
 if(!identity.art)return;
 const image=sprite.ownerDocument.createElement('img');
 image.alt='';image.className='depot-rack-cutout';image.hidden=true;
 image.addEventListener('load',()=>{
  if(!image.naturalWidth||!image.naturalHeight){image.remove();return;}
  image.hidden=false;sprite.dataset.artState='model';
 },{once:true});
 image.addEventListener('error',()=>{image.remove();},{once:true});
 sprite.append(image);image.src=identity.art;
}
