import {collectedSalvageRows} from './missionSalvage.js';
import {createCatalogWeaponArt,createAccessoryArt} from './weaponArt.js';

// Only display committed recovered equipment here. The textual report still
// explains lost or unregistered salvage; this view never grants equipment.
export function renderReportSalvage(anchor,state,committed){
 const doc=anchor.ownerDocument;
 let list=doc.getElementById('report-salvage-items');
 if(!list){
  list=doc.createElement('ul');list.id='report-salvage-items';
  list.setAttribute('aria-label','Equipo incorporado al almacén');
  anchor.after(list);
 }
 const rows=committed?collectedSalvageRows(state):[];
 if(rows.length)anchor.textContent='Equipo depositado en el almacén.';
 list.hidden=!rows.length;
 list.replaceChildren(...rows.map(row=>{
  const item=doc.createElement('li');
  const label=doc.createElement('strong');label.textContent=row.name;
  const quantity=doc.createElement('span');quantity.className='salvage-quantity';quantity.textContent='×'+row.quantity;
  const art=row.artId?(row.group==='accessories'?createAccessoryArt(row.artId,doc):createCatalogWeaponArt(row.artId,doc)):null;
  if(art)item.append(art);
  else{
   const placeholder=doc.createElement('span');placeholder.className='salvage-unillustrated';
   placeholder.setAttribute('aria-hidden','true');placeholder.textContent=row.group==='weapons'?'?':'◇';
   item.append(placeholder);
  }
  item.append(label,quantity);return item;
 }));
}
