import {REPAIR_SHOPS,maintenanceQuote} from './equipmentMaintenance.js';
import {weaponConditionLabel} from './weaponInstances.js';
const REFUSAL=Object.freeze({funds:'No os llega',deployed:'Está en una operación',cap:'No la mejora'});
// Who touches the gun and how far: every bench shows its ceiling, risk and price.
export function openRepairDialog({serial,name,getWallet,gunsmith=()=>50,known=()=>true,repair,portrait=()=>null,doc=document}){
 const make=(tag,className,text)=>{const n=doc.createElement(tag);if(className)n.className=className;if(text!==undefined)n.textContent=text;return n;};
 const unit=()=>getWallet()?.weaponInstances?.items?.find(i=>i.serial===serial);if(!unit())return null;
 const dialog=make('dialog');dialog.id='repair-dialog';dialog.setAttribute('aria-labelledby','repair-title');
 const head=make('header'),title=make('h2','',name),close=make('button','','Cerrar'),purse=make('strong','repair-purse');title.id='repair-title';close.type='button';close.onclick=()=>dialog.close();head.append(title,purse,close);
 const state=make('p','repair-state'),aim=make('label','repair-aim'),slider=make('input'),figure=make('b'),benches=make('div','repair-benches'),status=make('p','repair-status');status.setAttribute('role','status');
 slider.type='range';slider.step='1';slider.setAttribute('aria-label','Hasta dónde repararla');aim.append(make('span','','Dejarla al'),figure,slider);
 dialog.append(head,state,aim,benches,status);
 function render(){
  const wallet=getWallet(),item=unit();if(!item){dialog.close();return;}
  const shops=REPAIR_SHOPS.filter(s=>known(s.id)),caps=shops.map(s=>maintenanceQuote(wallet,serial,{shop:s.id,gunsmith:gunsmith()}).cap??0),top=Math.max(...caps);
  purse.textContent=wallet.balance+' CR';state.textContent='Ahora: '+item.condition+' % · '+weaponConditionLabel(item.condition);
  const min=Math.min(item.condition+1,top);slider.min=String(min);slider.max=String(top);aim.hidden=item.condition>=top;
  if(!slider.dataset.touched)slider.value=String(top);const target=Math.max(min,Math.min(top,+slider.value));slider.value=String(target);figure.textContent=target+' %';
  benches.replaceChildren(...shops.map(s=>{
   const quote=maintenanceQuote(wallet,serial,{shop:s.id,target,gunsmith:gunsmith()}),card=make('article','repair-bench'),short=quote.to!==null&&quote.to<target;card.dataset.shop=s.id;
   const url=portrait(s.id);if(url){const img=make('img');img.alt='';img.src=url;img.onerror=()=>img.remove();card.append(img);}
   const text=make('div');text.append(make('strong','',s.name),make('small','',s.note),make('span','repair-odds',quote.reason==='cap'?'No pasa del '+quote.cap+' %':(short?'Solo llega al '+quote.to+' %':'Al '+quote.to+' %')+' · '+(quote.risk?quote.risk+' % de estropearla':'sin riesgo')));card.append(text);
   const go=make('button','',quote.cost===null?REFUSAL[quote.reason]??'No disponible':quote.ok?quote.cost+' CR':quote.cost+' CR · '+(REFUSAL[quote.reason]??'No disponible'));go.type='button';go.disabled=!quote.ok;go.dataset.repairShop=s.id;go.setAttribute('aria-label',s.name+': reparar al '+quote.to+' % por '+quote.cost+' créditos');
   go.onclick=()=>{const result=repair(serial,item.condition,{shop:s.id,target,expectedCost:quote.cost});
    status.dataset.ok=String(result.accepted&&!result.botched);
    status.textContent=!result.accepted?'No se ha podido reparar.':result.botched?s.name+' la ha estropeado: del '+result.from+' al '+result.condition+' %. '+result.cost+' CR perdidos.':'Lista: del '+result.from+' al '+result.condition+' %.';
    delete slider.dataset.touched;render();(benches.querySelector('button:enabled')??close).focus({preventScroll:true});};
   card.append(go);return card;
  }));
 }
 slider.oninput=()=>{slider.dataset.touched='true';render();};
 dialog.addEventListener('close',()=>dialog.remove());doc.body.append(dialog);render();dialog.showModal();return dialog;
}
