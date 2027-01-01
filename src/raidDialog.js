import {assetUrl} from './assetUrl.js';
import {weaponDefinition} from './loadout.js';
import {rackVisualIdentity,mountRackDisplayArt} from './rackWeaponArt.js';
import {gunLook} from './weaponWear.js';
import './borderStop.css';
import './heat.css';
// Blue light through the blinds of the hideout.
export function openRaid({facts,balance,settle,done},doc=document){
 const make=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const name=g=>g.nickname||weaponDefinition(g.model).name,n=facts.leaves.length;
 const dialog=make('dialog','border-scene');dialog.id='raid';dialog.setAttribute('aria-labelledby','raid-title');dialog.style.setProperty('--border-scene','url("'+assetUrl('/art/border/raid-v1.webp')+'")');
 const copy=make('div','border-copy'),title=make('h2','','Luces azules en la calle'),line=make('p','border-line','«Es la tercera vez que pasan. Ahora se han parado.»'),seen=make('p','border-seen',''),choices=make('div','border-choices'),guns=make('div','raid-guns');title.id='raid-title';let saved=facts.leaves[0]?.serial??null;
 // What hangs on the wall is what they will take. One of them can go under the coat.
 const paintGuns=()=>{for(const b of guns.children){const on=b.dataset.serial===String(saved);b.setAttribute('aria-pressed',String(on));b.lastChild.textContent=on?'Os la lleváis':'Se queda en la pared';}};
 for(const g of facts.leaves){const b=make('button'),art=make('span','depot-rack-sprite'),identity=rackVisualIdentity(g.model);b.type='button';b.dataset.serial=String(g.serial);art.dataset.family=identity.family;art.dataset.artState='family-fallback';art.setAttribute('aria-hidden','true');mountRackDisplayArt(art,identity,null,0,gunLook(g),g.serial);b.append(art,make('strong','',name(g)),make('span'));b.onclick=()=>{saved=saved===g.serial?null:g.serial;paintGuns();};guns.append(b);}
 if(n)seen.textContent='Si salís por detrás, solo hay manos para una. Tocad otra para cambiar.';paintGuns();
 const option=(id,label,detail)=>{const b=make('button');b.type='button';b.dataset.raid=id;b.append(make('strong','',label),make('span','',detail));b.onclick=()=>choose(id);choices.append(b);return b;};
 const pay=option('pay','Bajar a hablar','Uno de la patrulla se deja: '+facts.price+' €'),run=option('run','Por la puerta de atrás',n>1?'Os lleváis una. El resto se queda':n?'Os da tiempo a cogerla':'No hay nada que os puedan quitar');pay.disabled=balance<facts.price;if(pay.disabled)pay.lastChild.textContent='Pide '+facts.price+' €. No los tenéis';
 function choose(id){
  const r=settle(id,id==='run'?saved:null);if(!r.accepted){dialog.close();return;}
  title.textContent=id==='pay'?'Se han ido':'Cuando volvéis, ya no están';line.textContent=id==='pay'?'«Aquí no hay nadie. Eso pone en el parte.»':r.taken.length?'La puerta abierta, la luz encendida y huecos en la pared.':'Lo han revuelto todo. No han encontrado nada.';
  guns.remove();seen.textContent=r.paid?'−'+r.paid+' €':r.taken.length?'Se han llevado: '+r.taken.map(name).join(', '):'';
  const go=make('button');go.type='button';go.dataset.raid='done';go.append(make('strong','','Seguir'));go.onclick=()=>dialog.close();choices.replaceChildren(go);dialog.dataset.settled='';go.focus();
 }
 dialog.addEventListener('cancel',e=>{if(!('settled' in dialog.dataset))e.preventDefault();});dialog.addEventListener('close',()=>{dialog.remove();done();});
 copy.append(make('small','','La guarida · De madrugada'),title,line,seen,guns,choices);dialog.append(copy);doc.body.append(dialog);dialog.showModal();(pay.disabled?run:pay).focus();return dialog;
}
