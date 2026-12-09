import {contextObjectAt} from './contextObject.js';
import {contextDeviceOrder} from './contextDeviceOrder.js';
import {contextVentOrder} from './contextVentOrder.js';

export function contextAffordance(sim,x,y){
 const target=contextObjectAt(sim,x,y);
 if(!target)return null;
 const agent=sim.selection()[0],index=sim.state.agents.indexOf(agent);
 // Use the same validated contextual commands as the radial, including cameras.
 const primary=index>=0?(target.kind==='vent'?contextVentOrder(sim,index,target.x,target.y):contextDeviceOrder(sim,index,target.x,target.y)):null;
 const command=[primary,primary?.jam,primary?.attack].find(action=>action?.ok);
 return {...target,command:command?.label??null,color:command?0x89e5d6:0xa2b4b9};
}
export function drawContextAffordance(gfx,target,scale){
 const x=target.x*scale,y=target.y*scale,r=14,arm=5;
 gfx.lineStyle(1.5,target.color,.85);
 for(const dx of [-1,1])for(const dy of [-1,1]){
  gfx.lineBetween(x+dx*r,y+dy*r,x+dx*(r-arm),y+dy*r);
  gfx.lineBetween(x+dx*r,y+dy*r,x+dx*r,y+dy*(r-arm));
 }
}
