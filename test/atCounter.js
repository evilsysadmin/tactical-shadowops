import {brokerCities,HOME_CITY,buyFromBroker as buy,sellToBroker as sell,promiseToBroker as promise} from '../src/brokers.js';
import {tradeWithBroker as trade,ECONOMY_KEY} from '../src/economy.js';
// Every deal is made face to face: these go to the contact's town, trade, and
// come back, so a test about a deal does not have to be about the trip.
export const there=(wallet,id)=>{const city=brokerCities(id)[0];return wallet.away||city===HOME_CITY?wallet:{...wallet,away:{city,since:0,home:{items:[],ammoStock:{},magazines:{}}}};};
const back=(wallet,result)=>{if(wallet.away||!result.record)return result;const {away,...record}=result.record;return {...result,record};};
export const buyFromBroker=(w,id,...rest)=>back(w,buy(there(w,id),id,...rest));
export const sellToBroker=(w,id,...rest)=>back(w,sell(there(w,id),id,...rest));
export const promiseToBroker=(w,id,...rest)=>back(w,promise(there(w,id),id,...rest));
export function tradeWithBroker(storage,action,id,...rest){
 const before=JSON.parse(storage.getItem(ECONOMY_KEY));storage.setItem(ECONOMY_KEY,JSON.stringify(there(before,id)));
 const result=trade(storage,action,id,...rest),{away,...after}=JSON.parse(storage.getItem(ECONOMY_KEY));storage.setItem(ECONOMY_KEY,JSON.stringify(before.away?{...after,away}:after));return back(before,result);
}
