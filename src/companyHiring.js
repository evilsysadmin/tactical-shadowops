import {planCompanyAdmission,validateCompanyRoster} from './companyRoster.js';
import {recruitmentQuote} from './mercenaryRecruitment.js';

function preview(company,wallet,id,options){
 const roster=validateCompanyRoster(company);
 if(!roster)return {ok:false,reason:'invalid-company'};
 if(!wallet||!['issued','settled','balance'].every(key=>Number.isSafeInteger(wallet[key])&&wallet[key]>=0)||wallet.settled>wallet.issued)
  return {ok:false,reason:'invalid-wallet'};
 const quote=recruitmentQuote(wallet,id,options);
 if(!quote.ok)return quote;
 const hire={id,serviceId:quote.serviceId,signedAfterRun:quote.issued};
 const nextWallet={...wallet,balance:wallet.balance-quote.cost,
  recruitment:{version:1,hired:[...(wallet.recruitment?.hired??[]),hire]}};
 const admission=planCompanyAdmission(roster,roster.revision,nextWallet,id);
 return admission.ok?{
  ok:true,quote:{...quote,rosterRevision:roster.revision,balance:wallet.balance},
  wallet:nextWallet,company:admission.company,hire
 }:admission;
}

export function quoteCompanyHire(company,wallet,id,options){
 const candidate=preview(company,wallet,id,options);
 return candidate.ok?candidate.quote:candidate;
}

// Both outputs belong to the same eventual write. No gameplay or UI calls
// this yet; the legacy roster remains authoritative until migration.
export function planCompanyHire(company,wallet,id,expected,options){
 const candidate=preview(company,wallet,id,options);
 if(!candidate.ok)return candidate;
 if(!expected||!['id','serviceId','cost','issued','rosterRevision','balance'].every(key=>expected[key]===candidate.quote[key]))
  return {ok:false,reason:'stale'};
 return candidate;
}
