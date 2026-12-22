// Game-only ammunition lots. Brand/line labels provide narrative flavor.
// Prices and incident probabilities are invented gameplay values, NOT real
// manufacturer performance or ammunition specifications. Quality belongs
// to the lot, not to the brand, and does not change the base weapon profile.
const tier=(id,name,price,incidentChance)=>Object.freeze({id,name,price,incidentChance});
export const AMMO_QUALITIES=Object.freeze([
 // Ammunition is what NEXO is for: affordable, unlike its hardware.
 tier('surplus','Excedente deteriorado',20,.18),
 tier('standard','Servicio',40,.04),
 tier('premium','Selección premium',70,.005)
]);
const qualities=Object.freeze(Object.fromEntries(AMMO_QUALITIES.map(q=>[q.id,q])));
const lot=(id,label,quality,fictionalLabel=false)=>Object.freeze({id,label,quality,fictionalLabel,fictionalBalance:true});
export const AMMO_LOTS=Object.freeze([
 lot('norinco-surplus','Norinco · lote de excedentes ficticio','surplus'),
 lot('norinco-standard','Norinco · lote de servicio ficticio','standard'),
 lot('service-standard','Servicio · lote estándar','standard',true),
 lot('magnum-select','Magnum Select · línea premium ficticia','premium',true)
]);
const lots=Object.freeze(Object.fromEntries(AMMO_LOTS.map(l=>[l.id,l])));
export function ammoQuality(id){return typeof id==='string'&&Object.hasOwn(qualities,id)?qualities[id]:null;}
export function ammoLot(id){return typeof id==='string'&&Object.hasOwn(lots,id)?lots[id]:null;}
export function ammoLotProfile(id){
 const l=ammoLot(id);if(!l)return null;
 const q=ammoQuality(l.quality);
 return {...l,qualityName:q.name,price:q.price,incidentChance:q.incidentChance};
}
// Pure deterministic game roll for future action resolution. Caller supplies
// the game RNG draw; previews need never consume it.
export function ammoIncident(id,draw){
 const p=ammoLotProfile(id);
 if(!p||typeof draw!=='number'||!Number.isFinite(draw)||draw<0||draw>=1)return null;
 return draw<p.incidentChance;
}
