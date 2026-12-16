import {nexoTrustTier,nexoOutcome,nexoDeliveryDraw,nexoItemTier} from './nexoReputation.js';
import {weaponPrice} from './armoryEconomy.js';
// Fictional collectible editions: abstract game balancing only.
export const SPECIAL_EDITION=Object.freeze({id:'selecta',name:'Serie Selecta',wearFactor:.85,priceFactor:1.25});
const models=Object.freeze(['glock17','p226','usp','mp5','mp7','p90','uzi','service','sidearm']);
export function validSpecialEdition(edition,model){
 return edition?.id===SPECIAL_EDITION.id&&Number.isSafeInteger(edition.sourceRun)&&edition.sourceRun>0&&models.includes(model);
}
export function normalizeSpecialOffer(value){
 if(!value||!validSpecialEdition(value.edition,value.model))return null;
 return {model:value.model,edition:{id:SPECIAL_EDITION.id,sourceRun:value.edition.sourceRun}};
}
export function specialOfferPrice(offer){
 const valid=normalizeSpecialOffer(offer);
 return valid?Math.ceil(weaponPrice(valid.model)*SPECIAL_EDITION.priceFactor):null;
}
export function specialWearLoss(loss,unit){
 if(!validSpecialEdition(unit?.edition,unit?.model)||loss<=0)return loss;
 return Math.max(1,Math.round(loss*SPECIAL_EDITION.wearFactor));
}
export function specialOfferAccessible(wallet){
 return !!normalizeSpecialOffer(wallet?.nexoSpecialOffer)&&nexoTrustTier(wallet?.nexoReputation)===3;
}
export function nextSpecialOffer(wallet,run,report,reputation,draw=nexoDeliveryDraw){
 const current=normalizeSpecialOffer(wallet?.nexoSpecialOffer);
 if(current)return current;
 if(!Number.isSafeInteger(run)||run<=0||nexoTrustTier(reputation)!==3||nexoOutcome(report)!==3||draw(run,71)>=.01)return null;
 const eligible=models.filter(model=>nexoItemTier('weapons',model)<=3);
 return {model:eligible[Math.floor(draw(run,72)*eligible.length)],edition:{id:SPECIAL_EDITION.id,sourceRun:run}};
}
export function specialOfferPlan(wallet,expectedRun){
 const offer=normalizeSpecialOffer(wallet?.nexoSpecialOffer),price=specialOfferPrice(offer);
 const reason=!offer||offer.edition.sourceRun!==expectedRun?'stale':!specialOfferAccessible(wallet)?'reputation':!Number.isSafeInteger(wallet.balance)||wallet.balance<0?'invalid-balance':wallet.balance<price?'funds':null;
 return {ok:reason===null,reason,offer,price};
}
