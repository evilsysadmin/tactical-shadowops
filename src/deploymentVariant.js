// Per-deployment variation over an authored level. The grid, objective, exit
// and security topology stay canonical (briefs and recon remain truthful); what
// changes run to run is the lived-in detail: patrol direction, light mood,
// interior clutter and reinforcement order. Seed 0 is the identity so the
// canonical map and every existing fixture are untouched.
const rng=seed=>{let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
export function varyLevel(level,seed){
 if(!Number.isSafeInteger(seed)||seed<=0)return level;
 const r=rng(seed);
 const patrols=(level.patrols||[]).map(loop=>{
  if(loop.length<3||r()<.5)return loop.map(p=>[...p]);
  // Same start tile, opposite walking direction: the room reads differently.
  return [loop[0],...loop.slice(1).reverse()].map(p=>[...p]);
 });
 const lights=(level.lights||[]).map(l=>({...l,strength:Math.round(l.strength*(0.8+0.4*r())*100)/100,radius:Math.round(l.radius*(0.9+0.2*r())*10)/10}));
 const interior=level.interior?{
  ...level.interior,
  details:(level.interior.details||[]).filter(()=>r()>0.22),
  markings:(level.interior.markings||[]).filter(()=>r()>0.3)
 }:level.interior;
 const operations=level.operations?{
  ...level.operations,
  reinforcements:r()<.5?(level.operations.reinforcements||[]).slice().reverse():(level.operations.reinforcements||[])
 }:level.operations;
 return {...level,patrols,lights,interior,operations};
}
