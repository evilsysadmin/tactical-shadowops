import {REPAIR_JOBS,REPAIR_SHOPS,maintenanceQuote} from './equipmentMaintenance.js';
import {weaponConditionLabel} from './weaponInstances.js';
import {mountRackDisplayArt,rackVisualIdentity} from './rackWeaponArt.js';
import {gunLook} from './weaponWear.js';
import './repairDialog.css';
const REFUSAL=Object.freeze({funds:'No os llega',deployed:'Está en una operación',cap:'No la mejora'});
// What is done to the gun and by whom: the piece as it is, as it would come
// back, and what each bench asks for it.
export function openRepairDialog({serial,name,getWallet,gunsmith=()=>50,known=()=>true,repair,portrait=()=>null,doc=document}){
 const make=(tag,className,text)=>{const n=doc.createElement(tag);if(className)n.className=className;if(text!==undefined)n.textContent=text;return n;};
 const unit=()=>getWallet()?.weaponInstances?.items?.find(i=>i.serial===serial);if(!unit())return null;
 const dialog=make('dialog');dialog.id='repair-dialog';dialog.setAttribute('aria-labelledby','repair-title');
 const head=make('header'),title=make('h2','',name),close=make('button','','Cerrar'),purse=make('strong','repair-purse');title.id='repair-title';close.type='button';close.onclick=()=>dialog.close();head.append(title,purse,close);
 const pair=make('div','repair-pair'),jobs=make('div','repair-jobs'),benches=make('div','repair-benches'),status=make('p','repair-status');status.setAttribute('role','status');jobs.setAttribute('role','group');jobs.setAttribute('aria-label','Qué hacerle');
 dialog.append(head,pair,jobs,benches,status);let job=null,over=null;
 const picture=(item,look,label,words)=>{
  const figure=make('figure'),art=make('span','depot-rack-sprite'),identity=rackVisualIdentity(item.model);art.dataset.family=identity.family;art.dataset.artState='family-fallback';art.setAttribute('aria-hidden','true');
  mountRackDisplayArt(art,identity,null,0,look,serial);const caption=make('figcaption');caption.append(make('small','',label),make('strong','',words));figure.append(art,caption);return figure;
 };
 const words=n=>n+' % · '+weaponConditionLabel(n);
 function render(){
  const wallet=getWallet(),item=unit();if(!item){dialog.close();return;}
  const shops=REPAIR_SHOPS.filter(s=>known(s.id)),ask=(shop,id)=>maintenanceQuote(wallet,serial,{shop,job:id,gunsmith:gunsmith()}),offers=id=>shops.map(s=>ask(s.id,id)).filter(q=>q.to!==null&&q.cost!==null);
  purse.textContent=wallet.balance+' €';if(!job||!offers(job).length)job=REPAIR_JOBS.find(j=>j.id==='mend'&&offers(j.id).length)?.id??REPAIR_JOBS.find(j=>offers(j.id).length)?.id??'mend';
  jobs.replaceChildren(...REPAIR_JOBS.map(j=>{
   const best=offers(j.id).sort((a,b)=>b.to-a.to||b.look-a.look)[0],b=make('button','repair-job');b.type='button';b.dataset.repairJob=j.id;b.disabled=!best;b.setAttribute('aria-pressed',String(j.id===job));
   const gain=best?[best.to>item.condition?'+'+(best.to-item.condition)+' %':'',best.to===item.condition?'Solo por fuera':''].filter(Boolean)[0]:'No le hace falta';
   b.append(make('strong','',j.name),make('small','',j.note),make('em','',gain));b.onclick=()=>{job=j.id;over=null;status.textContent='';render();jobs.querySelector('[data-repair-job="'+j.id+'"]').focus();};return b;
  }));
  const quotes=shops.map(s=>[s,ask(s.id,job)]),shown=quotes.find(([s,q])=>s.id===over&&q.to!==null)?.[1]??quotes.map(([,q])=>q).filter(q=>q.to!==null).sort((a,b)=>b.to-a.to)[0];
  pair.replaceChildren(picture(item,gunLook(item),'Ahora',words(item.condition)),...(shown?[make('i','repair-arrow'),picture(item,shown.look,'Después',words(shown.to))]:[]));
  benches.replaceChildren(...quotes.map(([s,quote])=>{
   const card=make('article','repair-bench');card.dataset.shop=s.id;
   const url=portrait(s.id);if(url){const img=make('img');img.alt='';img.src=url;img.onerror=()=>img.remove();card.append(img);}
   const text=make('div');text.append(make('strong','',s.name),make('small','',s.note));
   const odds=make('span','repair-odds',quote.to===null?'':(quote.to>item.condition?'Al '+quote.to+' % · ':'')+(quote.risk?quote.risk+' % de estropearla':'sin riesgo'));
   const go=make('button','',quote.cost===null?REFUSAL[quote.reason]??'No disponible':quote.ok?quote.cost+' €':quote.cost+' € · '+(REFUSAL[quote.reason]??'No disponible'));go.type='button';go.disabled=!quote.ok;go.dataset.repairShop=s.id;if(quote.cost!==null)go.setAttribute('aria-label',s.name+': '+REPAIR_JOBS.find(j=>j.id===job).name+' por '+quote.cost+' euros');
   card.onpointerenter=()=>{if(over===s.id)return;over=s.id;const q=quote;if(q.to!==null&&pair.children[2])pair.children[2].replaceWith(picture(item,q.look,'Después',words(q.to)));};
   go.onclick=()=>{const result=repair(serial,item.condition,{shop:s.id,job,expectedCost:quote.cost});
    status.dataset.ok=String(result.accepted&&!result.botched);
    status.textContent=!result.accepted?'No se ha podido.':result.botched?s.name+': se ha estropeado. Del '+result.from+' al '+result.condition+' %, y '+result.cost+' € perdidos.':result.from===result.condition?'Como si la hubierais comprado ayer.':'Lista: del '+result.from+' al '+result.condition+' %.';
    render();(benches.querySelector('button:enabled')??close).focus({preventScroll:true});};
   card.append(text,odds,go);return card;
  }));
 }
 dialog.addEventListener('close',()=>dialog.remove());doc.body.append(dialog);render();dialog.showModal();(jobs.querySelector('[aria-pressed=true]:enabled')??close).focus({preventScroll:true});return dialog;
}
