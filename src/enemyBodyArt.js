// R2 art is versioned independently of the simulation. These portraits are
// uniform illustrations, not evidence that a particular object is lootable.
export const ENEMY_BODY_ART_BASE='https://pub-f0be1794299649a098887e77cc80047e.r2.dev/art/enemies/v1';
const profiles=Object.freeze({
 patrol:{name:'Patrulla',points:{head:[90,22],hands:[43,151],vest:[90,75],holster:[54,164],belt:[90,124],pockets:[111,172],backpack:[116,65]}},
 security:{name:'Seguridad',points:{head:[90,20],hands:[43,149],vest:[90,98],holster:[54,162],belt:[90,126],pockets:[111,173],backpack:[118,64]}},
 specialist:{name:'Especialista',points:{head:[90,19],hands:[43,149],vest:[90,99],holster:[54,162],belt:[90,123],pockets:[112,171],backpack:[117,65]}},
 veteran:{name:'Veterano',points:{head:[90,20],hands:[39,151],vest:[90,95],holster:[52,164],belt:[90,125],pockets:[113,175],backpack:[120,66]}}
});
export function enemyBodyArt(id,base=import.meta.env?.VITE_ENEMY_BODY_ART_BASE||ENEMY_BODY_ART_BASE){
 if(!Object.hasOwn(profiles,id))return null;
 return {id,name:profiles[id].name,url:base.replace(/\\/+$/,'')+'/'+id+'.webp'};
}
export function enemyBodyMarker(id,zone){
 const point=Object.hasOwn(profiles,id)?profiles[id].points[zone.id]:null;
 return point?{x:point[0],y:point[1]}:{x:zone.x,y:zone.y};
}
