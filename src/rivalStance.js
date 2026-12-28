import {attackProtection} from './cover.js';
import {guardPinned} from './coverMe.js';
// When somebody who is not in the squad is drawn low: hiding, giving up, held
// down by fire, or behind something that shields them from whoever they fight.
// Looks only: the protection itself is the one shots already use.
const seen=new WeakMap();
export function rivalLow(p,geometry,round){
 if(!(p?.hp>0)||p.mode==='subdued'||p.route?.length)return false;
 if(p.surrendered||Number.isSafeInteger(p.hidRound)||guardPinned(p,round))return true;
 const from=p.lastSeen;if(!from||!geometry||!(p.engaged||p.mode==='combat'))return false;
 const key=[p.x,p.y,from.x,from.y].map(n=>n.toFixed(2)).join(),known=seen.get(p);
 if(known?.key===key&&known.geometry===geometry)return known.low;
 const low=attackProtection(geometry,from,p).kind==='partial';seen.set(p,{key,geometry,low});return low;
}
