import {weaponDefinition} from './loadout.js';
import {concealmentOf} from './concealment.js';
import {jobSite,HOME} from './worldMap.js';
import {MOST_CUT,exchangeCut} from './currency.js';
// Getting there costs money. Everything here comes off the fee when the job is
// paid; a failed job costs nothing more than the failure.
// way: how the crew travels · fare: tickets, fuel and beds · palms: who has to
// look away · watch: how hard it is to bring iron across (0 nobody looks).
const route=(way,fare,palms,watch)=>Object.freeze({way,fare,palms,watch});
// Inside Spain nobody looks. Across a border there is always someone to pay.
const ROUTES=Object.freeze({
 'Madrid':route('Autobús nocturno',14,0,0),'Valencia':route('Furgoneta',15,0,0),'Marbella':route('Coche de alquiler',40,0,0),
 'Perpiñán':route('Furgoneta',30,15,1),'Marsella':route('Furgoneta',50,15,1),'Basilea':route('Tren nocturno',55,10,1),'Luxemburgo':route('Tren nocturno',65,10,1),
 'Nápoles':route('Ferry',60,20,1),'Belgrado':route('Camión',80,30,2),'Estambul':route('Carguero',75,35,2),
 'Londres':route('Vuelo',80,20,3),'Bangkok':route('Vuelo',160,30,3),
 'Dubái':route('Vuelo',110,30,3),'Buenos Aires':route('Vuelo',115,25,3),'Asunción':route('Avioneta',130,40,2),
 'Sahel':route('Avioneta',110,40,1),'Norte de Irak':route('Convoy',90,40,1),'Afganistán':route('Convoy',110,50,1)
});
// The long ones can be done in more than one way. A plane ticket is cheap and
// its luggage is looked at twice; a hold or a lorry costs more and asks less.
const OTHER=Object.freeze({
 'Madrid':[route('Vuelo',9,0,3)],'Basilea':[route('Vuelo',35,10,3)],'Luxemburgo':[route('Vuelo',40,10,3)],'Nápoles':[route('Vuelo',38,15,3)],
 'Belgrado':[route('Vuelo',65,20,3),route('Furgoneta',110,50,1)],'Estambul':[route('Vuelo',70,20,3),route('Camión',105,55,1)],
 'Londres':[route('Ferry',90,25,2),route('Camión',110,40,1)],'Bangkok':[route('Carguero',185,50,1)],'Dubái':[route('Carguero',130,45,1)],
 'Buenos Aires':[route('Carguero',140,45,1)],'Asunción':[route('Vuelo',105,25,3)]
});
// Without naming one it is the usual way, the one a job abroad is priced on.
export const cityRoutes=city=>Object.hasOwn(ROUTES,city??'')?[ROUTES[city],...(OTHER[city]??[])]:[];
export const cityRoute=(city,way=null)=>cityRoutes(city).find(r=>way===null||r.way===way)??null;
export const jobRoute=job=>{const site=jobSite(job);return site&&site.city!==HOME.city&&ROUTES[site.city]?{city:site.city,...ROUTES[site.city]}:null;};
// What a customs officer wants for not seeing one gun, by how much it shows.
export const HIDING=2,MOST=.45;
export const gunBribe=(id,watch)=>weaponDefinition(id)&&watch>0?Math.max(1,Math.round((100-concealmentOf(id))/10*watch*HIDING)):0;
export const carriedGuns=choices=>Object.values(choices??{}).flatMap(row=>[row?.primary,row?.secondary]).filter(id=>typeof id==='string'&&!!weaponDefinition(id));
// Nobody risks their neck for a pat on the back. Small jobs stay whole in the
// safe; the better the pay, the more of it goes to the people who did the work.
export const SHARE_FROM=550,SHARE_MORE=900;
export const crewShare=fee=>Math.floor(Math.max(0,Math.min(fee,SHARE_MORE)-SHARE_FROM)*.35+Math.max(0,fee-SHARE_MORE)*.65)||0;
export function jobExpenses(job,guns=[],{fee=job?.pay??0,terms='standard',away=null,wallet=null}={}){
 const route=jobRoute(job),cut=exchangeCut(job,fee,wallet),share=crewShare(fee-cut),zero={way:route?.way??null,travel:0,palms:0,hiding:0,cut,share,total:cut+share};if(!route||away===route.city)return zero;
 // The client's people buy the tickets and make the calls. Your guns stay your problem.
 const covered=terms==='travel',cap=Math.floor(fee*MOST);
 const travel=covered?0:Math.min(route.fare,cap),palms=covered?0:Math.min(route.palms,cap-travel);
 const hiding=Math.min(guns.reduce((sum,id)=>sum+gunBribe(id,route.watch),0),cap-travel-palms);
 // What is shared out is what is left once the trip is paid.
 const spoils=crewShare(fee-travel-palms-hiding-cut);
 return {...zero,travel,palms,hiding,share:spoils,total:travel+palms+hiding+cut+spoils};
}
export const expenseItems=(job,costs,changer=null)=>[[jobRoute(job)?.way?'Viaje · '+jobRoute(job).way:'Viaje',costs?.travel],['Sobornos',costs?.palms],['Aduanas',costs?.hiding],['Control',costs?.stop],[changer?'Comisión · '+changer:'Comisión del cambio',costs?.cut],['Reparto entre la escuadra',costs?.share]].filter(([,v])=>v>0).map(([label,v])=>({label,credits:-v}));
// A saved bill is only believed inside the limits this file can produce.
export function normalizeExpenses(raw,fee){
 const row={};let total=0;for(const key of ['travel','palms','hiding']){const v=raw?.[key];if(v===undefined)continue;if(!Number.isSafeInteger(v)||v<0)return null;if(v)row[key]=v;total+=v;}
 if(total>Math.floor(fee*MOST))return null;
 // Being stopped on the way is paid on top, with a limit of its own.
 const stop=raw?.stop;if(stop!==undefined){if(!Number.isSafeInteger(stop)||stop<0||stop>Math.floor(fee*.3))return null;if(stop){row.stop=stop;total+=stop;}}
 // Whoever changes the money takes a slice of the whole fee, not of the trip.
 const cut=raw?.cut;if(cut!==undefined){if(!Number.isSafeInteger(cut)||cut<0||cut>Math.floor(fee*MOST_CUT))return null;if(cut){row.cut=cut;total+=cut;}}
 const share=raw?.share;if(share!==undefined){if(!Number.isSafeInteger(share)||share<0||share>crewShare(fee))return null;if(share){row.share=share;total+=share;}}
 return total?row:null;
}
