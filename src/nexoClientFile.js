import {clientHistory,SIDE_JOBS} from './mercenarySideJobs.js';
import {helixClientRelationship} from './mercenaryNarrative.js';

const identities=Object.freeze({
 Rook:Object.freeze({alias:'Rook',mark:'R',tone:'rook'}),
 Mantis:Object.freeze({alias:'Mantis',mark:'M',tone:'mantis'}),
 Iris:Object.freeze({alias:'Iris',mark:'I',tone:'iris'}),
 Cipher:Object.freeze({alias:'Cipher',mark:'C',tone:'cipher'})
});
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
 const mark=doc.createElement('span');mark.className='client-mark';mark.textContent=file.mark;mark.setAttribute('aria-hidden','true');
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
