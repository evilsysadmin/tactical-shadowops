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
// Overlay is authored against the exact existing family fallback viewBox.
// Never use guessed coordinates on model cutouts or unidentified silhouettes.
export function weaponPatinaSvg(family,serial,uses=0){
 const p=weaponPatina(serial);
 if(!p||!['pistols','smgs'].includes(family))return null;
 const grips=family==='pistols'?['M32 29L52 33 44 55 27 53Z']:['M24 30L38 32 33 48H21Z'];
 const start=family==='pistols'?39:40,top=family==='pistols'?15:12;
 const scars=weaponServicePatina(serial,uses);
 const historical=scars.map(s=>'<path d="M'+(start+s.x)+' '+(top+s.y)+'l'+s.length+' '+s.slant+'" stroke="#d5c9ad" stroke-width=".65" opacity=".68"/>').join('');
 const marks=p.scratches.map(s=>'<path d="M'+(start+s.x)+' '+(top+s.y)+'l'+s.length+' '+s.slant+'" stroke="#c1bba4" stroke-width=".8" opacity=".8"/>').join('');
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 64"><g stroke-linecap="round">'+grips.map(d=>'<path d="'+d+'" fill="'+p.gripColor+'" opacity=".65" stroke="#1b211a" stroke-width=".5"/>').join('')+marks+historical+'</g></svg>';
}
export function mountWeaponPatina(sprite,family,serial,uses=0){
 const svg=weaponPatinaSvg(family,serial,uses);
 if(!svg)return;
 const image=sprite.ownerDocument.createElement('img');image.className='depot-patina-overlay';image.alt='';image.setAttribute('aria-hidden','true');
 image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
 sprite.dataset.patinaVersion='1';sprite.append(image);
}
