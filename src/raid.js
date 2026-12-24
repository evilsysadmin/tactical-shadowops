// Part of the gang waits out in the street behind a locked gate. The moment
// the job turns loud, or the strongbox is taken, they start on their way in.
export const raidLeft=state=>Number.isSafeInteger(state?.raid?.left)?state.raid.left:null;
export const raidWaiting=state=>!!state?.raid&&!state.raid.arrived;
export const raidCountdown=state=>{const left=raidLeft(state);return left===null||!raidWaiting(state)?'':'REFUERZOS · '+left+(left===1?' TURNO':' TURNOS');};
export const createRaid=raid=>({rounds:raid.rounds,afterGrab:raid.afterGrab,gang:raid.gang,gate:[...raid.gate],left:null,arrived:false});
// Called as things happen. Returns 'called' the first time the clock starts.
export function callRaid(state){
 if(!raidWaiting(state)||state.raid.left!==null||!(state.compromised||state.carrier!==null))return null;
 // A quiet theft is noticed late: the way out is all the time there is.
 state.raid.left=state.compromised?state.raid.rounds:state.raid.afterGrab;return 'called';
}
// Called once per new round. Returns 'due' when the gate has to open.
export function advanceRaid(state){
 if(!raidWaiting(state)||state.raid.left===null)return null;
 state.raid.left=Math.max(0,state.raid.left-1);return state.raid.left===0?'due':'closer';
}
