// Cosmetic colour tag a player puts on one owned weapon, to tell identical
// units apart on the rack. No effect on identification, model or stats.
export const WEAPON_TAGS=Object.freeze([
 Object.freeze({id:'red',label:'Rojo',color:'#d0574a'}),
 Object.freeze({id:'amber',label:'Ámbar',color:'#e2a93b'}),
 Object.freeze({id:'green',label:'Verde',color:'#5fb07a'}),
 Object.freeze({id:'blue',label:'Azul',color:'#5b8fd6'}),
 Object.freeze({id:'violet',label:'Violeta',color:'#a274d0'})
]);
export function validWeaponTag(id){return WEAPON_TAGS.some(tag=>tag.id===id);}
export function weaponTag(id){return WEAPON_TAGS.find(tag=>tag.id===id)??null;}
