import {assetUrl} from './assetUrl.js';
import {weaponDefinition} from './loadout.js';
import {rackVisualIdentity,mountRackDisplayArt} from './rackWeaponArt.js';
import {gunLook} from './weaponWear.js';
import {GANGS,gangOdds,gunOwner,frameOdds} from './framing.js';
import './borderStop.css';
import './heat.css';
// The way out, with the sirens still far off and somebody else's gun in hand.
export function openFrameScene({scene,guns,leave,gang=null,blamed={},done},doc=document){
 const make=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const name=g=>g.nickname||weaponDefinition(g.model).name;
 const dialog=make('dialog','border-scene');dialog.id='frame-scene';dialog.setAttribute('aria-labelledby','frame-title');dialog.style.setProperty('--border-scene','url("'+assetUrl('/art/border/scene-v1.webp')+'")');
 const copy=make('div','border-copy'),title=make('h2','','Antes de iros'),line=make('p','border-line','Las sirenas aún están lejos. Lo que quede en el suelo hablará por vosotros.'),choices=make('div','border-choices');title.id='frame-title';
 const settle=serial=>{
  const r=serial==='gang'?gang():leave(serial);if(!r.accepted||serial===null){dialog.close();return;}
  const who=r.gang?GANGS[r.gang]:gunOwner(r.gun);title.textContent=r.held?'Ya tienen a quién buscar':'No se lo han tragado';
  line.textContent=r.gang?(r.held?'«Esos casquillos ya los hemos visto. Son '+who.name+', ajustando cuentas.»':'«Muy bonito el decorado. Seguid con los otros.»'):r.held?'«Es de '+who.name.replace(/[«»]/g,'')+'. Esta y todas las anteriores. Caso cerrado.»':'«Demasiado fácil. Que sigan buscando a los otros.»';
  const seen=make('p','border-seen',r.held?r.gang?'En '+scene.city+' preguntan por '+who.name:'Nadie pregunta por vosotros en '+scene.city:'Os buscan más en '+scene.city),go=make('button');go.type='button';go.dataset.frame='done';go.append(make('strong','','Seguir'));go.onclick=()=>dialog.close();
  line.after(seen);choices.replaceChildren(go);dialog.dataset.settled='';go.focus();
 };
 for(const g of guns.slice(0,3)){
  const b=make('button','frame-gun'),art=make('span','depot-rack-sprite'),identity=rackVisualIdentity(g.model),odds=frameOdds(scene,g);b.type='button';b.dataset.frame=String(g.serial);
  art.dataset.family=identity.family;art.dataset.artState='family-fallback';art.setAttribute('aria-hidden','true');mountRackDisplayArt(art,identity,null,0,gunLook(g),g.serial);
  b.append(art,make('strong','','Dejar la '+name(g)),make('span','',gunOwner(g).name+' · '+odds+' % de que cuele'));b.onclick=()=>settle(g.serial);choices.append(b);
 }
 if(gang&&scene.gang){const b=make('button'),who=GANGS[scene.gang];b.type='button';b.dataset.frame='gang';b.append(make('strong','','Que miren a '+who.name),make('span','','Son sus calibres · '+gangOdds(scene,blamed)+' % de que cuele'));b.onclick=()=>settle('gang');choices.append(b);}
 const take=make('button');take.type='button';take.dataset.frame='keep';take.append(make('strong','','Llevároslo todo'),make('span','','Lo de esta noche es vuestro'));take.onclick=()=>settle(null);choices.append(take);
 dialog.addEventListener('cancel',e=>{if(!('settled' in dialog.dataset))e.preventDefault();});dialog.addEventListener('close',()=>{dialog.remove();done();});
 copy.append(make('small','',scene.city+' · Salida de atrás'),title,line,choices);dialog.append(copy);doc.body.append(dialog);dialog.showModal();take.focus();return dialog;
}
