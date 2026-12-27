import {armorGear,normalizeArmor,armorRepairCost} from './squadArmor.js';
import {ARMOR_REPLIES,armorPicture} from './armorPicker.js';
// The crew's vests on hooks over the warehouse shelves. A worn one carries the
// name of its wearer; a click says how it is and who takes it.
export const armorLevel=condition=>condition<50?'bad':condition<80?'worn':'good';
export function vestCard(item,seat){
 const gear=armorGear(item.kind),cost=armorRepairCost(item);
 return {name:gear.name,state:item.condition+' %'+(item.condition<50?' · Muy dañado: frena menos':''),note:gear.note,cost,level:armorLevel(item.condition),
  // Handing it to whoever already wears it takes it off.
  target:item.seat===seat?null:item.id};
}
const node=(tag,cls='',text='')=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
export function renderVestRail(wallet,{names,photo,open,change},tell=()=>{}){
 const {items}=normalizeArmor(wallet?.armor);if(!items.length)return null;
 const rail=node('div','vest-rail'),sheet=node('div','vest-sheet');rail.setAttribute('role','group');rail.setAttribute('aria-label','Protección');
 sheet.setAttribute('popover','auto');sheet.setAttribute('role','dialog');
 const act=(done,...args)=>{const result=change(...args);tell(result.accepted?done:ARMOR_REPLIES[result.reason]??'No disponible ahora.');if(!result.accepted)sheet.hidePopover?.();};
 const show=(item,hook)=>{
  const info=vestCard(item,null),bar=node('span','depot-bench-bar'),fill=node('i'),row=node('div','vest-wearers');
  sheet.setAttribute('aria-label',info.name);bar.dataset.level=info.level;bar.setAttribute('aria-hidden','true');fill.style.width=item.condition+'%';bar.append(fill);
  row.append(...names.map((name,seat)=>{
   const mine=item.seat===seat,button=node('button','depot-carrier');button.type='button';button.dataset.vestWear=String(seat);button.disabled=!open;button.setAttribute('aria-pressed',String(mine));button.title=mine?'Quitárselo a '+name:'Ponérselo a '+name;
   button.append(photo(seat)??node('span','depot-carrier-initial',name[0]),node('span','depot-carrier-name',name));
   button.onclick=()=>act(mine?name+' se lo quita':name+' lo lleva puesto','wear',vestCard(item,seat).target,seat);return button;
  }));
  sheet.replaceChildren(node('strong','',info.name),bar,node('small','',info.state),node('small','',info.note),row);
  if(info.cost){const fix=node('button','vest-repair','Reparar · '+info.cost+' CR');fix.type='button';fix.disabled=!open;fix.dataset.vestRepair=String(item.id);fix.onclick=()=>act('Reparado','repair',item.id,info.cost);sheet.append(fix);}
  sheet.showPopover?.();
  const at=hook.getBoundingClientRect(),size=sheet.getBoundingClientRect();
  sheet.style.left=Math.max(8,Math.min(innerWidth-size.width-8,at.left+at.width/2-size.width/2))+'px';sheet.style.top=Math.max(8,Math.min(innerHeight-size.height-8,at.bottom+6))+'px';
 };
 for(const item of items){
  const hook=node('button','vest-hook'),art=node('img'),info=vestCard(item,null),wearer=item.seat===null?null:names[item.seat];
  hook.type='button';hook.dataset.vest=String(item.id);hook.dataset.level=info.level;hook.setAttribute('aria-label',info.name+' · '+info.state+(wearer?' · '+wearer:''));
  art.alt='';art.src=armorPicture(item.kind);art.onerror=()=>art.remove();hook.append(art);
  if(wearer)hook.append(node('span','vest-tag',wearer));
  hook.onclick=()=>show(item,hook);rail.append(hook);
 }
 rail.append(sheet);return rail;
}
