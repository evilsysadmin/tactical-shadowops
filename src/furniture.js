import {BLACK_ENVELOPE} from './levels.js';
// World-space footprints shared by collision geometry and interior art.
// Coordinates x/y below identify the original tile; width/height are actual extents.
// Black Envelope's pieces live in maps/black-envelope.json.
export const FURNITURE=BLACK_ENVELOPE.furniture;
export function furnitureBounds(p){
 if(!Number.isFinite(p.w)||!Number.isFinite(p.h)||p.w<=0||p.h<=0||p.w>1||p.h>1)throw new RangeError('Invalid furniture footprint');
 return {x:p.x+(1-p.w)/2,y:p.y+(1-p.h)/2,w:p.w,h:p.h,kind:'furniture',frame:p.frame};
}
