import {serviceIdentity} from './operativeIdentity.js';
import {recruitmentContacts} from './mercenaryRecruitment.js';
const contractedIds=new Set(recruitmentContacts.map(row=>'merc-'+row.id));
// Keep legacy keys and the reserved namespace for future generated roster IDs.
// Other historical data is not recognized as an operative record.
export function campaignServiceIdentity(operative){
 const id=serviceIdentity(operative);
 return id&&(id==='Vega'||id==='Echo'||contractedIds.has(id)||/^op-[A-Za-z0-9][A-Za-z0-9_-]*$/.test(id))?id:null;
}

 // Presentation only; game rules and inventory still index the stable seat.
export function operativeCallsign(operative){
 const service=campaignServiceIdentity(operative);
 const profile=recruitmentContacts.find(row=>'merc-'+row.id===service);
 return profile?.alias??operative?.name??'Operativo';
}
