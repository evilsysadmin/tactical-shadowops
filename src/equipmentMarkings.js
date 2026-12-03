// Authored visible markings in the fictional game world, not a technical inspection.
// A readable inscription is evidence of what is printed, not proof of authenticity,
// exact variant, mechanical condition or performance. Missing metadata stays unknown.
const markings=Object.freeze({
 service:'GLOCK G18',sidearm:'Beretta 92',kyonshang:'Kyonshang 2000',
 glock17:'GLOCK G17',p226:'SIG SAUER P226',usp:'H&K USP',
 mp5:'H&K MP5',uzi:'UZI',p90:'FN P90',mp7:'H&K MP7',
 'veil-4':'VEIL-4'
});
export function visibleWeaponMarking(id){
 return typeof id==='string'&&Object.hasOwn(markings,id)?markings[id]:null;
}
export function unanalysedWeaponLabel(id){
 const marking=visibleWeaponMarking(id);
 return marking?marking+' · Sin analizar':'Arma sin identificar';
}
