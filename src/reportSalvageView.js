import {salvageCarrierSummary} from './salvageCarrierSummary.js';
import {collectedSalvageRows} from './missionSalvage.js';
import {salvageResalePreview} from './salvageValuation.js';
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
 let estimate=doc.getElementById('report-salvage-value');
 if(!estimate){estimate=doc.createElement('p');estimate.id='report-salvage-value';estimate.className='briefing-note';list.after(estimate);}
 const value=salvageResalePreview(rows);
 estimate.hidden=!rows.length||value===null;
 estimate.textContent=estimate.hidden?'':[
  value.knownUnits?'Reventa orientativa de accesorios: '+value.credits+' € (no ingresados).':'',
  value.pendingUnits?value.pendingUnits+' '+(value.pendingUnits===1?'arma pendiente':'armas pendientes')+' de valorar por Joaquim.':''
 ].filter(Boolean).join(' ');
 let carriers=doc.getElementById('report-salvage-carriers');
 if(!carriers){carriers=doc.createElement('p');carriers.id='report-salvage-carriers';carriers.className='briefing-note';estimate.after(carriers);}
 const summary=rows.length?salvageCarrierSummary(state):[];
 carriers.hidden=!summary.length;
 carriers.textContent=summary.length?'Botín transportado al finalizar: '+summary.map(({name,quantity})=>name+' · '+quantity).join(' / '):'';
 list.hidden=!rows.length;
 list.replaceChildren(...rows.map(row=>{
  const item=doc.createElement('li');
  const label=doc.createElement('strong');label.textContent=row.name;
  const quantity=doc.createElement('span');quantity.className='salvage-quantity';quantity.textContent='×'+row.quantity;quantity.dataset.one=String(row.quantity===1);
  const art=row.artId?(row.group==='accessories'?createAccessoryArt(row.artId,doc):createCatalogWeaponArt(row.artId,doc)):null;
  const marker=row.group==='weapons'?'▰':'◇';
  if(art){
   // The item name is already present in the row, even if its art is missing.
   art.setAttribute('aria-hidden','true');
   art.querySelector('.weapon-art-placeholder').textContent=marker;
   item.append(art);
  }else{
   const placeholder=doc.createElement('span');placeholder.className='salvage-unillustrated';
   placeholder.setAttribute('aria-hidden','true');placeholder.textContent=marker;
   item.append(placeholder);
  }
  item.append(label,quantity);return item;
 }));
}
