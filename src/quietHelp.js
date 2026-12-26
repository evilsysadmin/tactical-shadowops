// Instructions stay out of the way: each one waits behind a small "?" for
// whoever wants it. Browsers without popovers simply keep the text in view.
let count=0;
export const HELP_NOTES=Object.freeze([
 ['#squad-stock .depot-intro','#stock-title','Cómo usar el almacén'],
 ['#dossier-armory > h3 + .briefing-note','#dossier-armory > h3','Cómo preparar la carga'],
 ['.field-inventory-help','.field-inventory-title','Cómo organizar el equipo'],
 ['.clinic-intro','#clinic-title','Cómo funciona la enfermería'],
 ['.personnel-contacts-note','#personnel-contacts-title','Cómo funcionan los fichajes'],
 ['#campaign-squad-stats > .briefing-note',null,'Qué recogen las estadísticas'],
 ['#briefing-squad-stats > .briefing-note',null,'Qué recoge el archivo'],
 ['.prep-jammer-rule','.prep-jammer-allocation > legend','Cómo funcionan los inhibidores'],
 ['#market-stock > .briefing-note',null,'Cómo funcionan los consumibles']
].map(Object.freeze));
export function notePosition(dot,note,view,gap=8){
 const left=Math.max(gap,Math.min(dot.left,view.width-note.width-gap)),below=dot.bottom+gap;
 return {left,top:below+note.height+gap<=view.height?below:Math.max(gap,dot.top-gap-note.height)};
}
export function tuckNote(note,after,label){
 const doc=note.ownerDocument;if(typeof note.showPopover!=='function')return null;
 const dot=doc.createElement('button');dot.type='button';dot.className='help-dot';dot.textContent='?';dot.title=label;dot.setAttribute('aria-label',label);
 note.id||='quiet-help-'+(++count);note.classList.add('quiet-help');note.setAttribute('popover','auto');
 dot.setAttribute('popovertarget',note.id);dot.setAttribute('aria-describedby',note.id);
 note.addEventListener('toggle',event=>{if(event.newState!=='open')return;
  const {left,top}=notePosition(dot.getBoundingClientRect(),note.getBoundingClientRect(),{width:doc.documentElement.clientWidth,height:doc.defaultView.innerHeight});
  note.style.left=left+'px';note.style.top=top+'px';});
 if(after){after.classList.add('has-help');after.after(dot);}else note.before(dot);
 return dot;
}
export function mountQuietHelp(doc=document){
 for(const [selector,anchor,label] of HELP_NOTES){const note=doc.querySelector(selector);if(note)tuckNote(note,anchor?doc.querySelector(anchor):null,label);}
}
// In the field, with the panels folded away, the controls guide opens from a
// dot on the command bar. With the panels out its own heading is there.
export function mountFieldGuide(doc=document){
 const guide=doc.getElementById('controls-help'),bar=doc.querySelector('#bar>.command-section');if(!guide||!bar)return null;
 const dot=doc.createElement('button');dot.type='button';dot.id='field-guide-dot';dot.className='help-dot';dot.textContent='?';dot.title='Controles';dot.setAttribute('aria-label','Controles y ayuda táctica');dot.setAttribute('aria-expanded','false');dot.setAttribute('aria-controls','controls-help');
 const show=open=>{guide.open=open;doc.body.toggleAttribute('data-field-guide',open);dot.setAttribute('aria-expanded',String(open));};
 const isOpen=()=>doc.body.hasAttribute('data-field-guide');
 dot.onclick=()=>show(!isOpen());
 doc.addEventListener('pointerdown',event=>{if(isOpen()&&!guide.contains(event.target)&&event.target!==dot)show(false);},true);
 doc.addEventListener('keydown',event=>{if(event.key==='Escape'&&isOpen()){event.preventDefault();event.stopPropagation();show(false);dot.focus();}},true);
 bar.append(dot);return dot;
}
