import {policeForce} from './policeForce.js';
import {slowRoads} from './weather.js';
// Lawful places have a phone at hand. One loud shot, or a witness who gets
// away, and the police are on their way: through the front door, and shooting.
const RESPONSE=Object.freeze({'hotel-v1':4,'bank-v1':3,'consulate-v1':3,'mall-v1':4,'lab-v1':5,'villa-v1':6});
export const POLICE_GANG=3;
export const policeResponse=scenario=>typeof scenario==='string'&&Object.hasOwn(RESPONSE,scenario)?RESPONSE[scenario]:null;
export const createPolice=(rounds,guards)=>({rounds,from:guards-POLICE_GANG,left:null,arrived:false});
export const policeGuards=state=>state?.police?state.guards.slice(state.police.from,state.police.from+POLICE_GANG):[];
export const policeComing=state=>!!state?.police&&!state.police.arrived&&state.police.left!==null;
// 'called' only the first time; later shots change nothing.
export function callPolice(state){
 if(!state?.police||state.police.arrived||state.police.left!==null)return null;
 state.police.left=state.police.rounds+(slowRoads(state.sky)?1:0)+Math.max(1-state.police.rounds,Math.min(4,Number.isSafeInteger(state.police.detour)?state.police.detour:0));return 'called';
}
export function advancePolice(state){
 if(!policeComing(state))return null;
 state.police.left=Math.max(0,state.police.left-1);return state.police.left===0?'due':'closer';
}
export const policeCountdown=state=>policeComing(state)?policeForce().short+' · '+Math.max(1,state.police.left)+(state.police.left<=1?' TURNO':' TURNOS')+' EN CAMINO':state?.police?.arrived&&policeGuards(state).some(g=>g.hp>0)?policeForce().short+' DENTRO':'';
// For the debrief and the heat that stays in town.
export const policeOutcome=state=>!state?.police?null:state.police.arrived?'arrived':state.police.left!==null?'called':null;
export function validPolice(raw,expected){
 return raw===undefined?expected===undefined:!!expected&&raw?.rounds===expected.rounds&&raw.from===expected.from&&typeof raw.arrived==='boolean'&&(raw.left===null||Number.isSafeInteger(raw.left)&&raw.left>=0&&raw.left<=raw.rounds+5);
}
