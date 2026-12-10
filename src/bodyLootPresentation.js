// Body locations are projected only from explicit model metadata.
const zones=Object.freeze([
 {id:'head',name:'Cabeza',x:90,y:30},
 {id:'hands',name:'Manos',x:46,y:150},
 {id:'vest',name:'Chaleco',x:90,y:116},
 {id:'holster',name:'Funda',x:117,y:180},
 {id:'belt',name:'Cinturón',x:90,y:158},
 {id:'pockets',name:'Bolsillos',x:75,y:202},
 {id:'backpack',name:'Mochila',x:120,y:73}
].map(Object.freeze));
export const bodyLootZone=id=>zones.find(z=>z.id===id)??null;
export const bodyLootZones=ids=>zones.filter(z=>ids.includes(z.id));

// A downed enemy's recoverable weapons are presented as fallen equipment.
// This is a deterministic source view, not an independent map pickup entity.
export function bodyLootGroup(slot,group){
 if(group==='weapons')return {id:'ground',name:'Suelo · armas caídas',side:'left',order:0};
 const zone=bodyLootZone(slot);
 if(!zone)return {id:'unknown',name:'Ubicación no registrada',side:'right',order:99};
 const order=zones.indexOf(zone)+1;
 return {...zone,side:['head','hands','holster','backpack'].includes(zone.id)?'left':'right',order};
}
