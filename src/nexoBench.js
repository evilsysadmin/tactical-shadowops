import {nexoServiceRows} from './nexoWorkshop.js';
import {weaponConditionLabel} from './weaponInstances.js';
// The back room: what he can mend on one side, what he has to open up on the
// other. Same boards, same paper tags as the counter.
export function nexoBench({wallet,make,row,pages,repair,analyse}){
 const view=make('div','broker-columns nexo-bench'),counters=[];
 const side=(title,label,rows,state,draw,empty)=>{
  const section=make('section'),head=make('header','broker-side'),nav=make('nav','broker-pages'),list=make('ul','broker-list');nav.setAttribute('aria-label',label);
  head.append(make('h4','',title),nav);for(const r of rows)list.append(draw(r));if(!rows.length)list.append(make('li','broker-empty',empty));
  section.append(head,list);view.append(section);counters.push([list,nav,state]);
 };
 side('Os la arregla','Páginas de lo que arregla',nexoServiceRows(wallet,'maintain'),pages.sells,r=>{
  const li=row(r.label,weaponConditionLabel(r.condition)+' → '+weaponConditionLabel(r.to),r.cost,'Arreglar',()=>repair(r),{art:{model:r.artModel,condition:r.condition,serial:r.serial},disabled:!r.ok,note:r.risk+' % de estropearla'});
  if(r.parts.length)li.title=r.parts.map(p=>p.label+' · '+p.effect).join('\n');li.dataset.serial=String(r.serial);return li;
 },'Nada que sepa dejar mejor de lo que está.');
 side('Os dice qué es','Páginas de lo que analiza',nexoServiceRows(wallet,'identify'),pages.buys,r=>{
  const li=row(r.label.replace(/ · Sin analizar$/,''),'Sin analizar',r.cost,'Analizar',()=>analyse(r),{art:{model:r.artModel,condition:wallet.weaponInstances?.items.find(u=>u.serial===r.serial)?.condition,serial:r.serial},disabled:!r.ok});li.dataset.serial=String(r.serial);return li;
 },'No traéis nada sin analizar.');
 return {view,counters};
}
