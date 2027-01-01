import {topRoundQuality} from './ammoJam.js';
import {roundEffect} from './ammunitionCatalog.js';
// One deterministic advantage per rank above Recluta. Perks derive from the
// service record (rank), so they persist with the career and never roll dice.
import {activeWeapon} from './loadout.js';
import {AP_MAX,AP_COST,stealthMovementStance} from './turns.js';
export const PERKS=Object.freeze([
 {id:'quick-reload',rank:1,name:'Recarga rápida',effect:'Recargar cuesta 1 AP'},
 {id:'hawk-eye',rank:2,name:'Ojo de halcón',effect:'+1 u de alcance óptimo con cualquier arma'},
 {id:'initiative',rank:3,name:'Iniciativa',effect:'7 AP por ronda'},
 {id:'ghost',rank:4,name:'Fantasma',effect:'Moverse agachado cuesta lo mismo que correr'}
].map(Object.freeze));
export const perksForRank=index=>PERKS.filter(p=>p.rank<=index).map(p=>p.id);
export const perkById=id=>PERKS.find(p=>p.id===id)||null;
const has=(a,id)=>!!a?.perks?.includes(id);
export const apMaxFor=a=>AP_MAX+(has(a,'initiative')?1:0);
export const reloadApFor=a=>Math.max(1,AP_COST.reload-(has(a,'quick-reload')?1:0))+(a?.loadout?activeWeapon(a.loadout)?.reloadApBonus??0:0);
// The round on top of the magazine sets the reach: subsonic and expanding rounds fall short.
export const weaponRange=a=>Math.round(activeWeapon(a.loadout).range*roundEffect(topRoundQuality(a.loadout.slots?.[a.loadout.activeSlot])).range*100)/100+(has(a,'hawk-eye')?1:0);
// Fantasma prices a crouched route like a standing one; stealth is unchanged.
export const costsAsCrouched=a=>!!a.crouch&&!has(a,'ghost');

// Canonical AP movement stance; carrying and dragging override all benefits.
export const movementStanceFor=a=>a.dragging!=null||a.carrying!=null?'drag':costsAsCrouched(a)?stealthMovementStance(a.skills):!a.crouch&&a.gait==='walk'?'walk':false;
