// The hideout's opening titles: what is in the safe, how far the name carries,
// and who is calling. The full sentence stays for screen readers.
import {createClientPortrait} from './clientPortraits.js';
const span=(doc,name,text)=>{const n=doc.createElement('span');n.className=name;if(text!==undefined)n.textContent=text;return n;};
export const RENOWN_STEPS=20;
export const renownSteps=reputation=>reputation>0?Math.max(1,Math.floor(Math.min(100,reputation)*RENOWN_STEPS/100)):0;
export function drawCompanyPlate(host,{status,balance,reputation,debt=0,brute=false,ghosts=false}){
 if(host.dataset.status===status)return;host.dataset.status=status;
 const doc=host.ownerDocument,show=span(doc,'company-plate');show.setAttribute('aria-hidden','true');
 const money=span(doc,'company-money',balance.toLocaleString('es-ES'));money.append(span(doc,'company-unit','€'));
 const renown=span(doc,'company-renown'),bar=span(doc,'company-bar');
 for(let i=0;i<RENOWN_STEPS;i++){const step=doc.createElement('i');if(i<renownSteps(reputation))step.className='lit';bar.append(step);}
 renown.append(span(doc,'company-label','Reputación'),bar,span(doc,'company-figure',String(reputation)));
 show.append(money,renown);
 if(debt||brute||ghosts){const marks=span(doc,'company-marks');if(debt)marks.append(span(doc,'company-mark debt','Debéis '+debt+' €'));if(brute)marks.append(span(doc,'company-mark','Unos brutos'));if(ghosts)marks.append(span(doc,'company-mark ghosts','Fantasmas'));show.append(marks);}
 host.replaceChildren(span(doc,'company-spoken',status),show);
}
export function drawCall(host,{job,advance}){
 const key=advance?'advance':job?.id??'none';if(host.dataset.call===key)return;host.dataset.call=key;
 const doc=host.ownerDocument;
 if(advance||!job){host.replaceChildren(span(doc,'call-brief',advance?'Hay un anticipo pendiente de cumplir.':'El teléfono no suena. De momento.'));return;}
 const who=span(doc,'call-who');who.append(createClientPortrait(job.client,doc));
 const words=span(doc,'call-words'),head=span(doc,'call-head');head.append(span(doc,'call-via','BBS'),span(doc,'call-client',job.client),span(doc,'call-title',job.title));
 words.append(head,span(doc,'call-brief','«'+job.brief+'»'));
 host.replaceChildren(who,words,span(doc,'call-pay',job.pay.toLocaleString('es-ES')+' €'));
}
