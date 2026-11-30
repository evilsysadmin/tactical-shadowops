import {readEconomy,initializeEconomyLicenses,buyWeaponLicense,sellWeaponLicense} from './economy.js';
import {weaponPrice,weaponPurchasePlan,weaponSalePlan} from './armoryEconomy.js';
import {captureDeployment,readDeployment} from './deploymentLoadout.js';
import {ARMORY,FIRE_MODES,armoryAssignmentReason,weaponDefinition,STANDARD_WEAPON} from './loadout.js';
const metrics=[['damage','Daño',''],['range','Alcance',' u'],['capacity','Cargador',''],['initialReserve','Reserva','']];
export function armoryComparison(weapon,reference){
 return metrics.map(([key,label,unit])=>({key,label,unit,value:weapon[key],delta:reference?weapon[key]-reference[key]:null,max:Math.max(...ARMORY.map(w=>w[key]))}));
}
function statRows(weapon,reference){
 const list=document.createElement('div');list.className='armory-metrics';
 for(const stat of armoryComparison(weapon,reference)){
  const row=document.createElement('div');row.className='armory-metric';row.dataset.metric=stat.key;
  const label=document.createElement('span');label.textContent=stat.label;
  const meter=document.createElement('meter');meter.min=0;meter.max=stat.max;meter.value=stat.value;meter.setAttribute('aria-label',stat.label);
  const value=document.createElement('span');value.className='armory-value';value.textContent=stat.value+stat.unit;
  const delta=document.createElement('span');delta.className='armory-delta';delta.dataset.direction=stat.delta>0?'up':stat.delta<0?'down':'same';delta.textContent=stat.delta===null||stat.delta===0?'—':(stat.delta>0?'+':'')+Number(stat.delta.toFixed(2));delta.title='Diferencia frente al arma asignada';
  row.append(label,meter,value,delta);list.append(row);
 }
 return list;
}
export function createArmoryView({getSim,getIndex,getStorage,onChange,onWalletChange}){
 const slot=document.getElementById('armory-slot'),list=document.getElementById('armory-list'),status=document.getElementById('armory-status');
 const category=document.getElementById('armory-category'),reset=document.getElementById('armory-reset');let signature='',initialized=false,wallet=null,persisted=false,message='';
 function reload(){const result=initialized?{record:readEconomy(getStorage()),persisted}:initializeEconomyLicenses(getStorage());initialized=result.persisted;persisted=result.persisted;wallet=result.record;signature='';}
 function open(){reload();message='';refresh();}
 function refresh(){
  const sim=getSim(),index=getIndex(),a=sim.state.agents[index];if(!a)return;
  if(!wallet)reload();
  const allowed=sim.canConfigureArmory(),key=slot.value,equipped=a.loadout.slots[key].weapon,choices=captureDeployment(sim),saved=readDeployment(getStorage());
  const stamp=JSON.stringify([index,key,equipped,allowed,category.value,choices,wallet.balance,wallet.ownedWeapons,persisted,message]);if(stamp===signature)return;signature=stamp;
  reset.disabled=!allowed||a.loadout.slots.primary.weapon===STANDARD_WEAPON.id;
  const reference=weaponDefinition(equipped);status.textContent=(allowed?'Selecciona el equipo antes de iniciar la operación.':'Operación iniciada: armería en consulta.')+(reference?' Comparación con '+reference.name+'.':' Ranura sin arma asignada.')+' · Fondos: '+wallet.balance+' CR'+(!persisted?' · Almacenamiento no disponible: compras desactivadas.':'')+(message?' · '+message:'');
  list.replaceChildren();
  for(const w of ARMORY.filter(w=>w.category===category.value)){
   const card=document.createElement('article');card.className='armory-item';card.dataset.equipped=String(equipped===w.id);
   const name=document.createElement('strong');name.textContent=w.name;
   const stats=statRows(w,reference);
   const modes=document.createElement('small');modes.textContent=w.modes.map(id=>FIRE_MODES[id].label+' ('+FIRE_MODES[id].ap+' AP)').join(' · ');
   const owned=wallet.ownedWeapons.includes(w.id),price=weaponPrice(w.id),purchase=weaponPurchasePlan(wallet,w.id);
   const ownership=document.createElement('small');ownership.textContent=owned?'En propiedad':price+' CR · '+(purchase.ok?'Disponible':'Saldo insuficiente');
   const button=document.createElement('button');button.type='button';button.dataset.weapon=w.id;const reason=armoryAssignmentReason(a.loadout,key,w.id);
   button.disabled=!allowed||reason!==null||(!owned&&(!persisted||!purchase.ok));
   button.textContent=({equipped:'Asignada',slot:'Solo principal','one-pistol':'Una pistola por operativo'}[reason]||(owned?'Asignar':'Comprar y asignar · '+price+' CR'));
   button.onclick=()=>{
    const live=getSim(),operative=live.state.agents[getIndex()],targetSlot=slot.value;
    if(!live.canConfigureArmory()||armoryAssignmentReason(operative.loadout,targetSlot,w.id)!==null)return;
    const current=readEconomy(getStorage());
    if(!current.ownedWeapons.includes(w.id)){
     if(!persisted)return;
     const bought=buyWeaponLicense(getStorage(),w.id);wallet=bought.record;
     if(!bought.accepted){message='Compra rechazada: '+(bought.reason==='funds'?'saldo insuficiente':'no registrada');signature='';refresh();return;}
     message='Compra registrada: −'+bought.price+' CR';onWalletChange();
    }else wallet=current;
    if(live.armoryEquip(getIndex(),targetSlot,w.id))onChange();
    signature='';refresh();
   };
   card.append(name,stats,modes,ownership,button);
   if(owned&&price>0){
    const sale=weaponSalePlan(wallet,w.id,choices,saved),sell=document.createElement('button');sell.type='button';sell.dataset.sellWeapon=w.id;
    sell.textContent='Vender · +'+sale.refund+' CR';sell.disabled=!allowed||!persisted||!sale.ok;
    if(sale.reason==='equipped')sell.title='Desasigna el modelo de ambos operativos antes de venderlo';
    sell.onclick=()=>{
     if(!getSim().canConfigureArmory()||!persisted)return;
     const result=sellWeaponLicense(getStorage(),w.id,captureDeployment(getSim()));wallet=result.record;
     message=result.accepted?'Venta registrada: +'+result.refund+' CR':'Venta rechazada: '+(result.reason==='equipped'?'arma asignada':'no registrada');
     if(result.accepted)onWalletChange();signature='';refresh();
    };card.append(sell);
   }
   list.append(card);
  }
 }
 reset.onclick=()=>{if(getSim().armoryEquip(getIndex(),'primary',STANDARD_WEAPON.id)){signature='';refresh();onChange();}};
 slot.addEventListener('change',refresh);category.addEventListener('change',refresh);return {refresh,open};
}
