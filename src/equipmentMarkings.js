import {weaponDefinition} from './loadout.js';
// Authored visible markings in the fictional game world, not a technical inspection.
// A readable inscription is evidence of what is printed, not proof of authenticity,
// exact variant, mechanical condition or performance. Missing metadata stays unknown.
const markings=Object.freeze({
 service:'GLOCK G18',sidearm:'Beretta 92',kyonshang:'Kyonshang 2000',
 glock17:'GLOCK G17',p226:'SIG SAUER P226',usp:'H&K USP',
 mp5:'H&K MP5',uzi:'UZI',p90:'FN P90',mp7:'H&K MP7',
 'veil-4':'VEIL-4'
});
const brands=Object.freeze({service:'GLOCK',sidearm:'Beretta',kyonshang:'Kyonshang',glock17:'GLOCK',p226:'SIG SAUER',usp:'H&K',mp5:'H&K',p90:'FN',mp7:'H&K'});
// Street "hierro" carries no readable markings; its battered look is observable.
export const validMarkingVisibility=value=>['full','brand','none'].includes(value);
// Make and model are plain to see on any weapon you hold, street iron
// included. What stays unknown until NEXO's analysis is its condition and
// its parts. Visibility levels are kept in saves but no longer hide the model.
export function visibleWeaponMarking(id,visibility='full'){
 if(typeof id!=='string')return null;
 return Object.hasOwn(markings,id)?markings[id]:weaponDefinition(id)?.name??null;
}
export function visibleWeaponArtModel(id,visibility='full'){
 return visibleWeaponMarking(id,visibility)?id:null;
}
export function unanalysedWeaponLabel(id,visibility='full'){
 const marking=visibleWeaponMarking(id,visibility);
 return marking?marking+' · Sin analizar':'Arma sin identificar';
}
