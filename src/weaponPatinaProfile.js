// Cosmetic identity for fictional inventory sprites. The seed is the durable
// owned serial, never condition, owner, model, slot, frame or Math.random.
// V1 mapping is a visual compatibility contract: keep it stable across updates.
const GRIPS=Object.freeze([
 Object.freeze({id:'graphite',label:'Cachas grafito',color:'#393b39'}),
 Object.freeze({id:'olive',label:'Cachas oliva',color:'#626344'}),
 Object.freeze({id:'brown',label:'Cachas marrón oscuro',color:'#74543c'}),
 Object.freeze({id:'grey',label:'Cachas gris humo',color:'#71736d'})
]);
function hash(serial,salt){
 let h=2166136261;
 for(const c of 'patina-v1:'+serial+':'+salt){h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;}
 h=Math.imul(h^(h>>>16),0x85ebca6b);h=Math.imul(h^(h>>>13),0xc2b2ae35);return (h^(h>>>16))>>>0;
}
export function weaponPatina(serial){
 if(!Number.isSafeInteger(serial)||serial<1)return null;
 const grip=GRIPS[hash(serial,'grip')%GRIPS.length],marks=1+hash(serial,'count')%3;
 const scratches=Array.from({length:marks},(_,i)=>({x:hash(serial,'x'+i)%28,y:hash(serial,'y'+i)%7,length:3+hash(serial,'len'+i)%6,slant:1+hash(serial,'slant'+i)%3}));
 return {version:1,grip:grip.id,gripLabel:grip.label,gripColor:grip.color,scratches};
}
// Additional marks reflect recorded use milestones, not functional condition.
// Keep old marks in place as new ones appear. Cap density on small sprites.
const SERVICE_MILESTONES=Object.freeze([25,100,250,500]);
export function weaponServicePatina(serial,uses){
 if(!weaponPatina(serial)||!Number.isSafeInteger(uses)||uses<0)return [];
 return SERVICE_MILESTONES.filter(n=>uses>=n).map((milestone,i)=>({
  x:hash(serial,'service-x'+i)%28,y:hash(serial,'service-y'+i)%7,
  length:4+hash(serial,'service-length'+i)%5,slant:1+hash(serial,'service-slant'+i)%3,milestone
 }));
}
export function weaponPatinaLabel(serial,uses=0){
 const profile=weaponPatina(serial);
 const historical=weaponServicePatina(serial,uses).length;
 return profile?profile.gripLabel+' · '+profile.scratches.length+(profile.scratches.length===1?' marca superficial':' marcas superficiales')+(historical?' · Pátina de servicio: '+historical+(historical===1?' marca':' marcas'):''):'';
}
