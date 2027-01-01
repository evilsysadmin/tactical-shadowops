import assert from 'node:assert/strict';
// Sample the actual rendered camera state over multiple browser frames.
// No private simulation state, test hooks or input bypasses.
export const MIN_FRAMES=3;
export async function sampleCombatCamera(page,durationMs=450){
 return page.evaluate(({duration,MIN})=>new Promise(resolve=>{
  const samples=[],start=performance.now();
  function frame(now){
   const d=document.querySelector('#game').dataset;
   const [x,y]=d.cameraCenter.split(',').map(Number);
   samples.push({x,y,zoom:Number(d.cameraZoom),moving:d.combatCameraMoving==='true',shade:d.combatShade==='true'});
   // One slow frame (a sprite sheet on its way to the screen) must not end the
   // sample short: keep looking until there is something to compare.
   if(now-start>=duration&&samples.length>=MIN||now-start>=10000)resolve(samples);else requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
 }),{duration:durationMs,MIN:MIN_FRAMES});
}
export function assertStableCombatCamera(samples,{focused}){
 assert.ok(samples.length>=MIN_FRAMES,'camera evidence needs multiple rendered frames');
 const first=samples[0];
 for(const s of samples){
  assert.ok([s.x,s.y,s.zoom].every(Number.isFinite),'camera coordinates must be finite');
  assert.ok(s.zoom>=1&&s.zoom<=2.5,'camera stays within its zoom limits');
  assert.equal(s.moving,false,'settled camera must not repeatedly animate');
  assert.equal(s.shade,focused,'shade follows automatic focus, never manual overview');
  assert.ok(focused?s.zoom>1:s.zoom===1,'expected camera zoom mode');
  assert.ok(Math.abs(s.x-first.x)<=.02&&Math.abs(s.y-first.y)<=.02&&Math.abs(s.zoom-first.zoom)<=1e-6,'stationary player-turn view must not drift');
 }
}
