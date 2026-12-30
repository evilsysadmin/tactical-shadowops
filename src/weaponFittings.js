import {ACCESSORIES,accessoryDefinition,accessoryEffects,accessoryPlace,fittedParts,partAt} from './accessoryCatalog.js';
import {partPicture} from './fittedArt.js';
import {takesMagazines} from './magazines.js';
// The three places of a gun, always in sight beside it: what is on it, and an
// empty outline where something could go. A click opens the drawer for it.
const PLACE=Object.freeze({muzzle:{label:'Silenciador',ghost:'suppressor',none:'No tenéis silenciadores.'},sight:{label:'Mira',ghost:'optic',none:'No tenéis miras.'},magazine:{label:'Cargador ampliado',ghost:'magazine',none:'No tenéis cargadores ampliados.'}});
const WHY=Object.freeze({unassigned:'Nadie la lleva',stock:'Está en otra arma',unfit:'No encaja en esta arma',sealed:'Operación en curso'});
const picture=id=>partPicture(id==='extended-mag'?'magazine':id);
// A revolver has no magazine to lengthen, unless one is already written on it.
export const placesOf=(model,fitted)=>['muzzle','sight','magazine'].filter(place=>place!=='magazine'||takesMagazines(model)||partAt(fitted,place));
export function fittingChoices(place,owned,plan){
 return ACCESSORIES.filter(a=>accessoryPlace(a.id)===place&&owned[a.id]>0).map(a=>{const p=plan(a.id);return {id:a.id,name:a.name,worn:p.reason==='unchanged',ok:p.ok,why:p.ok||p.reason==='unchanged'?'':WHY[p.reason]??'No se puede ahora'};}).sort((a,b)=>b.worn-a.worn||b.ok-a.ok);
}
export function createFittings({doc=globalThis.document,model,name,fitted,owned,plan,mount,open=true,holding=()=>null}){
 const make=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
 const image=id=>{const n=make('img');n.alt='';n.decoding='async';n.draggable=false;n.src=picture(id);n.onerror=()=>n.remove();return n;};
 const row=make('div','fittings'),tray=make('div','fitting-tray');row.setAttribute('role','group');row.setAttribute('aria-label','Accesorios de '+name);tray.setAttribute('popover','auto');tray.setAttribute('role','dialog');tray.tabIndex=-1;
 // Escape shuts this drawer only, never the desk under it.
 tray.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();tray.hidePopover?.();}});
 const change=(id,off)=>{tray.hidePopover?.();mount(id,off);};
 const show=(button,place)=>{
  const list=make('div','fitting-choices');tray.setAttribute('aria-label',PLACE[place].label+' para '+name);
  const misfits=make('div','fitting-misfits');
  for(const c of fittingChoices(place,owned,plan)){
   // What was made for another gun stays at the bottom of the drawer.
   if(c.why===WHY.unfit){const n=make('span');n.title=c.name+' · '+c.why;n.setAttribute('role','img');n.setAttribute('aria-label',n.title);n.append(image(c.id));misfits.append(n);continue;}
   const b=make('button','fitting-choice');b.type='button';b.dataset.part=c.id;b.setAttribute('aria-pressed',String(c.worn));b.disabled=!c.ok&&!c.worn;
   const facts=make('span','fitting-facts');for(const e of accessoryEffects(c.id)){const f=make('i','',e.text);f.dataset.good=String(e.good);facts.append(f);}
   b.append(image(c.id),make('strong','',c.name),c.why?make('small','',c.why):facts,make('em','',c.worn?'Quitar':c.ok?'Montar':''));
   b.onclick=()=>change(c.id,c.worn);list.append(b);
  }
  tray.replaceChildren(make('strong','fitting-title',PLACE[place].label),...(list.childElementCount?[list]:[make('p','fitting-none',misfits.childElementCount?'Ninguno encaja en esta arma.':PLACE[place].none)]),...(misfits.childElementCount?[misfits]:[]));tray.showPopover?.();
  const at=button.getBoundingClientRect(),size=tray.getBoundingClientRect();
  tray.style.left=Math.max(8,Math.min(innerWidth-size.width-8,at.left))+'px';tray.style.top=(at.bottom+6+size.height>innerHeight?Math.max(8,at.top-size.height-6):at.bottom+6)+'px';
  (list.querySelector('button:not(:disabled)')??tray).focus({preventScroll:true});
 };
 for(const place of placesOf(model,fitted)){
  const id=partAt(fitted,place),b=make('button','fitting');b.type='button';b.dataset.place=place;b.dataset.empty=String(!id);b.disabled=!open;b.append(image(id??PLACE[place].ghost));
  b.title=id?accessoryDefinition(id).name:PLACE[place].label;b.setAttribute('aria-label',PLACE[place].label+(id?' · '+accessoryDefinition(id).name:' · vacío'));b.setAttribute('aria-haspopup','dialog');
  b.onclick=()=>{if(!holding(place))show(b,place);};row.append(b);
 }
 row.dataset.count=String(fittedParts(fitted).length);row.append(tray);return row;
}
