import {serviceIdentity} from './operativeIdentity.js';
// Keep legacy keys and the reserved namespace for future generated roster IDs.
// Other historical data is not recognized as an operative record.
export function campaignServiceIdentity(operative){
 const id=serviceIdentity(operative);
 return id&&(id==='Vega'||id==='Echo'||/^op-[A-Za-z0-9][A-Za-z0-9_-]*$/.test(id))?id:null;
}
