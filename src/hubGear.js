// The rarely used parts of the hideout wait behind a gear instead of taking a
// footer: a sheet on a phone, a slip of paper under the gear on a desktop.
export function mountHubGear(doc=document){
 const heading=doc.querySelector('.hub-view-heading'),sheet=doc.getElementById('hub-utilities');
 if(!heading||!sheet||doc.getElementById('hub-gear'))return null;
 const gear=doc.createElement('button');gear.type='button';gear.id='hub-gear';gear.setAttribute('aria-label','Más opciones');gear.setAttribute('aria-controls','hub-utilities');gear.setAttribute('aria-expanded','false');
 gear.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/><circle cx="12" cy="12" r="6.4"/></svg>';
 heading.append(gear);
 const open=()=>gear.getAttribute('aria-expanded')==='true';
 const set=on=>{
  if(on===open())return;
  if(on){const r=gear.getBoundingClientRect();sheet.style.setProperty('--gear-y',r.bottom+6+'px');sheet.style.setProperty('--gear-x',Math.max(8,innerWidth-r.right)+'px');}
  gear.setAttribute('aria-expanded',String(on));sheet.dataset.sheet=on?'open':'closed';
  if(!on)for(const part of sheet.querySelectorAll('details[open]'))part.open=false;
 };
 gear.addEventListener('click',()=>set(!open()));
 // A tap anywhere else puts the sheet away, and only that.
 doc.addEventListener('click',event=>{if(!open()||sheet.contains(event.target)||gear.contains(event.target))return;
  // Under a briefing it waits, still open, for the way back: that click is not its own.
  if(!sheet.getClientRects().length)return;
  event.preventDefault();event.stopPropagation();
  set(false);
 },true);
 doc.addEventListener('keydown',event=>{if(event.key==='Escape'&&open()&&sheet.getClientRects().length){event.stopPropagation();set(false);gear.focus();}},true);
 return {open,set};
}
