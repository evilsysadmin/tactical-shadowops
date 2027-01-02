import {weaponDefinition} from './loadout.js';
// Authored visible markings in the fictional game world, not a technical inspection.
// A readable inscription is evidence of what is printed, not proof of authenticity,
// exact variant, mechanical condition or performance. Missing metadata stays unknown.
const markings=Object.freeze({
 service:'GLOCK G18',sidearm:'Beretta 92',kyonshang:'Raven Arms MP-25',
 glock17:'GLOCK G17',p226:'SIG SAUER P226',usp:'H&K USP',
 mp5:'H&K MP5',uzi:'UZI',p90:'FN P90',mp7:'H&K MP7',
 'veil-4':'H&K MP5K',r870:'Remington 870',ak47:'AK-47','scar-l':'FN SCAR-L','five-seven':'FN Five-seveN',makarov:'Makarov PM',ppk:'Walther PPK',cz82:'CZ 82',aps:'Stechkin APS',ppsh:'PPSh-41','ruger-57':'Ruger-57',ucp:'HK UCP',cpw:'CPW',m4a1:'M4A1',g36c:'HK G36C',sks:'SKS',vz58:'vz. 58',spas12:'SPAS-12'
 // Street iron reads as its catalogue name (see visibleWeaponMarking).
});
const brands=Object.freeze({service:'GLOCK',sidearm:'Beretta',kyonshang:'Raven Arms',glock17:'GLOCK',p226:'SIG SAUER',usp:'H&K',mp5:'H&K',p90:'FN',mp7:'H&K','veil-4':'H&K',
 'cobre-9':'Jennings','torque-38':'Rossi','rata-9':'CZ','star-bm':'Star','beretta-81':'Beretta','zabala-12':'Zabala',r870:'Remington',ak47:'Kaláshnikov','scar-l':'FN','five-seven':'FN',tt33:'Tula',makarov:'Izhevsk','beretta-950':'Beretta','baby-25':'Browning',ppk:'Walther','sw-10':'Smith & Wesson',detective:'Colt',cz82:'CZ',aps:'Tula',cz52:'CZ',ppsh:'Tula','ruger-57':'Ruger',ucp:'HK',cpw:'ST Kinetics',m4a1:'Colt',g36c:'HK',sks:'Tula',vz58:'CZ',spas12:'Franchi',
 'mustang-380':'Colt','bersa-380':'Bersa','beretta-84':'Beretta',m1911:'Colt',p220:'SIG SAUER',glock21:'GLOCK','python-357':'Colt',gp100:'Ruger','sw-19':'Smith & Wesson','sw-29':'Smith & Wesson',redhawk:'Ruger','deagle-44':'Magnum Research',p38:'Walther',luger:'Mauser',hipower:'Browning','mark-2':'Ruger',
 'star-s':'Star','astra-cub':'Astra','mab-d':'MAB','beretta-70':'Beretta','zastava-70':'Zastava','ballester':'Hafdasa','llama-38':'Llama','taurus-82':'Taurus',
 c96:'Mauser',webley:'Webley',saa:'Colt',fn1910:'FN','astra-600':'Astra','sw-36':'Smith & Wesson',glock19:'GLOCK',p320:'SIG SAUER',hk45:'HK',cz75:'CZ',p22:'Walther','lcp-380':'Ruger','p99':'Walther','usp-compact':'HK','px4':'Beretta','fn509':'FN','cz-p10':'CZ','p365':'SIG SAUER'});
export const validMarkingVisibility=value=>['full','brand','none'].includes(value);
// Make and model are plain to see on any weapon you hold, street iron
// included. What stays unknown until Joaquim's analysis is its condition and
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
