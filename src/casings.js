// Spent cases remain where a squad member fired. Each cleanup action consumes
// most of one operative's turn; a previous save without evidence is conservative.
export const CASING_CLEANUP_AP=4,CASINGS_PER_ACTION=3,CASING_REACH=1.1;
export function recordCasing(state,agent){
 const cases=state.casings??(state.casings=[]),slot=agent.loadout.slots?.[agent.loadout.activeSlot],loot=slot?.lootWeapon;
 cases.push({id:state.shotCount,agent:agent.name,slot:agent.loadout.activeSlot,model:slot?.weapon??null,...(loot?{loot:true,appearanceSeed:loot.appearanceSeed??null}:{}),round:state.turn?.round??0,x:agent.x,y:agent.y,collected:false});
}
export function casingCleanupPlan(state,agent,x=agent?.x,y=agent?.y,visible=()=>true){
 const nearby=(state.casings??[]).filter(c=>!c.collected&&Math.hypot(c.x-x,c.y-y)<=CASING_REACH&&Math.hypot(c.x-agent.x,c.y-agent.y)<=CASING_REACH&&visible(c));
 const ready=c=>!state.turn||!Number.isSafeInteger(c.round)||c.round<state.turn.round;
 const available=nearby.filter(ready).slice(0,CASINGS_PER_ACTION),pending=nearby.filter(c=>!ready(c)).length;
 return {ap:CASING_CLEANUP_AP,count:available.length,pending,ids:available.map(c=>c.id)};
}
export function cleanedWeaponSlots(state,usage){
 const cases=state.casings??[],result={};
 for(const [name,slots] of Object.entries(usage))for(const [slot,n] of Object.entries(slots)){
  const matching=cases.filter(c=>!c.loot&&c.agent===name&&c.slot===slot);
  if(n>0&&matching.length===n&&matching.every(c=>c.collected))(result[name]??=[]).push(slot);
 }
 return result;
}

export function casingEvidence(state){
 const groups=new Map();
 for(const c of state.casings??[]){
  const key=c.loot?'loot:'+c.model+':'+c.appearanceSeed:c.agent+':'+c.slot;
  const row=groups.get(key)??{agent:c.agent,slot:c.slot,model:c.model??null,...(c.loot?{loot:true,appearanceSeed:c.appearanceSeed}:{}),fired:0,left:0};
  row.fired++;if(!c.collected)row.left++;groups.set(key,row);
 }
 return [...groups.values()];
}
