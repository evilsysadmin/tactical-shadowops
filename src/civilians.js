import {REGIONS} from './localGuns.js';
import {concealmentOf} from './concealment.js';
import {weaponDefinition} from './loadout.js';
// Bystanders: never hostile, never a target. One that sees the squad, a body
// or a shot freezes for a turn and then runs for help. Opt-in per mission.
export const CIVILIAN=Object.freeze({sight:4,bodySight:3.5,stroll:.7,flee:1.9,reach:1.1,refuge:7});
const NAMES=Object.freeze({'hotel-staff':'Recepcionista','office-worker':'Oficinista','dock-worker':'Estibador',housekeeper:'Empleada de limpieza',secretary:'Administrativa'});
export const CIVILIAN_ITEMS=Object.freeze({keycard:'Tarjeta de acceso',pendrive:'Pendrive con los turnos de vigilancia',intel:'La prueba que pide el cliente'});
export const CIVILIAN_NOTE='Hay civiles en el edificio. No son objetivos: si os ven, correrán a dar la alarma. Podéis evitarlos o reducirlos sin matarlos, y algunos llevan dinero, tarjetas o datos útiles.';
const SITES=Object.freeze({
 'warehouse-v1':[{role:'dock-worker',points:[[9,3],[12,3]],item:'keycard'}],
 'warehouse-expanded-v1':[{role:'dock-worker',points:[[3,13],[17,13]],item:'keycard'},{role:'office-worker',points:[[21,9],[23,9]]}],
 'biker-club-v1':[{role:'hotel-staff',name:'Camarero',points:[[8,9],[11,9]]}],
 'hotel-v1':[{role:'hotel-staff',points:[[8,3],[11,3]],item:'keycard'},{role:'housekeeper',points:[[8,9],[12,9]]}],
 'bank-v1':[{role:'office-worker',points:[[8,1],[8,3]],item:'keycard'},{role:'secretary',points:[[2,9],[6,9]],item:'pendrive'}],
 'consulate-v1':[{role:'office-worker',points:[[9,1],[9,3]],item:'keycard'},{role:'secretary',points:[[8,10],[11,10]],item:'pendrive'}],
 'docks-v1':[{role:'dock-worker',points:[[8,2],[11,2]]},{role:'dock-worker',points:[[7,9],[7,11]],item:'keycard'}],
 'villa-v1':[{role:'housekeeper',points:[[10,1],[10,3]],item:'keycard'},{role:'hotel-staff',points:[[2,11],[6,11]]}],
 'mall-v1':[{role:'office-worker',points:[[14,11],[19,11]],item:'pendrive'},{role:'dock-worker',points:[[7,13],[11,13]],item:'keycard'}]
});
// With a carrier, the first bystander holds the contract's evidence instead.
// What each one has in the wallet is fixed by the operation, so a reload
// never deals a better one. About one in four carries nothing.
export const MAX_CIVILIAN_CASH=60;
function draw(text){let n=2166136261;for(const ch of text)n=Math.imul(n^ch.charCodeAt(0),16777619);return (n^(n>>>15))>>>0;}
function walletOf(scenario,index,seed){const n=draw(scenario+'|'+index+'|'+(seed>>>0));return n%4===0?0:8+(n>>>4)%(MAX_CIVILIAN_CASH-7);}
// Now and then somebody carries a small old gun of the country, badly kept and
// never drawn: people who close a bar or walk the docks at night, above all.
export const POCKET_ODDS=Object.freeze({'dock-worker':6,'hotel-staff':9,default:14});
export const POCKET_CONDITION=Object.freeze({min:15,max:48});
const ANYWHERE=Object.freeze(['kyonshang','baby-25','beretta-950']);
const fitsPocket=id=>concealmentOf(id)>=66;
const pocketGuns=region=>{const local=(region&&Object.hasOwn(REGIONS,region)?REGIONS[region].street:[]).filter(fitsPocket);return local.length?[...local,ANYWHERE[1]]:ANYWHERE;};
export const POCKET_GUNS=Object.freeze([...new Set([null,...Object.keys(REGIONS)].flatMap(pocketGuns))]);
function gunOf(person,scenario,index,seed,region){
 const n=draw('gun|'+scenario+'|'+index+'|'+(seed>>>0)),mix=(Math.imul(n^(n>>>13),0x5bd1e995)>>>0),guns=pocketGuns(region);
 if(mix%(POCKET_ODDS[person.role]??POCKET_ODDS.default)!==0)return {};
 return {gun:{id:guns[(mix>>>8)%guns.length],condition:POCKET_CONDITION.min+(mix>>>16)%(POCKET_CONDITION.max-POCKET_CONDITION.min+1)}};
}
const pocketOf=gun=>({hp:0,searched:false,salvageRecovered:false,inventory:{equipment:[{group:'weapons',id:gun.id,quantity:1}],weaponConditions:{[gun.id]:[gun.condition]},rounds:0,keycards:0,medkits:0},bodySlots:{equipment:{['weapons:'+gun.id]:'pockets'},consumables:{}}});
export const pocketGun=c=>c?.pocket&&!c.pocket.searched?c.pocket.inventory.equipment[0]?.id??null:null;
export const worthSearching=c=>!!c&&(!c.searched||pocketGun(c)!==null);
// A saved pocket holds at most one of the guns this file can deal.
function validPocket(p){
 if(p===undefined)return true;
 if(!p||p.hp!==0||typeof p.searched!=='boolean'||p.salvageRecovered!==p.searched)return false;
 const held=p.inventory?.equipment,taken=p.recoveredObjects??[];if(!Array.isArray(held)||!Array.isArray(taken)||held.length+taken.length>1||!p.searched&&taken.length)return false;
 return held.every(e=>e?.group==='weapons'&&e.quantity===1&&POCKET_GUNS.includes(e.id))&&taken.every(o=>o?.group==='weapons'&&POCKET_GUNS.includes(o.id));
}
export const civilianCash=c=>Number.isSafeInteger(c?.cash)&&c.cash>0?Math.min(c.cash,MAX_CIVILIAN_CASH):0;
export const pocketedCash=state=>(state?.civilians??[]).reduce((n,c)=>n+(c.searched===true?civilianCash(c):0),0);
export function siteCivilians(scenario,{carrier=false,seed=null,region=null}={}){
 const list=typeof scenario==='string'&&Object.hasOwn(SITES,scenario)?SITES[scenario]:[];
 const people=carrier?list.map((c,i)=>i?c:{...c,item:'intel'}):list;
 return seed===null?people:people.map((c,i)=>({...c,cash:walletOf(scenario,i,seed),...gunOf(c,scenario,i,seed,region)}));
}
export function createCivilians(list){
 return list.map((c,i)=>{
  if(!Object.hasOwn(NAMES,c.role)||!c.points?.length||(c.item&&!Object.hasOwn(CIVILIAN_ITEMS,c.item)))throw Error('Invalid civilian '+i);
  if(c.gun&&weaponDefinition(c.gun.id)?.category!=='pistols')throw Error('Invalid civilian gun '+i);
  return {id:'civilian-'+i,profile:{id:c.role,name:c.name??NAMES[c.role]},x:c.points[0][0]+.5,y:c.points[0][1]+.5,points:c.points.map(p=>[...p]),index:c.points.length>1?1:0,angle:Math.PI/2,route:[],stride:0,hp:100,mode:'calm',item:c.item??null,...(civilianCash(c)?{cash:civilianCash(c)}:{}),...(c.gun?{pocket:pocketOf(c.gun)}:{}),searched:false,discovered:false,threat:null,scaredRound:null};
 });
}
const MODES=new Set(['calm','scared','fleeing','informed','subdued']);
// The wallet was dealt when the squad deployed; a page opened later deals
// another one, so the saved amount only has to be a possible one.
export function validCivilians(list,expected){
 return Array.isArray(list)&&list.length===expected.length&&list.every((c,i)=>c?.id===expected[i].id&&c.profile?.id===expected[i].profile.id&&MODES.has(c.mode)&&Number.isFinite(c.x)&&Number.isFinite(c.y)&&Array.isArray(c.route)&&Array.isArray(c.points)&&(c.cash===undefined||c.cash>=0&&c.cash===civilianCash(c))&&validPocket(c.pocket));
}
// One enemy-phase step for everyone. The simulation supplies the senses.
export function stepCivilians(state,dt,{watches,threatFor,move,path,center,dist,notify,raiseAlarm,warnGuard,refuges=()=>[]}){
 for(const c of state.civilians){
  if(c.mode==='subdued')continue;
  // Word is out: get away from the squad and hide, again if it comes close.
  if(c.mode==='informed'){
   if(!c.route.length){
    if(c.hidRound===state.turn.round)continue;
    c.hidRound=state.turn.round;
    const squad=state.agents.filter(a=>a.hp>0),gap=p=>Math.min(...squad.map(a=>dist(p,a)));
    if(!squad.length||gap(c)>=CIVILIAN.refuge)continue;
    for(const p of refuges().map(p=>center(...p)).filter(p=>gap(p)>gap(c)+1).sort((p,q)=>gap(q)-gap(p)).slice(0,6)){
     const route=path(c,p);if(route?.length){c.route=route;break;}
    }
   }
   if(c.route.length)move(c,CIVILIAN.flee,dt);
   continue;
  }
  if(c.mode==='calm'){
   const threat=c.threat??threatFor(c);
   if(threat){scareCivilian(c,threat,state,notify);continue;}
   if(!c.route.length){c.route=path(c,center(...c.points[c.index]))||[];c.index=(c.index+1)%c.points.length;}
   move(c,CIVILIAN.stroll,dt);continue;
  }
  // The squad always gets one full turn to react before anybody runs.
  if(c.mode==='scared'){
   if(state.turn.round<=c.scaredRound)continue;
   c.mode='fleeing';c.route=[];notify(c.profile.name+': corre a pedir ayuda.');
  }
  const panels=state.security.alarms.filter(p=>!p.hacked).map(p=>({at:p,panel:true})),guards=state.guards.filter(g=>g.hp>0).map(g=>({at:g,guard:g}));
  const near=list=>list.sort((a,b)=>dist(c,a.at)-dist(c,b.at));
  const met=near([...(state.lockdown?[]:panels),...guards]).find(t=>dist(c,t.at)<=CIVILIAN.reach&&watches(c,t.at));
  if(met){
   c.mode='informed';c.route=[];
   if(met.panel)raiseAlarm(c);else warnGuard(met.guard,c);
   continue;
  }
  if(!c.route.length)for(const t of [...near(state.lockdown?[]:panels),...near(guards)]){
   const route=path(c,center(Math.floor(t.at.x),Math.floor(t.at.y)));
   if(route?.length){c.route=route;break;}
  }
  // Nobody left to tell: hide in place.
  if(!c.route.length){c.mode='informed';continue;}
  move(c,CIVILIAN.flee,dt);
 }
}
export function scareCivilian(c,threat,state,notify){
 if(c.mode!=='calm')return false;
 c.mode='scared';c.route=[];c.threat={x:threat.x,y:threat.y};c.scaredRound=state.turn.round;c.angle=Math.atan2(threat.y-c.y,threat.x-c.x);
 notify(c.profile.name+': se ha asustado. Tienes un turno antes de que corra a dar la alarma.');return true;
}
