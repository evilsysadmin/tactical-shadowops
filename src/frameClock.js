// Decouple simulated time from Phaser's smoothed/clamped render delta.
// Bounded catch-up prevents a slow frame from slowing every enemy phase,
// while a hidden tab or a long stall never triggers an unbounded time jump.
export function makeFrameClock(){
 let previous=null;
 return {
  reset(now){previous=Number.isFinite(now)?now:null;},
  advance(now,tick,hidden=false){
   if(!Number.isFinite(now))return 0;
   const elapsed=previous===null?0:Math.max(0,Math.min(.5,(now-previous)/1000));
   previous=now;
   if(hidden)return 0;
   let remaining=elapsed;
   while(remaining>1e-9){const dt=Math.min(.1,remaining);tick(dt);remaining-=dt;}
   return elapsed;
  }
 };
}
