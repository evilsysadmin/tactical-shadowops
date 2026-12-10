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
