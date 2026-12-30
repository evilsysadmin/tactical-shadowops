// What the client counted out, line by line, like the back of an envelope.
export const billLabel=label=>String(label).startsWith('Contrato · ')?'El encargo':String(label).replace(/^Viaje · /,'');
export function renderReportBill(anchor,items){
 const doc=anchor.ownerDocument;let list=doc.getElementById('report-bill');
 if(!list){list=doc.createElement('ul');list.id='report-bill';list.setAttribute('aria-label','Cuenta');anchor.before(list);}
 list.hidden=items.length<2;
 list.replaceChildren(...items.map(item=>{
  const row=doc.createElement('li'),label=doc.createElement('span'),sum=doc.createElement('b');
  label.textContent=billLabel(item.label);sum.textContent=(item.credits>=0?'':'−')+Math.abs(item.credits)+' €';row.dataset.less=String(item.credits<0);
  row.append(label,sum);return row;
 }));
}
