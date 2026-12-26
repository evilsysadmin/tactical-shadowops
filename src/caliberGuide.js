import {AMMO_CALIBERS,AMMO_QUALITIES} from './ammunitionCatalog.js';
import {ARMORY} from './loadout.js';
import {pictureWithRetry} from './artRetry.js';
import {ARMORS,armorFactor} from './armor.js';
// What each caliber is, for someone who has never held one. The sizes are the
// real, public dimensions of the cartridge; damage and armor come from the
// game's own tables, so the card can never disagree with a fight.
const card=(bullet,length,nick,about)=>Object.freeze({bullet,length,nick,about});
export const CALIBER_NOTES=Object.freeze({
 '.22 LR':card('5,7 mm','25 mm','La de las latas','La munición más pequeña y barata. Casi no da retroceso y hace poco ruido, pero también poco daño.'),
 '.25 ACP':card('6,4 mm','23 mm','De bolsillo','Pensada para pistolas diminutas que se esconden en la palma. Sirve para salir de un apuro, no para un tiroteo.'),
 '.32 ACP':card('7,9 mm','25 mm','La veterana europea','Más de un siglo en pistolas de policía. Suave y manejable, un escalón por encima de las de bolsillo.'),
 '.38 Special':card('9,1 mm','39 mm','La de revólver','Cartucho largo y con reborde, hecho para tambor. Pega bien, pero caben pocos y se recarga despacio.'),
 '9 × 19 mm':card('9 mm','30 mm','La de todo el mundo','La más extendida: pistolas y subfusiles la comparten. Buen equilibrio entre daño, retroceso y cartuchos por cargador.'),
 '5,7 × 28 mm':card('5,7 mm','40 mm','La aguja','Bala fina, puntiaguda y muy rápida. Nació para atravesar chalecos.'),
 '4,6 × 30 mm':card('4,65 mm','38 mm','La aguja alemana','Aún más fina que la 5,7 y con el mismo oficio: pasar donde la 9 mm se queda.'),
 'Cal. 12':card('18,5 mm (cañón)','65 mm','El portazo','No lleva una bala, sino un puñado de perdigones. Terrible de cerca; con la distancia se abre y pierde fuerza.')
});
export const caliberImage=caliber=>'/art/calibers/'+AMMO_CALIBERS[caliber]+'.webp';
export function caliberFacts(caliber){
 if(!Object.hasOwn(CALIBER_NOTES,caliber))return null;
 const weapons=ARMORY.filter(w=>w.caliber===caliber),damage=weapons.map(w=>w.damage);
 return {caliber,...CALIBER_NOTES[caliber],weapons:weapons.map(w=>w.name),damage:damage.length?[Math.min(...damage),Math.max(...damage)]:null,
  through:Object.fromEntries(Object.values(ARMORS).map(a=>[a.id,Math.round(armorFactor(a,caliber,'standard')*100)]))};
}
let dialog=null;
export function openCaliberGuide(start,doc=document){
 const make=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 dialog?.remove();const box=dialog=make('dialog','caliber-guide');box.setAttribute('aria-labelledby','caliber-guide-title');
 const head=make('div','caliber-guide-head'),title=make('h2','','Calibres, sin misterio'),close=make('button','caliber-guide-close','Cerrar');
 title.id='caliber-guide-title';close.type='button';close.onclick=()=>box.close();head.append(title,close);
 const intro=make('p','caliber-guide-intro','El calibre es el grosor de la bala. Cada arma solo admite el suyo, así que la munición tiene que coincidir. Los dibujos están a la misma escala.');
 const tabs=make('div','caliber-tabs'),sheet=make('article','caliber-sheet');sheet.setAttribute('aria-live','polite');
 tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Elegir calibre');
 const picture=caliber=>{const img=make('img');img.alt='';return pictureWithRetry(img,caliberImage(caliber));};
 const show=caliber=>{
  const f=caliberFacts(caliber);
  for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.guideCaliber===caliber));
  const art=make('div','caliber-art');art.append(picture(caliber));
  const facts=make('dl','caliber-facts'),fact=(name,value)=>facts.append(make('dt','',name),make('dd','',value));
  fact('Bala',f.bullet);fact('Cartucho',f.length+' de largo');
  if(f.damage)fact('Daño',f.damage[0]===f.damage[1]?String(f.damage[0]):'de '+f.damage[0]+' a '+f.damage[1]+', según el arma');
  fact('Contra chaleco','pasa el '+f.through.vest+' %');fact('Contra placas','pasa el '+f.through.plates+' %');
  fact('La usan',f.weapons.join(', ')||'Ninguna de momento');
  sheet.replaceChildren(art,make('h3','',caliber),make('p','caliber-nick','«'+f.nick+'»'),make('p','',f.about),facts);
 };
 for(const caliber of Object.keys(CALIBER_NOTES)){const b=make('button','caliber-tab');b.type='button';b.dataset.guideCaliber=caliber;b.append(picture(caliber),make('span','',caliber));b.onclick=()=>show(caliber);tabs.append(b);}
 const kinds=make('details','caliber-kinds'),list=make('ul');kinds.append(make('summary','','¿Y expansiva, perforante, subsónica…?'),list);
 for(const q of AMMO_QUALITIES){const li=make('li');li.append(make('b','',q.short),doc.createTextNode(' · '+q.note));list.append(li);}
 box.append(head,intro,tabs,sheet,kinds);doc.body.append(box);
 const back=doc.activeElement;box.onclose=()=>{box.remove();if(dialog===box)dialog=null;back?.focus?.({preventScroll:true});};
 box.onclick=event=>{if(event.target===box)box.close();};
 show(Object.hasOwn(CALIBER_NOTES,start)?start:'9 × 19 mm');box.showModal();
 tabs.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
}
