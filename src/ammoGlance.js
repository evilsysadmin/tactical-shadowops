import {AMMO_CALIBERS,ammoLotProfile} from './ammunitionCatalog.js';
import {normalizeAmmoStock} from './ammunitionStock.js';
import {weaponDefinition} from './loadout.js';
import {openCaliberGuide} from './caliberGuide.js';

// Warehouse rounds per caliber, next to the weapons on hand that fire it.
// Only publicly visible models count: an unmarked unknown never reveals its caliber.
export function ammoGlance(stock,units=[]){
 const rounds=normalizeAmmoStock(stock),rows=new Map();
 const row=caliber=>{if(!rows.has(caliber))rows.set(caliber,{caliber,rounds:0,lots:[],weapons:[]});return rows.get(caliber);};
 for(const [id,count] of Object.entries(rounds)){
  const lot=ammoLotProfile(id),entry=row(lot.caliber);
  entry.rounds+=count;entry.lots.push({id,quality:lot.quality,name:lot.qualityName,note:lot.note,rounds:count});
 }
 for(const unit of units){
  const model=weaponDefinition(unit.visibleModel);if(!model||!Object.hasOwn(AMMO_CALIBERS,model.caliber))continue;
  const {weapons}=row(model.caliber),known=weapons.find(w=>w.id===model.id);
  if(known)known.count++;else weapons.push({id:model.id,name:model.name,count:1,capacity:model.capacity});
 }
 // Low: not even one full magazine for every weapon that shares the caliber.
 for(const entry of rows.values()){
  const load=entry.weapons.reduce((sum,w)=>sum+w.count*w.capacity,0);
  entry.state=!entry.weapons.length?'unused':!entry.rounds?'empty':entry.rounds<load?'low':'ok';
  for(const weapon of entry.weapons)weapon.magazines=Math.floor(entry.rounds/weapon.capacity);
 }
 const order=Object.keys(AMMO_CALIBERS),rank=e=>(e.state==='unused'?100:0)+order.indexOf(e.caliber);
 return [...rows.values()].sort((a,b)=>rank(a)-rank(b));
}
const node=(tag,cls='',text='')=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
// One to three crates per caliber: a glance at the shelf, not an exact count.
export const crateCount=rounds=>rounds<=0?0:rounds<60?1:rounds<150?2:3;
const STATES={empty:'Sin munición para tus armas',low:'No llega a un cargador por arma',unused:'Ninguna arma tuya la usa'};
export function renderAmmoGlance(rows,openLot){
 const strip=node('div','ammo-glance');strip.dataset.supplyGroup='ammo';strip.setAttribute('role','group');strip.setAttribute('aria-label','Munición por calibre');
 for(const [index,row] of rows.entries()){
  const cell=node('div','ammo-glance-cell'),chip=node('button','ammo-glance-chip'),detail=node('div','ammo-glance-detail');
  chip.type='button';chip.dataset.caliber=row.caliber;chip.dataset.state=row.state;
  detail.id='ammo-glance-'+index;detail.setAttribute('role','tooltip');chip.setAttribute('aria-describedby',detail.id);
  chip.setAttribute('aria-label',row.caliber+': '+row.rounds+' cartuchos'+(STATES[row.state]?' · '+STATES[row.state]:''));
  if(row.lots.length){chip.dataset.supplyItem=row.lots[0].id;chip.dataset.front=row.lots[0].quality;}
  const crates=node('span','ammo-crates');crates.setAttribute('aria-hidden','true');
  for(let i=0;i<crateCount(row.rounds);i++){const crate=node('i');crate.dataset.quality=row.lots[i%row.lots.length].quality;crates.append(crate);}
  const bar=node('span','ammo-glance-bar');bar.setAttribute('aria-hidden','true');
  for(const lot of row.lots){const part=node('i');part.dataset.quality=lot.quality;part.style.flexGrow=String(lot.rounds);bar.append(part);}
  chip.append(crates,node('span','ammo-glance-name',row.caliber.replace(/ × /g,'×').replace(' mm','').replace('Special','Spl').replace('Magnum','Mag')),node('strong','',String(row.rounds)),bar);
  chip.onclick=()=>openLot(row.lots[0]?.id??null);
  detail.append(node('strong','ammo-glance-title',row.caliber+' · '+row.rounds+' cartuchos'));
  if(STATES[row.state]){const alert=node('p','ammo-glance-alert',STATES[row.state]);alert.dataset.state=row.state;detail.append(alert);}
  for(const lot of row.lots){
   const line=node('div','ammo-glance-lot');line.dataset.quality=lot.quality;
   line.append(node('span','',lot.name),node('b','',String(lot.rounds)),node('small','',lot.note));detail.append(line);
  }
  if(row.weapons.length){
   const list=node('div','ammo-glance-weapons');
   for(const w of row.weapons){const line=node('div');line.append(node('span','',w.name+(w.count>1?' ×'+w.count:'')),node('small','',w.magazines+(w.magazines===1?' cargador':' cargadores')));list.append(line);}
   detail.append(list);
  }
  const help=node('button','caliber-help','?');help.type='button';help.title='Qué es el '+row.caliber;help.setAttribute('aria-label','Qué es el calibre '+row.caliber);help.onclick=()=>openCaliberGuide(row.caliber,document,Object.fromEntries(rows.map(r=>[r.caliber,r.rounds])),Object.fromEntries(rows.map(r=>[r.caliber,r.weapons.map(w=>({model:w.id,count:w.count}))])));
  cell.append(chip,help,detail);strip.append(cell);
 }
 return strip;
}
// Pointing at a caliber lights the weapons that fire it, and the reverse.
export function linkCalibers(scene){
 const light=event=>{
  const source=event.target.closest?.('[data-caliber]'),caliber=source?.dataset.caliber;
  for(const item of scene.querySelectorAll('[data-caliber]'))item.toggleAttribute('data-caliber-lit',item.dataset.caliber===caliber);
  if(source?.classList.contains('ammo-glance-chip'))scene.dataset.caliberFocus='true';else delete scene.dataset.caliberFocus;
 };
 const clear=()=>light({target:scene});
 scene.addEventListener('pointerover',light);scene.addEventListener('focusin',light);
 scene.addEventListener('pointerleave',clear);scene.addEventListener('focusout',clear);
}
