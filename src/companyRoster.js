import {normalizeRecruitment,recruitmentContacts} from './mercenaryRecruitment.js';
import {ROSTER_SLOTS,validateRoster} from './operativeRoster.js';
import {serviceIdentity} from './operativeIdentity.js';

// Proposed v2 contract. No automatic migration or persistent writes until
// deployment, casualty handling and the personnel UI consume this contract.
const validRevision=n=>Number.isSafeInteger(n)&&n>=0;
const validGeneration=n=>Number.isSafeInteger(n)&&n>=1;
const validId=id=>typeof id==='string'&&serviceIdentity(id)===id;
const validName=name=>typeof name==='string'&&name.trim()===name&&name.length>0&&name.length<=120;
const MAX_MEMBERS=64;
function member(row){
 if(!row||!validId(row.serviceId)||!validName(row.callsign)||!validGeneration(row.generation))return null;
 return {serviceId:row.serviceId,callsign:row.callsign,generation:row.generation};
}
export function validateCompanyRoster(value){
 if(value?.version!==2||!validRevision(value.revision)||!Array.isArray(value.members)||value.members.length>MAX_MEMBERS||!Array.isArray(value.fallen)||!Array.isArray(value.deployed)||value.deployed.length!==ROSTER_SLOTS.length)return null;
 const seen=new Set(),members=[],fallen=[],deployed=[];
 for(const raw of value.members){
  const row=member(raw);
  if(!row||seen.has(row.serviceId))return null;
  seen.add(row.serviceId);members.push(row);
 }
 const living=new Set(seen);
 for(const raw of value.fallen){
  const row=member(raw);
  if(!row||seen.has(row.serviceId)||!ROSTER_SLOTS.includes(raw.slot)||!validName(raw.operation))return null;
  seen.add(row.serviceId);fallen.push({...row,slot:raw.slot,operation:raw.operation});
 }
 const assigned=new Set();
 for(const [i,row] of value.deployed.entries()){
  if(row?.slot!==ROSTER_SLOTS[i])return null;
  if(row.serviceId!==null){
   if(!living.has(row.serviceId)||assigned.has(row.serviceId))return null;
   assigned.add(row.serviceId);
  }
  deployed.push({slot:row.slot,serviceId:row.serviceId});
 }
 return {version:2,revision:value.revision,members,deployed,fallen};
}
// Preserve exact legacy service IDs and casualty history. Existing slot
// names remain the legacy callsigns; no new identities or XP are fabricated.
export function companyFromLegacyRoster(legacy){
 const old=validateRoster(legacy);
 if(!old)return null;
 return validateCompanyRoster({version:2,revision:old.revision,members:old.active.map(({slot,serviceId,generation})=>({callsign:slot,serviceId,generation})),deployed:old.active.map(({slot,serviceId})=>({slot,serviceId})),fallen:old.fallen.map(({slot,...row})=>({...row,slot,callsign:slot}))});
}
export function companyDeployment(value){
 const company=validateCompanyRoster(value);
 if(!company)return null;
 const byId=new Map(company.members.map(row=>[row.serviceId,row]));
 const deployed=company.deployed.map(row=>row.serviceId===null?{...row}:{...byId.get(row.serviceId),slot:row.slot});
 const active=new Set(deployed.map(row=>row.serviceId));
 return {deployed,reserve:company.members.filter(row=>!active.has(row.serviceId))};
}
// Only choose identities already in the company. Selection is a pure plan;
// admission, payment and persistence are intentionally not handled here.
export function planCompanyDeployment(value,expectedRevision,serviceIds){
 const company=validateCompanyRoster(value);
 if(!company)return {ok:false,reason:'invalid-company'};
 if(expectedRevision!==company.revision)return {ok:false,reason:'stale-revision'};
 if(!Array.isArray(serviceIds)||serviceIds.length!==ROSTER_SLOTS.length||new Set(serviceIds).size!==serviceIds.length||!serviceIds.every(id=>company.members.some(row=>row.serviceId===id)))return {ok:false,reason:'invalid-deployment'};
 if(serviceIds.every((id,i)=>company.deployed[i].serviceId===id))return {ok:true,company,changed:false};
 if(company.revision===Number.MAX_SAFE_INTEGER)return {ok:false,reason:'overflow'};
 const next=validateCompanyRoster({...company,revision:company.revision+1,deployed:ROSTER_SLOTS.map((slot,i)=>({slot,serviceId:serviceIds[i]}))});
 return next?{ok:true,company:next,changed:true}:{ok:false,reason:'invalid-deployment'};
}

// Admit exactly one signed contact to the company reserve. The caller must
// commit this plan with the recruitment transaction before making it available
// for deployment. No payment or persistence occurs here.
export function planCompanyAdmission(value,expectedRevision,wallet,contactId){
 const company=validateCompanyRoster(value);
 if(!company)return {ok:false,reason:'invalid-company'};
 if(expectedRevision!==company.revision)return {ok:false,reason:'stale-revision'};
 if(!wallet||!validRevision(wallet.issued)||!validRevision(wallet.settled)||wallet.settled>wallet.issued)return {ok:false,reason:'invalid-recruitment'};
 if(wallet.issued!==wallet.settled)return {ok:false,reason:'deployed'};
 const recruitment=Object.hasOwn(wallet,'recruitment')?normalizeRecruitment(wallet.recruitment,wallet.issued):{version:1,hired:[]};
 if(!recruitment)return {ok:false,reason:'invalid-recruitment'};
 const profile=recruitmentContacts.find(row=>row.id===contactId);
 if(!profile)return {ok:false,reason:'unknown-contact'};
 const contract=recruitment.hired.find(row=>row.id===contactId);
 if(!contract)return {ok:false,reason:'not-contracted'};
 if(company.fallen.some(row=>row.serviceId===contract.serviceId))return {ok:false,reason:'fallen'};
 if(company.members.some(row=>row.serviceId===contract.serviceId))return {ok:false,reason:'already-member'};
 if(company.members.length>=MAX_MEMBERS)return {ok:false,reason:'capacity'};
 if(company.revision===Number.MAX_SAFE_INTEGER)return {ok:false,reason:'overflow'};
 const admitted={serviceId:contract.serviceId,callsign:profile.alias,generation:1};
 const next=validateCompanyRoster({...company,revision:company.revision+1,members:[...company.members,admitted]});
 return next?{ok:true,company:next,admitted}:{ok:false,reason:'invalid-company'};
}

 // Casualties refer to the issued lineup's service IDs, never to the names
 // of reusable positions. Vacant positions do not inherit equipment or XP.
export function planCompanyCasualties(value,expectedRevision,serviceIds,operation){
 const company=validateCompanyRoster(value);
 if(!company)return {ok:false,reason:'invalid-company'};
 if(expectedRevision!==company.revision)return {ok:false,reason:'stale-revision'};
 if(!Array.isArray(serviceIds)||new Set(serviceIds).size!==serviceIds.length)return {ok:false,reason:'invalid-casualties'};
 if(serviceIds.length===0)return {ok:true,company,changed:false};
 const deployed=new Map(company.deployed.filter(row=>row.serviceId!==null).map(row=>[row.serviceId,row.slot]));
 if(!serviceIds.every(id=>deployed.has(id))||!validName(operation))return {ok:false,reason:'invalid-casualties'};
 if(company.revision===Number.MAX_SAFE_INTEGER)return {ok:false,reason:'overflow'};
 const casualties=new Set(serviceIds);
 const fallen=company.members.filter(row=>casualties.has(row.serviceId)).map(row=>({...row,slot:deployed.get(row.serviceId),operation}));
 const next=validateCompanyRoster({...company,revision:company.revision+1,
  members:company.members.filter(row=>!casualties.has(row.serviceId)),
  deployed:company.deployed.map(row=>casualties.has(row.serviceId)?{slot:row.slot,serviceId:null}:row),
  fallen:[...company.fallen,...fallen]});
 return next?{ok:true,company:next,changed:true}:{ok:false,reason:'invalid-casualties'};
}
