// Desktop order card: everything you can do to what you pointed at, in one
// list with its odds, damage and cost. It lays out the validated buttons of the
// order menu and never clones or bypasses their handlers.
import {ORDER_SHORT} from './mobileRadial.js';
const LEAD=['hush','hack-device','door','listen','vent','camera-shot','camera-jam','rescue-escort','rescue-treatment','subdue','frisk','revive','search','rummage','rummage-tidy','drag','drop','finish','disguise','carry','set-down','hide-enter','hide-stash','hide-exit','select','dossier','move','find-cover','cover-me','suppress'];
const EXTRA={overwatch:'Vigilar','find-cover':'Cubrirse',reload:'Recargar'};
const FIGHT=['takedown','brawl','intimidate','knockout'];
// Rows are what the target is for; the rest waits as small buttons below.
export function orderRows(list,{fight=false}={}){
 const rank=b=>b.mode?(b.mode==='aim'?9:0):FIGHT.includes(b.action)?10+FIGHT.indexOf(b.action):20+LEAD.indexOf(b.action);
 const row=b=>!!b.mode||FIGHT.includes(b.action)||!fight&&b.ok&&LEAD.includes(b.action);
 const rows=list.filter(row).sort((a,b)=>rank(a)-rank(b)),lead=rows.slice(0,fight?rows.length:6);
 return {rows:lead,extra:list.filter(b=>!lead.includes(b))};
}
// The cost has its own column; the rest of the sentence stays under the name.
export function orderParts(detail){
 const parts=String(detail??'').split(' · '),ap=parts.findIndex(p=>/^\d+ AP$/.test(p));
 return {ap:ap<0?null:parts[ap],note:parts.filter((_,i)=>i!==ap).join(' · ')};
}
export function placeCard(anchor,size,view,gap=34,margin=8){
 const right=anchor.x+gap+size.w<=view.w-margin,left=right?anchor.x+gap:Math.max(margin,anchor.x-gap-size.w);
 return {left,top:Math.max(margin,Math.min(anchor.y-size.h/3,view.h-size.h-margin))};
}
export function mountOrderCard(dialog,options,actions,anchor,{title,caption='',fight=false}){
 const doc=dialog.ownerDocument,close=dialog.querySelector('#fire-menu-close'),hint=dialog.querySelector('#fire-menu-weapon');
 const span=(name,text)=>{const node=doc.createElement('span');node.className=name;node.textContent=text;return node;};
 const buttons=[...options.children,...actions.children].map(button=>({button,mode:button.dataset.mode,action:button.dataset.action,ok:button.getAttribute('aria-disabled')!=='true'}));
 const {rows,extra}=orderRows(buttons,{fight});
 for(const {button,ok} of rows){
  const {ap,note}=orderParts(button.dataset.detail),face=doc.createElement('span');face.className='order-face';face.setAttribute('aria-hidden','true');
  const {chance,damage,note:short}=button.dataset,name=button.dataset.label.replace(/ \d+ %$/,''),odds=chance??button.dataset.label.match(/(\d+ %)$/)?.[1];
  face.append(span('order-name',name),span('order-note',button.dataset.blocked??short??note));
  if(odds)face.append(span('order-odds',odds));
  if(damage)face.append(span('order-damage',damage));
  if(ap)face.append(span('order-ap',ap));
  button.classList.add('order-row');button.append(face);
 }
 for(const {button} of extra){button.classList.add('order-extra');const name=span('order-extra-name',EXTRA[button.dataset.action]||ORDER_SHORT[button.dataset.action]||button.dataset.label);name.setAttribute('aria-hidden','true');button.append(name);}
 options.replaceChildren(...rows.map(r=>r.button));actions.replaceChildren(...extra.map(r=>r.button));
 dialog.querySelector('#fire-menu-title').textContent=title;hint.textContent=caption;hint.dataset.caption=caption;
 const rest=()=>{hint.textContent=caption;};dialog.addEventListener('mouseleave',rest);
 dialog.classList.add('order-card');
 const box=dialog.getBoundingClientRect(),at=placeCard(anchor,{w:box.width,h:box.height},{w:innerWidth,h:innerHeight});
 dialog.style.left=at.left+'px';dialog.style.top=at.top+'px';
 // Neutral focus: a stray Enter must never fire.
 close.focus({preventScroll:true});
 dialog.addEventListener('close',()=>{dialog.classList.remove('order-card');dialog.style.removeProperty('left');dialog.style.removeProperty('top');dialog.removeEventListener('mouseleave',rest);},{once:true});
}
