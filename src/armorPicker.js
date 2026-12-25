import {ARMOR_GEAR,armorGear,normalizeArmor,armorRepairCost} from './squadArmor.js';
const REPLIES=Object.freeze({funds:'No hay fondos para el arreglo.',deployed:'Con la operación en marcha ya no se cambia.',storage:'No se ha podido guardar.',stale:'El precio ha cambiado.'});
export const armorPicture=kind=>(import.meta.env?.BASE_URL||'/')+'art/gear/'+kind+'.webp';
// The rail of vests above the weapons: what this operative wears, what hangs
// free and what a partner has on.
export function createArmorPicker({anchor,getWallet,getSeat,getNames,change,onChange=()=>{},doc=document}){
 const make=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const root=make('section','armor-rail'),title=make('h4','','Protección'),row=make('div','armor-hooks'),status=make('p','armor-status');
 root.setAttribute('aria-label','Protección');status.setAttribute('role','status');root.append(title,row,status);anchor.before(root);
 const act=(...args)=>{const result=change(...args);status.textContent=result.accepted?'':REPLIES[result.reason]??'No disponible.';if(result.accepted)onChange();refresh();};
 function hook(item,seat,names){
  const gear=armorGear(item.kind),mine=item.seat===seat,cost=armorRepairCost(item),card=make('article','armor-hook'),art=make('img');
  card.dataset.worn=String(mine);card.dataset.level=item.condition<50?'bad':item.condition<80?'worn':'good';
  art.alt='';art.src=armorPicture(item.kind);art.onerror=()=>art.remove();
  const copy=make('div'),bar=make('span','armor-bar'),fill=make('i'),buttons=make('div','armor-buttons');
  fill.style.width=item.condition+'%';bar.append(fill);bar.setAttribute('aria-hidden','true');
  copy.append(make('strong','',gear.name),make('small','',item.condition+' % · '+(mine?'Lo lleva puesto':item.seat===null?'Libre':'Lo lleva '+names[item.seat])),bar,make('small','',gear.note+(item.condition<50?' Muy dañado: frena menos.':'')));
  const wear=make('button','',mine?'Quitar':'Poner');wear.type='button';wear.dataset.armorWear=item.id;wear.onclick=()=>act('wear',mine?null:item.id,seat);buttons.append(wear);
  if(cost){const fix=make('button','','Reparar · '+cost+' CR');fix.type='button';fix.dataset.armorRepair=item.id;fix.onclick=()=>act('repair',item.id,cost);buttons.append(fix);}
  copy.append(buttons);card.append(art,copy);return card;
 }
 function refresh(){
  const {items}=normalizeArmor(getWallet().armor),seat=getSeat(),names=getNames();
  row.replaceChildren(...items.map(i=>hook(i,seat,names)));
  if(!items.length)row.append(make('p','armor-empty','Sin chalecos en el almacén. Los venden La Chata, Bastian y el comandante Sable, y se recuperan de rivales registrados.'));
 }
 return {refresh};
}
export const ARMOR_KINDS=Object.keys(ARMOR_GEAR);
