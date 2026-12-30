import {assetUrl} from './assetUrl.js';
import {weaponDefinition} from './loadout.js';
import './borderStop.css';
import './heat.css';
// Blue light through the blinds of the hideout.
export function openRaid({facts,balance,settle,done},doc=document){
 const make=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const name=g=>g.nickname||weaponDefinition(g.model).name,n=facts.leaves.length;
 const dialog=make('dialog','border-scene');dialog.id='raid';dialog.setAttribute('aria-labelledby','raid-title');dialog.style.setProperty('--border-scene','url("'+assetUrl('/art/border/raid-v1.webp')+'")');
 const copy=make('div','border-copy'),title=make('h2','','Luces azules en la calle'),line=make('p','border-line','«Es la tercera vez que pasan. Ahora se han parado.»'),seen=make('p','border-seen',''),choices=make('div','border-choices');title.id='raid-title';
 const option=(id,label,detail)=>{const b=make('button');b.type='button';b.dataset.raid=id;b.append(make('strong','',label),make('span','',detail));b.onclick=()=>choose(id);choices.append(b);return b;};
 const pay=option('pay','Bajar a hablar','Uno de la patrulla se deja: '+facts.price+' €'),run=option('run','Por la puerta de atrás',n?'Lo del bastidor se queda aquí':'No hay nada que os puedan quitar');pay.disabled=balance<facts.price;if(pay.disabled)pay.lastChild.textContent='Pide '+facts.price+' €. No los tenéis';
 function choose(id){
  const r=settle(id);if(!r.accepted){dialog.close();return;}
  title.textContent=id==='pay'?'Se han ido':'Cuando volvéis, ya no están';line.textContent=id==='pay'?'«Aquí no hay nadie. Eso pone en el parte.»':r.taken.length?'La puerta abierta, la luz encendida y huecos en la pared.':'Lo han revuelto todo. No han encontrado nada.';
  seen.textContent=r.paid?'−'+r.paid+' €':r.taken.length?'Se han llevado: '+r.taken.map(name).join(', '):'';
  const go=make('button');go.type='button';go.dataset.raid='done';go.append(make('strong','','Seguir'));go.onclick=()=>dialog.close();choices.replaceChildren(go);dialog.dataset.settled='';go.focus();
 }
 dialog.addEventListener('cancel',e=>{if(!('settled' in dialog.dataset))e.preventDefault();});dialog.addEventListener('close',()=>{dialog.remove();done();});
 copy.append(make('small','','La guarida · De madrugada'),title,line,seen,choices);dialog.append(copy);doc.body.append(dialog);dialog.showModal();(pay.disabled?run:pay).focus();return dialog;
}
