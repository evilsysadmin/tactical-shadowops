import {scenarioById} from './scenarios.js';
import {sitePhoto} from './siteArt.js';
import {createClientPortrait} from './clientPortraits.js';
// The contracts desk: every folder lies in sight, one of them is open.
// Presentation only; each dossier keeps its own launch and payment controls.
export function jobKind(job){
 if(job?.combat)return 'Zona de combate';
 if(job?.siege)return 'Aguantar una sala';
 if(job?.rescue)return 'Rescate';
 if(job?.brute)return 'Trabajo sucio';
 if(job?.requiresClean)return 'Sin hacer ruido';
 return 'Recuperación';
}
export const jobPlace=job=>scenarioById(job.scenario).name;
export const fileKey=file=>file.dataset.closedJob?'closed:'+file.dataset.closedJob:file.dataset.sideJob?'job:'+file.dataset.sideJob:file.dataset.nexoDossier;
const past=file=>!!(file.dataset.closedJob||file.dataset.withdrawnJob);
const text=(file,selector)=>file.querySelector(selector)?.textContent??'';
// A fresh visit opens on what can be acted on: the advance file first, then
// the first open dossier, not a plot that reputation still locks.
export function firstFile(files,keys,selected){
 let index=keys.indexOf(selected);
 if(index<0)index=keys.indexOf('funding');
 if(index<0)index=files.findIndex(file=>!file.dataset.locked&&!past(file));
 return Math.max(0,index);
}
export function mountJobDesk(list,{selected=null,jobs=[],onShow=()=>{},onHide=()=>{}}={}){
 const doc=list.ownerDocument,files=[...list.querySelectorAll('article[data-nexo-dossier]')];if(!files.length)return;
 const make=(tag,cls,content)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(content)n.textContent=content;return n;};
 const keys=files.map(fileKey),index=firstFile(files,keys,selected);
 const shelf=make('nav','job-folders'),pile=make('div','job-pile'),archive=make('details','job-archive'),old=make('div','job-pile');
 shelf.setAttribute('aria-label','Expedientes sobre la mesa');
 const folders=files.map((file,i)=>{
  const job=jobs.find(j=>j.id===file.dataset.sideJob),b=make('button','job-folder'),copy=make('span','job-folder-copy');
  b.type='button';b.dataset.fileKey=keys[i];b.dataset.kind=file.dataset.nexoDossier.split(':')[0];
  copy.append(make('strong','',text(file,':scope > strong')||'Expediente'));
  copy.append(make('small','',job?jobKind(job)+' · '+jobPlace(job):file.dataset.closedJob?(file.dataset.closedOutcome==='success'?'Cumplido':'Fallido'):file.dataset.withdrawnJob?'Oferta retirada':file.dataset.locked?'Aún no te lo confían':file.dataset.nexoDossier==='main'?'Trama principal':'Pendiente'));
  if(job)b.append(createClientPortrait(job.client,doc));
  // The open file has the place photographed on top.
  const place=job&&!file.querySelector('.site-photo')?sitePhoto(job.scenario,doc):null;if(place){const shot=make('figure','job-site');shot.append(place,make('figcaption','',jobPlace(job)));file.prepend(shot);}
  b.append(copy);if(job)b.append(make('b','job-folder-pay',job.pay+' CR'));
  b.onclick=()=>show(i);(past(file)?old:pile).append(b);return b;
 });
 function show(i,focus=false){
  files.forEach((file,j)=>{file.hidden=i!==j;if(file.hidden)onHide(file);});
  folders.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  if(past(files[i]))archive.open=true;
  if(focus)folders[i].focus({preventScroll:true});
  onShow(keys[i]);
 }
 shelf.onkeydown=event=>{
  const step={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[event.key],at=folders.indexOf(doc.activeElement);if(!step||at<0)return;
  const visible=folders.filter(b=>archive.open||!old.contains(b)),next=visible[visible.indexOf(folders[at])+step];
  event.preventDefault();if(next){show(folders.indexOf(next),true);next.scrollIntoView?.({block:'nearest',inline:'nearest'});}
 };
 shelf.append(pile);
 if(old.childElementCount){const box=make('summary');box.append(make('span','job-box-label','Casos cerrados'),make('b','job-box-count',String(old.childElementCount)));archive.append(box,old);archive.ontoggle=()=>{if(archive.open)old.lastElementChild.scrollIntoView?.({block:'nearest'});};shelf.append(archive);}
 list.prepend(shelf);show(index);
}
