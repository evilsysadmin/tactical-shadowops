// Fixed security systems: sweeping motion sensors, the terminals that control
// them, computers holding patrol data and electronic door locks. Pure helpers; sim.js owns state changes.
import {techFactor} from './skills.js';
import {BLACK_ENVELOPE} from './levels.js';

// Black Envelope: both entrances to the east wing are watched; the security
// terminal sits in Logística, a detour from the direct route (maps/black-envelope.json).
export const BLACK_ENVELOPE_SECURITY=BLACK_ENVELOPE.security;
export const HACK_REACH=1.25,HACK_SECONDS=2.4,HACK_AP_BASE=3,SENSOR_GUARD_RADIUS=9;
export const HACK_XP=10;
// Fictional mission-issued consumable; time is measured in tactical rounds.
export const CAMERA_JAM=Object.freeze({perOperative:1,range:4,ap:2,rounds:3});
export const HACK_LABELS=Object.freeze({sensor:'cámara',terminal:'terminal',computer:'ordenador',lock:'cerradura',alarm:'panel de alarma',breaker:'cuadro eléctrico',charge:'carga'});
// General alarm: guards converge and patrol faster; detection builds faster.
export const LOCKDOWN=Object.freeze({search:8,patrolSpeed:1.45,detection:1.25});

export function makeSecurity(def){
 return {
  sensors:(def?.sensors||[]).map(s=>({...s,active:true,alerted:false})),
  terminals:(def?.terminals||[]).map(t=>({...t,links:[...t.links],hacked:false})),
  computers:(def?.computers||[]).map(c=>({...c,hacked:false})),
  alarms:(def?.alarms||[]).map(p=>({...p,hacked:false})),
  // Breakers power the lamps of their floor zones; hacked = lights out.
  breakers:(def?.breakers||[]).map(b=>({...b,zones:[...b.zones],hacked:false})),
  locks:(def?.locks||[]).map(([x,y])=>({x,y})),
  patrolsRevealed:false
 };
}
// Deterministic sweep driven by mission time, identical in preview and play.
export const sensorAngle=(s,time)=>s.angle+s.sweep*Math.sin((time/s.period)*2*Math.PI+(s.phase||0));
function sensorContains(s,a,time,sight,range){
 if(!s.active||s.jamRounds>0)return false;
 const dx=a.x-s.x,dy=a.y-s.y,d=Math.hypot(dx,dy);
 if(d>range)return false;
 const ang=Math.atan2(dy,dx)-sensorAngle(s,time);
 return Math.abs(Math.atan2(Math.sin(ang),Math.cos(ang)))<=s.arc&&sight(s,a);
}
// Bodies are stationary visual evidence, not live crouching targets.
export function sensorSees(s,a,time,sight){
 return a.hp>0&&sensorContains(s,a,time,sight,s.range*(a.crouch?.7:1));
}
export function sensorSeesBody(s,body,time,sight){
 return body.hp===0&&!body.stashed&&!body.discovered&&sensorContains(s,body,time,sight,s.range);
}
// 3 AP at baseline Inteligencia, one less per 15 points, never below 1.
export const hackAp=skills=>Math.max(1,HACK_AP_BASE-Math.floor(Math.max(0,(skills?.intelligence??50)-50)/15));
export const hackSeconds=skills=>HACK_SECONDS/techFactor(skills);
