import {assetUrl} from './assetUrl.js';
// Whoever the job has put you in touch with: a face and what they say.
export function renderNewFaces(host,met){
 const make=(tag,text)=>{const node=document.createElement(tag);if(text)node.textContent=text;return node;};
 host.hidden=!met.length;
 host.replaceChildren(...met.map(b=>{
  const li=make('li'),face=make('img'),copy=make('div');
  face.alt='';face.src=assetUrl('/art/brokers/'+b.id+'.webp');face.onerror=()=>face.remove();
  copy.append(make('small',b.patron?b.patron+' os presenta a':'Os habéis hecho con un contacto'),make('strong',b.name),make('span',b.trade),...(b.greet?[make('q',b.greet.replace(/[«»]/g,''))]:[]));
  li.dataset.broker=b.id;li.append(face,copy);return li;
 }));
}
