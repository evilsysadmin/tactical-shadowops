import {CHECK_PRICE,TIP_PRICE,RAID_AT,heatLevel,policeFile} from './heat.js';
import {ferranNeighbour} from './ferran.js';
import {NAME_PRICE} from './framing.js';
import {knownRecord} from './economy.js';
import {HOT_RECORD} from './gunPast.js';
import {isWeaponIdentified} from './weaponInstances.js';
import {weaponDefinition} from './loadout.js';
import './copDesk.css';
// With the whole station after the crew, he has never heard of them.
export function copSilent(make){
 const view=make('section','cop-silent'),phone=make('div','cop-phone');phone.setAttribute('aria-hidden','true');phone.append(make('small','','Llamando'),make('strong','','Q.'),make('i'));
 const words=make('div');words.append(make('h4','','No lo coge'),make('p','','Un mensaje, diez minutos después, desde otro número:'),make('blockquote','','«No me llaméis. Tengo vuestra foto encima de la mesa. Cuando se enfríe, hablamos.»'));view.append(phone,words);return view;
}
// A back table in a bar: the crew's guns on one side, his folder on the other.
export function copDesk({wallet,make,button,pieceArt,pages,check,who,file}){
 const view=make('div','broker-columns cop-desk'),guns=make('section'),head=make('header','broker-side'),nav=make('nav','broker-pages'),list=make('ul','broker-list');
 nav.setAttribute('aria-label','Páginas de armas');head.append(make('h4','','¿De dónde ha salido?'),nav);
 // Newest first, and a card stays where it was once its number is known.
 const mine=(wallet.weaponInstances?.items??[]).filter(isWeaponIdentified),name=g=>g.nickname||weaponDefinition(g.model).name;
 for(const g of [...mine].sort((a,b)=>b.serial-a.serial)){
  const li=make('li','broker-row'),stage=make('div','broker-piece'),copy=make('div'),record=knownRecord(wallet,g);stage.append(pieceArt({model:g.model,condition:g.condition,serial:g.serial}));copy.append(make('strong','',name(g)),make('small','','#'+g.serial));li.append(stage,copy);
  if(record){
   const stamp=make('b','cop-stamp',record.level?record.level+'/10':'Limpia');stamp.dataset.hot=String(record.level>=HOT_RECORD);stamp.setAttribute('aria-label',record.level?'Antecedentes '+record.level+' de 10':'Sin antecedentes');
   stage.append(stamp);copy.append(make('p','cop-tale',record.tale+(record.traced?' Y vuestros casquillos.':'')));li.dataset.checked='true';
   if(record.who)copy.append(make('p','cop-owner',record.who));
   else if(record.askable){const b=button('',()=>who({serial:g.serial,price:NAME_PRICE}));b.disabled=wallet.issued>wallet.settled;b.setAttribute('aria-label','Preguntar de quién era '+name(g)+' por '+NAME_PRICE+' euros');b.append(make('span','','¿De quién era?'),make('strong','',NAME_PRICE+' €'));li.append(b);}
  }else{const b=button('',()=>check({serial:g.serial,price:CHECK_PRICE}));b.disabled=wallet.issued>wallet.settled;b.setAttribute('aria-label','Mirar el número de '+name(g)+' por '+CHECK_PRICE+' euros');b.append(make('span','','Mirar'),make('strong','',CHECK_PRICE+' €'));li.append(b);}
  list.append(li);
 }
 if(!mine.length)list.append(make('li','broker-empty','No traéis nada que mirar.'));
 guns.append(head,list);
 const side=make('section'),folder=make('article','cop-file'),bought=wallet.settled>0&&wallet.mercenary?.tip===wallet.settled;folder.dataset.open=String(bought);
 folder.append(make('small','','Uso interno'),make('h5','','Investigación en curso'));
 if(bought){
  const f=policeFile(wallet),line=(label,text)=>{const p=make('p');p.append(make('b','',label),make('span','',text));return p;};
  folder.append(line('Interés',f.level?f.level+' de 10':'Ninguno. Nadie pregunta por vosotros.'),
   line('Entrada',f.raid?'Orden firmada. '+f.raid+' % de que vengan cada noche que volváis así.':f.heat?'Sin orden. El juez la firma a partir de '+heatLevel(RAID_AT)+'.':'Sin motivo.'),
   line('Casquillos',f.cases.length?f.cases.slice(0,3).map(name).join(', ')+(f.cases.length>3?' y '+(f.cases.length-3)+' más':''):'Nada que casar.'),
   ...(f.linked?[line('Mismo grupo','Han unido lo de aquí con lo de '+f.linked.join(' y ')+'.')]:[]),
   line('Se enfría',f.quiet?f.quiet===1?'Con una noche en silencio.':'Con '+f.quiet+' noches en silencio.':'Ya está fría.'));
 }else{const b=button('',()=>file(TIP_PRICE));b.className='cop-buy';b.disabled=wallet.issued>wallet.settled||!wallet.settled;b.append(make('span','','Abrir la carpeta'),make('strong','',TIP_PRICE+' €'));folder.append(make('p','cop-closed','«Lo que tenemos de vosotros. Os dejo mirarlo hasta que me acabe el café.»'),b);}
 const label=make('header','broker-side');label.append(make('h4','','Lo que saben'));side.append(label,folder);const aside=ferranNeighbour(wallet);if(aside)side.append(make('p','cop-tale',aside));view.append(guns,side);return {view,counters:[[list,nav,pages]]};
}
