import {IDLE_DIRECTIONS,idleDirection} from './directionalIdle.js';
// Five frames per heading: a resting stance and four actual walk poses.
// Stride is measured from the real escort displacement, even around corners.
export const RESCUE_CELL=192,RESCUE_COLUMNS=5,RESCUE_CYCLE=1.2;
export function rescueMotionFrame(target,moving=false){
 const direction=idleDirection(target?.angle??Math.PI/2),row=IDLE_DIRECTIONS.indexOf(direction);
 const stride=Number.isFinite(target?.stride)&&target.stride>=0?target.stride:0;
 return row*RESCUE_COLUMNS+(moving?1+Math.floor(stride%RESCUE_CYCLE/RESCUE_CYCLE*4):0);
}
