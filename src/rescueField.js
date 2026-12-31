import {squadObservesGuard} from './guardKnowledge.js';
// Do not reveal a captive through walls or smoke. Once released, their
// current position is shared with the squad only while actually observed.
export function visibleRescue(sim){
 const target=sim.state.rescue;
 return target&&squadObservesGuard(sim,target)?target:null;
}
export function rescueAtPoint(sim,x,y){
 const target=visibleRescue(sim);
 return target&&Math.hypot(target.x-x,target.y-y)<.45?target:null;
}
const reasons={none:'No disponible',dead:'Fallecido',inactive:'Espera tu turno',healthy:'Salud completa','out-of-reach':'Acércate al civil','already-escorting':'Ya bajo tu escolta',budget:'AP insuficientes',empty:'Sin botiquín'};
export function rescueFieldOrders(sim,index,x,y){
 const target=rescueAtPoint(sim,x,y);
 if(!target||target.hp<=0)return [];
 const escort=sim.previewRescue(index),treatment=sim.previewRescueTreatment(index);
 const detail=(plan,extra)=>[extra,plan.ap?plan.ap+' AP':'',!plan.ok?reasons[plan.reason]||'No disponible':''].filter(Boolean).join(' · ');
 return [
  {id:'rescue-escort',label:!target.released?'Liberar y escoltar':target.leader===index?'Escolta activa':'Asumir escolta',detail:detail(escort,target.name),ok:escort.ok,run:()=>sim.escortRescue(index)},
  {id:'rescue-treatment',label:'Tratar heridas',detail:detail(treatment,target.hp+'/'+target.maxHp+' HP'+(treatment.ok?' · +'+treatment.healing+' HP · 1 botiquín':'')),ok:treatment.ok,run:()=>sim.treatRescue(index)}
 ];
}
export function drawRescueTarget(gfx,target,scale,{figure=false}={}){
 const x=target.x*scale,y=target.y*scale,alive=target.hp>0,color=!alive?0x8c8580:target.released?0xe8c98a:0xc2a06b;
 if(!figure){gfx.fillStyle(0x10171c,.65);gfx.fillEllipse(x+2,y+5,28,21);}
 if(!alive){if(!figure){gfx.lineStyle(5,color,.85);gfx.lineBetween(x-10,y-4,x+10,y+4);}return;}
 // Neutral civilian silhouette, deliberately distinct from armed operatives.
 if(!figure){gfx.fillStyle(0x6a6457);gfx.fillRoundedRect(x-9,y-7,18,23,5);
 gfx.lineStyle(5,0x514c45);gfx.lineBetween(x-5,y+9,x-7,y+16);gfx.lineBetween(x+5,y+9,x+7,y+16);
 gfx.fillStyle(0x9b866f);gfx.fillCircle(x,y-8,6);
 gfx.lineStyle(5,color);gfx.lineBetween(x-8,y-2,x-11,y+6);gfx.lineBetween(x+8,y-2,x+11,y+6);}
 gfx.lineStyle(1.5,color,.95);gfx.strokeCircle(x,y,20);
 gfx.fillStyle(0x172025);gfx.fillRect(x-16,y+23,32,4);
 gfx.fillStyle(target.hp>=70?0x83c5a6:target.hp>=35?0xe5b86b:0xe37c6c);gfx.fillRect(x-16,y+23,32*target.hp/target.maxHp,4);
 if(!target.released){gfx.fillStyle(color);gfx.fillRect(x-3,y-28,6,6);}
}
