import {ARMORY,FIRE_MODES,fitsWeaponSlot} from './loadout.js';
export function createArmoryView({getSim,getIndex,onChange}){
 const slot=document.getElementById('armory-slot'),list=document.getElementById('armory-list'),status=document.getElementById('armory-status');
 const category=document.getElementById('armory-category');let signature='';
 function refresh(){
  const sim=getSim(),index=getIndex(),a=sim.state.agents[index];if(!a)return;
  const allowed=sim.canConfigureArmory(),key=slot.value,equipped=a.loadout.slots[key].weapon;
  const stamp=[index,key,equipped,allowed,category.value].join('|');if(stamp===signature)return;signature=stamp;
  status.textContent=allowed?'Selecciona el equipo antes de iniciar la operación.':'Operación iniciada: armería en consulta.';
  list.replaceChildren();
  for(const w of ARMORY.filter(w=>w.category===category.value)){
   const card=document.createElement('article');card.className='armory-item';card.dataset.equipped=String(equipped===w.id);
   const name=document.createElement('strong');name.textContent=w.name;
   const stats=document.createElement('small');stats.textContent='Daño '+w.damage+' · Alcance '+w.range+' u · Cargador '+w.capacity+' · Reserva '+w.initialReserve;
   const modes=document.createElement('small');modes.textContent=w.modes.map(id=>FIRE_MODES[id].label+' ('+FIRE_MODES[id].ap+' AP)').join(' · ');
   const button=document.createElement('button');button.type='button';button.dataset.weapon=w.id;const fits=fitsWeaponSlot(w,key);button.disabled=!allowed||equipped===w.id||!fits;button.textContent=equipped===w.id?'Asignada':!fits?'Solo principal':'Asignar';
   button.onclick=()=>{if(getSim().armoryEquip(getIndex(),slot.value,w.id)){signature='';refresh();onChange();}};card.append(name,stats,modes,button);list.append(card);
  }
 }
 slot.addEventListener('change',refresh);category.addEventListener('change',refresh);return {refresh};
}
