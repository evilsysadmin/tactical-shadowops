import {sitePhoto} from './siteArt.js';
import {assetUrl} from './assetUrl.js';
import './newspaper.css';
// This morning's paper, left on the table with last night on the front page.
export function openNewspaper(story,{done=()=>{},leave='Dejarlo en la mesa'}={},doc=document){
 if(doc.getElementById('newspaper')||!story)return null;
 const make=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const dialog=make('dialog'),sheet=make('article','newspaper-sheet'),close=make('button','newspaper-close',leave);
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
  body.append(photo,copy,note);
  // The rest of the column runs under the photograph; a crowded day gets less.
  const more=(story.story??[]).slice(0,story.inside?.length?3:99);
  if(more.length){const column=make('div','newspaper-story');column.append(...more.map(t=>make('p','',t)));body.append(column);}
  // The day's other jobs take the room of the small ads.
  if(story.inside?.length){small.className='newspaper-inside';small.setAttribute('aria-label','También en portada');small.replaceChildren(...story.inside.map(s=>{const li=make('li');li.append(make('h3','',s.headline),make('p','',s.lead));return li;}));if(story.more)small.lastChild.append(make('p','newspaper-more','Y '+(story.more===1?'otro suceso':story.more+' sucesos más')+' en páginas interiores.'));}
  sheet.replaceChildren(mast,headline,body,small,close);
 }
 lay(story);dialog.append(sheet);
 dialog.addEventListener('close',()=>{dialog.remove();done();});dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 doc.body.append(dialog);dialog.showModal();close.focus({preventScroll:true});return dialog;
}
// The steel drawer under the bench: one folder a day, newest in front.
export function openPressDrawer(stories,doc=document){
 if(doc.getElementById('press-drawer')||!stories.length)return null;
 const make=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const drawer=make('dialog'),front=make('header'),title=make('h2','','Hemeroteca'),rail=make('ul'),close=make('button','press-drawer-close','Cerrar el cajón');
 drawer.id='press-drawer';title.id='press-drawer-title';drawer.setAttribute('aria-labelledby','press-drawer-title');close.type='button';close.onclick=()=>drawer.close();
 rail.append(...stories.map((story,i)=>{
  const li=make('li'),folder=make('button','press-folder'),clip=make('span','press-clipping');folder.type='button';folder.style.setProperty('--tab',String(i%3));
  clip.append(make('strong','',story.headline),make('small','',story.city+(story.inside?.length?' · '+(story.inside.length+(story.more??0)+1)+' sucesos':'')));folder.append(make('b','',story.tab||'Nº '+story.number),clip);
  folder.setAttribute('aria-label',(story.date||'Número '+story.number)+', '+story.city+' · '+story.headline);
  folder.onclick=()=>openNewspaper(story,{leave:'Guardarlo',done:()=>folder.focus({preventScroll:true})},doc);li.append(folder);return li;}));
 front.append(title,close);drawer.append(rail,front);
 drawer.addEventListener('close',e=>{if(e.target===drawer)drawer.remove();});drawer.addEventListener('click',e=>{if(e.target===drawer)drawer.close();});
 doc.body.append(drawer);drawer.showModal();rail.querySelector('button').focus({preventScroll:true});return drawer;
}
