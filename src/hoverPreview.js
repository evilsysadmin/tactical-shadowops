// Latest-pointer coalescing: never discard the final hover event.
// No work when idle, and no sampling of other destinations.
export function makeHoverQueue(interval=60){
 let pending=null,last=-Infinity;
 return {
  push(point){pending=point;},
  clear(){pending=null;last=-Infinity;},
  flush(now,render){
   if(!pending||now-last<interval)return false;
   const point=pending;pending=null;last=now;render(point);return true;
  }
 };
}
