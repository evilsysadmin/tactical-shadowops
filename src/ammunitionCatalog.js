// Game-only ammunition. A lot is a box of rounds of one caliber and one
// kind. Prices, incident probabilities and effects are invented gameplay
// values, NOT real manufacturer performance or ammunition specifications.
// Each kind of round scales the weapon's damage, reach and report (noise)
// for the shot it fires.
// suppressedNoise: the report through a suppressor, when it differs from noise.
const tier=(id,name,short,price,incidentChance,effect={},note='')=>Object.freeze({id,name,short,price,incidentChance,damage:effect.damage??1,range:effect.range??1,noise:effect.noise??1,suppressedNoise:effect.suppressedNoise??effect.noise??1,note});
export const AMMO_QUALITIES=Object.freeze([
 // Ammunition is what Joaquim is for: affordable, unlike its hardware.
 tier('surplus','Excedente deteriorado','Excedente',20,.08,{},'Barata y sucia: de vez en cuando se encasquilla.'),
 tier('standard','Servicio','Servicio',40,.04,{},'Bala de fábrica limpia. Rara vez falla.'),
 tier('hollow','Punta hueca expansiva','Expansiva',55,.06,{damage:1.4,range:.85},'Se expande al impactar: mucho más daño, menos alcance. Los blindajes la frenan.'),
 tier('piercing','Núcleo perforante','Perforante',75,.03,{damage:.85},'Atraviesa chalecos y placas. Contra quien no lleva blindaje hace menos daño.'),
 tier('subsonic','Subsónica','Subsónica',60,.03,{damage:.85,range:.85,noise:.6,suppressedNoise:.3},'Por debajo de la barrera del sonido: el disparo se oye mucho menos, y con silenciador casi nada.'),
 tier('premium','Selección premium','Premium',70,.005,{damage:1.1,range:1.15},'Revisada cartucho a cartucho: casi nunca falla y llega más lejos.')
]);
// Rounds in one box: the unit Joaquim trades. The warehouse counts rounds.
export const AMMO_BOX_ROUNDS=20;
export const AMMO_CALIBERS=Object.freeze({
 '.22 LR':'22lr','.25 ACP':'25acp','.32 ACP':'32acp','.380 ACP':'380acp','.38 Special':'38spl','.45 ACP':'45acp','.357 Magnum':'357mag','.44 Magnum':'44mag',
 '9 × 19 mm':'9mm','5,7 × 28 mm':'57x28','4,6 × 30 mm':'46x30','5,56 × 45 mm':'556x45','7,62 × 39 mm':'762x39','Cal. 12':'12ga','9 × 18 mm':'9x18','7,62 × 25 mm':'762x25'
});
const qualities=Object.freeze(Object.fromEntries(AMMO_QUALITIES.map(q=>[q.id,q])));
export const ammoLotId=(caliber,quality)=>Object.hasOwn(AMMO_CALIBERS,caliber)&&Object.hasOwn(qualities,quality)?AMMO_CALIBERS[caliber]+'-'+quality:null;
export const AMMO_LOTS=Object.freeze(Object.keys(AMMO_CALIBERS).flatMap(caliber=>AMMO_QUALITIES.map(q=>Object.freeze({
 id:ammoLotId(caliber,q.id),label:caliber+' · '+q.short,caliber,quality:q.id,fictionalBalance:true
}))));
// Older saves traded caliber-less lots; they become boxes of 9 mm.
export const LEGACY_AMMO_LOTS=Object.freeze({'norinco-surplus':'surplus','norinco-standard':'standard','service-standard':'standard','magnum-select':'premium'});
const lots=Object.freeze(Object.fromEntries(AMMO_LOTS.map(l=>[l.id,l])));
export function ammoQuality(id){return typeof id==='string'&&Object.hasOwn(qualities,id)?qualities[id]:null;}
export function ammoLot(id){return typeof id==='string'&&Object.hasOwn(lots,id)?lots[id]:null;}
export function ammoLotProfile(id){
 const l=ammoLot(id);if(!l)return null;
 const q=ammoQuality(l.quality);
 return {...l,qualityName:q.name,note:q.note,price:q.price,incidentChance:q.incidentChance,damage:q.damage,range:q.range,noise:q.noise,rounds:AMMO_BOX_ROUNDS};
}
// The order untouched weapons load in, and rounds are drawn and returned:
// reliable rounds first, special rounds when those run out, junk last.
export const QUALITY_ORDER=Object.freeze(['premium','standard','hollow','subsonic','piercing','surplus']);
// The effect of one round on the shot it fires.
// A suppressor already muffles any round a lot; a subsonic round through it is barely audible.
export const roundEffect=(quality,{suppressed=false}={})=>{const q=ammoQuality(quality);return {damage:q?.damage??1,range:q?.range??1,noise:(suppressed?q?.suppressedNoise:q?.noise)??1};};
// Pure deterministic game roll. Caller supplies the game RNG draw.
export function ammoIncident(id,draw){
 const p=ammoLotProfile(id);
 if(!p||typeof draw!=='number'||!Number.isFinite(draw)||draw<0||draw>=1)return null;
 return draw<p.incidentChance;
}
