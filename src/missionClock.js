// The film's clock of a job: how long they have been inside. Nothing is decided
// with it. A round of turns is worth a quarter of a minute of action, and the
// squad spends it as it spends its AP.
export const ROUND_SECONDS=15;
export function insideSeconds(state){
 if(!state)return 0;
 if(state.mode!=='turns')return Math.max(0,state.time??0);
 const up=state.agents.filter(a=>a.hp>0&&a.apMax>0),all=up.reduce((n,a)=>n+a.apMax,0),left=up.reduce((n,a)=>n+Math.min(a.apMax,Math.max(0,a.ap??0)),0);
 const spent=state.turn?.stage==='enemy'?1:all?1-left/all:0;
 return Math.max(0,(state.turn?.round??1)-1)*ROUND_SECONDS+spent*(ROUND_SECONDS-3);
}
export const clockFace=seconds=>{const s=Math.floor(Math.max(0,seconds)+1e-6),h=Math.floor(s/3600),m=Math.floor(s/60)%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s%60).padStart(2,'0');};
// The face runs after the real figure instead of jumping to it; going back
// (an undone step, a loaded game) is immediate.
export function runClock(shown,target,ms,still=false){
 if(still||shown===null||target<shown||target-shown>60)return target;
 return Math.min(target,shown+Math.max(1.5,(target-shown)*2.2)*ms/1000);
}
