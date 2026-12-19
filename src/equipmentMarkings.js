import {isStreetWeapon} from './loadout.js';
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
export function visibleWeaponMarking(id,visibility='full'){
 if(typeof id!=='string'||!Object.hasOwn(markings,id))return null;
 if(visibility==='full')return markings[id];
 if(visibility==='brand'&&Object.hasOwn(brands,id))return brands[id]+' · Modelo desconocido';
 return null;
}
export function visibleWeaponArtModel(id,visibility='full'){
 return visibility==='full'&&visibleWeaponMarking(id)?id:null;
}
export function unanalysedWeaponLabel(id,visibility='full'){
 const marking=visibleWeaponMarking(id,visibility);
 return marking?marking+' · Sin analizar':isStreetWeapon(id)?'Hierro · Sin analizar':'Arma sin identificar';
}
