// A balaclava: cameras record a shape instead of a face. In a bag at a police
// checkpoint there is no innocent way to explain it.
export const MASK=Object.freeze({id:'mask',name:'Pasamontañas',price:4,most:12,talk:35,fine:1.5,stock:20,note:'Las cámaras no os sacan la cara. Si os para la policía con él, mal asunto.'});
export const FILMED=8,FILMED_MOST=24;
export const MASK_PICTURE='data:image/svg+xml,'+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 90'><defs><radialGradient id='w' cx='.38' cy='.28' r='.85'><stop offset='0' stop-color='#59605f'/><stop offset='.55' stop-color='#2c3132'/><stop offset='1' stop-color='#101314'/></radialGradient><pattern id='k' width='4' height='4' patternUnits='userSpaceOnUse'><path d='M0 0l2 3 2-3' fill='none' stroke='#0006' stroke-width='.8'/></pattern></defs><path id='h' d='M60 5C39 5 31 21 32 40c1 13 4 20 3 29-1 7-5 10-7 14 19 6 45 6 64 0-2-4-6-7-7-14-1-9 2-16 3-29C89 21 81 5 60 5z' fill='url(#w)'/><path d='M60 5C39 5 31 21 32 40c1 13 4 20 3 29-1 7-5 10-7 14 19 6 45 6 64 0-2-4-6-7-7-14-1-9 2-16 3-29C89 21 81 5 60 5z' fill='url(#k)'/><path d='M38 36c6-6 15-5 19 1 1 2 5 2 6 0 4-6 13-7 19-1-1 9-14 12-19 6-1-1-5-1-6 0-5 6-18 3-19-6z' fill='#050607' stroke='#6c7472' stroke-width='1.4'/><path d='M50 61c6-3 14-3 20 0-4 5-16 5-20 0z' fill='#050607' stroke='#6c7472' stroke-width='1.2'/><path d='M33 72c17 6 37 6 54 0' fill='none' stroke='#0008' stroke-width='2'/></svg>");
export function normalizeMasks(raw){
 const owned=Number.isSafeInteger(raw?.owned)?Math.max(0,Math.min(MASK.most,raw.owned)):0;let left=owned;
 return {owned,seats:[0,1].map(i=>raw?.seats?.[i]===true&&left>0?(left--,true):false)};
}
export const masksWorn=wallet=>normalizeMasks(wallet?.masks).seats.filter(Boolean).length;
export const masksLeft=raw=>{const m=normalizeMasks(raw);return m.owned-m.seats.filter(Boolean).length;};
export function addMask(raw){const m=normalizeMasks(raw);return m.owned>=MASK.most?null:{...m,owned:m.owned+1};}
// One each. With a single one, putting it on takes it off the mate.
export function wearMask(raw,seat,on){
 const m=normalizeMasks(raw);if(seat!==0&&seat!==1||m.seats[seat]===on||on&&!m.owned)return null;
 const seats=[...m.seats];seats[seat]=on;if(seats.filter(Boolean).length>m.owned)seats[1-seat]=false;return {...m,seats};
}
// What a checkpoint finds stays at the checkpoint.
export const seizeMasks=raw=>{const m=normalizeMasks(raw);return {owned:masksLeft(m),seats:[false,false]};};
export const applyMasks=(agents,raw)=>normalizeMasks(raw).seats.forEach((on,i)=>{if(agents[i])agents[i].masked=on;});
