import {identificationQuote} from './equipmentIdentification.js';
import {maintenanceQuote,repairShop} from './equipmentMaintenance.js';
import {WEAPON_UPGRADES,upgradeQuote} from './weaponUpgrades.js';
import {weaponTrait} from './weaponTraits.js';
import {weaponDefinition} from './loadout.js';
import {caliberConversionQuote} from './weaponCaliberConversion.js';
import {isWeaponIdentified} from './weaponInstances.js';

// One list of services per exact serial, shared by the inspection card and the
// rack context menu so both always quote the same price and the same refusal.
const REASONS={deployed:'Reservado en una operación',funds:'Fondos insuficientes',assigned:'Retira de la escuadra las armas de este modelo antes de convertir',special:'Este ejemplar especial no admite conversión',parts:'Piezas modificadas: compatibilidad sin confirmar',full:'Máximo dos modificaciones por arma'};
const SALE_REASONS={equipped:'Asignada a la escuadra: libérala en el briefing','minimum-kit':'Conserva al menos un arma por operativo','rare-unit':'Ejemplar reservado: NEXO no lo recompra'};
const CONVERTIBLE=['sidearm','beretta-92fs-22','glock17','glock17-22'];
function service(id,label,key,serial,quote,hint,done,run){
 return {id,label,key,serial,cost:quote.cost??null,enabled:Boolean(quote.ok&&run),reason:quote.ok?null:REASONS[quote.reason]??'No disponible ahora',hint,done,run};
}
export function weaponServiceActions(unit,wallet,options={}){
 const {serial}=unit;
 const analysis=isWeaponIdentified(unit)?null:identificationQuote(wallet,serial);
 if(analysis)return {identify:service('identify','Identificar en NEXO','identifySerial',serial,analysis,'Identificar sin modificar la conservación','analizada',options.identify&&(()=>options.identify(serial,analysis.cost))),maintain:null,convert:null,upgrades:[]};
 // Prices depend on who does it, so the button only opens the choice of bench.
 const benches=(options.repairShops??['crew','nexo']).filter(shop=>unit.condition<(repairShop(shop)?.cap??0)).map(shop=>maintenanceQuote(wallet,serial,{shop})),bench=benches.find(q=>q.reason!=='cap');
 const maintain=options.maintain&&bench?service('maintain','Reparar #'+serial,'maintainSerial',serial,{ok:bench.ok||bench.reason==='funds',reason:bench.reason,cost:null},'Elegir quién la repara y hasta dónde','',()=>options.maintain(serial,unit.condition)):null;
 const traits=unit.traits??[],upgrades=[];
 if(options.upgrade)for(const job of WEAPON_UPGRADES){
  const quote=upgradeQuote(wallet,serial,job.id);
  if(['done','not-iron'].includes(quote.reason)||(job.result===null&&!traits.some(t=>weaponTrait(t)?.part===job.part)))continue;
  const label=job.id==='action-fit'?(['smgs','rifles'].includes(weaponDefinition(unit.model)?.category)?'Ajustar cerrojo':'Ajustar corredera'):job.label;
  upgrades.push({...service(job.id,label,'upgradeSerial',serial,quote,job.result?weaponTrait(job.result).effect:'Quita el cargador flojo','lista: trabajo de taller terminado',()=>options.upgrade(serial,job.id,traits)),job:job.id});
 }
 const convert=options.convertCaliber&&CONVERTIBLE.includes(unit.model)?service('convert',['sidearm','glock17'].includes(unit.model)?'Convertir a .22 LR':'Restaurar a 9 × 19 mm','convertCaliberSerial',serial,caliberConversionQuote(wallet,serial,options.caliberChoices??[]),'Taller NEXO · conversión compatible con este modelo','convertida',()=>options.convertCaliber(serial,unit.model)):null;
 return {identify:null,maintain,convert,upgrades};
}
// The offer depends on condition, so an unanalysed unit is never quoted here.
export function weaponSaleAction(unit,plan,sell){
 if(!isWeaponIdentified(unit))return {enabled:false,refund:null,reason:'Analízala primero para conocer la oferta'};
 if(!plan?.ok||!sell)return {enabled:false,refund:null,reason:SALE_REASONS[plan?.reason]??'NEXO no la recompra ahora'};
 return {enabled:true,refund:plan.refund,reason:null,run:()=>sell(unit.serial,plan.refund)};
}
