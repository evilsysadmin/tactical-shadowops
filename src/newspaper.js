import {sitePhoto} from './siteArt.js';
import './newspaper.css';
// This morning's paper, left on the table with last night on the front page.
export function openNewspaper(story,{done=()=>{}}={},doc=document){
 if(doc.getElementById('newspaper'))return null;
 const make=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const dialog=make('dialog');dialog.id='newspaper';dialog.dataset.kind=story.kind;dialog.setAttribute('aria-labelledby','newspaper-headline');
 const mast=make('header'),name=make('strong','',story.paper),strap=make('span','',story.city+' · Edición de la mañana'),headline=make('h2','',story.headline),body=make('div','newspaper-body'),photo=make('figure'),copy=make('div'),shot=sitePhoto(story.scenario,doc),side=make('aside'),close=make('button','newspaper-close','Dejarlo en la mesa');
 headline.id='newspaper-headline';close.type='button';close.onclick=()=>dialog.close();
 mast.append(name,strap);if(shot)photo.append(shot);copy.append(make('p','newspaper-lead',story.lead),make('blockquote','',story.quote));side.append(make('b','','Breves'),make('p','',story.brief));
 body.append(photo,copy,side);dialog.append(mast,headline,body,close);
 dialog.addEventListener('close',()=>{dialog.remove();done();});dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 doc.body.append(dialog);dialog.showModal();close.focus({preventScroll:true});return dialog;
}
