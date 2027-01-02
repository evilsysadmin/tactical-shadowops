// A turn-based field spends most of its life waiting for an order. While
// nothing moves, the same picture is painted fewer times a second: the screen
// looks the same and the laptop runs cooler. Any input wakes it at once.
export const FULL_FPS=60,CALM_FPS=24,WEATHER_FPS=30,AWAKE_MS=900;
export function makePacer(){
 let drawn=null,owed=0,awake=-Infinity;
 return {
  wake(now){awake=Math.max(awake,now);},
  // Returns the milliseconds this frame stands for, or null to skip it.
  step(now,delta,{calm=false,weather=false}={}){
   owed+=Number.isFinite(delta)&&delta>0?delta:0;
   const fps=!calm||now-awake<AWAKE_MS?FULL_FPS:weather?WEATHER_FPS:CALM_FPS;
   // A little early beats a whole screen refresh late.
   if(drawn!==null&&now>=drawn&&now-drawn<1000/fps-4)return null;
   drawn=now;const all=owed;owed=0;return all;
  }
 };
}
// Phaser reads game.step when it starts, a moment after the game is made.
export function paceGame(game,pacer,mood){
 const step=game.step.bind(game);
 game.step=(time,delta)=>{const ms=pacer.step(time,delta,mood());if(ms!==null)step(time,ms);};
 return game;
}
export function wakeOnInput(pacer,target=globalThis.window){
 for(const kind of ['pointermove','pointerdown','pointerup','keydown','wheel','touchstart','touchmove','resize'])target.addEventListener(kind,()=>pacer.wake(performance.now()),{passive:true,capture:true});
}
