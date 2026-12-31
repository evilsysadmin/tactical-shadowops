import {recruitmentContacts} from './mercenaryRecruitment.js';
import {validateCompanyRoster} from './companyRoster.js';
import {serviceIdentity} from './operativeIdentity.js';

// A contractor is booked for a single paid operation. Their identity is the
// same contact on a future booking, so their career and injuries survive.
export const temporaryFee=profile=>Math.ceil(profile.fee*.5);
export function normalizeTemporaryHire(value,issued,settled){
 const profile=recruitmentContacts.find(p=>p.id===value?.id);
 if(!profile||value.serviceId!=='merc-'+profile.id||typeof value.jobId!=='string'||!value.jobId||value.jobId.length>100||value.cost!==temporaryFee(profile)||!Number.isSafeInteger(value.issued)||value.issued<0||value.issued!==settled||issued>settled+1||!Array.isArray(value.previous)||value.previous.length!==2||value.previous.some(id=>id!==null&&!serviceIdentity(id)))return null;
 return {id:profile.id,serviceId:value.serviceId,jobId:value.jobId,cost:value.cost,issued:value.issued,previous:[...value.previous]};
}
export function releaseTemporaryHire(roster,lease){
 const company=validateCompanyRoster(roster);
 if(!company||!lease||company.revision===Number.MAX_SAFE_INTEGER)return null;
 const members=company.members.filter(m=>m.serviceId!==lease.serviceId),living=new Set(members.map(m=>m.serviceId));
 return validateCompanyRoster({...company,revision:company.revision+1,members,deployed:company.deployed.map((row,i)=>({slot:row.slot,serviceId:living.has(lease.previous[i])?lease.previous[i]:null}))});
}
