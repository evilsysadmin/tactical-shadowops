import {clientHistory,SIDE_JOBS} from './mercenarySideJobs.js';
import {helixClientRelationship} from './mercenaryNarrative.js';

const identities=Object.freeze({
 Rook:Object.freeze({alias:'Rook',mark:'R',tone:'rook'}),
 Mantis:Object.freeze({alias:'Mantis',mark:'M',tone:'mantis'}),
 Iris:Object.freeze({alias:'Iris',mark:'I',tone:'iris'}),
 Cipher:Object.freeze({alias:'Cipher',mark:'C',tone:'cipher'})
});
export const CLIENT_PORTRAIT_BASE='https://pub-f0be1794299649a098887e77cc80047e.r2.dev/art/clients/v1';
export function clientPortraitUrl(client){
 return Object.hasOwn(identities,client)?CLIENT_PORTRAIT_BASE+'/'+identities[client].tone+'-portrait.webp':null;
}
// DOM images need no canvas readback or CORS. Never hide the initial
// until the image actually loads; keep the same box size on failure.
export function mountClientPortrait(mark,client){
 const url=clientPortraitUrl(client);if(!url)return;
 const doc=mark.ownerDocument,initial=doc.createElement('span'),image=doc.createElement('img');
 initial.textContent=mark.textContent;initial.className='client-portrait-initial';
 image.alt='';image.className='client-portrait-image';image.decoding='async';image.loading='lazy';
 image.width=image.height=512;image.hidden=true;
 mark.classList.add('client-portrait');mark.dataset.portraitState='loading';
 image.addEventListener('load',()=>{if(!image.naturalWidth)return;initial.hidden=true;image.hidden=false;mark.dataset.portraitState='ready';},{once:true});
 image.addEventListener('error',()=>{image.hidden=true;initial.hidden=false;mark.dataset.portraitState='fallback';},{once:true});
 mark.replaceChildren(initial,image);image.src=url;
}
export function clientFile(record,client){
 if(!Object.hasOwn(identities,client))return null;
 const history=clientHistory(record,client),relationship=helixClientRelationship(record,client);
 const recent=(history?.recent??[]).map(entry=>({
  title:SIDE_JOBS.find(job=>job.id===entry.id)?.title??entry.id,
  success:entry.success,paid:entry.paid
 }));
 return {...identities[client],recent,message:relationship?.message??null};
}
export function renderClientFile(doc,record,client){
 const file=clientFile(record,client);
 if(!file)return null;
 const root=doc.createElement('div');root.className='nexo-client-file';root.dataset.clientTone=file.tone;
 const mark=doc.createElement('span');mark.className='client-mark';mark.textContent=file.mark;mark.setAttribute('aria-hidden','true');mountClientPortrait(mark,client);
 const identity=doc.createElement('div');identity.className='client-identity';
 const alias=doc.createElement('strong');alias.textContent=file.alias;
 const channel=doc.createElement('small');channel.textContent='Contacto contractual';
 identity.append(channel,alias);root.append(mark,identity);
 if(file.recent.length){
  const details=doc.createElement('details');details.className='client-activity';
  const heading=doc.createElement('summary');heading.textContent='Últimos encargos registrados';
  const list=doc.createElement('ul');
  for(const entry of file.recent){
   const li=doc.createElement('li');li.textContent=entry.title+' · '+(entry.success?'Cumplido · '+entry.paid+' CR cobrados':'Incumplido · sin pago');list.append(li);
  }
  details.append(heading,list);root.append(details);
 }
 if(file.message){
  const message=doc.createElement('blockquote');message.textContent=file.message;root.append(message);
 }
 return root;
}
