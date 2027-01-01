import {IDLE_DIRECTIONS,idleDirection} from './directionalIdle.js';
import {STANCES,motionCell,fireColumn,motionFrames} from './crewMotion.js';
import {RIVAL_HANDS} from './rivalHands.js';
import {RIVAL_FIRE_HANDS} from './rivalFireHands.js';
export const RIVAL_FIRE_SHEET='_fire';
export const RIVAL_FIRE_KEYS=Object.freeze(Object.keys(RIVAL_FIRE_HANDS));
export const rivalFireFrames=(w,h)=>w===1280&&h===1280?motionFrames(w,h):null;
// Rivals in motion: they stroll on patrol, run once roused, and aim, fire,
// stagger and get down like the squad does. One sheet per person: twelve rows
// of sixteen cells, eight headings each of walk, run and stances.
export const RIVAL_SHEET='_motion';
const KINDS=['walk','run','stance'],CELL=192;
// Tiles covered by one whole cycle, two steps.
export const RIVAL_CYCLE=Object.freeze({walk:1.2,run:1.6});
export const rivalMotionFrames=(w,h)=>w===16*CELL&&h===12*CELL?KINDS.flatMap((kind,k)=>IDLE_DIRECTIONS.flatMap((dir,row)=>Array.from({length:8},(_,col)=>{
 const n=k*64+row*8+col;return {name:kind+'-'+dir+'-'+col,x:n%16*CELL,y:Math.floor(n/16)*CELL,w:CELL,h:CELL};}))):null;
// People who only work there: eight headings of walk, then eight of run.
export const STAFF_SHEET='_gait';
const STAFF_CELL=160;
export const staffGaitFrames=(w,h)=>w===8*STAFF_CELL&&h===16*STAFF_CELL?['walk','run'].flatMap((kind,k)=>IDLE_DIRECTIONS.flatMap((dir,row)=>Array.from({length:8},(_,col)=>({name:kind+'-'+dir+'-'+col,x:col*STAFF_CELL,y:(k*8+row)*STAFF_CELL,w:STAFF_CELL,h:STAFF_CELL})))):null;
export const staffGaitPose=(texture,angle,{running=false,stride=0}={})=>{const kind=running?'run':'walk';return {texture,frame:kind+'-'+idleDirection(angle)+'-'+phase(kind,stride),rotation:0};};
export const rousedRival=g=>g?.alerted===true||g?.engaged===true||g?.haltWarning===true||g?.mode==='combat'||g?.mode==='suspect';
const phase=(kind,stride)=>Number.isFinite(stride)&&stride>0?Math.floor(stride%RIVAL_CYCLE[kind]/RIVAL_CYCLE[kind]*8)%8:0;
// Standing and roused, the weapon is already up.
// `low` is somebody behind cover: they rise only as far as the shot needs.
export function rivalMotionPose(texture,angle,{moving=false,aiming=false,low=false,running=false,stride=0,armed=false,fireKey=null,fireTexture=null,fx={}}={}){
 const dir=idleDirection(angle);let kind='stance',col;
 if(fireTexture&&RIVAL_FIRE_HANDS[fireKey]&&(fx.shooting||aiming&&armed&&!(fx.hit>.25))){
  const col=fireColumn(fx.reduced?0:fx.shooting?fx.recoil:0,low);
  const at=RIVAL_FIRE_HANDS[fireKey][IDLE_DIRECTIONS.indexOf(dir)][col];
  return {raised:true,texture:fireTexture,frame:dir+'-'+col,rotation:0,hand:{x:at[0]/1000,y:at[1]/1000}};
 }
 if(moving&&!aiming&&!(fx.hit>.25)){kind=running?'run':'walk';col=phase(kind,stride);}
 else col=motionCell({frame:low?(aiming?'crouchaim':'crouch'):aiming?'aim':'idle'},0,fx).col;
 const at=RIVAL_HANDS[kind][IDLE_DIRECTIONS.indexOf(dir)][col];
 return {raised:kind==='stance'&&/aim|fire/.test(STANCES[col]),texture,frame:kind+'-'+dir+'-'+col,rotation:0,hand:{x:at[0]/1000,y:at[1]/1000}};
}
