import {assetUrl} from './assetUrl.js';
import './borderStop.css';
import './heat.css';
const AFTER=Object.freeze({
 paid:['Ha arrancado el coche','«Con esto digo que os vi subir a un barco. Me creerán una temporada.»'],
 fooled:['El coche ya no está','Un billete de tren a vuestro nombre, una pensión pagada tres noches. Ha mordido.'],
 caught:['Os devuelve el billete','«Buena letra. La próxima vez, que no huela a la misma colonia.»'],
 wait:['Sigue ahí','No sube. No llama. Solo mira qué luz se apaga la última.']
});
// A car under the lamp, and somebody in no hurry.
export function openHunt({facts,balance,settle,done},doc=document){
 const make=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const dialog=make('dialog','border-scene');dialog.id='hunt';dialog.setAttribute('aria-labelledby','hunt-title');dialog.style.setProperty('--border-scene','url("'+assetUrl('/art/border/hunter-v1.webp')+'")');
 const copy=make('div','border-copy'),title=make('h2','',facts.name),line=make('p','border-line',facts.words),seen=make('p','border-seen','Cobra por entregaros. Podría cobrar por otra cosa.'),choices=make('div','border-choices');title.id='hunt-title';
 const option=(id,label,detail,cost)=>{const b=make('button');b.type='button';b.dataset.hunt=id;b.append(make('strong','',label),make('span','',detail));if(cost>balance){b.disabled=true;b.lastChild.textContent='Cuesta '+cost+' €. No los tenéis';}b.onclick=()=>choose(id);choices.append(b);return b;};
 option('pay','Pagarle para que se pierda',facts.price+' €',facts.price);
 if(facts.trick)option('trick','Dejar un rastro falso',facts.trick.price+' € · '+facts.trick.odds+' % de que pique'+(facts.trick.papers?' · Gasta el pasaporte que lleváis':''),facts.trick.price);
 const wait=option('wait','Que venga','No se hace nada',0);
 function choose(id){
  const r=settle(id);if(!r.accepted){dialog.close();return;}
  const [head,text]=AFTER[r.outcome];title.textContent=head;line.textContent=text;seen.textContent=r.paid?'−'+r.paid+' €':'';
  const go=make('button');go.type='button';go.dataset.hunt='done';go.append(make('strong','','Seguir'));go.onclick=()=>dialog.close();choices.replaceChildren(go);dialog.dataset.settled='';go.focus();
 }
 dialog.addEventListener('close',()=>{dialog.remove();done();});
 copy.append(make('small','','Abajo, en la calle'),title,line,seen,choices);dialog.append(copy);doc.body.append(dialog);dialog.showModal();(choices.querySelector('button:not(:disabled)')??wait).focus();return dialog;
}
