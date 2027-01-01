import {IDLE_DIRECTIONS,idleDirection} from './directionalIdle.js';

// Eight headings, each with alert, four gait phases, sniff, bite and resting.
export const DOG_CELL=192;
export const DOG_ART_SIZE=52;
export function dogMotionFrame(angle,stride,{moving=false,chasing=false,sniffing=false,attacking=false,down=false,reduced=false}={}){
 const row=IDLE_DIRECTIONS.indexOf(idleDirection(angle));
 let col=0;
 if(down)col=7;
 else if(attacking)col=6;
 else if(moving){const cycle=chasing?1.1:.7;col=reduced?1:1+Math.floor((Number.isFinite(stride)&&stride>0?stride:0)%cycle/cycle*4);}
 else if(sniffing)col=5;
 return row*8+col;
}
