// Canonical modifier sets keep shared URLs, saves and record namespaces stable.
// Normal and single modifiers retain their original string representations.
const MODIFIERS=Object.freeze([
 Object.freeze({id:'high-alert',label:'Alerta elevada',suffix:'.alert'}),
 Object.freeze({id:'scarce-resources',label:'Recursos escasos',suffix:'.scarce'}),
 Object.freeze({id:'timed-extraction',label:'Extracción contrarreloj',suffix:'.timed'})
]);
export const DIFFICULTY_MODIFIERS=MODIFIERS;
export function difficultyModifiers(value){
 if(typeof value!=='string'||value==='standard'||!value)return [];
 const ids=value.split(',');
 if(ids.some(id=>!MODIFIERS.some(m=>m.id===id)))return [];
 const unique=new Set(ids);
 return MODIFIERS.filter(m=>unique.has(m.id)).map(m=>m.id);
}
export function canonicalDifficulty(value){return difficultyModifiers(value).join(',')||'standard';}
export function hasDifficultyModifier(value,id){return difficultyModifiers(value).includes(id);}
export function toggleDifficultyModifier(value,id,enabled){
 const active=new Set(difficultyModifiers(value));
 if(!MODIFIERS.some(m=>m.id===id))return canonicalDifficulty(value);
 if(enabled)active.add(id);else active.delete(id);
 return canonicalDifficulty([...active].join(','));
}
export function modifierRecordSuffix(value){
 const active=new Set(difficultyModifiers(value));
 return MODIFIERS.filter(m=>active.has(m.id)).map(m=>m.suffix).join('');
}
export function modifierLabel(value){
 const active=new Set(difficultyModifiers(value));
 return MODIFIERS.filter(m=>active.has(m.id)).map(m=>m.label).join(' + ');
}
