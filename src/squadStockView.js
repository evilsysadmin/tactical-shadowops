import {ARMORY,STARTER_WEAPON} from './loadout.js';
import {normalizeWeaponLicenses,STARTER_WEAPON_QUANTITY} from './armoryEconomy.js';
import {ACCESSORIES} from './accessoryCatalog.js';
import {normalizeAccessoryLicenses} from './accessoryEconomy.js';
import {AMMO_LOTS,ammoLotProfile} from './ammunitionCatalog.js';
import {normalizeAmmoStock} from './ammunitionStock.js';

// A read-only logistics projection. Weapons/accessories are still model
// licenses in this release except for the fixed starter allocation.
// Consumable lots also have physical quantities.
function assignmentNames(choices,id,keys){
 return ['Vega','Echo'].filter(name=>keys.some(key=>choices?.[name]?.[key]===id));
}
function assignmentDetail(choices,id,keys){
 const names=assignmentNames(choices,id,keys);
 return names.length?'Asignado a '+names.join(' y '):'Modelo desbloqueado';
}
export function squadStock(wallet,choices={}){
 const weapons=new Set(normalizeWeaponLicenses(wallet?.ownedWeapons));
 const accessories=new Set(normalizeAccessoryLicenses(wallet?.ownedAccessories));
 const ammo=normalizeAmmoStock(wallet?.ammoStock);
 return [
  {id:'weapons',name:'Armas disponibles',items:ARMORY.filter(w=>weapons.has(w.id)).map(w=>({id:w.id,name:w.name,detail:w.id===STARTER_WEAPON.id?(assignmentNames(choices,w.id,['primary','secondary']).length?assignmentDetail(choices,w.id,['primary','secondary']):'Dotación básica de la escuadra'):assignmentDetail(choices,w.id,['primary','secondary']),...(w.id===STARTER_WEAPON.id?{quantity:STARTER_WEAPON_QUANTITY,unit:'unidades'}:{})}))},
  {id:'accessories',name:'Accesorios disponibles',items:ACCESSORIES.filter(a=>accessories.has(a.id)).map(a=>({id:a.id,name:a.name,detail:assignmentDetail(choices,a.id,['primaryAccessory','secondaryAccessory'])}))},
  {id:'ammo',name:'Munición almacenada',items:AMMO_LOTS.filter(l=>ammo[l.id]>0).map(l=>({id:l.id,name:l.label,detail:ammoLotProfile(l.id).qualityName,quantity:ammo[l.id]}))}
 ];
}
export function renderSquadStock(container,wallet,choices={}){
 container.replaceChildren();
 for(const group of squadStock(wallet,choices)){
  const section=document.createElement('section');section.className='stock-group';section.dataset.stockGroup=group.id;
  const title=document.createElement('h3');title.textContent=group.name;section.append(title);
  if(!group.items.length){const empty=document.createElement('small');empty.textContent='Sin existencias';section.append(empty);}
  else{const list=document.createElement('ul');for(const item of group.items){const row=document.createElement('li');row.dataset.stockItem=item.id;const description=document.createElement('div'),name=document.createElement('strong'),detail=document.createElement('small');name.textContent=item.name;detail.textContent=item.detail;description.append(name,document.createElement('br'),detail);row.append(description);if(item.quantity!==undefined){const quantity=document.createElement('strong');quantity.textContent=String(item.quantity)+' '+(item.unit??'lotes');row.append(quantity);}list.append(row);}section.append(list);}
  container.append(section);
 }
}
