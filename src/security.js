// Fixed security systems: sweeping motion sensors, the terminals that control
// them, computers holding patrol data and electronic door locks. Pure helpers; sim.js owns state changes.
import {techFactor} from './skills.js';

// Black Envelope: both entrances to the east wing are watched; the security
// terminal sits in Logística, a detour from the direct route.
export const BLACK_ENVELOPE_SECURITY=Object.freeze({
 sensors:[
  {id:'sensor-north',x:11.15,y:4.5,angle:0,sweep:.6,period:6,range:3.6,arc:.42},
  {id:'sensor-south',x:11.15,y:8.5,angle:0,sweep:.6,period:6,range:3.6,arc:.42,phase:Math.PI}
 ],
 terminals:[{id:'terminal-logistics',x:9.4,y:7.5,room:'Logística',links:['sensor-north','sensor-south']}],
 computers:[{id:'computer-archive',x:16.6,y:9.4,room:'Archivo'}],
 alarms:[{id:'alarm-access',x:9.4,y:1.5,room:'Acceso'}]
});
export const HACK_REACH=1.25,HACK_SECONDS=2.4,HACK_AP_BASE=3,SENSOR_GUARD_RADIUS=9;
export const HACK_XP=10;
export const HACK_LABELS=Object.freeze({terminal:'terminal',computer:'ordenador',lock:'cerradura',alarm:'panel de alarma'});
// General alarm: guards converge and patrol faster; detection builds faster.
export const LOCKDOWN=Object.freeze({search:8,patrolSpeed:1.45,detection:1.25});

export function makeSecurity(def){
 return {
  sensors:(def?.sensors||[]).map(s=>({...s,active:true,alerted:false})),
  terminals:(def?.terminals||[]).map(t=>({...t,links:[...t.links],hacked:false})),
  computers:(def?.computers||[]).map(c=>({...c,hacked:false})),
  alarms:(def?.alarms||[]).map(p=>({...p,hacked:false})),
  locks:(def?.locks||[]).map(([x,y])=>({x,y})),
  patrolsRevealed:false
 };
}
// Deterministic sweep driven by mission time, identical in preview and play.
export const sensorAngle=(s,time)=>s.angle+s.sweep*Math.sin((time/s.period)*2*Math.PI+(s.phase||0));
export function sensorSees(s,a,time,sight){
 if(!s.active||a.hp<=0)return false;
 const range=s.range*(a.crouch?.7:1),dx=a.x-s.x,dy=a.y-s.y,d=Math.hypot(dx,dy);
 if(d>range)return false;
 const ang=Math.atan2(dy,dx)-sensorAngle(s,time);
 return Math.abs(Math.atan2(Math.sin(ang),Math.cos(ang)))<=s.arc&&sight(s,a);
}
// 3 AP at baseline Inteligencia, one less per 15 points, never below 1.
export const hackAp=skills=>Math.max(1,HACK_AP_BASE-Math.floor(Math.max(0,(skills?.intelligence??50)-50)/15));
export const hackSeconds=skills=>HACK_SECONDS/techFactor(skills);
