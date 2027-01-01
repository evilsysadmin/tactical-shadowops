// What the crew takes out of the cupboard before every job, and who carries it.
// The cupboard is refilled each time; the choice is who has it at hand.
export const SUPPLIES=Object.freeze({
 medkit:Object.freeze({name:'Botiquín',pool:2,each:1}),smoke:Object.freeze({name:'Humo',pool:2,each:1}),lure:Object.freeze({name:'Señuelo',pool:4,each:2})
});
export const SUPPLY_IDS=Object.freeze(Object.keys(SUPPLIES));
const usual=()=>[0,1].map(()=>Object.fromEntries(SUPPLY_IDS.map(id=>[id,SUPPLIES[id].each])));
const whole=n=>Number.isSafeInteger(n)&&n>=0;
// Anything that does not add up goes back to an even share.
export function normalizeSupplies(raw){
 const even=usual();if(!Array.isArray(raw)||raw.length!==2)return even;
 for(const id of SUPPLY_IDS){const [a,b]=raw.map(r=>r?.[id]);if(whole(a)&&whole(b)&&a+b<=SUPPLIES[id].pool){even[0][id]=a;even[1][id]=b;}}
 return even;
}
export const evenSupplies=raw=>JSON.stringify(normalizeSupplies(raw))===JSON.stringify(usual());
export const suppliesLeft=(raw,id)=>{const [a,b]=normalizeSupplies(raw);return SUPPLIES[id].pool-a[id]-b[id];};
// One more or one less for somebody; what the cupboard lacks comes off the mate.
export function moveSupply(raw,seat,id,delta){
 if(!Object.hasOwn(SUPPLIES,id??'')||seat!==0&&seat!==1||Math.abs(delta)!==1)return null;
 const next=normalizeSupplies(raw),mine=next[seat],mate=next[1-seat];
 if(delta<0){if(!mine[id])return null;mine[id]--;return next;}
 if(mine[id]+mate[id]>=SUPPLIES[id].pool){if(!mate[id])return null;mate[id]--;}
 mine[id]++;return next;
}
export function applySupplies(agents,raw){
 const shares=normalizeSupplies(raw);
 for(const [seat,a] of (Array.isArray(agents)?agents:[]).slice(0,2).entries()){a.loadout.medkits=shares[seat].medkit;a.smokes=shares[seat].smoke;a.lures=shares[seat].lure;}
}
