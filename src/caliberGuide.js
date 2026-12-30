import {assetUrl} from './assetUrl.js';
import {AMMO_CALIBERS,AMMO_QUALITIES} from './ammunitionCatalog.js';
import {ARMORY,weaponDefinition} from './loadout.js';
import {pictureWithRetry} from './artRetry.js';
import {ARMORS,armorFactor,armoredDamage} from './armor.js';
import {mountRackDisplayArt,rackVisualIdentity} from './rackWeaponArt.js';
// What each caliber is, for someone who has never held one. The sizes are the
// real, public dimensions of the cartridge; damage and armor come from the
// game's own tables, so the card can never disagree with a fight.
const card=(bullet,length,nick,about)=>Object.freeze({bullet,length,nick,about});
export const CALIBER_NOTES=Object.freeze({
 '.22 LR':card('5,7 mm','25 mm','La de las latas','La munición más pequeña y barata. Casi no da retroceso y hace poco ruido, pero también poco daño.'),
 '.25 ACP':card('6,4 mm','23 mm','De bolsillo','Pensada para pistolas diminutas que se esconden en la palma. Sirve para salir de un apuro, no para un tiroteo.'),
 '.32 ACP':card('7,9 mm','25 mm','La veterana europea','Más de un siglo en pistolas de policía. Suave y manejable, un escalón por encima de las de bolsillo.'),
 '.380 ACP':card('9 mm','25 mm','La nueve corta','Una 9 mm con la vaina recortada, para pistolas que caben en un bolsillo de chaqueta. Más seria que las de bolsillo, menos que la 9 mm de verdad.'),
 '.38 Special':card('9,1 mm','39 mm','La de revólver','Cartucho largo y con reborde, hecho para tambor. Pega bien, pero caben pocos y se recarga despacio.'),
 '.45 ACP':card('11,5 mm','32 mm','La del abuelo americano','Gorda y lenta. No atraviesa gran cosa, pero al que le da se sienta. Llena mucho cargador, así que caben pocas.'),
 '.357 Magnum':card('9,1 mm','40 mm','La .38 con mala leche','La hermana larga y rabiosa de la .38: mismo grosor, mucha más pólvora. Pega fuerte, llega lejos y patea la muñeca.'),
 '.44 Magnum':card('10,9 mm','41 mm','¿Te sientes con suerte?','El cañonazo de mano. Nadie necesita un segundo tiro, y menos mal, porque el arma tarda en volver a su sitio.'),
 '9 × 18 mm':card('9,3 mm','25 mm','La del Telón de Acero','La hermana corta de la 9 mm: el cartucho de media Europa del Este. Tranquila, barata y fácil de encontrar, pero no entra en nada occidental.'),
 '7,62 × 25 mm':card('7,8 mm','35 mm','La que cruza chalecos','Cartucho soviético con cuello de botella. Bala pequeña y muy rápida: no abre un boquete, pero un chaleco corriente apenas la frena.'),
 '9 × 19 mm':card('9 mm','30 mm','La de todo el mundo','La más extendida: pistolas y subfusiles la comparten. Buen equilibrio entre daño, retroceso y cartuchos por cargador.'),
 '5,7 × 28 mm':card('5,7 mm','40 mm','La aguja','Bala fina, puntiaguda y muy rápida. Nació para atravesar chalecos y la OTAN la adoptó. La comparten la P90 y la Five-seveN.'),
 '4,6 × 30 mm':card('4,65 mm','38 mm','La aguja alemana','Aún más fina que la 5,7 y con el mismo oficio: pasar donde la 9 mm se queda.'),
 '5,56 × 45 mm':card('5,7 mm','57 mm','La de la OTAN','Cartucho de fusil: ligero, rapidísimo y muy recto. Llega de punta a punta y casi ningún chaleco lo para. Se oye en todo el barrio.'),
 '7,62 × 39 mm':card('7,9 mm','56 mm','La del Kaláshnikov','Bala gorda en cartucho de fusil corto. Pega como una mula y no se queja del barro. También da más coces.'),
 'Cal. 12':card('18,5 mm (cañón)','65 mm','El portazo','No lleva una bala, sino un puñado de perdigones. Terrible de cerca; con la distancia se abre y pierde fuerza.')
});
// [length, width] of each picture in millimetres: all are drawn to one scale.
export const CARTRIDGE_SIZE=Object.freeze({'.22 LR':[25.8,7.5],'.25 ACP':[23.5,8.1],'.32 ACP':[25.4,9.5],'.380 ACP':[25.4,9.9],'.38 Special':[39.4,11.6],'.45 ACP':[32.8,12.6],'.357 Magnum':[40.8,11.6],'.44 Magnum':[41.4,13.5],'9 × 18 mm':[25.4,10.3],'7,62 × 25 mm':[35.2,10.3],'9 × 19 mm':[30.1,10.3],'5,7 × 28 mm':[40.9,8.3],'4,6 × 30 mm':[38.9,8.4],'5,56 × 45 mm':[57.8,10],'7,62 × 39 mm':[56.4,11.7],'Cal. 12':[59.4,22.7]});
export const caliberImage=caliber=>assetUrl('/art/calibers/'+AMMO_CALIBERS[caliber]+'.webp');
export function caliberFacts(caliber){
 if(!Object.hasOwn(CALIBER_NOTES,caliber))return null;
 const weapons=ARMORY.filter(w=>w.caliber===caliber),damage=weapons.map(w=>w.damage);
 return {caliber,...CALIBER_NOTES[caliber],weapons:weapons.map(w=>w.name),models:weapons.map(w=>w.id),damage:damage.length?[Math.min(...damage),Math.max(...damage)]:null,
  through:Object.fromEntries(Object.values(ARMORS).map(a=>[a.id,Math.round(armorFactor(a,caliber,'standard')*100)]))};
}
// One shot to the body with each kind of round: bare, in a vest, in plates.
export function caliberHits(caliber,quality='standard',models=[]){
 const f=caliberFacts(caliber),mine=ARMORY.filter(w=>w.caliber===caliber&&models.includes(w.id)).map(w=>w.damage),q=AMMO_QUALITIES.find(k=>k.id===quality);if(!f?.damage||!q)return null;
 const span=mine.length?[Math.min(...mine),Math.max(...mine)]:f.damage,hit=armor=>span.map(d=>armoredDamage(Math.round(d*q.damage),armor,caliber,quality));
 return {none:hit(null),...Object.fromEntries(Object.values(ARMORS).map(a=>[a.id,hit(a)]))};
}
const TARGETS=[['none','Sin blindaje'],['vest','Con chaleco'],['plates','Con placas']];
let dialog=null;
// A workbench with every cartridge standing on it, to the same scale.
export function openCaliberGuide(start,doc=document,rounds={},owned={}){
 const make=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 dialog?.remove();const box=dialog=make('dialog','caliber-guide');box.setAttribute('aria-labelledby','caliber-guide-title');
 const names=Object.keys(CALIBER_NOTES);let caliber=names.includes(start)?start:'9 × 19 mm',quality='standard';
 const head=make('div','caliber-guide-head'),title=make('h2','','Calibres'),close=make('button','caliber-guide-close','Cerrar');
 title.id='caliber-guide-title';close.type='button';close.onclick=()=>box.close();head.append(title,make('p','','Cada arma solo admite el suyo.'),close);
 const row=make('div','caliber-row');row.setAttribute('role','group');row.setAttribute('aria-label','Elegir calibre');
 for(const name of names){
  const b=make('button','caliber-stand'),spot=make('span','caliber-spot'),img=make('img');b.type='button';b.dataset.guideCaliber=name;b.setAttribute('aria-label',name);img.alt='';
  spot.append(pictureWithRetry(img,caliberImage(name)));b.append(spot,make('span','caliber-tag',name.replace(' mm','').replace(/ × /g,'×')));b.onclick=()=>{caliber=name;show();};row.append(b);
 }
 row.onkeydown=event=>{
  const step={ArrowRight:1,ArrowLeft:-1}[event.key];if(!step)return;event.preventDefault();
  caliber=names[(names.indexOf(caliber)+step+names.length)%names.length];show();row.querySelector('[aria-pressed=true]').focus({preventScroll:true});
 };
 const about=make('section','caliber-about'),range=make('section','caliber-range'),guns=make('section','caliber-guns');about.setAttribute('aria-live','polite');
 const marks=make('div','caliber-marks'),kinds=make('div','caliber-kinds'),note=make('p','caliber-kind-note');
 kinds.setAttribute('role','group');kinds.setAttribute('aria-label','Tipo de bala');note.setAttribute('aria-live','polite');
 for(const q of AMMO_QUALITIES){const b=make('button','caliber-kind'),picture=make('img');b.type='button';b.dataset.kind=q.id;picture.alt='';b.append(picture,make('span','',q.short));b.onclick=()=>{quality=q.id;show();};kinds.append(b);}
 range.append(make('h3','','Un tiro al cuerpo quita'),marks,kinds,note);
 const best=Math.max(...names.flatMap(n=>caliberFacts(n).damage??[0]));
 function show(){
  const f=caliberFacts(caliber),mine=owned[caliber]??[],hits=caliberHits(caliber,quality,mine.map(w=>w.model));
  for(const b of row.children)b.setAttribute('aria-pressed',String(b.dataset.guideCaliber===caliber));
  for(const b of kinds.children){b.setAttribute('aria-pressed',String(b.dataset.kind===quality));b.firstChild.src=caliberImage(caliber);}
  note.textContent=AMMO_QUALITIES.find(q=>q.id===quality).note;
  const own=rounds[caliber];
  about.replaceChildren(make('h3','',caliber),make('p','caliber-nick','«'+f.nick+'»'),make('p','',f.about),
   make('p','caliber-size','Bala de '+f.bullet+' · cartucho de '+f.length),...(own===undefined?[]:[make('p','caliber-own',own?'Tienes '+own+' en el almacén':'No te queda ninguna')]));
  marks.replaceChildren(...TARGETS.map(([id,label])=>{
   const [low,high]=hits?hits[id]:[0,0],mark=make('div','caliber-mark'),body=make('span','caliber-body');mark.dataset.armor=id;body.setAttribute('aria-hidden','true');
   body.style.setProperty('--hit',Math.min(1,high/best).toFixed(2));{const dummy=make('img','caliber-dummy'),hole=make('img','caliber-hole');dummy.alt=hole.alt='';dummy.onerror=hole.onerror=event=>event.target.remove();dummy.src=assetUrl('/art/gear/target-'+id+'.webp');hole.src=assetUrl('/art/gear/target-hole.webp');body.append(dummy,hole);}mark.append(body,make('strong','',low===high?String(low):low+'–'+high),make('span','',label));return mark;
  }));
  guns.replaceChildren(make('h3','','Armas en inventario que la disparan'),...(mine.length?mine.map(({model,count},i)=>{
   const gun=make('div','caliber-gun'),sprite=make('span','caliber-gun-art'),name=weaponDefinition(model)?.name??rackVisualIdentity(model).label;sprite.setAttribute('aria-hidden','true');
   mountRackDisplayArt(sprite,rackVisualIdentity(model),i+1);gun.append(sprite,make('span','',rackVisualIdentity(model).label+(count>1?' ×'+count:'')));gun.title=name;return gun;
  }):[make('p','caliber-no-gun','Ninguna')]));guns.dataset.many=String(mine.length>4);
 }
 const sheet=make('div','caliber-sheet');sheet.append(about,range,guns);
 box.append(head,row,sheet);doc.body.append(box);
 const back=doc.activeElement;box.onclose=()=>{box.remove();if(dialog===box)dialog=null;back?.focus?.({preventScroll:true});};
 box.onclick=event=>{if(event.target===box)box.close();};
 show();box.showModal();row.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
}
