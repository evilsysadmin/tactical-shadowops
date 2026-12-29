import {weaponDefinition} from './loadout.js';
import {jobSite,HOME} from './worldMap.js';
// Getting there costs money. Everything here comes off the fee when the job is
// paid; a failed job costs nothing more than the failure.
// way: how the crew travels · fare: tickets, fuel and beds · palms: who has to
// look away · watch: how hard it is to bring iron across (0 nobody looks).
const route=(way,fare,palms,watch)=>Object.freeze({way,fare,palms,watch});
const ROUTES=Object.freeze({
 'Valencia':route('Furgoneta',12,0,0),'Perpiñán':route('Furgoneta',12,0,0),'Marsella':route('Furgoneta',20,0,0),
 'Marbella':route('Coche de alquiler',30,0,0),'Basilea':route('Tren nocturno',35,0,1),'Luxemburgo':route('Tren nocturno',35,0,1),
 'Nápoles':route('Ferry',35,15,1),'Belgrado':route('Camión',45,25,2),'Estambul':route('Carguero',45,30,2),
 'Dubái':route('Vuelo',70,30,3),'Buenos Aires':route('Vuelo',80,25,3),'Asunción':route('Avioneta',90,40,2),
 'Sahel':route('Avioneta',90,40,1),'Norte de Irak':route('Convoy',60,40,1),'Afganistán':route('Convoy',80,50,1)
});
export const jobRoute=job=>{const site=jobSite(job);return site&&site!==HOME?ROUTES[site.city]??null:null;};
// A pocket pistol goes in a loaf of bread; a rifle needs a false floor.
const BULK=Object.freeze({pistols:1,smgs:2,shotguns:4,rifles:4});
export const gunBulk=id=>BULK[weaponDefinition(id)?.category]??0;
export const HIDING=4,MOST=.45;
export const carriedGuns=choices=>Object.values(choices??{}).flatMap(row=>[row?.primary,row?.secondary]).filter(id=>typeof id==='string'&&gunBulk(id)>0);
export function jobExpenses(job,guns=[],{fee=job?.pay??0,terms='standard'}={}){
 const route=jobRoute(job),zero={way:route?.way??null,travel:0,palms:0,hiding:0,total:0};if(!route)return zero;
 // The client's people buy the tickets and make the calls. Your guns stay your problem.
 const covered=terms==='travel',cap=Math.floor(fee*MOST);
 const travel=covered?0:Math.min(route.fare,cap),palms=covered?0:Math.min(route.palms,cap-travel);
 const hiding=Math.min(guns.reduce((sum,id)=>sum+gunBulk(id),0)*route.watch*HIDING,cap-travel-palms);
 return {...zero,travel,palms,hiding,total:travel+palms+hiding};
}
export const expenseItems=(job,costs)=>[[jobRoute(job)?.way?'Viaje · '+jobRoute(job).way:'Viaje',costs?.travel],['Sobornos',costs?.palms],['Esconder las armas',costs?.hiding]].filter(([,v])=>v>0).map(([label,v])=>({label,credits:-v}));
// A saved bill is only believed inside the limits this file can produce.
export function normalizeExpenses(raw,fee){
 const row={};let total=0;for(const key of ['travel','palms','hiding']){const v=raw?.[key];if(v===undefined)continue;if(!Number.isSafeInteger(v)||v<0)return null;if(v)row[key]=v;total+=v;}
 return total&&total<=Math.floor(fee*MOST)?row:null;
}
