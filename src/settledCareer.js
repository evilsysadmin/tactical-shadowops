import {applyMission,readCareer,writeCareer} from './career.js';

// The caller supplies the fresh settlement result, never a reconstructed
// wallet. Career is a separate storage write; rejected writes stay visible.
export function commitSettledCareer(storage,state,report,operation,run,settlement){
 const reject=reason=>({accepted:false,reason});
 if(!Number.isSafeInteger(run)||run<1||settlement?.accepted!==true||settlement.record?.issued!==run||settlement.record?.settled!==run)return reject('unsettled');
 const current=readCareer(storage),out=applyMission(current,state,report,operation);
 if(!out.gains.length)return reject('invalid-career');
 return writeCareer(storage,out.career)?{accepted:true,...out}:reject('storage');
}
