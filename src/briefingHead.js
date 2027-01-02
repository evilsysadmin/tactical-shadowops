import {caliberImage} from './caliberGuide.js';
import {createClientPortrait} from './clientPortraits.js';
// The heading of the preparation desk: each caliber with its own cartridge,
// the money, and the job as the client's note, read by pointing at it.
const make=(doc,tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
export function renderRoundChips(line,{dry,rows}){
 const doc=line.ownerDocument,stamp=JSON.stringify([dry,rows]);line.hidden=!dry.length&&!rows.length;if(line.dataset.stamp===stamp)return;line.dataset.stamp=stamp;
 const parts=dry.length?[make(doc,'span','round-dry','⚠ '+dry.join(' y ')+(dry.length>1?' salen':' sale')+' sin una sola bala')]:[];
 for(const row of rows){
  const chip=make(doc,'span','round-chip'),img=make(doc,'img'),low=row.loaded<row.needed;img.alt='';img.src=(import.meta.env?.BASE_URL||'/').replace(/\/$/,'')+caliberImage(row.caliber);img.onerror=()=>img.remove();
  chip.dataset.short=String(low);chip.title=low?'Faltan '+(row.needed-row.loaded)+' balas para salir con todo lleno: mercado negro o lo que encontréis':'Salen con todo lleno';
  chip.append(img,row.caliber+' ',make(doc,'b','',row.loaded+'/'+row.needed));parts.push(chip);
 }
 line.dataset.dry=String(dry.length>0);line.dataset.short=String(rows.some(r=>r.loaded<r.needed));line.replaceChildren(...parts);
}
export function renderFunds(line,balance,extra=''){
 const text='Fondos de la escuadra: '+balance+' €'+extra;if(line.dataset.text===text&&line.childNodes.length)return;line.dataset.text=text;
 line.replaceChildren(make(line.ownerDocument,'span','funds-label','Fondos de la escuadra: '),make(line.ownerDocument,'b','',balance+' €'),extra);
}
export function renderJobNote(note,{client,title,fee,brief,terms=[]}){
 const doc=note.ownerDocument,stamp=JSON.stringify([client,title,fee,brief,terms]);note.dataset.note='job';if(note.dataset.stamp===stamp&&note.querySelector('.job-note'))return;note.dataset.stamp=stamp;
 const tag=make(doc,'button','job-note-tag'),sheet=make(doc,'div','job-note');tag.type='button';tag.title=client+' · '+title;tag.setAttribute('aria-expanded','false');
 tag.append(createClientPortrait(client,doc),make(doc,'strong','',client+' · '+title),make(doc,'b','',fee+' €'));
 tag.onclick=()=>tag.setAttribute('aria-expanded',String(tag.getAttribute('aria-expanded')!=='true'));tag.onblur=()=>tag.setAttribute('aria-expanded','false');
 sheet.append(make(doc,'p','','«'+brief+'»'),...terms.map(t=>make(doc,'p','job-note-terms',t)));note.replaceChildren(tag,sheet);
}
