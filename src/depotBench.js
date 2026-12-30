import {gunLook} from './weaponWear.js';
import {benchFit} from './benchFit.js';
import {weaponDefinition} from './loadout.js';
import {normalizeAmmoStock} from './ammunitionStock.js';
import {ammoLotProfile} from './ammunitionCatalog.js';
import {conditionEffects,conditionEffectText,damageFigure} from './weaponConditionEffects.js';
import {applyWeaponTraits} from './weaponTraits.js';
import {unitTraits} from './weaponSchool.js';
import {isWeaponIdentified,weaponConditionLabel} from './weaponInstances.js';
import {rackVisualIdentity,mountRackDisplayArt} from './rackWeaponArt.js';
import {ownedAppearanceSeed} from './lootAppearance.js';
import {accessoryDefinition,effectiveAccessoryStats} from './accessoryCatalog.js';
// The workbench shows one weapon at a readable size: the one being pointed at,
// or the one that most needs work. An unanalysed unit never reveals its state.
export function benchUnit(units,instances=[],preferred=null){
 const own=units.filter(unit=>unit.serial!==null&&unit.serial!==undefined);
 const chosen=own.find(unit=>String(unit.serial)===String(preferred));if(chosen)return chosen;
 const condition=unit=>{const source=instances.find(item=>item.serial===unit.serial);return source&&isWeaponIdentified(source)?source.condition:100;};
 return own.reduce((worst,unit)=>!worst||condition(unit)<condition(worst)?unit:worst,null);
}
export function benchSummary(unit,instances=[],stock={},accessory=null){
 const source=instances.find(item=>item.serial===unit.serial),known=!!source&&isWeaponIdentified(source);
 const caliber=weaponDefinition(unit.visibleModel)?.caliber??null;
 const rounds=caliber?Object.entries(normalizeAmmoStock(stock)).reduce((sum,[id,count])=>sum+(ammoLotProfile(id).caliber===caliber?count:0),0):null;
 // The same figure as the inspection card, modified parts included.
 const model=known?weaponDefinition(source.model):null,damage=model?applyWeaponTraits(accessory?effectiveAccessoryStats(model,accessory):model,unitTraits(source)).damage:null;
 return {damage,...(known?{model:source.model}:{}),effect:known?conditionEffectText(source.condition,source.model):'',condition:known?source.condition:null,state:known?source.condition+'/100 · '+weaponConditionLabel(source.condition):'Sin analizar',
  ammo:caliber?caliber+' · '+(rounds?rounds+' cartuchos':'sin munición'):null,dry:rounds===0};
}
const node=(tag,cls='',text='')=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
export function markBenched(container){
 for(const button of container.querySelectorAll('.depot-live-rack .depot-rack-unit'))button.toggleAttribute('data-on-bench',button.dataset.rackSerial===container.dataset.benchSerial);
}
export function renderDepotBench(container,units,{wallet,label,inspect,actions,kit=null,onLay=()=>{}}){
 const bench=node('div','depot-bench');bench.setAttribute('role','group');bench.setAttribute('aria-label','Mesa de trabajo');
 const instances=wallet?.weaponInstances?.items??[];
 // Their photos are taped to the drawers: whoever carries this weapon stands
 // out, and a click on the other hands it over.
 const carriers=(unit,holder)=>{
  const row=node('div','depot-bench-carriers');row.setAttribute('role','group');row.setAttribute('aria-label','Quién la lleva');
  row.append(...kit.names.map((name,index)=>{
   const mine=holder?.index===index,photo=node('button','depot-carrier');photo.type='button';photo.dataset.carrier=String(index);photo.setAttribute('aria-pressed',String(mine));photo.disabled=!kit.open;
   photo.title=mine?name+' la lleva':'Dársela a '+name;
   const picture=kit.photo(index);photo.append(picture??node('span','depot-carrier-initial',name[0]),node('span','depot-carrier-name',name));
   photo.onclick=()=>{if(!mine)kit.give(unit,index);};return photo;
  }));return row;
 };
 const mounted=(unit,id)=>{
  const part=node('button','depot-bench-mounted'),name=accessoryDefinition(id)?.name??'Accesorio';part.type='button';part.dataset.mounted=id;part.disabled=!kit.open;
  part.title='Desmontar '+name;part.setAttribute('aria-label','Desmontar '+name);const picture=kit.partArt(id);if(picture)part.append(picture);part.append(node('i','','×'));
  part.onclick=()=>kit.mount(unit,null);return part;
 };
 const draw=unit=>{
  if(!unit){bench.hidden=true;return;}
  container.dataset.benchSerial=String(unit.serial);markBenched(container);bench.dataset.benchSerial=String(unit.serial);
  const holder=kit?.holder(unit.serial)??null;
  const identity=rackVisualIdentity(unit.visibleModel),facts=benchSummary(unit,instances,wallet?.ammoStock,holder?.accessory??null);
  const sprite=node('span','depot-rack-sprite depot-bench-weapon');sprite.setAttribute('aria-hidden','true');sprite.dataset.family=identity.family;sprite.dataset.artState='family-fallback';
  if(identity.model)sprite.dataset.visibleModel=identity.model;
  mountRackDisplayArt(sprite,identity,ownedAppearanceSeed(unit),unit.serviceUses,gunLook(unit));
  const fit=benchFit(identity.model);
  if(fit)sprite.style.setProperty('--bench-fit','translate('+(fit.x*100).toFixed(2)+'%,'+(fit.y*100).toFixed(2)+'%) scale('+fit.scale.toFixed(3)+')');
  const card=node('div','depot-bench-card'),bar=node('span','depot-bench-bar'),fill=node('i');
  bar.setAttribute('aria-hidden','true');fill.style.width=(facts.condition??0)+'%';bar.append(fill);
  bar.dataset.level=facts.condition===null?'unknown':facts.condition<50?'bad':facts.condition<80?'worn':'good';
  const ammo=node('small','depot-bench-ammo',facts.ammo??'Calibre por confirmar');if(facts.dry)ammo.dataset.dry='true';
  const row=node('div','depot-bench-actions'),look=node('button','','Inspeccionar'),more=node('button','','Taller y venta');
  look.type=more.type='button';look.setAttribute('aria-label','Inspeccionar en la mesa '+label(unit));look.onclick=()=>inspect(unit);
  more.setAttribute('aria-haspopup','menu');more.setAttribute('aria-label','Taller y venta de '+label(unit));more.onclick=event=>actions(unit,more,event);
  row.append(look,more);
  const hit=node('span','depot-bench-damage');const figure=node('b');figure.append(facts.damage===null?'?':damageFigure(facts.damage,facts.condition,document,facts.model));hit.append(node('small','','Daño'),figure);
  if(facts.damage===null)hit.title='Se sabrá al analizar el arma';
  // Beside the damage: another line would push the buttons under the inventory tab.
  if(facts.effect){const fx=conditionEffects(facts.condition,facts.model),wear=node('small','depot-bench-wear');wear.append(node('span','','−'+fx.hit+' acierto'),node('span','','Encasquilla '+String(fx.jam).replace('.',',')+' %'));wear.title=facts.effect;hit.append(wear);}
  card.append(node('strong','',label(unit)),hit,bar,node('small','',facts.state),ammo,row);
  bench.replaceChildren(node('span','depot-bench-mat'),sprite,card,...(kit?[carriers(unit,holder)]:[]),...(holder?.accessory?[mounted(unit,holder.accessory)]:[]));
  onLay(unit);
 };
 draw(benchUnit(units,instances,container.dataset.benchSerial??null));
 // A click on a rack weapon lays it here; merely passing over one does not, so
 // the way from the rack to these buttons never swaps the weapon.
 const lay=unit=>{
  if(unit?.serial===null||unit?.serial===undefined||getComputedStyle(bench).display==='none')return false;
  draw(unit);bench.dataset.laid='true';return true;
 };
 return {bench,lay};
}
