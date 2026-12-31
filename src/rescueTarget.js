// Rescue targets deliberately live outside the operative roster.
// The first slice is an opt-in simulation foundation, not a public mission.
export const RESCUE_REACH=1.5;
export const RESCUE_GAP=.65;
export function createRescueTarget(config){
 if(!config||typeof config.id!=='string'||!config.id||typeof config.name!=='string'||!config.name||
    !Number.isFinite(config.x)||!Number.isFinite(config.y))throw Error('Invalid rescue target');
 return {id:config.id,name:config.name,x:config.x,y:config.y,leader:null,released:false,hp:100,maxHp:100,angle:Math.PI/2,stride:0};
}
export function rescueLeaderAvailable(agent){
 return !!agent&&agent.hp>0&&!agent.downed&&agent.hidden==null&&agent.carriedBy==null;
}
export function rescueEscortPlan(target,agents,index,{ready,visible,reach=RESCUE_REACH,ap=1}){
 if(!target)return {ok:false,reason:'none'};
 if(target.hp<=0)return {ok:false,reason:'dead'};
 const leader=agents[index];
 if(!ready||!rescueLeaderAvailable(leader))return {ok:false,reason:'inactive'};
 if(target.leader===index)return {ok:false,reason:'already-escorting'};
 if(Math.hypot(target.x-leader.x,target.y-leader.y)>reach||!visible(target,leader))return {ok:false,reason:'out-of-reach'};
 if(leader.ap<ap)return {ok:false,reason:'budget'};
 return {ok:true,ap};
}
export function followRescueTarget(target,agents,step,clearTravel,findPath){
 if(!target?.released||target.leader===null||target.hp<=0)return;
 const leader=agents[target.leader];
 if(!rescueLeaderAvailable(leader)){target.leader=null;return;}
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const direct=clearTravel(target,leader);
 if(direct&&distance(target,leader)<=RESCUE_GAP)return;
 const route=direct?[leader]:findPath?.(target,leader);
 if(!route?.length)return;
 let budget=Math.max(0,step);
 for(let i=0;i<route.length&&budget>0;i++){
  const waypoint=route[i],d=distance(target,waypoint);
  const gap=i===route.length-1?RESCUE_GAP:0;
  const travel=Math.min(budget,Math.max(0,d-gap));
  if(!travel||!d)continue;
  const next={x:target.x+(waypoint.x-target.x)/d*travel,y:target.y+(waypoint.y-target.y)/d*travel};
  if(!clearTravel(target,next))return;
  target.angle=Math.atan2(next.y-target.y,next.x-target.x);target.stride=(target.stride??0)+travel;
  target.x=next.x;target.y=next.y;budget-=travel;
  if(travel<d)break;
 }
}
export function rescueAtExit(target,agents,exit){
 return !target||target.hp>0&&target.released===true&&target.leader!==null&&
  rescueLeaderAvailable(agents[target.leader])&&Math.hypot(target.x-exit.x,target.y-exit.y)<1.6;
}
export function validRescueSnapshot(target,expected,agents){
 if(!expected)return target==null;
 return !!target&&target.id===expected.id&&target.name===expected.name&&Number.isFinite(target.x)&&Number.isFinite(target.y)&&
  target.maxHp===100&&Number.isFinite(target.hp)&&target.hp>=0&&target.hp<=100&&(target.hp>0||target.leader===null)&&
  (target.angle===undefined||Number.isFinite(target.angle))&&(target.stride===undefined||Number.isFinite(target.stride)&&target.stride>=0)&&
  typeof target.released==='boolean'&&(target.leader===null||target.released&&Number.isInteger(target.leader)&&target.leader>=0&&target.leader<agents.length);
}

// Injury slows both the target and its escort. The civilian is not a
// roster operative and never receives career or equipment statistics.
export function rescueSpeedFactor(target){
 if(!target||target.hp>=70)return 1;
 return target.hp>=35?.75:target.hp>0?.5:0;
}
export function rescueTreatmentPlan(target,agents,index,{ready,visible,ap,healing}){
 const a=agents[index];
 if(!target||!target.released||target.hp<=0)return {ok:false,reason:'none'};
 if(!ready||!rescueLeaderAvailable(a))return {ok:false,reason:'inactive'};
 if(target.hp>=target.maxHp)return {ok:false,reason:'healthy'};
 if(Math.hypot(target.x-a.x,target.y-a.y)>RESCUE_REACH||!visible(target,a))return {ok:false,reason:'out-of-reach'};
 if(!(a.loadout?.medkits>0))return {ok:false,reason:'empty'};
 if(a.ap<ap)return {ok:false,reason:'budget'};
 return {ok:true,ap,healing:Math.min(target.maxHp-target.hp,healing)};
}
