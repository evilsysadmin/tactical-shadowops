import {GLOVES} from './gloves.js';
import {MASK,addMask,normalizeMasks} from './balaclava.js';
import {magazineMarketOffers,requestedOffer,buyMarketSupply} from './brokerRequests.js';
import {findRows,takeValuable} from './valuables.js';
import {conditionFloor} from './weaponConditionEffects.js';
import {weaponReferenceValue,starterUnitsSold} from './armoryEconomy.js';
import {STARTER_WEAPON,isStreetWeapon,weaponDefinition} from './loadout.js';
import {accessoryDefinition} from './accessoryCatalog.js';
import {ammoLotId,ammoLotProfile,AMMO_BOX_ROUNDS} from './ammunitionCatalog.js';
import {mergeAmmoStock} from './ammunitionStock.js';
import {weaponUnitSalePlan} from './equipmentUnitTrade.js';
import {weaponConditionLabel,isWeaponIdentified,reconcileWeaponInstances} from './weaponInstances.js';
import {ownedCalibers,usedPriceShare} from './vendorStock.js';
import {nexoDeliveryDraw} from './nexoReputation.js';
import {isBrute} from './companyFame.js';
import {addArmor,armorGear,armorPrice} from './squadArmor.js';
import {heistSite,suitsOrder} from './heist.js';
import {ORDER_RUNS,TRUST_LEVELS,tieOf,trustLevel,tiesAfterTrade,tiesAfterPromise} from './brokerTies.js';
import {resaleItems,putOnResale,takeFromResale,restoreResaleUnit} from './resaleShelf.js';
import {MAX_PAPERS,PEOPLE,addPapers,normalizePapers,paperPrice} from './passports.js';
import {SIDE_JOBS} from './mercenarySideJobs.js';
import {addBlade,bladeDefinition,normalizeBlades} from './blades.js';
import {LOCAL_BROKERS} from './localBrokers.js';
// The market is a set of contacts. Joaquim is there from the start; the rest are
// introductions earned by doing good work: Joaquim himself sends the crew to the
// scrap dealer after a few jobs, the good ones come much later. Their
// shelves come from the settled operation, never from opening a window.
// Fictional game prices and characters.
const wins=(wallet,client)=>{const n=wallet?.mercenary?.clients?.[client]?.completed;return Number.isSafeInteger(n)&&n>0?n:0;};
// Jobs done, whoever asked for them: that is what Joaquim goes by.
const jobsDone=wallet=>Math.max(Number.isSafeInteger(wallet?.nexoReputation?.wins)?wallet.nexoReputation.wins:0,['Rook','Iris','Cipher','Mantis'].reduce((n,c)=>n+wins(wallet,c),0));
export const CHATA_JOBS=3,QUIROGA_JOBS=5;
const combatWins=wallet=>SIDE_JOBS.filter(j=>j.combat&&wallet?.mercenary?.closed?.[j.id]?.success===true).length;
const brute=wallet=>isBrute(wallet?.mercenary?.conduct);
export const BROKERS=Object.freeze([
 {id:'chata',masks:true,cities:['Madrid'],appraises:{phone:.8,watch:.7},name:'La Chata',trade:'Chatarrería',patron:'Joaquim',known:w=>jobsDone(w)>=CHATA_JOBS||!!w?.brokerTies?.chata,how:'Cumple tres trabajos',
  greet:'«Aquí no se pregunta de dónde viene. Y tampoco se devuelve.»',quirk:'Vende hierro usado y lo compra mejor que nadie. No toca armas finas: «eso quema». Si vais pelados, rebaja un 10 %.',
  papers:[2,4],blind:true,blades:['navaja','machete'],weapons:['cobre-9','torque-38','beretta-81','rata-9','zabala-12','tt33','beretta-950','baby-25','sw-10','detective','cz52','mustang-380','bersa-380','mark-2','webley','fn1910','sw-36','star-s','astra-cub','mab-d','beretta-70','zastava-70','ballester','llama-38','taurus-82'],condition:[38,72],shelf:[2,3],armor:[['vest',[35,65]]],ammo:['surplus'],boxes:[1,2],markup:1.1,ammoMarkup:.85,
  adjust:w=>w.balance<150?.9:1,wants:[['beretta-81','rata-9','torque-38','zabala-12','tt33','sw-10','cz52'],[35,55]],plea:'«Tengo un cliente con prisa y sin manías. Que dispare y punto.»',late:'«Me dejasteis vendida con el cliente. Me acuerdo, ¿eh?»',warm:'«¡Mis niños! Pasad, que os he apartado una cosita.»',bargain:'Cayó de un furgón. Literalmente.',pays:1.3,buys:u=>isStreetWeapon(u.model),refuses:'«Eso es demasiado bueno. Quema. Llévatelo.»'},
 {id:'bastian',name:'Bastian',trade:'Armero de precisión',patron:'Iris',known:w=>wins(w,'Iris')>1,how:'Cumple dos encargos de Iris',
  greet:'«Cada pieza está revisada por mí. Lávese las manos antes de tocar nada.»',quirk:'Pistolas impecables y caras. No compra nada por debajo del 80 %. A los brutos les cobra un 20 % más.',
  weapons:['glock17','p226','usp','service','five-seven','ppk','ruger-57','ucp','m1911','p220','glock21','python-357','gp100','sw-19','sw-29','redhawk','deagle-44','luger','hipower','c96','saa','glock19','p320','hk45','cz75','p99','usp-compact','px4','fn509','cz-p10','p365'],condition:[94,100],shelf:[1,2],armor:[['vest',[92,100]]],ammo:['standard','premium'],boxes:[1,1],markup:1.15,ammoMarkup:1.1,
  adjust:w=>brute(w)?1.2:1,wants:[['sidearm','glock17','p226','usp'],[80,92]],plea:'«Un coleccionista. Ni un arañazo, se lo ruego.»',late:'«Di mi palabra por ustedes. No volverá a pasar.»',warm:'«Ustedes sí saben tratar una pieza. Tengo algo en la trastienda.»',bargain:'Un encargo que nadie vino a recoger.',pays:1.1,buys:u=>weaponDefinition(u.model)?.category==='pistols'&&!isStreetWeapon(u.model)&&u.condition>=80,refuses:'«¿Me trae esto? Límpielo, repárelo y quizá hablemos.»'},
 {id:'grillo',masks:true,appraises:{phone:1.1,card:1},name:'Grillo',trade:'Material silencioso',patron:'Cipher',known:w=>wins(w,'Cipher')>1,how:'Cumple dos encargos de Cipher',
  greet:'«Habla bajo. No, más bajo.»',quirk:'Silenciadores, visores y munición que no se oye. No compra armas. A quien arma mucho ruido le cobra un 25 % más.',
  papers:[0,1],weapons:[],condition:[100,100],shelf:[0,0],accessories:['mask-22','obsidian-9','suppressor','skorpion-can','optic','extended-mag'],ammo:['subsonic','hollow'],boxes:[2,2],markup:1.05,ammoMarkup:1,
  adjust:w=>brute(w)?1.25:1,warm:'«A vosotros no os oigo ni llegar. Me gusta. Mirad esto.»',bargain:'Lo probó uno que ya no lo necesita.',pays:0,buys:()=>false,refuses:'«No quiero armas. Tintinean.»'},
 {id:'sable',name:'Comandante Sable',trade:'Excedente militar',patron:'Mantis',known:w=>combatWins(w)>1,how:'Despeja dos zonas de combate',
  greet:'«He leído el parte. Buen trabajo ahí fuera. Mire las cajas.»',quirk:'Subfusiles, escopetas y algún fusil con kilómetros, y munición a granel. Descuento del 5 % por cada zona de combate despejada. No compra pistolas.',
  blades:['cuchillo'],weapons:['uzi','mp5','mp7','p90','r870','ak47','scar-l','ppsh','aps','cpw','m4a1','g36c','sks','vz58','spas12'],condition:[62,88],shelf:[1,2],accessories:['socom-556','rotex-46','pbs-1'],armor:[['vest',[60,85]],['plates',[60,90]]],ammo:['standard','piercing'],boxes:[3,5],markup:1.05,ammoMarkup:.8,
  adjust:w=>1-.05*Math.min(3,combatWins(w)),wants:[['uzi','mp5','zabala-12','r870'],[55,75]],plea:'«Armo a una cuadrilla. Necesito hierro que aguante, no que brille.»',late:'«Un compromiso es un compromiso. Se queda apuntado.»',warm:'«Descansen. De los míos se cuida uno. Abran esa caja.»',bargain:'Sobrante de inventario. Oficialmente no existe.',pays:1.1,buys:u=>weaponDefinition(u.model)?.category!=='pistols'&&!isStreetWeapon(u.model),refuses:'«¿Una pistolita? Aquí se viene a por herramientas.»'}
].concat(LOCAL_BROKERS,[
 // A Mosso behind an alias: he looks things up and never shows his face. Last, so every other shelf keeps its draw.
 {id:'quiroga',desk:true,name:'Betran',trade:'Foro privado',known:w=>jobsDone(w)>=QUIROGA_JOBS,how:'Cumple cinco trabajos',
  greet:'Bona nit. Aquí no hay caras ni nombres. Betran tampoco es el mío. ¿Qué queréis saber?',quirk:'Le faltan dos años para jubilarse y le sobran gastos.',warm:'Bona nit. Hoy estoy solo en la comisaría. Preguntad.',
  weapons:[],condition:[100,100],shelf:[0,0],ammo:[],boxes:[0,0],markup:1,ammoMarkup:1,adjust:()=>1,pays:0,buys:()=>false,refuses:''}
]).map(Object.freeze));
export const HOME_CITY='Barcelona';
export const brokerCities=id=>BROKERS.find(b=>b.id===id)?.cities??[HOME_CITY];
export const brokerIn=(city,wallet)=>BROKERS.find(b=>b.cities?.includes(city)&&(!wallet||b.known(wallet)))??null;
// Nobody deals over the phone.
export const brokerHere=(wallet,id)=>brokerCities(id).includes(wallet?.away?.city??HOME_CITY);
// What a contact tells you about a piece if you ask. A shady one gives a figure
// and an opinion; the truth waits for the analysis.
export function brokerWord(broker,offer){
 const weapon=weaponDefinition(offer?.model);if(!broker||!weapon)return null;
 const n=offer.condition;
 return broker.blind?{damage:weapon.damage,state:n<50?'«Baqueteada, pero dispara.»':n<65?'«Tiene kilómetros. Como yo.»':n<75?'«Decente. De lo mejorcito que me queda.»':'«Esta está muy bien. Palabra.»',facts:'Sin garantía: habrá que analizarla'}
  :{damage:weapon.damage,state:weaponConditionLabel(n),facts:'Cargador '+weapon.capacity+' · Alcance óptimo '+String(weapon.range).replace('.',',')};
}
export const brokerById=id=>BROKERS.find(b=>b.id===id)??null;
export const brokerKnown=(wallet,id)=>brokerById(id)?.known(wallet)===true;
const settledOf=wallet=>Number.isSafeInteger(wallet?.settled)&&wallet.settled>=0?wallet.settled:0;
// Only what was already taken from today's shelves needs to be remembered.
export const PAPER_ROUND=2;
export function normalizeBrokerVisits(raw,settled){
 if(raw?.settled!==settled||!Array.isArray(raw.taken))return null;
 const taken=[...new Set(raw.taken.filter(id=>typeof id==='string'&&(/^[a-z]+:[waxpdsmbig][0-9]:[0-9]{1,2}$/.test(id)||/^[a-z]+:mag:[a-z0-9-]{1,32}:[0-2]$/.test(id))))].slice(0,256);
 return taken.length?{settled,taken}:null;
}
const between=([min,max],draw)=>min+Math.floor(draw*(max-min+1));
const worth=(model,condition)=>weaponReferenceValue(model)*usedPriceShare(condition);
export function brokerOffers(wallet,id){
 const broker=brokerById(id);if(!broker||broker.desk||!broker.known(wallet))return [];
 const settled=settledOf(wallet),salt=200+BROKERS.indexOf(broker)*40;let k=0;
 const draw=()=>nexoDeliveryDraw(settled+1,salt+k++),tier=trustLevel(tieOf(wallet,id).trust),factor=broker.adjust(wallet)*TRUST_LEVELS[tier].factor,price=n=>Math.max(1,Math.ceil(n*factor));
 const taken=new Set(normalizeBrokerVisits(wallet?.brokerVisits,settled)?.taken??[]),offers=[];
 const pool=[...broker.weapons];
 for(let n=0,count=between(broker.shelf,draw());n<count&&pool.length;n++){
  const [model]=pool.splice(Math.floor(draw()*pool.length),1),condition=between(broker.condition,draw());
  offers.push({id:broker.id+':w'+n+':0',kind:'weapon',model,condition,label:weaponDefinition(model).name,price:price(worth(model,condition)*broker.markup)});
 }
 (broker.accessories??[]).forEach((item,n)=>{if(draw()<.6)offers.push({id:broker.id+':a'+n+':0',kind:'accessory',item,label:accessoryDefinition(item).name,price:price(accessoryDefinition(item).price*broker.markup)});});
 // They ask what the crew fires before opening a box.
 // Away from home, they have rounds for what they have just sold you too.
 const calibers=broker.local||wallet?.away?[...new Set([...ownedCalibers(wallet),...offers.filter(o=>o.model).map(o=>weaponDefinition(o.model).caliber)])]:ownedCalibers(wallet);
 broker.ammo.forEach((quality,n)=>{const caliber=calibers[Math.floor(draw()*calibers.length)],count=between(broker.boxes,draw());if(!caliber)return;
  const lot=ammoLotProfile(ammoLotId(caliber,quality));for(let box=0;box<count;box++)offers.push({id:broker.id+':x'+n+':'+box,kind:'ammo',lot:lot.id,label:lot.label+' · '+AMMO_BOX_ROUNDS+' balas',price:price(lot.price*broker.ammoMarkup)});});
 // Drawn last, so the rest of the shelf stays as it always was.
 (broker.armor??[]).forEach(([kind,range],n)=>{const seen=draw(),condition=between(range,draw());if(seen<.75)offers.push({id:broker.id+':p'+n+':0',kind:'armor',armor:kind,condition,label:armorGear(kind).name,price:price(armorPrice(kind,condition)*broker.markup)});});
 // Now and then something cheap with a story, and a piece put aside for friends.
 const single=(slot,condition,factor,extra)=>{const accessories=!broker.weapons.length,list=accessories?broker.accessories:broker.weapons,item=list[Math.floor(draw()*list.length)];
  return accessories?{id:broker.id+':'+slot+'0:0',kind:'accessory',item,label:accessoryDefinition(item).name,price:price(accessoryDefinition(item).price*broker.markup*factor),...extra}
   :{id:broker.id+':'+slot+'0:0',kind:'weapon',model:item,condition,label:weaponDefinition(item).name,price:price(worth(item,condition)*broker.markup*factor),...extra};};
 const lucky=draw()<.3,cheap=single('d',between(broker.condition,draw()),BARGAIN[broker.id]??.85,{bargain:broker.bargain});if(lucky)offers.push(cheap);
 const aside=single('s',Math.min(100,broker.condition[1]+10),1,{aside:true});if(tier&&(broker.weapons.length||!offers.some(o=>o.item===aside.item)))offers.push(aside);
 // Independent, limited stock of spare magazines and a successful BBS search.
 offers.push(...magazineMarketOffers(wallet,{...broker,markup:broker.markup*factor},broker.weapons));
 const requested=requestedOffer(wallet,id);if(requested)offers.unshift(requested);
 // Cold steel, off a chance of its own so the rest of the counter does not move.
 (broker.blades??[]).forEach((kind,n)=>{if(nexoDeliveryDraw(settled+1,900+BROKERS.indexOf(broker)*5+n)<.65)offers.push({id:broker.id+':b'+n+':0',kind:'blade',blade:kind,label:bladeDefinition(kind).name,price:price(bladeDefinition(kind).price*broker.markup)});});
 if(broker.masks&&normalizeMasks(wallet?.masks).owned<MASK.most)offers.push({id:broker.id+':m0:0',kind:'mask',label:MASK.name,price:price(MASK.price*broker.markup)});
 if(broker.masks&&normalizeMasks(wallet?.gloves).owned<MASK.most)offers.push({id:broker.id+':m1:0',kind:'gloves',label:GLOVES.name,price:price(GLOVES.price*broker.markup)});
 // Other people's names, for whoever deals in them. One at a time, and never a pair the crew already has.
 if(broker.papers){
  const held=normalizePapers(wallet?.papers).items.map(i=>i.kind),free=Object.keys(PEOPLE).filter(k=>!held.includes(k)),round=Math.floor(settled/PAPER_ROUND)+1,at=k=>nexoDeliveryDraw(round,980+BROKERS.indexOf(broker)*5+k);
  if(free.length&&held.length<MAX_PAPERS){const kind=free[Math.floor(at(0)*free.length)],burn=between(broker.papers,at(1));offers.push({id:broker.id+':i0:0',kind:'papers',papers:kind,burn,label:PEOPLE[kind].who,price:price(paperPrice(burn)*broker.markup)});}
 }
 const lot=throwawayLot(broker,settled);if(lot)offers.unshift({...lot,price:price(lot.price)});
 // Pieces the crew sold here come last, each as it was left.
 return [...offers.filter(o=>!taken.has(o.id)),...resaleItems(wallet,id).map(i=>({id:'resale:'+i.id,kind:'weapon',model:i.model,condition:i.condition,label:weaponDefinition(i.model).name,price:i.price,yours:i}))];
}
// Two or three wrecks and something to feed them, at one price and with no
// questions. Good for one bad night; what they have behind them is not mentioned.
export const THROWAWAY=Object.freeze({chance:.65,condition:[18,42],share:.55,label:'Lote de usar y tirar'});
function throwawayLot(broker,settled){
 if(!broker.blind)return null;
 const at=k=>nexoDeliveryDraw(settled+1,1300+BROKERS.indexOf(broker)*20+k),pool=broker.weapons.filter(id=>weaponDefinition(id).category==='pistols'&&weaponReferenceValue(id)<=170);
 if(at(0)>=THROWAWAY.chance||pool.length<2)return null;
 const guns=Array.from({length:Math.min(pool.length,at(1)<.55?2:3)},(_,n)=>({model:pool.splice(Math.floor(at(2+n*2)*pool.length),1)[0],condition:between(THROWAWAY.condition,at(3+n*2))}));
 const lots=[...new Set(guns.map(g=>weaponDefinition(g.model).caliber))].map(c=>ammoLotId(c,'surplus')),ammo=lots.reduce((n,l)=>n+ammoLotProfile(l).price,0);
 return {id:broker.id+':g0:0',kind:'bundle',guns,lots,label:THROWAWAY.label,price:(guns.reduce((n,g)=>n+worth(g.model,g.condition),0)*broker.markup+ammo*broker.ammoMarkup)*THROWAWAY.share};
}
// Deep enough to be tempting, never enough to repair and resell at a profit.
export const BARGAIN=Object.freeze({chata:.75,bastian:.75,grillo:.75,sable:.9});
// What a contact is looking for. The request stands for three operations; taking
// it on is a promise with a deadline, and it pays well above the usual.
export function brokerOrder(wallet,id){
 const broker=brokerById(id);if(!broker?.wants||!broker.known(wallet))return null;
 const settled=settledOf(wallet),tie=tieOf(wallet,id),i=BROKERS.indexOf(broker);
 const show=o=>({...o,label:weaponDefinition(o.model).name,plea:broker.plea,upTo:orderPay(o.model,100,0)});
 if(tie.order&&weaponDefinition(tie.order.model))return show({...tie.order,promised:true,left:tie.order.due-settled});
 const round=Math.floor((settled+i)/3);if(tie.round===round)return null;
 const draw=k=>nexoDeliveryDraw(round+1,700+i*10+k),[models,range]=broker.wants;
 return show({model:models[Math.floor(draw(0)*models.length)],min:conditionFloor(between(range,draw(1))),round,promised:false,left:ORDER_RUNS});
}
// Always below what the cheapest shelf asks for the same piece.
const orderPay=(model,condition,refund)=>Math.max(refund,Math.floor(worth(model,condition)*.75));
export function promiseToBroker(wallet,id){
 if(!brokerHere(wallet,id))return reject(wallet,'elsewhere');
 if(wallet.issued>wallet.settled)return reject(wallet,'deployed');
 const order=brokerOrder(wallet,id);if(!order||order.promised)return reject(wallet,'no-order');
 const site=heistSite(wallet,id,order.round);
 return {accepted:true,reason:null,order,record:{...wallet,brokerTies:tiesAfterPromise(wallet,id,order.round,{model:order.model,min:order.min,due:settledOf(wallet)+ORDER_RUNS,...(site?{site}:{})})}};
}
const reject=(record,reason)=>({accepted:false,reason,record});
export function buyFromBroker(wallet,id,offerId,expectedPrice){
 if(!brokerKnown(wallet,id))return reject(wallet,'unknown-broker');
 if(!brokerHere(wallet,id))return reject(wallet,'elsewhere');
 if(wallet.issued>wallet.settled)return reject(wallet,'deployed');
 const offer=brokerOffers(wallet,id).find(o=>o.id===offerId);
 if(!offer)return reject(wallet,'sold-out');
 if(offer.price!==expectedPrice)return reject(wallet,'stale');
 if(!(wallet.balance>=offer.price))return reject(wallet,'funds');
 if(offer.request||offer.kind==='magazine')return buyMarketSupply(wallet,brokerById(id),offer,expectedPrice);
 const settled=settledOf(wallet),next={...wallet,balance:wallet.balance-offer.price,...(offer.yours?{resale:takeFromResale(wallet,offer.yours.id).resale}:{brokerVisits:{settled,taken:[...(normalizeBrokerVisits(wallet.brokerVisits,settled)?.taken??[]),...(offer.kind==='mask'||offer.kind==='gloves'?[]:[offer.id])]}}),brokerTies:tiesAfterTrade(wallet,id,settled)};
 if(offer.kind==='ammo')next.ammoStock=mergeAmmoStock(wallet.ammoStock,{[offer.lot]:AMMO_BOX_ROUNDS});
 else if(offer.kind==='blade'){const blades=addBlade(wallet.blades,offer.blade);if(!blades)return reject(wallet,'armor-full');next.blades=blades;}
 else if(offer.kind==='gloves'){const gloves=addMask(wallet.gloves);if(!gloves)return reject(wallet,'armor-full');next.gloves=gloves;}
 else if(offer.kind==='mask'){const masks=addMask(wallet.masks);if(!masks)return reject(wallet,'armor-full');next.masks=masks;}
 else if(offer.kind==='papers'){const papers=addPapers(wallet.papers,offer.papers,offer.burn);if(!papers)return reject(wallet,'armor-full');next.papers=papers;}
 else if(offer.kind==='bundle'){
  const before=wallet.equipmentUnits.weapons,weapons={...before};let ledger=wallet.weaponInstances,counts=before;
  for(const gun of offer.guns){
   weapons[gun.model]=(weapons[gun.model]??0)+1;const serial=ledger.nextSerial,made=reconcileWeaponInstances(counts,{...weapons},ledger);if(!made.ok)return reject(wallet,made.reason);
   counts={...weapons};ledger={...made.ledger,items:made.ledger.items.map(i=>i.serial===serial?{...i,condition:gun.condition,identified:false}:i)};
  }
  next.equipmentUnits={...wallet.equipmentUnits,weapons};next.weaponInstances=ledger;next.ammoStock=mergeAmmoStock(wallet.ammoStock,Object.fromEntries(offer.lots.map(l=>[l,AMMO_BOX_ROUNDS])));
 }
 else if(offer.kind==='armor'){const armor=addArmor(wallet.armor,offer.armor,offer.condition);if(!armor)return reject(wallet,'armor-full');next.armor=armor;}
 else if(offer.kind==='accessory')next.equipmentUnits={...wallet.equipmentUnits,accessories:{...wallet.equipmentUnits.accessories,[offer.item]:(wallet.equipmentUnits.accessories[offer.item]??0)+1}};
 else{
  const before=wallet.equipmentUnits.weapons,weapons={...before,[offer.model]:(before[offer.model]??0)+1},made=reconcileWeaponInstances(before,weapons,wallet.weaponInstances);
  if(!made.ok)return reject(wallet,made.reason);
  const serial=wallet.weaponInstances.nextSerial;
  next.equipmentUnits={...wallet.equipmentUnits,weapons};next.weaponInstances={...made.ledger,items:made.ledger.items.map(i=>i.serial===serial?offer.yours?restoreResaleUnit(i,offer.yours):{...i,condition:offer.condition,...(brokerById(id).blind?{identified:false}:{})}:i)};
 }
 return {accepted:true,reason:null,offer,price:offer.price,record:next};
}
// A specialist pays better than Joaquim, but never as much as anyone charges.
export function brokerSaleRows(wallet,id,...choices){
 const broker=brokerById(id);if(!broker||!broker.known(wallet)||wallet.issued>wallet.settled)return [];
 // Whoever asked for a piece knows it on sight, analysed or not.
 const wanted=tieOf(wallet,id).order;
 return (wallet.weaponInstances?.items??[]).filter(u=>(isWeaponIdentified(u)||suitsOrder(u,wanted))&&u.model!==STARTER_WEAPON.id&&!u.edition&&broker.buys(u)).map(u=>{
  const plan=weaponUnitSalePlan(wallet,u.serial,...choices);
  return plan.ok?{serial:u.serial,model:u.model,condition:u.condition,label:weaponDefinition(u.model).name,nexo:plan.refund,...(suitsOrder(u,wanted)?{order:true,refund:orderPay(u.model,u.condition,Math.floor(plan.refund*broker.pays))}:{refund:Math.floor(plan.refund*broker.pays)})}:null;
 }).filter(Boolean);
}
export function sellToBroker(wallet,id,serial,expectedRefund,...choices){
 if(!brokerHere(wallet,id))return reject(wallet,'elsewhere');
 const row=brokerSaleRows(wallet,id,...choices).find(r=>r.serial===serial);
 if(!row)return reject(wallet,'refused');
 if(row.refund!==expectedRefund)return reject(wallet,'stale');
 const before=wallet.equipmentUnits.weapons,weapons={...before,[row.model]:before[row.model]-1};if(!weapons[row.model])delete weapons[row.model];
 if(!wallet.away&&starterUnitsSold(wallet.starterUnitsSold)>0&&Object.values(weapons).reduce((n,v)=>n+v,0)<2)return reject(wallet,'minimum-kit');
 const made=reconcileWeaponInstances(before,weapons,wallet.weaponInstances,wallet.weaponInstances.items.filter(i=>i.serial!==serial).map(i=>i.serial));
 if(!made.ok)return reject(wallet,made.reason);
 return {accepted:true,reason:null,refund:row.refund,label:row.label,order:row.order===true,record:{...(row.order?wallet:putOnResale(wallet,id,wallet.weaponInstances.items.find(i=>i.serial===serial),row.refund)),brokerTies:tiesAfterTrade(wallet,id,settledOf(wallet),{delivered:row.order===true}),balance:wallet.balance+row.refund,equipmentUnits:{...wallet.equipmentUnits,weapons},weaponInstances:made.ledger}};
}
// Phones, cards and watches go to whoever knows what they are worth.
export function sellFind(wallet,id,find,expected){
 if(wallet.issued>wallet.settled)return reject(wallet,'deployed');
 if(!brokerHere(wallet,id))return reject(wallet,'elsewhere');
 if(!brokerKnown(wallet,id))return reject(wallet,'unknown-broker');
 const row=findRows(wallet,brokerById(id)).find(r=>r.id===find);if(!row)return reject(wallet,'refused');if(row.refund!==expected)return reject(wallet,'stale');
 return {accepted:true,reason:null,refund:row.refund,label:row.label,record:{...wallet,balance:wallet.balance+row.refund,valuables:takeValuable(wallet.valuables,find)}};
}
// Recovered knives are low-value scrap; a blade assigned to the crew is never for sale.
export function bladeSaleRows(wallet,id){
 const broker=brokerById(id);if(!broker?.known(wallet)||wallet.issued>wallet.settled)return [];
 return normalizeBlades(wallet.blades).items.filter(item=>item.seat===null&&broker.blades?.includes(item.kind)).map(item=>({id:item.id,kind:item.kind,label:bladeDefinition(item.kind).name,refund:item.kind==='navaja'?5:10}));
}
export function sellBlade(wallet,id,blade,expected){
 if(!brokerHere(wallet,id))return reject(wallet,'elsewhere');
 const row=bladeSaleRows(wallet,id).find(item=>item.id===blade);if(!row)return reject(wallet,'refused');
 if(row.refund!==expected)return reject(wallet,'stale');
 const stock=normalizeBlades(wallet.blades);
 return {accepted:true,reason:null,refund:row.refund,label:row.label,record:{...wallet,balance:wallet.balance+row.refund,blades:{...stock,items:stock.items.filter(item=>item.id!==blade)}}};
}
// The contact somebody has just introduced, for the debrief.
export const newBrokers=(before,after)=>BROKERS.filter(b=>!b.known(before)&&b.known(after));
