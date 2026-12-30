import {assetUrl} from './assetUrl.js';
import './looseEnd.css';
const picture=art=>assetUrl('/art/loose-ends/'+art+'-v1.webp');
// Something from last night that nobody ordered, lying on the crew's table.
export function drawLooseEnd(button,end){
 button.hidden=!end;if(!end||button.dataset.art===end.art)return;
 button.dataset.art=end.art;button.style.setProperty('--thing','url("'+picture(end.art)+'")');button.setAttribute('aria-label','Mirar lo que trajisteis anoche');
}
export function openLooseEnd(end,{decide,done=()=>{}},doc=document){
 if(!end||doc.getElementById('loose-end'))return null;
 const make=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const dialog=make('dialog');dialog.id='loose-end';dialog.setAttribute('aria-labelledby','loose-end-find');
 const photo=make('img');photo.alt='';photo.src=picture(end.art);photo.onerror=()=>photo.remove();
 const copy=make('div'),find=make('p','',end.find),choices=make('div','loose-end-choices');find.id='loose-end-find';
 for(const option of end.options){
  const b=make('button','',option.label);b.type='button';b.dataset.choice=option.id;if(option.money)b.append(make('b','','+'+option.money+' €'));
  b.onclick=()=>{const made=decide(end.id,option.id);if(!made?.accepted){dialog.close();return;}
   const close=make('button','','Bien');close.type='button';close.onclick=()=>dialog.close();find.textContent=made.after;dialog.dataset.decided=option.id;choices.replaceChildren(close);close.focus({preventScroll:true});};
  choices.append(b);
 }
 copy.append(find,choices);dialog.append(photo,copy);
 // Leaving it for later is fine: it stays on the table until the next job.
 dialog.addEventListener('close',()=>{dialog.remove();done();});dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 doc.body.append(dialog);dialog.showModal();return dialog;
}
