import {sitePhoto} from './siteArt.js';
import {assetUrl} from './assetUrl.js';
import './newspaper.css';
// The papers kept in the hideout, newest first. Each day has its tab.
const TABS=8;
export function openNewspaper(stories,{done=()=>{}}={},doc=document){
 if(doc.getElementById('newspaper')||!stories.length)return null;
 const make=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const dialog=make('dialog'),sheet=make('article','newspaper-sheet'),close=make('button','newspaper-close','Dejarlo en la mesa');
 dialog.id='newspaper';dialog.setAttribute('aria-labelledby','newspaper-headline');close.type='button';close.onclick=()=>dialog.close();
 const face=id=>{const image=make('img');image.alt='';image.src=assetUrl((import.meta.env?.BASE_URL||'/')+'art/press/'+id+'-v1.webp');image.onerror=()=>image.remove();return image;};
 function lay(story){
  dialog.dataset.kind=story.kind;
  const mast=make('header'),strap=make('div','newspaper-strap'),headline=make('h2','',story.headline),body=make('div','newspaper-body'),photo=make('figure'),copy=make('div'),shot=sitePhoto(story.scenario,doc),note=make('section','newspaper-note'),small=make('ul','newspaper-briefs');
  strap.append(...[story.city+' · Nº '+story.number,story.date||'Edición de la mañana',story.weather].map(t=>make('span','',t)));mast.append(make('strong','',story.paper),strap);
  headline.id='newspaper-headline';if(shot)photo.append(shot);
  copy.append(make('p','newspaper-lead',story.lead),make('blockquote','',story.quote));
  note.append(make('h3','',story.note.from),make('p','',story.note.text));
  if(story.faces.length){const faces=make('figure','newspaper-faces');faces.append(...story.faces.map(face),make('figcaption','','Retratos robot difundidos por la policía.'));note.append(faces);}
  if(story.note.call)note.append(make('p','newspaper-call',story.note.call));
  small.setAttribute('aria-label','Breves');small.append(...story.briefs.map(t=>make('li','',t)));
  body.append(photo,copy,note);sheet.replaceChildren(mast,headline,body,small,close);
 }
 let at=0,from=0;const tabs=make('nav','newspaper-tabs');tabs.setAttribute('aria-label','Ediciones guardadas');
 function index(focus=false){
  const step=(text,label,to)=>{const b=make('button','newspaper-more',text);b.type='button';b.setAttribute('aria-label',label);b.onclick=()=>{from=to;index();tabs.querySelector('.newspaper-tab')?.focus();};return b;};
  tabs.hidden=stories.length<2;
  tabs.replaceChildren(...(from>0?[step('▴','Más recientes',Math.max(0,from-TABS))]:[]),...stories.slice(from,from+TABS).map((story,i)=>{
   const n=from+i,tab=make('button','newspaper-tab');tab.type='button';tab.append(make('b','',story.tab||'Nº '+story.number),make('span','',story.city));if(n===at)tab.setAttribute('aria-current','true');
   tab.setAttribute('aria-label',(story.date||'Número '+story.number)+' · '+story.headline);tab.onclick=()=>{at=n;lay(stories[n]);index(true);};return tab;}),
   ...(from+TABS<stories.length?[step('▾','Más antiguas',from+TABS)]:[]));
  if(focus)tabs.querySelector('[aria-current]')?.focus();
 }
 lay(stories[0]);index();dialog.append(sheet,tabs);
 dialog.addEventListener('close',()=>{dialog.remove();done();});dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 doc.body.append(dialog);dialog.showModal();close.focus({preventScroll:true});return dialog;
}
