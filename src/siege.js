// Holding a room: a transfer that only runs while somebody stands in it, and
// people who come through one gate after another to stop it. Game balance only.
export const createSiege=(siege,guards)=>{
 let from=guards-siege.waves.reduce((n,w)=>n+w.gang,0);
 return {rounds:siege.rounds,done:0,started:null,area:{...siege.area},room:siege.room,waves:siege.waves.map(w=>{const wave={after:w.after,gate:[...w.gate],from,gang:w.gang,arrived:false};from+=w.gang;return wave;})};
};
export const siegeDone=state=>!state?.siege||state.siege.done>=state.siege.rounds;
export const insideSiege=(siege,p)=>p.x>=siege.area.x&&p.x<siege.area.x+siege.area.w&&p.y>=siege.area.y&&p.y<siege.area.y+siege.area.h;
// Somebody on their feet, in the open, inside the room.
export const siegeHolder=state=>state.agents.findIndex(a=>a.hp>0&&a.hidden==null&&insideSiege(state.siege,a));
export const waveGuards=(state,wave)=>state.guards.slice(wave.from,wave.from+wave.gang);
// Once per new round. The people on their way do not care who holds the room.
export function advanceSiege(state,round){
 const siege=state.siege;if(!siege||siege.started===null||siege.started>=round)return null;
 const due=siege.waves.filter(w=>!w.arrived&&round-siege.started>=w.after);
 if(siegeDone(state))return {step:null,due};
 const holder=siegeHolder(state);if(holder<0)return {step:'stopped',due};
 siege.done++;return {step:siegeDone(state)?'done':'running',due,holder};
}
export function siegeLabel(state,round){
 const siege=state?.siege;if(!siege)return '';
 if(siege.started===null)return 'TRANSMISIÓN SIN EMPEZAR';
 const next=siege.waves.filter(w=>!w.arrived).map(w=>w.after-(round-siege.started)).sort((a,b)=>a-b)[0];
 const line=siegeDone(state)?'TRANSMISIÓN COMPLETA':(siegeHolder(state)<0?'TRANSMISIÓN PARADA ':'TRANSMISIÓN ')+siege.done+'/'+siege.rounds;
 return line+(next===undefined?'':' · REFUERZOS · '+Math.max(1,next)+(next<=1?' TURNO':' TURNOS'));
}
