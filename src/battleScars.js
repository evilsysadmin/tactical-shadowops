// What a fight leaves on the place: holes where rounds ended, drops behind
// whoever was hit, and brass scattered where it fell. Looks only: the rounds,
// the wounds and the cases that can be picked up are decided elsewhere.
export const SCARS_MAX=90,WALL_LIFT=.3;
const part=(seed,n)=>{const v=Math.sin(seed*91.7+n*233.3)*24634.6345;return v-Math.floor(v);};
export function scarsOf(shots,isWall=()=>false){
 return (shots??[]).filter(s=>s&&!s.blow&&s.from&&s.to).flatMap(s=>{
  const dx=s.to.x-s.from.x,dy=s.to.y-s.from.y,d=Math.hypot(dx,dy)||1,seed=Number(s.id)||0;
  if(s.impact==='surface'){
   // A wall seen from the south stands up: the hole is on its front, not at its foot.
   const up=dy<0&&isWall(s.to.x,s.to.y-.08)?WALL_LIFT+.12*(part(seed,1)-.5):0;
   return [{kind:'hole',x:s.to.x+(part(seed,2)-.5)*.1,y:s.to.y-up,r:1.1+part(seed,3)*.8}];
  }
  if(!(s.actualDamage>0))return [];
  return Array.from({length:s.actualDamage>=40?5:3},(_,n)=>{const far=.18+part(seed,n+4)*.5,side=(part(seed,n+9)-.5)*.5;return {kind:'drop',x:s.to.x+dx/d*far-dy/d*side,y:s.to.y+.16+dy/d*far*.7+dx/d*side*.7,r:.9+part(seed,n+14)*1.7};});
 });
}
export const keepScars=(list,fresh)=>[...list,...fresh].slice(-SCARS_MAX);
// Brass jumps to the right of the gun and never lands twice in one place.
export function casingSpot(c){const n=Number(c?.id)||0,a=part(n,1)*Math.PI*2,far=.1+part(n,2)*.26;return {x:c.x+.08+Math.cos(a)*far,y:c.y+.22+Math.sin(a)*far*.6,turn:part(n,3)*Math.PI};}
