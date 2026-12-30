import {nexoServiceRows} from './nexoWorkshop.js';
import {isWeaponIdentified,weaponConditionLabel} from './weaponInstances.js';
import {REPAIR_JOBS,maintenanceQuote} from './equipmentMaintenance.js';
import {weaponDefinition} from './loadout.js';
import {gunLook} from './weaponWear.js';
// Whatever this bench can still do something for, from its cheapest job up.
export function benchRows(wallet,shop){
 return (wallet?.weaponInstances?.items??[]).filter(isWeaponIdentified).flatMap(u=>{
  const jobs=REPAIR_JOBS.map(j=>maintenanceQuote(wallet,u.serial,{shop,job:j.id})).filter(q=>q.cost!==null);if(!jobs.length)return [];
  return [{serial:u.serial,model:u.model,label:weaponDefinition(u.model)?.name??'Arma',condition:u.condition,look:gunLook(u),to:Math.max(...jobs.map(q=>q.to)),cost:Math.min(...jobs.map(q=>q.cost))}];
 });
}
// The back room: what he can mend on one side, what he has to open up on the
// other. Same boards, same paper tags as the counter.
export function nexoBench({wallet,make,row,pages,repair,analyse=null,shop='nexo'}){
 const view=make('div','broker-columns nexo-bench'),counters=[];
 const side=(title,label,rows,state,draw,empty)=>{
  const section=make('section'),head=make('header','broker-side'),nav=make('nav','broker-pages'),list=make('ul','broker-list');nav.setAttribute('aria-label',label);
  head.append(make('h4','',title),nav);for(const r of rows)list.append(draw(r));if(!rows.length)list.append(make('li','broker-empty',empty));
  section.append(head,list);view.append(section);counters.push([list,nav,state]);
 };
 side('Os la arregla','Páginas de lo que arregla',benchRows(wallet,shop),pages.sells,r=>{
  const li=row(r.label,weaponConditionLabel(r.condition)+(r.to>r.condition?' → '+weaponConditionLabel(r.to):''),r.cost,'Arreglar desde',()=>repair(r),{art:{model:r.model,condition:r.look,serial:r.serial}});li.dataset.serial=String(r.serial);return li;
 },'Nada que sepa dejar mejor de lo que está.');
 if(analyse)side('Os dice qué es','Páginas de lo que analiza',nexoServiceRows(wallet,'identify'),pages.buys,r=>{
  const li=row(r.label.replace(/ · Sin analizar$/,''),'Sin analizar',r.cost,'Analizar',()=>analyse(r),{art:{model:r.artModel,condition:wallet.weaponInstances?.items.find(u=>u.serial===r.serial)?.condition,serial:r.serial},disabled:!r.ok});li.dataset.serial=String(r.serial);return li;
 },'No traéis nada sin analizar.');
 view.dataset.sides=String(counters.length);return {view,counters};
}
