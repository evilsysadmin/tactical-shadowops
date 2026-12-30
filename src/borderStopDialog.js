import {assetUrl} from './assetUrl.js';
import {seenLine} from './borderStop.js';
import './borderStop.css';
// A torch in the face on the way to the job. Turning round is always free.
export function meetPatrol(stop,onGo,doc=document){
 const make=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const dialog=make('dialog');dialog.id='border-stop';dialog.className='border-scene';dialog.setAttribute('aria-labelledby','border-title');dialog.style.setProperty('--border-scene','url("'+assetUrl('/art/border/'+stop.scene+'-v1.webp')+'")');
 const copy=make('div','border-copy'),title=make('h2','',stop.who),row=make('div','border-choices');title.id='border-title';
 copy.append(make('small','',stop.where),title,make('p','border-line',stop.line),make('p','border-seen',seenLine(stop)),row);
 const option=(id,label,note,run)=>{const b=make('button');b.type='button';b.dataset.border=id;b.append(make('strong','',label),make('span','',note));b.onclick=run;row.append(b);return b;};
 const leave=choice=>()=>{dialog.close();onGo(choice);};
 const pay=option('pay','Pagar','−'+stop.price+' €',leave('pay'));pay.disabled=!!stop.broke;
 option('talk','Hablar','').onclick=()=>{
  const cost=stop.talked?0:stop.double;row.replaceChildren();copy.querySelector('.border-line').textContent=stop.talked?'«Circulen. Y arreglen ese faro.»':stop.trip?'«¿Me toma por tonto? El hierro se queda aquí.»':'«¿Me toma por tonto? Ahora son '+cost+'.»';copy.querySelector('.border-seen').remove();
  option('go','Seguir',stop.talked?'Sin pagar':stop.trip?'Sin hierro':'−'+cost+' €',leave('talk')).focus();dialog.dataset.settled='';
 };
 row.lastElementChild.querySelector('span').textContent=stop.talk+' % · si sale mal, '+(stop.trip?'os quitan el hierro':'−'+stop.double+' €');
 option('back','Media vuelta','A dejar hierro en casa',()=>dialog.close());
 // Once words were spoken there is no walking back from the price.
 dialog.addEventListener('cancel',e=>{if('settled' in dialog.dataset)e.preventDefault();});dialog.addEventListener('close',()=>dialog.remove());
 dialog.append(copy);doc.body.append(dialog);dialog.showModal();(pay.disabled?pay.nextElementSibling:pay).focus();return dialog;
}
