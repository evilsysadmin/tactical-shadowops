import {hoursWords} from './gameClock.js';
import {planLabel} from './missionPlan.js';
import {assetUrl} from './assetUrl.js';
import {scenarioById} from './scenarios.js';
import {sitePhoto} from './siteArt.js';
import {createClientPortrait} from './clientPortraits.js';
import {BOARD,HOME,SHEETS,jobSite,pinBoard,sheetOrigin} from './worldMap.js';
// The contracts desk: every folder lies in sight, one of them is open.
// Presentation only; each dossier keeps its own launch and payment controls.
export function jobKind(job){
 if(job?.plan)return planLabel(job.plan);
 if(job?.odd)return 'Cuatro perras';
 if(job?.combat)return 'Zona de combate';
 if(job?.siege)return 'Aguantar una sala';
 if(job?.rescue)return 'Rescate';
 if(job?.message)return 'Un mensaje';
 if(job?.brute)return 'Trabajo sucio';
 if(job?.requiresClean)return 'Sin hacer ruido';
 return 'Recuperación';
}
export const jobPlace=job=>scenarioById(job.scenario).name;
const pct=v=>(v*100).toFixed(2)+'%';
export const fileKey=file=>file.dataset.closedJob?'closed:'+file.dataset.closedJob:file.dataset.sideJob?'job:'+file.dataset.sideJob:file.dataset.nexoDossier;
const past=file=>!!(file.dataset.closedJob||file.dataset.withdrawnJob);
const text=(file,selector)=>file.querySelector(selector)?.textContent??'';
// A fresh visit opens on what can be acted on: the advance file first, then
// the first open dossier, not a plot that reputation still locks.
export function firstFile(files,keys,selected){
 let index=keys.indexOf(selected);
 if(index<0)index=keys.indexOf('funding');
 if(index<0)index=files.findIndex(file=>!past(file));
 return Math.max(0,index);
}
export function mountJobDesk(list,{selected=null,jobs=[],others='otra gente',onShow=()=>{},onHide=()=>{}}={}){
 const doc=list.ownerDocument,files=[...list.querySelectorAll('article[data-nexo-dossier]')];if(!files.length)return;
 const make=(tag,cls,content)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(content)n.textContent=content;return n;};
 const keys=files.map(fileKey),index=firstFile(files,keys,selected);
 const shelf=make('nav','job-folders'),pile=make('div','job-pile'),archive=make('details','job-archive'),old=make('div','job-pile');
 shelf.setAttribute('aria-label','Expedientes sobre la mesa');
 const folders=files.map((file,i)=>{
  const job=jobs.find(j=>j.id===file.dataset.sideJob),b=make('button','job-folder'),peek=make('span','job-peek'),copy=make('span','job-folder-copy');
  b.type='button';b.dataset.fileKey=keys[i];b.dataset.kind=file.dataset.nexoDossier.split(':')[0];
  copy.append(make('strong','',text(file,':scope > strong')||'Expediente'));
  copy.append(make('small','',job?jobKind(job)+' · '+jobPlace(job):file.dataset.closedJob?(file.dataset.closedOutcome==='success'?'Cumplido':'Fallido'):file.dataset.withdrawnJob?'Oferta retirada':file.dataset.nexoDossier==='main'?'Trama principal':'Pendiente'));
  if(job)peek.append(createClientPortrait(job.client,doc));
  // The open file has the place photographed on top.
  const place=job&&!file.querySelector('.site-photo')?sitePhoto(job.scenario,doc):null;if(place){const shot=make('figure','job-site');shot.append(place,make('figcaption','',jobPlace(job)+(jobSite(job)?' · '+jobSite(job).city:'')));file.prepend(shot);}
  peek.append(copy);if(job)peek.append(make('b','job-folder-pay',job.pay+' €'));if(Number.isFinite(job?.rush)){const late=make('em','job-folder-late',hoursWords(Math.max(1,job.rush)));late.title='Después será cosa de '+others;peek.append(late);b.dataset.rush='';}b.append(peek);
  b.onclick=()=>show(i);(past(file)?old:pile).append(b);return b;
 });
 const lines=pinJobs();
 function show(i,focus=false){
  lines?.(i);if(!past(files[i]))archive.open=false;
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
 // Wide screens read the jobs off the map: each folder becomes a note beside its
 // pin. Everywhere else the drawing is hidden and they stay a row of folders.
 function pinJobs(){
  const placed=files.map((file,i)=>({i,site:past(file)?null:jobSite(jobs.find(j=>j.id===file.dataset.sideJob))})).filter(p=>p.site);
  const map=make('div','job-map'),{home,pins,sheets,main,sheet:inset}=pinBoard(placed.map(p=>p.site)),{width,height}=BOARD;map.setAttribute('aria-hidden','true');
  for(const name of sheets){const {at}=SHEETS[name],sheet=make('i','job-sheet');sheet.dataset.sheet=name;sheet.style.cssText=['left:'+pct(at.x),'top:'+pct(at.y),'width:'+pct(at.w),'height:'+pct(at.h),'background-image:url('+JSON.stringify(assetUrl('/art/map/'+name+(name==='world'?'-v2':'-v1')+'.webp'))+')'].join(';');map.append(sheet);}
  const svg=doc.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 '+width+' '+height);
  const draw=(tag,cls,attrs)=>{const n=doc.createElementNS('http://www.w3.org/2000/svg',tag);n.setAttribute('class',cls);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);svg.append(n);return n;};
  if(inset){const o=sheetOrigin();draw('path','job-origin',{d:'M'+o.x+' '+o.y+'h'+o.w+'v'+o.h+'h'+-o.w+'zM'+o.x+' '+(o.y+o.h)+'L'+inset.x+' '+inset.y+'M'+(o.x+o.w)+' '+(o.y+o.h)+'L'+(inset.x+inset.w)+' '+inset.y});}
  const pin=(p,i)=>{
   const dot=draw('circle','job-pin',{cx:p.x,cy:p.y,r:5.5});dot.onclick=()=>show(i);
   dot.onpointerenter=()=>{folders[i].dataset.peek='true';};dot.onpointerleave=()=>{delete folders[i].dataset.peek;};return dot;
  };
  const marks=new Map(pins.map((p,n)=>{
   const from=home[p.sheet],{i,site}=placed[n];folders[i].dataset.pinned='true';
   // On the map only the town is written; the rest is told on a closer look.
   const twin=placed.slice(0,n).filter(o=>(o.site.label??o.site.city)===(site.label??site.city)).length;folders[i].prepend(make('span','job-city',(site.label??site.city)+(twin?' '+(twin+1):'')));
   const who=jobs.find(j=>j.id===files[i].dataset.sideJob)?.client;if(who){const face=make('span','job-city-face');face.append(createClientPortrait(who,doc));face.setAttribute('aria-hidden','true');folders[i].prepend(face);}
   const late=folders[i].querySelector('.job-folder-late');if(late)folders[i].querySelector('.job-city').append(make('i','job-city-late',late.textContent));
   folders[i].setAttribute('aria-label',[site.city,text(folders[i],'strong'),text(folders[i],'small'),text(folders[i],'.job-folder-pay'),...(late?['Quedan '+late.textContent]:[])].join(' · '));
   folders[i].dataset.side=(p.note.y<height*.36?'under':'over')+' '+(p.note.x<width*.2?'right':p.note.x>width*.8?'left':'mid');folders[i].style.setProperty('--x',pct(p.note.x/width));folders[i].style.setProperty('--y',(p.note.y/width*100).toFixed(2)+'cqw');
   const bend=Math.min(60,Math.hypot(p.x-from.x,p.y-from.y)*.22);
   return [i,[draw('path','job-route',{d:'M'+from.x+' '+from.y+'Q'+(from.x+p.x)/2+' '+((from.y+p.y)/2-bend)+' '+p.x+' '+p.y}),draw('line','job-string',{x1:p.note.x,y1:p.note.y,x2:p.x,y2:p.y}),pin(p,i),draw('circle','job-pin-shine',{cx:p.x-1.6,cy:p.y-1.8,r:1.5})]];
  }));
  for(const name of sheets)draw('circle','job-home',{cx:home[name].x,cy:home[name].y,r:name===main?6:4});
  const base=draw('text','job-home-name',{x:home[main].x+9,y:home[main].y+13});base.textContent=placed.some(p=>p.site.city===HOME.city)?'':HOME.city;
  map.append(svg);pile.prepend(map);if(!placed.length)return null;
  return open=>marks.forEach((nodes,i)=>nodes.forEach(n=>n.classList.toggle('is-open',i===open)));
 }
 shelf.append(pile);
 if(old.childElementCount){const box=make('summary');box.append(make('span','job-box-label','Contratos cerrados'),make('b','job-box-count',String(old.childElementCount)));archive.append(box,old);archive.ontoggle=()=>{if(archive.open)old.lastElementChild.scrollIntoView?.({block:'nearest'});};shelf.append(archive);}
 list.prepend(shelf);show(index);
}
