export const AP_MAX=6;
export const PLAYER_ATTACK=Object.freeze({range:5,damage:50});
export const AP_COST=Object.freeze({door:1,shot:2,aimedShot:3,stance:1,overwatch:2,reload:2,equip:1,medkit:2,takedown:2,grab:1,lure:1,hide:1,search:1,keycard:1,smoke:2,disguise:2,vent:2,revive:2,finish:2});
export const ENEMY_SECONDS=1.2;
// Dragging a body halves the distance covered per AP compared with sneaking.
export const DRAG_TILES_PER_AP=.5;
// Abstract game movement rates in board units per AP.
export const stealthMovementStance=skills=>Number.isFinite(skills?.stealth)&&skills.stealth>=65?'trained-crouch':true;
export const movementTilesPerAp=stance=>stance==='drag'?DRAG_TILES_PER_AP:stance==='trained-crouch'||stance==='walk'?1.25:stance?1:1.5;
export function movementCost(start,route,crouch,doorAt,pace=1){
 let length=0,previous=start;const closed=new Set();
 for(const p of route){length+=Math.hypot(p.x-previous.x,p.y-previous.y);previous=p;const d=doorAt(Math.floor(p.x),Math.floor(p.y));if(d&&!d.open)closed.add(d);}
 return {distance:length,doors:closed.size,ap:Math.ceil(Math.max(0,length-1e-8)/(movementTilesPerAp(crouch)*pace))+closed.size};
}
