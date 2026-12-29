import {CONTACTS} from './cityContacts.js';
import {BROKERS} from './brokers.js';
import {canVisit,travelQuote} from './travel.js';
import {deskJobs} from './mercenarySideJobs.js';
import {jobSite} from './worldMap.js';
// Nobody travels for the scenery: there is somebody to see there, or work.
export function destinations(record){
 const base={...record};delete base.away;const work=new Set(deskJobs(base).map(j=>jobSite(j)?.city));
 return Object.keys(CONTACTS).filter(canVisit).map(city=>({city,broker:BROKERS.find(b=>b.local&&b.cities.includes(city)&&b.known(base))??null,job:work.has(city)}))
  .filter(d=>d.broker||d.job).sort((a,b)=>travelQuote(a.city).total-travelQuote(b.city).total);
}
