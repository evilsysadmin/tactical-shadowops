import {rivalsLeft} from './rivalCrew.js';
import {giveShare,loyaltyAfter,normalizeLoyalty} from './loyalty.js';
import {huntChoice} from './bounty.js';
import {evenSupplies,moveSupply,normalizeSupplies} from './fieldSupplies.js';
import {normalizeRush,passTime} from './rushJobs.js';
import {nightHours,normalizeClock} from './gameClock.js';
import {roadHours} from './localSky.js';
import {normalizeBallisticEvidence,missionBallisticRows,settleBallisticEvidence} from './ballisticEvidence.js';
import {BETRAN_RECON_PRICE,betranReconJobs,normalizeBetranRecon,betranReconMatches} from './betranRecon.js';
import {normalizeTemporaryHire,releaseTemporaryHire} from './temporaryHire.js';
import {normalizeBrokerRequests,settleBrokerRequests,placeBrokerRequest,declineBrokerRequest,readRequestMessages,requestQuote,buyMarketSupply} from './brokerRequests.js';
import {campaignServiceIdentity} from './campaignIdentity.js';
import {jobSite} from './worldMap.js';
import {tripStop} from './borderStop.js';
import {addValuables,normalizeValuables} from './valuables.js';
import {GLOVES,glovesOdd} from './gloves.js';
import {MASK,addMask,masksWorn,normalizeMasks,seizeMasks,wearMask} from './balaclava.js';
import {carryBlade,normalizeBlades,settleBlades} from './blades.js';
import {BURN,crossingBurn,nightBurn,normalizePapers,papersWorn,usePapers,wearPapers} from './passports.js';
import {normalizeArmor,wearArmor,repairArmor,settleArmor,storeRecoveredArmor} from './squadArmor.js';
import {HOME_CITY,BROKERS,normalizeBrokerVisits,buyFromBroker,sellFind,sellBlade,sellToBroker,promiseToBroker,brokerById,brokerHere,brokerIn,brokerKnown} from './brokers.js';
import {normalizeTies,settleTies} from './brokerTies.js';
import {companyFromLegacyRoster,validateCompanyRoster,planCompanyDeployment,planCompanyCasualties} from './companyRoster.js';
import {planCompanyHire,quoteCompanyHire} from './companyHiring.js';
import {normalizeRecruitment,recruitmentQuote} from './mercenaryRecruitment.js';
import {normalizeDeploymentSelection,deploymentCandidates,planDeploymentSelection,deploymentSelectionMatchesMission} from './personnelDeployment.js';
import {normalizeSpecialOffer,nextSpecialOffer,specialOfferPlan} from './nexoSpecialEdition.js';
import {sanitizeCampaignWounds,campaignMedicalPreview} from './campaignMedical.js';
import {normalizeLooseEnds,settleLooseEnd} from './looseEnds.js';
import {failedWounds,mercenaryTreatmentQuote,mercenaryMedicalStamp,normalizeMercenaryInjuries,settleMercenaryInjuries} from './mercenaryMedical.js';
import {readRoster} from './operativeRoster.js';
import {readCareer,operativeCareer} from './career.js';
import {gunsmithFromCareer,smuggleFromCareer} from './skills.js';
import {maxHealth,skillsFromTotals} from './skills.js';
import {chooseHelix} from './mercenaryNarrative.js';
import {normalizeAdvanceFinance,grantAdvance,cancelAdvance,bindAdvance,settleAdvance} from './mercenaryAdvances.js';
import {carriedGuns,jobRoute} from './jobExpenses.js';
import {destinations} from './destinations.js';
import {knownCarriers,parcelLost,parcelQuote} from './courier.js';
import {travelPasses,MAX_BAGS,awayFrom,normalizeAway,packBags,travelQuote,unpackBags} from './travel.js';
import {CONTACTS,contactIn,contactPrice} from './cityContacts.js';
import {monthsOwed,MONTH,normalizeRentPaid,payRent,lightsOut} from './upkeep.js';
import {encounterTier} from './encounterTier.js';
import {FRAME_SLIP,GANG_COOLS,GANG_SLIP,NAME_PRICE,gangHolds,hitGang,frameHolds,gunOwner,ownerWords,sceneAfter} from './framing.js';
import {gunHot,gunRecord,gunTale} from './gunPast.js';
import {copAnswers,lookupsLeft,roadFile,LOOKUPS,CHECK_PRICE,TIP_PRICE,ROAD_PRICE,LAWYER,RAID_FLED,RAID_PAID,raidDue,raidLeaves,raidPrice,TRACED_HEAT,TRACED_REPUTATION,HEAT_MOST,crossing,heatGain,homewardAfter} from './heat.js';
import {SIDE_JOBS,rushable,sideJobOffers,normalizeMercenary,bindSideJob,settleSideJob,grantCampaignTrust} from './mercenarySideJobs.js';
import {layLowHeat,layLowLine,layLowPrice} from './layLow.js';
import {normalizeGadgetStock,tradeJammers,reserveJammers,normalizeJammerDeployment,recoverJammers} from './gadgetStock.js';
import {planIdentification} from './equipmentIdentification.js';
import {planWeaponNickname,planWeaponTag} from './equipmentNickname.js';
import {planWeaponUpgrade} from './weaponUpgrades.js';
import {planWeaponConfiguration} from './equipmentConfiguration.js';
import {planMaintenance} from './equipmentMaintenance.js';
import {settleEquipmentWear} from './equipmentWear.js';
import {recordWeaponService} from './weaponServiceRecord.js';
import {planWeaponInstanceAssignments,normalizeWeaponDeployment,deploymentSerials,pruneWeaponDeployment} from './weaponInstanceAssignment.js';
import {normalizeMagazines,planMagazineChange} from './magazines.js';
import {ageStarterWeapons,initializeWeaponInstances,reconcileWeaponInstances,applySalvageConditions} from './weaponInstances.js';
import {restQuote,rested} from './restDays.js';
import {normalizePrep,prepQuote} from './preparations.js';
import {normalizeRecon,reconQuote} from './reconnaissance.js';
import {addExtractedSalvage} from './missionSalvage.js';
import {repairLegacyStarterWallet} from './legacyStarterWallet.js';
import {normalizeAmmoStock,buyAmmoLots,sellAmmoLots,reserveAmmoLots,starterAmmoStock,legacyAmmoGrant,mergeAmmoStock,returnCarriedRounds} from './ammunitionStock.js';
import {normalizeAccessoryLicenses,purchaseAccessory,sellAccessory} from './accessoryEconomy.js';
import {normalizeWeaponLicenses,purchaseWeapon,starterUnitsSold} from './armoryEconomy.js';
import {readDeployment} from './deploymentLoadout.js';
import {normalizeEquipmentUnits} from './equipmentUnits.js';
import {equipmentUnitTrade,weaponUnitSalePlan} from './equipmentUnitTrade.js';
import {planCaliberConversion} from './weaponCaliberConversion.js';
import {normalizeResale,putOnResale,takeFromResale,restoreResaleUnit} from './resaleShelf.js';
import {nexoOffers,nexoSaleRows} from './nexoShelf.js';
import {normalizeVendorStock,changeVendorStock,initialNexoStock,vendorAccess,settleNexoSupply} from './vendorStock.js';
import {normalizeNexoReputation} from './nexoReputation.js';
import {isStreetWeapon} from './loadout.js';
// Fictional squad credits. Separate from score, XP and campaign records.
export const ECONOMY_KEY='tactical-shadowops:economy:v1';
export const STARTING_CREDITS=100;
// Historical pristine-wallet detection must not depend on the new-game grant.
const LEGACY_STARTING_CREDITS=1000;
const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
function normalizeCompanyCheckpoint(value){
 if(!value||!Number.isSafeInteger(value.legacyRevision)||value.legacyRevision<0)return null;
 const roster=validateCompanyRoster(value.roster);
 return roster&&roster.revision>value.legacyRevision?{legacyRevision:value.legacyRevision,roster}:null;
}
export function sanitizeEconomy(value,legacyChoices={}){
 const issued=count(value?.issued),equipmentUnits=normalizeEquipmentUnits(value,legacyChoices);
 const recruitment=value&&Object.hasOwn(value,'recruitment')?{recruitment:normalizeRecruitment(value.recruitment,issued)}:{};
 // Preserve a malformed active personnel binding as null, never silently
 // fall back to the original pair. Settled bindings need not be retained.
 const temporaryHire=value&&Object.hasOwn(value,'temporaryHire')?{temporaryHire:normalizeTemporaryHire(value.temporaryHire,issued,Math.min(issued,count(value?.settled)))}:{};
 const binding=normalizeDeploymentSelection(value?.personnelDeployment);
 const personnelDeployment=issued>count(value?.settled)&&value&&Object.hasOwn(value,'personnelDeployment')?
  {personnelDeployment:binding?.run===issued?binding:null}:{};
 const fresh=value==null,nexoReputation=normalizeNexoReputation(value?.nexoReputation,!fresh);
 const recon=normalizeRecon(value?.recon,issued),prep=normalizePrep(value?.prep,issued),betranRecon=normalizeBetranRecon(value?.betranRecon,issued);
 const mercenaryWounds=sanitizeCampaignWounds(value?.mercenaryWounds),mercenaryInjuries=normalizeMercenaryInjuries(value?.mercenaryInjuries);
 const jammerDeployment=normalizeJammerDeployment(value?.jammerDeployment,issued,count(value?.settled));
 const drawn=value?.roundDeployment?.run===issued&&issued>count(value?.settled)?normalizeAmmoStock(value.roundDeployment.drawn):{};
 const roundDeployment=Object.keys(drawn).length?{roundDeployment:{run:issued,drawn}}:{};
 // A new crew starts with junk rounds for its Ravens; saves from before the
 // warehouse keep one full load per weapon they own.
 const ammoStock=fresh?starterAmmoStock():value?.ammoWarehouse===1?normalizeAmmoStock(value.ammoStock):mergeAmmoStock(value?.ammoStock,legacyAmmoGrant(equipmentUnits.weapons));
 const instances=initializeWeaponInstances(equipmentUnits.weapons,value?.weaponInstances);
 // Never under a squad that is already out with them.
 if(instances.ok&&issued<=count(value?.settled))instances.ledger=ageStarterWeapons(instances.ledger);
 const deployment=normalizeWeaponDeployment(value?.weaponDeployment,issued,instances.ok?instances.ledger:null);
 const companyCheckpoint=value&&Object.hasOwn(value,'companyCheckpoint')?
  {companyCheckpoint:normalizeCompanyCheckpoint(value.companyCheckpoint)}:{};
 const brokerVisits=normalizeBrokerVisits(value?.brokerVisits,Math.min(issued,count(value?.settled)));
 const supplyRequests=normalizeBrokerRequests(value?.supplyRequests,Math.min(issued,count(value?.settled)),['nexo',...BROKERS.filter(b=>!b.desk).map(b=>b.id)]);
 const resale=normalizeResale(value?.resale,Math.min(issued,count(value?.settled)),['nexo',...BROKERS.map(b=>b.id)]);
 const papers=normalizePapers(value?.papers),blades=normalizeBlades(value?.blades),valuables=normalizeValuables(value?.valuables),armor=normalizeArmor(value?.armor),brokerTies=normalizeTies(value?.brokerTies,BROKERS.map(b=>b.id));
 const magazines=normalizeMagazines(value?.magazines,equipmentUnits.weapons);
 const away=instances.ok?normalizeAway(value?.away,instances.ledger,count(value?.settled)):null;
 const trips=count(value?.trips),done=Math.min(issued,count(value?.settled));
 const looseEnds=normalizeLooseEnds(value?.looseEnds),ballisticEvidence=normalizeBallisticEvidence(value?.ballisticEvidence,done);
 const rush=normalizeRush(value?.rush,done);
 const loyalty=normalizeLoyalty(value?.loyalty,recruitment.recruitment?.hired,count(value?.settled));
 return {magazines,...(Object.keys(loyalty).length?{loyalty}:{}),...(rush?{rush}:{}),...(ballisticEvidence.length?{ballisticEvidence}:{}),...(Object.keys(looseEnds).length?{looseEnds}:{}),...(done>=MONTH?{rentPaid:normalizeRentPaid(value?.rentPaid,done)}:{}),...(value?.supplies&&!evenSupplies(value.supplies)?{supplies:normalizeSupplies(value.supplies)}:{}),...(normalizeMasks(value?.masks).owned?{masks:normalizeMasks(value.masks)}:{}),...(normalizeMasks(value?.gloves).owned?{gloves:normalizeMasks(value.gloves)}:{}),...(trips?{trips}:{}),...(normalizeClock(value?.clock)?{clock:normalizeClock(value.clock)}:{}),...(away?{away}:{}),...(resale?{resale}:{}),...(armor.items.length?{armor}:{}),...(blades.items.length?{blades}:{}),...(papers.items.length?{papers}:{}),...(valuables.length?{valuables}:{}),...(brokerVisits?{brokerVisits}:{}),...(Object.keys(supplyRequests.active).length||supplyRequests.messages.length?{supplyRequests}:{}),...(Object.keys(brokerTies).length?{brokerTies}:{}),...recruitment,...temporaryHire,...personnelDeployment,...companyCheckpoint,...(Object.keys(mercenaryWounds).length?{mercenaryWounds}:{}),...(Object.keys(mercenaryInjuries).length?{mercenaryInjuries}:{}),...(value?.mercenaryFinance?{mercenaryFinance:normalizeAdvanceFinance(value.mercenaryFinance,issued,count(value?.settled))}:{}),...(value?.mercenary?{mercenary:normalizeMercenary(value.mercenary,issued,count(value?.settled))}:{}),...(jammerDeployment?{jammerDeployment}:{}),...roundDeployment,...(deployment?{weaponDeployment:deployment}:{}),weaponInstances:instances.ok?instances.ledger:null,...(recon?{recon}:{}),...(prep?{prep}:{}),...(betranRecon?{betranRecon}:{}),balance:Number.isSafeInteger(value?.balance)&&value.balance>=0?value.balance:STARTING_CREDITS,issued,settled:Math.min(issued,count(value?.settled)),ownedWeapons:normalizeWeaponLicenses(Object.keys(equipmentUnits.weapons)).filter(id=>Object.hasOwn(equipmentUnits.weapons,id)),...(starterUnitsSold(value?.starterUnitsSold)?{starterUnitsSold:starterUnitsSold(value.starterUnitsSold)}:{}),ownedAccessories:normalizeAccessoryLicenses(Object.keys(equipmentUnits.accessories)),gadgetStock:normalizeGadgetStock(fresh?{jammers:0,vendorJammers:1}:value?.gadgetStock),ammoWarehouse:1,ammoStock,vendorStock:fresh?initialNexoStock():normalizeVendorStock(value?.vendorStock),nexoReputation,nexoSpecialOffer:normalizeSpecialOffer(value?.nexoSpecialOffer),equipmentUnits};
}
export function readEconomy(storage){
 const choices=readDeployment(storage);let data=null;
 try{const parsed=JSON.parse(storage?.getItem(ECONOMY_KEY)||'null');if(parsed?.version===1)data=parsed;}catch{}
 return sanitizeEconomy(repairLegacyStarterWallet(data,choices,LEGACY_STARTING_CREDITS),choices);
}
function writeEconomy(storage,record){
 try{if(!storage)return false;storage.setItem(ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,...sanitizeEconomy(record)}));return true;}catch{return false;}
}
// A night spent doing nothing cools every city like a clean night. It never
// advances a job, a rent month or a campaign stage: waiting is not operating.
export function layLowNight(storage){
 const record=readEconomy(storage),mercenary=record.mercenary;
 if(record.away||mercenary?.active)return {accepted:false,line:'En plena operación no hay noche que valga. Terminad o volved primero.'};
 const before=mercenary?.heat??{};
 if(!Object.keys(before).length)return {accepted:false,line:'Nada que enfriar. La noche pasa tranquila.'};
 const after=layLowHeat(before);
 const cost=layLowPrice(before);
 if(record.balance<cost)return {accepted:false,line:'Esconderse cuesta '+cost+' € esta noche y en la caja no los hay.'};
 const ok=writeEconomy(storage,{...record,balance:record.balance-cost,mercenary:{...mercenary,heat:after}});
 return {accepted:ok,cost,line:ok?layLowLine(before,after)+' Gastados '+cost+' €.':'No se pudo guardar la noche.'};
}
// Dossier choices are committed through the existing account wallet transaction.
export function commitHelixChoice(storage,expectedRun,choice){
 const record=readEconomy(storage);
 const next=chooseHelix(record,expectedRun,choice);
 if(!next)return {accepted:false,record};
 return writeEconomy(storage,next)?{accepted:true,record:next}:{accepted:false,record};
}
// The grant and its obligation commit together, before preparation purchases.
export function acceptSideJobAdvance(storage,id,expectedIssued){
 const record=readEconomy(storage);
 const next=record.issued===expectedIssued?grantAdvance(record,id):null;
 if(!next)return {accepted:false,record};
 return writeEconomy(storage,next)?{accepted:true,record:next}:{accepted:false,record};
}
export function cancelSideJobAdvance(storage){
 const record=readEconomy(storage),next=cancelAdvance(record);
 if(!next)return {accepted:false,record};
 return writeEconomy(storage,next)?{accepted:true,record:next}:{accepted:false,record};
}
// Free operations can supersede other free runs, never a bound patron contract.
export function beginEconomyRun(storage){
 const result=beginEconomyRunWithStock(storage);
 return result.accepted?result.id:null;
}
// Launch transaction: the new run ID and stock debit share one persistent write.
// A stale briefing cannot submit the same stock selection again with its old ID.
export function beginEconomyRunWithStock(storage,selection={},expectedIssued,choices,jammers=0,jammerAllocation,sideJob,expectedMedical,personnelRequest){
 const record=readEconomy(storage);
 const reject=reason=>({accepted:false,reason,record,id:null});
 if(expectedIssued!==undefined&&expectedIssued!==record.issued)return reject('stale');
 if(sideJob&&expectedMedical!==undefined&&expectedMedical!==mercenaryMedicalStamp(record))return reject('medical-stale');
 if(record.issued===Number.MAX_SAFE_INTEGER)return reject('overflow');
 // Do not supersede a bound personnel mission. Legacy free runs retain
 // their existing behavior. The request is internal until lifecycle wiring.
 if(Object.hasOwn(record,'personnelDeployment'))return reject('personnel-active');
 if(Object.hasOwn(record,'temporaryHire')&&(!record.temporaryHire||sideJob?.id!==record.temporaryHire.jobId||!personnelRequest?.selectedIds?.includes(record.temporaryHire.serviceId)))return reject('temporary-hire');
 let personnel=null,companyCheckpoint=null;
 if(personnelRequest!==undefined){
  if(!personnelRequest||expectedIssued!==record.issued)return reject('personnel-stale');
  if(Object.hasOwn(personnelRequest,'companyRevision')){
   if(!record.companyCheckpoint)return reject('invalid-company');
   const state=companyForSigning(storage,record);
   if(!state.ok)return reject(state.reason);
   const {legacyRevision,roster}=state.checkpoint;
   if(personnelRequest.companyRevision!==roster.revision)return reject('personnel-stale');
   const planned=planDeploymentSelection(roster,record,personnelRequest.selectedIds);
   if(!planned.ok)return reject(planned.reason);
   const lineup=planCompanyDeployment(roster,roster.revision,personnelRequest.selectedIds);
   if(!lineup.ok)return reject(lineup.reason);
   personnel={...planned.selection,companyRevision:lineup.company.revision};
   companyCheckpoint={legacyRevision,roster:lineup.company};
  }else{
   const roster=readRoster(storage);
   if(!roster||personnelRequest.rosterRevision!==roster.revision)return reject('personnel-stale');
   const planned=planDeploymentSelection(roster,record,personnelRequest.selectedIds);
   if(!planned.ok)return reject(planned.reason);
   personnel=planned.selection;
  }
 }
 if(record.mercenary?.homeward)return reject('homeward');
 if(record.mercenary?.active)return reject(record.mercenaryFinance?.advance?'advance':'active-contract');
 const patron=bindSideJob(record,sideJob,record.issued+1,carriedGuns(choices));
 if(!patron.ok)return reject('contract');
 const finance=bindAdvance(record,sideJob,record.issued+1);
 if(!finance.ok)return reject('advance');
 const plan=reserveAmmoLots(record,selection);
 if(!plan.accepted)return reject(plan.reason);
 const gadgets=reserveJammers(plan.record,jammers);
 if(!gadgets.accepted)return reject(gadgets.reason);
 const next={...gadgets.record,issued:record.issued+1,...(record.mercenaryFinance?{mercenaryFinance:finance.finance}:{}),...(sideJob!==undefined||record.mercenary?{mercenary:patron.state}:{})};
 if(patron.burn)next.papers=usePapers(record.papers,patron.burn);
 if(personnel)next.personnelDeployment=personnel;
 if(companyCheckpoint)next.companyCheckpoint=companyCheckpoint;
 delete next.jammerDeployment;
 delete next.roundDeployment;
 if(Object.keys(plan.reserved).length)next.roundDeployment={run:next.issued,drawn:plan.reserved};
 if(jammerAllocation!==undefined){
  if(!Array.isArray(jammerAllocation)||jammerAllocation.length!==2||jammerAllocation.some(v=>typeof v!=='boolean')||jammerAllocation.filter(Boolean).length!==jammers)return reject('quantity');
  if(jammers>0)next.jammerDeployment={run:next.issued,allocation:[...jammerAllocation]};
 }
 if(choices!==undefined){
  const binding=planWeaponInstanceAssignments(record.equipmentUnits.weapons,record.weaponInstances,choices,record.weaponDeployment?.assignments);
  if(!binding.ok)return reject(binding.reason);
  next.weaponDeployment={run:next.issued,assignments:binding.assignments};
 }else delete next.weaponDeployment;
 return writeEconomy(storage,next)?{accepted:true,id:next.issued,reserved:plan.reserved,reservedJammers:gadgets.reserved,record:next}:reject('storage');
}
export function missionPayment(report,contract){
 // New cache-enabled operations have no patron or salary. Legacy active
 // missions without the cache collection marker retain their old contract.
 if(report?.success!==true||report.funding==='salvage')return {items:[],total:0};
 const items=[{label:'Extracción completada',credits:300}];
 if(report.clean===true)items.push({label:'Extracción limpia',credits:150});
 if(report.ghost===true&&report.clean===true)items.push({label:'Fantasma',credits:100});
 if(report.intelSecured===true)items.push({label:'Inteligencia secundaria',credits:100});
 if(contract?.fulfilled===true)items.push({label:'Contrato cumplido',credits:150});
 return {items,total:items.reduce((sum,item)=>sum+item.credits,0)};
}
export function settleEconomyRun(storage,id,report,contract,sideJobContext,personnelAgents){
 return settleRun(storage,id,report,contract,sideJobContext,personnelAgents,false);
}
// Completing the Black Ledger follow-up leaves a lasting patron trust. Once.
export function recordCampaignTrust(storage,recipient,run){
 const record=readEconomy(storage),trust=grantCampaignTrust(record,recipient,run);
 if(!trust.ok)return {accepted:false,record};
 return writeEconomy(storage,{...record,mercenary:trust.state})?{accepted:true,record:{...record,mercenary:trust.state}}:{accepted:false,record};
}
function settleRun(storage,id,report,contract,sideJobContext,personnelAgents,recoverMissingSnapshot){
 const record=readEconomy(storage);
 if(!Number.isSafeInteger(id)||id<=0||id!==record.issued||id<=record.settled||typeof report?.success!=='boolean')return {accepted:false,record,payment:null};
 // Explicit failure recovery uses the bound wallet snapshot, never fabricated gameplay evidence.
 if(Object.hasOwn(record,'personnelDeployment')&&!(recoverMissingSnapshot?
    report.success===false&&record.personnelDeployment?.run===id:
    deploymentSelectionMatchesMission(record.personnelDeployment,id,personnelAgents)))
  return {accepted:false,record,payment:null};
 let companyCheckpoint=null;
 const snapshot=record.personnelDeployment;
 if(snapshot?.companyRevision!==undefined){
  const state=companyForSigning(storage,record);
  const roster=state.ok?state.checkpoint.roster:null;
  if(!roster||roster.revision!==snapshot.companyRevision||
     !deploymentSelectionMatchesMission(snapshot,id,roster.deployed.map(row=>({name:row.slot,serviceId:row.serviceId}))))
   return {accepted:false,reason:'company-binding',record,payment:null};
  // A lost save closes as a failure, without inferring any deaths.
  const casualties=recoverMissingSnapshot?[]:report.personnelCasualties;
  const planned=planCompanyCasualties(roster,snapshot.companyRevision,casualties,report.operation);
  if(!planned.ok)return {accepted:false,reason:planned.reason,record,payment:null};
  companyCheckpoint={...state.checkpoint,roster:planned.company};
 }
 // A campaign or free night still happens somewhere: its site lets the world
 // react (heat, trail, the road home) exactly as it does for paid work.
 const site=sideJobContext??(typeof report.ballisticSite==='string'?{scenario:report.ballisticSite}:null);
 const patron=settleSideJob(record,id,report,site);
 if(!patron.ok)return {accepted:false,record,payment:null};
 const finance=settleAdvance(record,id,patron.payment,patron.contractSuccess??report.success);
 if(!finance.ok)return {accepted:false,record,payment:null};
 const owed=finance.payment??missionPayment(report,contract);
 // Whatever came out in a pocket is the crew's own, whoever pays the job.
 const pocket=report.success&&Number.isSafeInteger(report.pocketCash)&&report.pocketCash>0?Math.min(report.pocketCash,1000):0;
 const payment=pocket?{...owed,items:[...owed.items,{label:'Dinero encontrado',credits:pocket}],total:owed.total+pocket}:owed;
 if(record.balance>Number.MAX_SAFE_INTEGER-payment.total)return {accepted:false,record,payment:null};
 const equipmentUnits=report.success?addExtractedSalvage(record.equipmentUnits,report.salvage??[]):record.equipmentUnits;
 if(!equipmentUnits)return {accepted:false,record,payment:null};
 const changed=Object.keys(equipmentUnits.weapons).some(k=>equipmentUnits.weapons[k]!==record.equipmentUnits.weapons[k]);
 const instances=changed?reconcileWeaponInstances(record.equipmentUnits.weapons,equipmentUnits.weapons,record.weaponInstances):{ok:true,ledger:record.weaponInstances};
 if(!instances.ok)return {accepted:false,record,payment:null};
 const recovered=changed?applySalvageConditions(equipmentUnits.weapons,record.weaponInstances,instances.ledger,report.salvageConditions??[],id):instances;
 if(!recovered.ok)return {accepted:false,record,payment:null};
 const worn=settleEquipmentWear(equipmentUnits.weapons,recovered.ledger,record.weaponDeployment,id,report.equipmentUse);
 if(!worn.ok)return {accepted:false,record,payment:null};
 const serviced=recoverMissingSnapshot?worn.ledger:recordWeaponService(worn.ledger,record.weaponDeployment,id,report,personnelAgents,record.personnelDeployment);
 const gadgets=recoverJammers(record,id,report);if(!gadgets.ok)return {accepted:false,record,payment:null};
 const delivery=settleNexoSupply({...record,gadgetStock:gadgets.stock},id,report);
 // Rounds carried home by standing operatives go back to the warehouse.
 const drawn=record.roundDeployment?.run===id?record.roundDeployment.drawn:{};
 const rounds=recoverMissingSnapshot?{ok:true,stock:record.ammoStock,returned:0}:returnCarriedRounds(record.ammoStock,drawn,report.roundsCarried);
 if(!rounds.ok)return {accepted:false,record,payment:null};
 // There and back again: the road takes its hours whether the job went well or not.
 const road=nightHours(record,SIDE_JOBS.find(j=>j.id===record.mercenary?.active?.id));
 const next={...record,...(road?{clock:normalizeClock(record.clock)+road}:{}),...delivery,nexoSpecialOffer:nextSpecialOffer(record,id,report,delivery.nexoReputation),equipmentUnits,weaponInstances:serviced,balance:record.balance+payment.total,settled:id,...(record.mercenaryFinance?{mercenaryFinance:finance.finance}:{}),...(record.mercenary||patron.talked?{mercenary:patron.state}:{}),ammoStock:rounds.stock};delete next.jammerDeployment;delete next.roundDeployment;
 delete next.personnelDeployment;
 // The investigation advances once per settled operation. Its casework retains
 // the exact gun serial even after the crew sells or abandons that weapon.
 const city=sideJobContext?jobSite(sideJobContext)?.city:typeof report.ballisticSite==='string'?(jobSite({scenario:report.ballisticSite})?.city??HOME_CITY):null,owned=new Set([...(serviced?.items??[]),...(record.away?.home?.items??[])].map(g=>g.serial));
 const binding=record.weaponDeployment?.run===id?record.weaponDeployment:null;
 const documented=Array.isArray(report.casingEvidence)&&report.casingEvidence.length>0;
 const evidence=(!recoverMissingSnapshot&&city&&!report.combatZone&&!report.siege&&report.clean!==true&&(documented||sideJobContext&&heatGain(sideJobContext,report)))?missionBallisticRows(report,binding,serviced?.items??[],city,id):{rows:[],legacy:[]};
 const investigation=settleBallisticEvidence(record.ballisticEvidence,evidence.rows,id,owned);next.ballisticEvidence=investigation.evidence;
 if(investigation.evidence.length&&!next.mercenary)next.mercenary=patron.state;
 if(next.mercenary&&(investigation.matched.length||evidence.legacy.length))next.mercenary={...next.mercenary,traced:[...new Set([...(next.mercenary.traced??[]),...investigation.matched,...evidence.legacy])]};
 // Guns that came out of a job abroad still have to cross the border.
 if(!recoverMissingSnapshot&&site&&next.mercenary){
  const staying=awayFrom(record);
  const before=new Set((record.weaponInstances?.items??[]).map(i=>i.serial)),sent=binding?deploymentSerials(binding):[];
  const fired=[...new Set([...evidence.legacy,...evidence.rows.map(row=>row.serial)])];
  next.mercenary={...next.mercenary,...homewardAfter(site,next.mercenary,id,{fired:[],carried:[...sent,...(serviced?.items??[]).map(i=>i.serial).filter(s=>!before.has(s))]})};
  const scene=sceneAfter({run:id,city,heat:heatGain(site,report),items:serviced?.items??[],fired,report,mercenary:next.mercenary,hit:hitGang(encounterTier({sideJob:site,reputation:record.mercenary?.reputation??0,scenario:site.scenario}))});if(scene)next.mercenary.scene=scene;
  if(jobRoute(site)?.watch>0)next.papers=usePapers(record.papers,nightBurn(heatGain(site,report)));
  if(staying)delete next.mercenary.homeward;
 }
 next.rentPaid=record.rentPaid??0;
 if(next.recruitment?.hired?.length){
  const company=companyCheckpoint?.roster??record.companyCheckpoint?.roster,loyalty=loyaltyAfter(record,{run:id,hired:next.recruitment.hired.filter(h=>h.serviceId!==record.temporaryHire?.serviceId),living:(company?.members??[]).map(m=>m.serviceId),went:snapshot?.positions?.map(p=>p.serviceId)??[],success:report.success===true,agents:recoverMissingSnapshot?[]:personnelAgents??[],died:(company?.fallen?.length??0)-(record.companyCheckpoint?.roster?.fallen?.length??0),late:monthsOwed(next),rivals:rivalsLeft(next).length>0});
  if(Object.keys(loyalty).length)next.loyalty=loyalty;else delete next.loyalty;
 }
 next.brokerTies=settleTies(record.brokerTies,next.settled);
 next.supplyRequests=settleBrokerRequests(record.supplyRequests,next.settled);
 if(report.success)next.valuables=addValuables(record.valuables,report.valuables,record.settled+1);
 next.blades=settleBlades(record.blades,recoverMissingSnapshot?[]:personnelAgents,report.success===true);
 next.armor=storeRecoveredArmor(settleArmor(record.armor,recoverMissingSnapshot?[]:personnelAgents),report.success?report.recoveredArmor:[]);
 if(companyCheckpoint)next.companyCheckpoint=companyCheckpoint;
 if(Object.hasOwn(record,'temporaryHire')){
  const lease=record.temporaryHire,roster=releaseTemporaryHire(companyCheckpoint?.roster,lease);
  if(!roster||!lease)return {accepted:false,reason:'temporary-hire',record,payment:null};
  next.companyCheckpoint={...companyCheckpoint,roster};
  next.recruitment={version:1,hired:record.recruitment.hired.filter(h=>h.serviceId!==lease.serviceId)};
  delete next.temporaryHire;
 }
 // Only a bound contract with a successful extraction supplies new medical evidence.
 // A failed one can only add to the previous record, never heal it; a missing save says nothing.
 if(record.mercenary?.active?.run===id&&!recoverMissingSnapshot&&Array.isArray(personnelAgents)){
  const activeIds=new Set(snapshot?.positions?.map(row=>row.serviceId)??personnelAgents.map(a=>campaignServiceIdentity(a)));
  const reserve=(companyCheckpoint?.roster?.members??[]).map(row=>row.serviceId).filter(id=>!activeIds.has(id));
  next.mercenaryInjuries=settleMercenaryInjuries(record.mercenaryInjuries,personnelAgents,report.success,reserve);
 }
 if(record.mercenary?.active?.run===id&&report.success===true){
  const wounds=sanitizeCampaignWounds(report.mercenaryWounds);
  if(snapshot?.companyRevision!==undefined){
   // The issued lineup is the only evidence for updated wounds. Benched
   // members retain their previous deficit; an unrelated identity cannot be healed.
   const ids=snapshot.positions.map(row=>row.serviceId);
   if(Object.keys(wounds).length===ids.length&&ids.every(id=>Object.hasOwn(wounds,id)))
    next.mercenaryWounds={...record.mercenaryWounds,...wounds};
  }else if(Object.keys(wounds).length===2)next.mercenaryWounds=wounds;
 }
 else if(record.mercenary?.active?.run===id&&snapshot?.companyRevision===undefined){
  const evidence=sanitizeCampaignWounds(report.mercenaryWounds);
  if(Object.keys(evidence).length===2)next.mercenaryWounds=failedWounds(record.mercenaryWounds,evidence);
 }
 const later=passTime(next,rushable);delete next.rush;if(later.rush)next.rush=later.rush;
 return writeEconomy(storage,next)?{accepted:true,record:next,payment,wear:worn.changes,recoveredJammers:gadgets.recovered,returnedRounds:rounds.returned}:{accepted:false,record,payment:null};
}

// An interrupted patron deployment must not leave the company permanently
// locked. Explicit recovery is permitted only when its snapshot is absent.
export const ACTIVE_MISSION_KEY='tactical-shadowops.mission.v1';
export function lostContractRecoveryStatus(storage){
 const record=readEconomy(storage),active=record.mercenary?.active,advance=record.mercenaryFinance?.advance;
 if(!active)return {available:false,reason:'no-active-contract'};
 if(record.personnelDeployment===null)return {available:false,reason:'invalid-personnel'};
 if(active.run!==record.issued||active.run<=record.settled||
    (advance&&(advance.id!==active.id||advance.run!==active.run)))return {available:false,reason:'inconsistent-run'};
 try{
  if(!storage||storage.getItem(ACTIVE_MISSION_KEY)!=null)return {available:false,reason:'save-present'};
 }catch{return {available:false,reason:'storage'};}
 return {available:true,run:active.run,id:active.id,amount:advance?.amount??0};
}
export function recoverLostContract(storage,expectedRun){
 const record=readEconomy(storage),status=lostContractRecoveryStatus(storage);
 if(!status.available||status.run!==expectedRun)return {accepted:false,record,payment:null,reason:status.available?'stale':status.reason};
 const job=SIDE_JOBS.find(j=>j.id===status.id);
 if(!job)return {accepted:false,record,payment:null,reason:'contract'};
 return settleRun(storage,status.run,{success:false,funding:'salvage'},null,{id:job.id,scenario:job.scenario},undefined,true);
}
// Preserve the original bytes before explicitly closing a syntactically
// damaged snapshot. A parseable save may still be recoverable by a later
// version; do not infer corruption from a schema we do not recognize.
export const CORRUPT_CONTRACT_ARCHIVE_PREFIX='tactical-shadowops:corrupt-contract-mission:v1:';
function malformedSnapshot(raw){
 if(typeof raw!=='string')return false;
 try{JSON.parse(raw);return false;}catch{return true;}
}
export function corruptContractRecoveryStatus(storage){
 const status=lostContractRecoveryStatus(storage);
 if(status.reason!=='save-present')return {available:false,reason:status.reason??'missing'};
 try{
  if(!malformedSnapshot(storage.getItem(ACTIVE_MISSION_KEY)))return {available:false,reason:'parseable'};
  const record=readEconomy(storage),active=record.mercenary?.active;
  if(!active)return {available:false,reason:'no-active-contract'};
  return {available:true,corrupt:true,run:active.run,id:active.id,amount:record.mercenaryFinance?.advance?.amount??0};
 }catch{return {available:false,reason:'storage'};}
}
export function recoverCorruptContract(storage,expectedRun){
 const record=readEconomy(storage),status=corruptContractRecoveryStatus(storage);
 const reject=reason=>({accepted:false,record,payment:null,reason});
 if(!status.available||status.run!==expectedRun)return reject(status.available?'stale':status.reason);
 const job=SIDE_JOBS.find(j=>j.id===status.id);
 if(!job)return reject('contract');
 let raw,key;
 try{
  raw=storage.getItem(ACTIVE_MISSION_KEY);
  if(!malformedSnapshot(raw))return reject('snapshot-changed');
  key=CORRUPT_CONTRACT_ARCHIVE_PREFIX+status.run;
  const previous=storage.getItem(key);
  if(previous!=null&&previous!==raw)return reject('archive-conflict');
  if(previous==null)storage.setItem(key,raw);
  if(storage.getItem(key)!==raw||storage.getItem(ACTIVE_MISSION_KEY)!==raw)return reject('archive-unverified');
 }catch{return reject('storage');}
 // Do not remove the original until the wallet closure commits. A failed
 // settlement leaves both copies intact and permits an explicit retry.
 const result=settleRun(storage,status.run,{success:false,funding:'salvage'},null,{id:job.id,scenario:job.scenario},undefined,true);
 if(!result.accepted)return result;
 let cleanupPending=true;
 try{
  if(storage.getItem(ACTIVE_MISSION_KEY)===raw)storage.removeItem(ACTIVE_MISSION_KEY);
  cleanupPending=storage.getItem(ACTIVE_MISSION_KEY)!=null;
 }catch{}
 return {...result,archiveKey:key,cleanupPending};
}
export function fundedMissionRecoveryStatus(storage){
 const record=readEconomy(storage),advance=record.mercenaryFinance?.advance,active=record.mercenary?.active;
 if(!advance||advance.run===null)return {available:false,reason:'no-funded-run'};
 if(record.personnelDeployment===null)return {available:false,reason:'invalid-personnel'};
 if(!active||active.id!==advance.id||active.run!==advance.run||
    record.issued!==advance.run||record.settled>=advance.run)return {available:false,reason:'inconsistent-run'};
 try{
  if(!storage||storage.getItem(ACTIVE_MISSION_KEY)!=null)return {available:false,reason:'save-present'};
 }catch{return {available:false,reason:'storage'};}
 return {available:true,run:advance.run,id:advance.id,amount:advance.amount};
}
export function recoverLostFundedMission(storage,expectedRun){
 const record=readEconomy(storage),status=fundedMissionRecoveryStatus(storage);
 if(!status.available||status.run!==expectedRun)return {accepted:false,record,payment:null,reason:status.available?'stale':status.reason};
 const job=SIDE_JOBS.find(j=>j.id===status.id);
 if(!job)return {accepted:false,record,payment:null,reason:'contract'};
 // No fabricated equipment usage or recovered loot. Failure settlement
 // closes the original run, applies its reputation loss and retains debt.
 return settleRun(storage,status.run,{success:false,funding:'salvage'},null,{id:job.id,scenario:job.scenario},undefined,true);
}

// All purchases use the same persistent record as mission payouts. A failed
// write cannot unlock a model or debit a transient wallet.
// Keep the legacy ownership projection in sync with finite counts. Existing
// trade eligibility is deliberately unchanged until the market/briefing slice.
function commitEquipmentTrade(storage,record,result,group,id,delta){
 if(!result.accepted)return result;
 const units={...record.equipmentUnits[group]};
 const next=(units[id]??0)+delta;
 if(!Number.isSafeInteger(next)||next<0)return {accepted:false,reason:'stock',record};
 if(next===0)delete units[id];else units[id]=next;
 if(delta>0&&!vendorAccess(record,group,id))return {accepted:false,reason:'reputation',record};
 const scrap=group==='weapons'&&id==='kyonshang'&&delta===-1;
 if(group==='weapons'&&delta<0&&(scrap||starterUnitsSold(record.starterUnitsSold)>0)&&Object.values(units).reduce((sum,n)=>sum+n,0)<2)return {accepted:false,reason:'minimum-kit',record};
 // Surplus starters are scrap. Models he does not normally stock go on the
 // counter one by one, as they were sold.
 const unlisted=group==='weapons'&&delta===-1&&!scrap&&(isStreetWeapon(id)||['beretta-92fs-22','glock17-22'].includes(id));
 const vendorStock=scrap||unlisted?record.vendorStock:changeVendorStock(record.vendorStock,group,id,-delta);
 if(!vendorStock)return {accepted:false,reason:delta>0?'sold-out':'overflow',record};
 const instances=group==='weapons'?reconcileWeaponInstances(record.equipmentUnits.weapons,units,record.weaponInstances,[...(record.issued>record.settled?deploymentSerials(record.weaponDeployment):[]),...(record.weaponInstances?.items??[]).filter(i=>i.edition||delta<0&&result.serial&&i.serial!==result.serial).map(i=>i.serial)]):{ok:true,ledger:record.weaponInstances};
 if(!instances.ok)return {accepted:false,reason:instances.reason,record};
 // A used gun keeps the state it was sold in.
 if(group==='weapons'&&delta===1&&Number.isSafeInteger(result.condition)&&instances.ledger){const serial=record.weaponInstances.nextSerial;instances.ledger={...instances.ledger,items:instances.ledger.items.map(i=>i.serial===serial?{...i,condition:result.condition}:i)};}
 const deployment=instances.ledger?pruneWeaponDeployment(record.weaponDeployment,instances.ledger):null;
 const sold=unlisted?record.weaponInstances?.items.find(i=>!instances.ledger.items.some(j=>j.serial===i.serial)):null;
 const updated=sanitizeEconomy({...(sold?putOnResale(result.record,'nexo',sold,result.refund):result.record),...(scrap?{starterUnitsSold:starterUnitsSold(record.starterUnitsSold)+1}:{}),weaponDeployment:deployment,weaponInstances:instances.ledger,vendorStock,equipmentUnits:{...record.equipmentUnits,[group]:units}});
 return writeEconomy(storage,updated)?{...result,record:updated}:{accepted:false,reason:'storage',record};
}
export function buyWeaponLicense(storage,id){
 const record=readEconomy(storage),result=purchaseWeapon(record,id);
 return commitEquipmentTrade(storage,record,result,'weapons',id,1);
}
// Freeze the one-time migration when entering the armory, before new choices.
export function initializeEconomyLicenses(storage){
 const record=readEconomy(storage);
 return {record,persisted:writeEconomy(storage,record)};
}

// Protect saved assignments and current in-memory choices. Sales are exposed
// only in predeployment armory; caller supplies live choices for both operatives.
export function sellWeaponLicense(storage,id,liveChoices={}){
 return sellEquipmentUnit(storage,'weapons',id,liveChoices);
}

export function buyAccessoryLicense(storage,id){
 const record=readEconomy(storage),result=purchaseAccessory(record,id);
 return commitEquipmentTrade(storage,record,result,'accessories',id,1);
}
export function sellAccessoryLicense(storage,id,liveChoices={}){
 const record=readEconomy(storage),result=sellAccessory(record,id,readDeployment(storage),liveChoices);
 return commitEquipmentTrade(storage,record,result,'accessories',id,-1);
}

export function buyStockLots(storage,id,quantity=1){
 const record=readEconomy(storage),result=buyAmmoLots(record,id,quantity);
 if(!result.accepted)return result;
 return writeEconomy(storage,result.record)?result:{accepted:false,reason:'storage',record};
}
export function sellStockLots(storage,id,quantity=1){
 const record=readEconomy(storage),result=sellAmmoLots(record,id,quantity);
 if(!result.accepted)return result;
 return writeEconomy(storage,result.record)?result:{accepted:false,reason:'storage',record};
}

// Buy back, from Joaquim's counter, a piece the crew sold him.
export function buyNexoResale(storage,id,expectedPrice){
 const record=readEconomy(storage),reject=reason=>({accepted:false,reason,record}),entry=record.resale?.items.find(i=>i.id===id&&i.seller==='nexo');
 if(record.issued>record.settled)return reject('deployed');
 if(!entry)return reject('sold-out');
 if(entry.price!==expectedPrice)return reject('stale');
 if(!(record.balance>=entry.price))return reject('funds');
 const before=record.equipmentUnits.weapons,weapons={...before,[entry.model]:(before[entry.model]??0)+1},made=reconcileWeaponInstances(before,weapons,record.weaponInstances);
 if(!made.ok)return reject(made.reason);
 const serial=record.weaponInstances.nextSerial;
 const next=sanitizeEconomy({...takeFromResale(record,id),balance:record.balance-entry.price,equipmentUnits:{...record.equipmentUnits,weapons},weaponInstances:{...made.ledger,items:made.ledger.items.map(i=>i.serial===serial?restoreResaleUnit(i,entry):i)}});
 if(!next.weaponInstances)return reject('invalid-ledger');
 return writeEconomy(storage,next)?{accepted:true,reason:null,price:entry.price,serial,record:next}:reject('storage');
}
// Finite-unit API, separate from legacy license callers until the UI migrates.
export function buyEquipmentUnit(storage,group,id){
 const record=readEconomy(storage),result=equipmentUnitTrade(record,group,id,'buy');
 return commitEquipmentTrade(storage,record,result,group,id,1);
}
export function sellEquipmentUnit(storage,group,id,liveChoices={},expected){
 const record=readEconomy(storage),result=equipmentUnitTrade(record,group,id,'sell',readDeployment(storage),liveChoices);
 if(result.accepted&&expected&&(result.serial!==expected.serial||result.refund!==expected.refund))return {accepted:false,reason:'stale',record};
 return commitEquipmentTrade(storage,record,result,group,id,-1);
}

// Sell the exact unit the player picked on the rack, never a sibling copy.
export function sellWeaponUnit(storage,serial,expectedRefund,liveChoices={}){
 const record=readEconomy(storage),plan=weaponUnitSalePlan(record,serial,readDeployment(storage),liveChoices);
 if(!plan.ok)return {accepted:false,reason:plan.reason,record};
 if(plan.serial!==serial||plan.refund!==expectedRefund)return {accepted:false,reason:'stale',record};
 const model=record.weaponInstances.items.find(i=>i.serial===serial).model;
 return commitEquipmentTrade(storage,record,{accepted:true,reason:null,refund:plan.refund,serial,record:{...record,balance:plan.balance+plan.refund}},'weapons',model,-1);
}

// The wallet once some guns are gone for good. Losing everything is allowed:
// there are always fists.
function withoutGuns(record,lost){
 const gone=record.weaponInstances.items.filter(i=>lost.has(i.serial)),items=record.weaponInstances.items.filter(i=>!lost.has(i.serial)),weapons={};for(const i of items)weapons[i.model]=(weapons[i.model]??0)+1;
 const ledger={version:1,nextSerial:record.weaponInstances.nextSerial,items};
 return {...record,starterUnitsSold:starterUnitsSold(record.starterUnitsSold)+gone.filter(g=>g.model==='kyonshang').length,weaponInstances:ledger,weaponDeployment:pruneWeaponDeployment(record.weaponDeployment,ledger),equipmentUnits:{...record.equipmentUnits,weapons}};
}
// A crate handed to somebody: what it costs, and what is left if it is opened.
function sendParcel(record,parcel,city,craft,back){
 if(!parcel?.serials?.length)return {price:0,lost:[],heat:null};
 const guns=(record.weaponInstances?.items??[]).filter(i=>parcel.serials.includes(i.serial));if(guns.length!==new Set(parcel.serials).size||!knownCarriers(record).some(c=>c.id===parcel.carrier))return null;
 const heat=record.mercenary?.heat??{},quote=parcelQuote(parcel.carrier,city,guns.map(g=>g.model),{heat:heat[city]??0,craft});if(!quote)return null;
 const lost=parcelLost(quote,city,record.settled,back)?guns:[],traced=new Set(record.mercenary?.traced??[]),hot=lost.some(g=>traced.has(g.serial));
 return {price:quote.price,carrier:quote.name,lost,heat:hot?{...heat,[city]:Math.min(HEAT_MOST,(heat[city]??0)+TRACED_HEAT)}:null};
}
function openedParcel(record,sent){
 if(!sent.lost.length)return record;const gone=new Set(sent.lost.map(g=>g.serial)),{traced=[],...rest}=record.mercenary??{},marks=traced.filter(s=>!gone.has(s));
 return {...withoutGuns(record,gone),...(record.mercenary?{mercenary:{...rest,...(marks.length?{traced:marks}:{}),...(sent.heat?{heat:sent.heat}:{})}}:{})};
}
export const knownThere=(record,city)=>!!brokerIn(city,record);
// Go somewhere without a job to do there, with whatever goes in the bags.
// `customs`: how they cross, and what was answered if
// somebody still stopped them.
export function travelTo(storage,city,serials=[],parcel=null,{pass='bribe',choice=null,wit=50,way=null}={}){
 const record=readEconomy(storage),reject=reason=>({accepted:false,reason,record});
 if(record.issued>record.settled||record.mercenary?.active)return reject('deployed');
 if(record.mercenary?.homeward)return reject('homeward');
 if(record.away)return reject('away');
 const owned=record.weaponInstances?.items??[],bags=owned.filter(i=>serials.includes(i.serial));if(bags.length!==new Set(serials).size||bags.length>MAX_BAGS)return reject('stale');
 if(parcel?.serials?.some(s=>serials.includes(s)))return reject('stale');
 const quote=travelQuote(city,bags.map(i=>i.model),crewCraft(storage),pass,way);if(!quote||!travelPasses(city,knownThere(record,city),way).includes(pass)||!destinations(record).some(d=>d.city===city))return reject('unknown');
 const sent=sendParcel(record,parcel,city,crewCraft(storage),false);if(!sent)return reject('stale');
 if(record.balance<quote.total+sent.price)return reject('funds');
 const trip=record.trips??0,stop=tripStop(city,bags.map(i=>i.model),trip,{wit,craft:crewCraft(storage),heat:record.mercenary?.heat?.[city]??0,pass,way,balance:record.balance-quote.total-sent.price,cover:papersWorn(record),masks:masksWorn(record),gloves:glovesOdd(record,city)});
 if(stop&&!(choice==='talk'||choice==='pay'&&!stop.broke))return {...reject('stopped'),stop};
 const paid=stop&&choice==='pay'?stop.price:0,seized=stop&&choice==='talk'&&!stop.talked?bags:[],marked=new Set(record.mercenary?.traced??[]),hot=seized.filter(g=>gunHot(g,marked.has(g.serial))).length;
 // A gun with a history costs a lawyer on top.
 const fine=paid+Math.min(hot*LAWYER,Math.max(0,record.balance-quote.total-sent.price-paid));
 const arrived=openedParcel(packBags(record,city,[...serials,...(parcel?.serials??[])]),sent),packed=seized.length?openedParcel(arrived,{lost:seized}):arrived,next=passTime(sanitizeEconomy({...packed,...(seized.length?{masks:seizeMasks(record.masks)}:{}),papers:quote.watch>0?usePapers(record.papers,crossingBurn(stop,seized.length>0)):record.papers,trips:trip+1,clock:normalizeClock(record.clock)+roadHours(record,city,way),balance:record.balance-quote.total-sent.price-fine,weaponDeployment:pruneWeaponDeployment(record.weaponDeployment,packed.weaponInstances)}));
 if(!next.away)return reject('invalid-ledger');
 return writeEconomy(storage,next)?{accepted:true,record:next,quote,parcel:sent,stop,fine,seized,hot}:reject('storage');
}
// The way back is never refused: whoever is broke pays what is left.
export function travelHome(storage,parcel=null,{way=null}={}){
 const record=readEconomy(storage),reject=reason=>({accepted:false,reason,record}),city=awayFrom(record);
 if(!city)return reject('home');const quote=travelQuote(city,[],50,'bribe',way);if(!quote)return reject('unknown');
 if(record.issued>record.settled||record.mercenary?.active)return reject('deployed');
 const sent=sendParcel(record,parcel,city,crewCraft(storage),true);if(!sent)return reject('stale');
 if(sent.price>record.balance)return reject('funds');
 const cost=Math.min(record.balance-sent.price,quote.back),carried=(record.weaponInstances?.items??[]).map(i=>i.serial).filter(s=>!parcel?.serials?.includes(s)),heat=record.mercenary?.heat?.[city]??0;
 const base=unpackBags(openedParcel(record,sent)),mercenary=base.mercenary&&carried.length?{...base.mercenary,homeward:{run:record.settled,city,heat,watch:quote.watch,serials:carried}}:base.mercenary;
 const next=passTime(sanitizeEconomy({...base,clock:normalizeClock(record.clock)+roadHours(record,city,way),papers:mercenary?.homeward||!(quote.watch>0)?record.papers:usePapers(record.papers,BURN.crossed),balance:record.balance-cost-sent.price,...(mercenary?{mercenary}:{})}));
 return writeEconomy(storage,next)?{accepted:true,record:next,cost,parcel:sent}:reject('storage');
}
// The road home with a warm trail behind: what goes in the river, and what the
// patrol finds. One durable write, so closing the page repeats nothing.
export const homewardGuns=record=>{const home=record?.mercenary?.homeward,traced=new Set(record?.mercenary?.traced??[]);return home?(record.weaponInstances?.items??[]).filter(i=>home.serials.includes(i.serial)).map(i=>({...i,traced:traced.has(i.serial),hot:gunHot(i,traced.has(i.serial))})):[];};
// A crew staying in a motel can dispose of local weapons before travelling.
export function discardAwayWeapons(storage,serials,sell=false){
 const record=readEconomy(storage),reject=reason=>({accepted:false,reason,record});
 if(!record.away||record.issued!==record.settled||record.mercenary?.active)return reject('deployed');
 const lost=new Set(serials),items=record.weaponInstances?.items??[];
 if(!lost.size||[...lost].some(serial=>!items.some(g=>g.serial===serial)))return reject('stale');
 const broker=brokerIn(record.away.city,record);if(sell&&!broker)return reject('unknown-broker');
 const traced=new Set(record.mercenary?.traced??[]),earned=sell?items.filter(g=>lost.has(g.serial)).reduce((sum,g)=>sum+contactPrice({...g,traced:traced.has(g.serial)}),0):0;
 const mercenary={...record.mercenary,traced:[...traced].filter(s=>!lost.has(s))};
 const next=sanitizeEconomy({...withoutGuns(record,lost),mercenary,balance:record.balance+earned});
 return next.weaponInstances&&writeEconomy(storage,next)?{accepted:true,record:next,earned}:reject('storage');
}
export const homewardContact=record=>{const city=record?.mercenary?.homeward?.city;return city?(contactIn(record.mercenary,city,SIDE_JOBS)??(brokerIn(city,record)?CONTACTS[city]:null)):null;};
// Who they say they are at the next window. Free to change until then.
export function choosePapers(storage,id){
 const record=readEconomy(storage),papers=record.issued>record.settled?null:wearPapers(record.papers,id);if(!papers)return {accepted:false,record};
 const next=sanitizeEconomy({...record,papers});return writeEconomy(storage,next)?{accepted:true,record:next}:{accepted:false,record};
}
// Somebody else's gun, left where the police will trip over it. If it holds, all
// they had open in that town goes to him, and nobody waits at the border.
export const sceneGuns=record=>(record?.weaponInstances?.items??[]).filter(i=>record.mercenary?.scene?.serials.includes(i.serial));
export function leaveAtScene(storage,run,serial){
 const record=readEconomy(storage),reject=reason=>({accepted:false,reason,record}),old=record.mercenary?.scene;if(!old||old.run!==run)return reject('stale');
 const {scene,...calm}=record.mercenary,save=(next,facts)=>{const clean=sanitizeEconomy(next);return clean.weaponInstances&&writeEconomy(storage,clean)?{accepted:true,record:clean,...facts}:reject('storage');};
 if(serial===null)return save({...record,mercenary:calm},{gun:null,held:false});
 const gun=sceneGuns(record).find(g=>g.serial===serial);if(!gun)return reject('refused');
 const held=frameHolds(scene,gun),{heat={},homeward,traced=[],framed=[],trail=[],...rest}=calm,past=held?trail.filter(c=>c.city!==scene.city):trail,warm={...heat},marks=traced.filter(s=>s!==serial),bags=homeward?.serials.filter(s=>s!==serial)??[];
 if(held)delete warm[scene.city];else warm[scene.city]=Math.min(HEAT_MOST,(warm[scene.city]??0)+FRAME_SLIP);
 const road=homeward&&!(held&&homeward.city===scene.city)&&bags.length?{...homeward,serials:bags,...(homeward.city===scene.city?{heat:Math.min(HEAT_MOST,homeward.heat+FRAME_SLIP)}:{})}:null;
 const mercenary={...rest,...(past.length?{trail:past}:{}),...(Object.keys(warm).length?{heat:warm}:{}),...(marks.length?{traced:marks}:{}),...(held||framed.length?{framed:held?[...framed,gunOwner(gun).id]:framed}:{}),...(road?{homeward:road}:{})};
 return save({...withoutGuns(record,new Set([serial])),mercenary},{gun,held});
}
// Nobody's gun, only cases of the right kind and a word in the right bar. If it
// holds the night goes to that gang, cases and all; if not, they look harder.
export function blameGang(storage,run){
 const record=readEconomy(storage),reject=reason=>({accepted:false,reason,record}),old=record.mercenary?.scene;if(!old?.gang||old.run!==run)return reject('stale');
 const {scene,heat={},blamed={},...rest}=record.mercenary,held=gangHolds(scene,blamed),warm={...heat},now=Math.max(0,Math.min(HEAT_MOST,(warm[scene.city]??0)+(held?-GANG_COOLS:GANG_SLIP)));
 if(now)warm[scene.city]=now;else delete warm[scene.city];
 const mercenary={...rest,...(Object.keys(warm).length?{heat:warm}:{}),blamed:{...blamed,[scene.gang]:(blamed[scene.gang]??0)+1}},evidence=held?(record.ballisticEvidence??[]).filter(row=>row.run!==run||row.city!==scene.city):record.ballisticEvidence;
 const clean=sanitizeEconomy({...record,mercenary,ballisticEvidence:evidence});
 return clean.weaponInstances&&writeEconomy(storage,clean)?{accepted:true,record:clean,held,gang:scene.gang}:reject('storage');
}
export function crossHome(storage,run,dumped=[],handed=[]){
 const record=readEconomy(storage),home=record.mercenary?.homeward,reject=reason=>({accepted:false,reason,record});
 if(!home||home.run!==run)return reject('stale');
 const guns=homewardGuns(record),bought=homewardContact(record)?guns.filter(g=>handed.includes(g.serial)&&!dumped.includes(g.serial)):[],kept=guns.filter(g=>!dumped.includes(g.serial)&&!bought.includes(g)),cover=papersWorn(record),result=crossing(home,kept,crewCraft(storage),cover);
 const lost=new Set([...guns.filter(g=>dumped.includes(g.serial)),...bought,...(result.caught?kept:[])].map(g=>g.serial));
 const left=withoutGuns(record,lost),items=left.weaponInstances.items;
 const earned=bought.reduce((sum,g)=>sum+contactPrice(g),0),fine=Math.min(record.balance+earned,result.fine),{homeward,traced=[],heat,...rest}=record.mercenary,marks=traced.filter(s=>!lost.has(s));
 const warm={...heat};if(result.hot)warm[home.city]=Math.min(HEAT_MOST,(warm[home.city]??0)+TRACED_HEAT);
 const mercenary={...rest,reputation:Math.max(0,rest.reputation-(result.hot?TRACED_REPUTATION:0)),...(marks.length?{traced:marks}:{}),...(Object.keys(warm).length?{heat:warm}:{})};
 const papers=home.watch>0?usePapers(record.papers,result.caught?BURN.caught:BURN.crossed):record.papers,next=sanitizeEconomy({...left,papers,balance:record.balance+earned-fine,mercenary});
 if(!next.weaponInstances||next.weaponInstances.items.length!==items.length)return reject('invalid-ledger');
 return writeEconomy(storage,next)?{accepted:true,record:next,...result,...(result.caught&&cover?{papers:cover}:{}),fine,earned,seized:result.caught?kept:[],thrown:guns.filter(g=>dumped.includes(g.serial)).length}:reject('storage');
}

// Blue light through the blinds: money for the patrol, or out the back with
// what they are wearing. One write, and that night is over.
export function raidFacts(record){
 const heat=record?.mercenary?.heat?.[HOME_CITY]??0,worn=new Set(Object.values(record?.weaponDeployment?.assignments??{}).flatMap(row=>Object.values(row??{})).filter(Number.isSafeInteger));
 return {due:raidDue(record),heat,price:raidPrice(heat),leaves:raidLeaves(record,worn)};
}
// Running out the back there is a hand free for one gun, no more.
export function settleRaid(storage,run,choice,saved=null){
 const record=readEconomy(storage),reject=reason=>({accepted:false,reason,record}),facts=raidFacts(record);
 if(!facts.due||record.settled!==run)return reject('stale');
 if(choice!=='pay'&&choice!=='run')return reject('unknown');
 if(choice==='pay'&&record.balance<facts.price)return reject('funds');
 if(saved!==null&&(choice!=='run'||!facts.leaves.some(g=>g.serial===saved)))return reject('unknown');
 const taken=choice==='run'?facts.leaves.filter(g=>g.serial!==saved):[],left=taken.length?withoutGuns(record,new Set(taken.map(g=>g.serial))):record,heat={...record.mercenary.heat,[HOME_CITY]:choice==='pay'?RAID_PAID:RAID_FLED};
 const next=sanitizeEconomy({...left,balance:record.balance-(choice==='pay'?facts.price:0),mercenary:{...record.mercenary,heat,raided:run}});
 if(!next.weaponInstances||next.weaponInstances.items.length!==left.weaponInstances.items.length)return reject('invalid-ledger');
 return writeEconomy(storage,next)?{accepted:true,record:next,taken,paid:choice==='pay'?facts.price:0}:reject('storage');
}

// Whoever is on the crew's trail: paid, fooled or left waiting, in one write.
export function settleHunt(storage,run,choice){
 const record=readEconomy(storage);if(record.settled!==run)return {accepted:false,reason:'stale',record};
 const made=huntChoice(record,choice);if(!made.accepted)return made;
 const next=sanitizeEconomy(made.record);return writeEconomy(storage,next)?{...made,record:next}:{accepted:false,reason:'storage',record};
}

// The credit debit and dossier entitlement share one durable wallet write.
export function buyReconnaissance(storage,key,expectedTier){
 const record=readEconomy(storage),quote=reconQuote(record,key);
 const reject=reason=>({accepted:false,reason,record});
 if(!quote.ok)return reject(quote.reason);
 if(quote.tier!==expectedTier)return reject('stale');
 const next={...record,balance:record.balance-quote.cost,recon:{key,issued:record.issued,tier:quote.tier+1}};
 return writeEconomy(storage,next)?{accepted:true,record:next}:reject('storage');
}

// Something arranged for tonight: paid now, and only good for this job.
export function buyPreparation(storage,key,id){
 const record=readEconomy(storage),quote=prepQuote(record,key,id);
 if(!quote.ok)return {accepted:false,reason:quote.reason,record};
 const next={...record,balance:record.balance-quote.cost,prep:{key,issued:record.issued,id}};
 return writeEconomy(storage,next)?{accepted:true,record:next}:{accepted:false,reason:'storage',record};
}

export function changeMagazines(storage,action,target,expected){
 const record=readEconomy(storage),plan=planMagazineChange(record,action,target,expected);
 if(!plan.accepted)return plan;
 return writeEconomy(storage,plan.record)?plan:{accepted:false,reason:'storage',record};
}
export function renameEquipmentUnit(storage,serial,value,expected){
 const record=readEconomy(storage),plan=planWeaponNickname(record,serial,value,expected);
 if(!plan.accepted||plan.record===record)return plan;
 return writeEconomy(storage,plan.record)?plan:{accepted:false,reason:'storage',record};
}
export function upgradeEquipmentUnit(storage,serial,id,expectedTraits){
 const record=readEconomy(storage),plan=planWeaponUpgrade(record,serial,id,expectedTraits);
 if(!plan.accepted)return plan;
 return writeEconomy(storage,plan.record)?plan:{accepted:false,reason:'storage',record};
}
export function convertEquipmentCaliber(storage,serial,expectedModel,liveChoices={}){
 const record=readEconomy(storage),plan=planCaliberConversion(record,serial,expectedModel,[readDeployment(storage),liveChoices]);
 if(!plan.accepted)return plan;
 return writeEconomy(storage,plan.record)?plan:{accepted:false,reason:'storage',record};
}
export function tagEquipmentUnit(storage,serial,tag,expected){
 const record=readEconomy(storage),plan=planWeaponTag(record,serial,tag,expected);
 if(!plan.accepted||plan.record===record)return plan;
 return writeEconomy(storage,plan.record)?plan:{accepted:false,reason:'storage',record};
}
// Internal contract for future workshop UI. No caller enables the feature
// before configuration-aware deployment and ammunition are validated.
export function configureEquipmentUnit(storage,serial,next,expected){
 const record=readEconomy(storage),plan=planWeaponConfiguration(record,serial,next,expected);
 if(!plan.accepted||plan.record===record)return plan;
 return writeEconomy(storage,plan.record)?plan:{accepted:false,reason:'storage',record};
}
// Who wears which vest, and patching one up. Never during an operation.
export function changeArmor(storage,action,id,value){
 const record=readEconomy(storage);if(record.issued>record.settled)return {accepted:false,reason:'deployed',record};
 const worn=action==='wear'?wearArmor(record.armor,id,value):null;
 const result=action==='repair'?repairArmor(record,id,value):worn?{accepted:true,record:{...record,armor:worn}}:{accepted:false,reason:'missing',record};
 if(!result.accepted)return result;
 return writeEconomy(storage,result.record)?result:{accepted:false,reason:'storage',record};
}
const FOUNDERS=[{name:'Vega'},{name:'Echo'}];
export function decideLooseEnd(storage,id,choice){
 const made=settleLooseEnd(readEconomy(storage),id,choice);if(!made.accepted)return made;
 return writeEconomy(storage,made.record)?made:{accepted:false,reason:'storage',record:readEconomy(storage)};
}
export function changeSupply(storage,seat,id,delta){
 const record=readEconomy(storage);if(record.issued>record.settled)return {accepted:false,reason:'deployed',record};
 const supplies=moveSupply(record.supplies,seat,id,delta);if(!supplies)return {accepted:false,reason:'missing',record};
 const next=sanitizeEconomy({...record,supplies});return writeEconomy(storage,next)?{accepted:true,record:next}:{accepted:false,reason:'storage',record};
}
function buyMask(storage,item=MASK,slot='masks'){
 const record=readEconomy(storage),reject=reason=>({accepted:false,reason,record});if(record.issued>record.settled)return reject('deployed');
 const held=addMask(record[slot]);if(!held)return reject('sold-out');if(record.balance<item.price)return reject('funds');
 const next={...record,[slot]:held,balance:record.balance-item.price};return writeEconomy(storage,next)?{accepted:true,price:item.price,record:next}:reject('storage');
}
export function changeMask(storage,seat,on,slot='masks'){
 const record=readEconomy(storage);if(record.issued>record.settled)return {accepted:false,reason:'deployed',record};
 const held=wearMask(record[slot],seat,on);if(!held)return {accepted:false,reason:'missing',record};
 const next={...record,[slot]:held};return writeEconomy(storage,next)?{accepted:true,record:next}:{accepted:false,reason:'storage',record};
}
export function changeBlade(storage,id,seat){
 const record=readEconomy(storage);if(record.issued>record.settled)return {accepted:false,reason:'deployed',record};
 const blades=carryBlade(record.blades,id,seat);if(!blades)return {accepted:false,reason:'missing',record};
 const next={...record,blades};return writeEconomy(storage,next)?{accepted:true,record:next}:{accepted:false,reason:'storage',record};
}
// The best smuggler of the pair packs the bags.
export function crewCraft(storage){
 const career=readCareer(storage),active=readRoster(storage)?.active??FOUNDERS;
 return Math.max(50,...active.map(o=>smuggleFromCareer(operativeCareer(career,o),o)));
}
// The best hand of the current pair works the bench.
export function crewGunsmith(storage){
 const career=readCareer(storage),active=readRoster(storage)?.active??[];
 return Math.max(50,...active.map(o=>gunsmithFromCareer(operativeCareer(career,o))));
}
// Abroad there is only what the crew can do on a motel table.
// Their own bench needs light; on the road there is always a lamp.
export const repairShopKnown=(record,shop)=>shop==='crew'?!!record?.away||!lightsOut(record):shop==='nexo'?!record?.away:brokerKnown(record,shop)&&brokerHere(record,shop);
export function settleRent(storage,months,expected){
 const plan=payRent(readEconomy(storage),months,expected);if(!plan.accepted)return plan;
 return writeEconomy(storage,plan.record)?plan:{accepted:false,reason:'storage',record:readEconomy(storage)};
}
export function maintainEquipmentUnit(storage,serial,expectedCondition,options={}){
 const record=readEconomy(storage);if(!repairShopKnown(record,options.shop??'nexo'))return {accepted:false,reason:'unknown-shop',record};
 const plan=planMaintenance(record,serial,expectedCondition,{...options,gunsmith:crewGunsmith(storage)});
 if(!plan.accepted)return plan;
 return writeEconomy(storage,plan.record)?plan:{accepted:false,reason:'storage',record};
}

// Clinic quotes are derived from the current roster, career and wallet.
// The actual debit and deficit clearance share one wallet write.
function clinicMembers(storage,record){
 if(Object.hasOwn(record,'companyCheckpoint')){
  const state=companyForSigning(storage,record);
  return state.ok?state.checkpoint.roster.members.map(row=>({name:row.callsign,serviceId:row.serviceId})):[];
 }
 return (readRoster(storage)?.active??[]).map(row=>({name:row.slot,serviceId:row.serviceId}));
}
export function readMercenaryClinicPatients(storage){
 const record=readEconomy(storage),career=readCareer(storage);
 const patients=clinicMembers(storage,record).map(row=>({...row,maxHp:maxHealth(skillsFromTotals(operativeCareer(career,row.serviceId)))}));
 return campaignMedicalPreview(patients,record.mercenaryWounds).map(patient=>{const limbs=record.mercenaryInjuries?.[campaignServiceIdentity(patient)];return limbs?{...patient,limbs}:patient;});
}
function currentTreatmentQuote(storage,record,id){
 if(!clinicMembers(storage,record).some(row=>row.serviceId===id))return {ok:false,reason:'inactive-operative'};
 const service=operativeCareer(readCareer(storage),id);
 return mercenaryTreatmentQuote(record,id,maxHealth(skillsFromTotals(service)));
}
export function quoteMercenaryTreatment(storage,id){
 return currentTreatmentQuote(storage,readEconomy(storage),id);
}
export function treatMercenary(storage,id,expected){
 const record=readEconomy(storage),quote=currentTreatmentQuote(storage,record,id);
 const reject=reason=>({accepted:false,reason,record});
 if(!quote.ok)return reject(quote.reason);
 if(!expected||!['id','issued','deficit','maxHp','hp','missing','cost'].every(k=>quote[k]===expected[k])||JSON.stringify(quote.injury)!==JSON.stringify(expected.injury))return reject('stale');
 const injuries={...record.mercenaryInjuries};delete injuries[id];
 const next={...record,balance:record.balance-quote.cost,mercenaryWounds:{...record.mercenaryWounds,[id]:0},mercenaryInjuries:injuries};
 return writeEconomy(storage,next)?{accepted:true,record:next,healed:quote.missing,cost:quote.cost}:reject('storage');
}

// Two days indoors: paid once, and whoever was in a hurry did not wait.
export function restCrew(storage,clock){
 const record=readEconomy(storage),quote=restQuote(record),reject=reason=>({accepted:false,reason,record});
 if(!quote.ok)return reject(quote.reason);if(quote.clock!==clock)return reject('stale');
 const next=passTime(sanitizeEconomy(rested(record)));
 return writeEconomy(storage,next)?{accepted:true,record:next}:reject('storage');
}
export function identifyEquipmentUnit(storage,serial,expectedCost){
 const record=readEconomy(storage),plan=planIdentification(record,serial,expectedCost);
 if(!plan.accepted)return plan;
 return writeEconomy(storage,plan.record)?plan:{accepted:false,reason:'storage',record};
}

// Persistent market transactions for tactical consumables.
export function tradeJammerStock(storage,quantity=1,selling=false){
 const record=readEconomy(storage),plan=tradeJammers(record,quantity,selling);
 if(!plan.accepted)return plan;
 return writeEconomy(storage,plan.record)?plan:{accepted:false,reason:'storage',record};
}

 // Contacts other than Joaquim: one persisted write per deal, at the quoted price.
// The policeman types a number in, or lends his copy of the file for one night.
const deskReject=(record,reason)=>({accepted:false,reason,record});
const atDesk=(record,broker)=>brokerById(broker)?.desk!==true||!brokerKnown(record,broker)?'unknown-broker':!brokerHere(record,broker)?'elsewhere':record.issued>record.settled?'deployed':copAnswers(record)?null:'hush';
const looked=record=>({lookups:{run:record.settled,count:LOOKUPS-lookupsLeft(record)+1}});
function checkGun(record,broker,serial,expected){
 const no=atDesk(record,broker),gun=(record.weaponInstances?.items??[]).find(i=>i.serial===serial),checked=record.mercenary?.checked??[];
 if(no)return deskReject(record,no);if(!gun||checked.includes(serial))return deskReject(record,'refused');if(!lookupsLeft(record))return deskReject(record,'watched');if(expected!==CHECK_PRICE)return deskReject(record,'stale');if(record.balance<CHECK_PRICE)return deskReject(record,'funds');
 return {accepted:true,reason:null,record:{...record,balance:record.balance-CHECK_PRICE,mercenary:{...record.mercenary,checked:[serial,...checked],...looked(record)}}};
}
// The name behind the number costs extra, and he only has it for some.
function nameOwner(record,broker,serial,expected){
 const no=atDesk(record,broker),gun=(record.weaponInstances?.items??[]).find(i=>i.serial===serial),named=record.mercenary?.named??[];
 if(no)return deskReject(record,no);if(!gun||!record.mercenary?.checked?.includes(serial)||named.includes(serial)||!gunOwner(gun))return deskReject(record,'refused');if(!lookupsLeft(record))return deskReject(record,'watched');if(expected!==NAME_PRICE)return deskReject(record,'stale');if(record.balance<NAME_PRICE)return deskReject(record,'funds');
 return {accepted:true,reason:null,record:{...record,balance:record.balance-NAME_PRICE,mercenary:{...record.mercenary,named:[serial,...named],...looked(record)}}};
}
function buyBetranRecon(record,broker,id,expected){
 const no=atDesk(record,broker),job=betranReconJobs(record).find(j=>j.id===id);
 if(no)return deskReject(record,no);if(!job||betranReconMatches(record,job))return deskReject(record,'refused');if(!lookupsLeft(record))return deskReject(record,'watched');if(expected!==BETRAN_RECON_PRICE)return deskReject(record,'stale');if(record.balance<BETRAN_RECON_PRICE)return deskReject(record,'funds');
 return {accepted:true,reason:null,record:{...record,balance:record.balance-BETRAN_RECON_PRICE,betranRecon:{issued:record.issued,jobId:job.id,scenario:job.scenario},mercenary:{...record.mercenary,...looked(record)}}};
}
function buyPoliceFile(record,broker,expected){
 const no=atDesk(record,broker);if(no)return deskReject(record,no);if(record.mercenary?.tip===record.settled||!record.settled)return deskReject(record,'refused');if(expected!==TIP_PRICE)return deskReject(record,'stale');if(record.balance<TIP_PRICE)return deskReject(record,'funds');
 return {accepted:true,reason:null,record:{...record,balance:record.balance-TIP_PRICE,mercenary:{...record.mercenary,tip:record.settled}}};
}
function buyRoadFile(record,broker,expected){
 const no=atDesk(record,broker);if(no)return deskReject(record,no);if(record.mercenary?.road===record.settled||!record.settled||!roadFile(record))return deskReject(record,'refused');if(expected!==ROAD_PRICE)return deskReject(record,'stale');if(record.balance<ROAD_PRICE)return deskReject(record,'funds');
 return {accepted:true,reason:null,record:{...record,balance:record.balance-ROAD_PRICE,mercenary:{...record.mercenary,road:record.settled}}};
}
// What is known of a gun: nothing at all until somebody has looked it up.
export function knownRecord(record,gun){
 if(!gun||!(record?.mercenary?.checked??[]).includes(gun.serial))return null;
 const traced=(record.mercenary.traced??[]).includes(gun.serial),ballistics=traced?(record.ballisticEvidence??[]).filter(row=>row.serial===gun.serial&&row.matchAt<=record.settled):[];const owner=gunOwner(gun),named=!!owner&&(record.mercenary.named??[]).includes(gun.serial);
 return {level:gunRecord(gun,traced),tale:gunTale(gun),traced,...(ballistics.length?{ballistics}:{}),...(owner&&!named?{askable:true}:{}),...(named?{owner,who:ownerWords(owner,record.mercenary.framed)}:{})};
}
export function tradeWithBroker(storage,action,broker,id,expected,liveChoices={}){
 const record=readEconomy(storage);
 const result=action==='promise'?promiseToBroker(record,broker):action==='buy'?buyFromBroker(record,broker,id,expected):action==='check-gun'?checkGun(record,broker,id,expected):action==='name-owner'?nameOwner(record,broker,id,expected):action==='police-file'?buyPoliceFile(record,broker,expected):action==='site-file'?buyBetranRecon(record,broker,id,expected):action==='road-file'?buyRoadFile(record,broker,expected):action==='sell-find'?sellFind(record,broker,id,expected):action==='sell-blade'?sellBlade(record,broker,id,expected):sellToBroker(record,broker,id,expected,readDeployment(storage),liveChoices);
 if(!result.accepted)return result;
 const next=sanitizeEconomy({...result.record,weaponDeployment:result.record.weaponInstances?pruneWeaponDeployment(record.weaponDeployment,result.record.weaponInstances):null});
 if(!next.weaponInstances)return {accepted:false,reason:'invalid-ledger',record};
 return writeEconomy(storage,next)?{...result,record:next}:{accepted:false,reason:'storage',record};
}
// Joaquim's counter: same gestures as any other contact, over his own ledger.
export function tradeWithNexo(storage,action,id,expected,liveChoices={}){
 const record=readEconomy(storage),reject=reason=>({accepted:false,reason,record});
 if(!brokerHere(record,'nexo'))return reject('elsewhere');
 if(action==='repair')return maintainEquipmentUnit(storage,id,expected);
 if(action==='analyse')return identifyEquipmentUnit(storage,id,expected);
 const [kind,key]=String(id).split(/:(.*)/s);
 if(action==='buy'){
  const offer=nexoOffers(record).find(o=>o.id===id);
  if(!offer)return reject('sold-out');if(offer.price!==expected)return reject('stale');
  if(offer.request||offer.kind==='magazine'){const result=buyMarketSupply(record,{id:'nexo'},offer,expected);return result.accepted&&writeEconomy(storage,result.record)?result:result.accepted?reject('storage'):result;}
  return kind==='w'?buyEquipmentUnit(storage,'weapons',key):kind==='a'?buyEquipmentUnit(storage,'accessories',key):kind==='l'?buyStockLots(storage,key):kind==='j'?tradeJammerStock(storage,1):kind==='k'?key==='gloves'?buyMask(storage,GLOVES,'gloves'):buyMask(storage):kind==='r'?buyNexoResale(storage,Number(key),expected):buyNexoSpecialEdition(storage,Number(key));
 }
 if(action!=='sell')return reject('unknown');
 const row=nexoSaleRows(record,readDeployment(storage),liveChoices).find(r=>r.serial===id);
 if(!row)return reject('refused');if(row.refund!==expected)return reject('stale');
 return row.kind==='weapon'?sellWeaponUnit(storage,id,expected,liveChoices):kind==='a'?sellEquipmentUnit(storage,'accessories',key,liveChoices):kind==='l'?sellStockLots(storage,key):tradeJammerStock(storage,1,true);
}
 // Special offers never consume normal shelf stock. One unique unit, exact
 // quote, one persisted debit; the ordinary model sale cannot dispose of it.
export function buyNexoSpecialEdition(storage,expectedRun){
 const record=readEconomy(storage),plan=specialOfferPlan(record,expectedRun);
 const reject=reason=>({accepted:false,reason,record});
 if(!plan.ok)return reject(plan.reason);
 if(record.issued>record.settled)return reject('deployed');
 const model=plan.offer.model,before=record.equipmentUnits.weapons;
 const weapons={...before,[model]:(before[model]??0)+1};
 const result=reconcileWeaponInstances(before,weapons,record.weaponInstances);
 if(!result.ok)return reject(result.reason);
 const serial=record.weaponInstances.nextSerial;
 const ledger={...result.ledger,items:result.ledger.items.map(item=>item.serial===serial?{...item,edition:plan.offer.edition}:item)};
 const next=sanitizeEconomy({...record,balance:record.balance-plan.price,equipmentUnits:{...record.equipmentUnits,weapons},weaponInstances:ledger,nexoSpecialOffer:null});
 if(!next.weaponInstances)return reject('invalid-ledger');
 return writeEconomy(storage,next)?{accepted:true,price:plan.price,record:next,serial}:reject('storage');
}

// No UI can charge until deployment can select contracted identities.
// Record the debit and identity together; a failed write cannot half-hire.
export function quoteRecruitment(storage,id){
 return recruitmentQuote(readEconomy(storage),id);
}
export function hireRecruit(storage,id,expected){
 const record=readEconomy(storage),quote=recruitmentQuote(record,id);
 const reject=reason=>({accepted:false,reason,record});
 if(Object.hasOwn(record,'companyCheckpoint'))return reject('company-managed');
 if(!quote.ok)return reject(quote.reason);
 if(!expected||!['id','serviceId','cost','issued'].every(key=>expected[key]===quote[key]))return reject('stale');
 const hire={id,serviceId:quote.serviceId,signedAfterRun:record.issued};
 const next={...record,balance:record.balance-quote.cost,recruitment:{version:1,hired:[...(record.recruitment?.hired??[]),hire]}};
 return writeEconomy(storage,next)?{accepted:true,record:next,hire}:reject('storage');
}

 // Not wired to the game. Keep legacy lifecycle writes separate until
 // the real deployment and casualty paths switch to company identity.
function companyForSigning(storage,wallet){
 const legacy=readRoster(storage);
 if(!legacy)return {ok:false,reason:'invalid-roster'};
 if(Object.hasOwn(wallet,'companyCheckpoint')){
  const checkpoint=wallet.companyCheckpoint;
  if(!checkpoint)return {ok:false,reason:'invalid-company'};
  if(checkpoint.legacyRevision!==legacy.revision)return {ok:false,reason:'roster-changed'};
  return {ok:true,checkpoint};
 }
 if(wallet.recruitment?.hired?.length)return {ok:false,reason:'legacy-contracts'};
 const roster=companyFromLegacyRoster(legacy);
 return roster?{ok:true,checkpoint:{legacyRevision:legacy.revision,roster}}:{ok:false,reason:'invalid-roster'};
}
export function quoteStoredCompanyHire(storage,id){
 const record=readEconomy(storage),state=companyForSigning(storage,record);
 if(record.temporaryHire)return {ok:false,reason:'temporary-hire'};
 return state.ok?quoteCompanyHire(state.checkpoint.roster,record,id):state;
}
export function signStoredCompanyHire(storage,id,expected){
 const record=readEconomy(storage),state=companyForSigning(storage,record);
 const reject=reason=>({accepted:false,reason,record});
 if(!state.ok)return reject(state.reason);
 if(record.temporaryHire)return reject('temporary-hire');
 const {legacyRevision,roster}=state.checkpoint;
 const plan=planCompanyHire(roster,record,id,expected);
 if(!plan.ok)return reject(plan.reason);
 const next={...plan.wallet,companyCheckpoint:{legacyRevision,roster:plan.company}};
 return writeEconomy(storage,next)?{accepted:true,record:next,hire:plan.hire}:reject('storage');
}

 // Existing signed rosters only; reading the briefing never migrates or charges.
// Their part of the take, or what it costs to fill an empty chair again.
export function shareWith(storage,serviceId,expected){
 const made=giveShare(readEconomy(storage),serviceId,expected);if(!made.accepted)return made;
 const next=sanitizeEconomy(made.record);return writeEconomy(storage,next)?{...made,record:next}:{...made,accepted:false,reason:'storage'};
}
export function readCompanyBriefing(storage){
 const wallet=readEconomy(storage);
 if(!Object.hasOwn(wallet,'companyCheckpoint'))return null;
 const state=companyForSigning(storage,wallet);
 if(!state.ok)return state;
 const roster=state.checkpoint.roster,candidates=deploymentCandidates(roster,wallet);
 return candidates?{ok:true,revision:roster.revision,selectedIds:roster.deployed.map(row=>row.serviceId),candidates}:{ok:false,reason:'invalid-personnel'};
}

// The contract booking and company admission are one wallet write. No
// permanent recruitment fee, second member, or unbound operation can slip in.
export function quoteTemporaryHire(storage,id,jobId){
 const record=readEconomy(storage),state=companyForSigning(storage,record);
 if(!state.ok)return state;
 if(Object.hasOwn(record,'temporaryHire'))return {ok:false,reason:'temporary-hire'};
 if(!sideJobOffers(record).some(j=>j.id===jobId)||record.mercenaryFinance?.advance&&record.mercenaryFinance.advance.id!==jobId)return {ok:false,reason:'contract'};
 const quote=quoteCompanyHire(state.checkpoint.roster,record,id,{temporary:true});
 return quote.ok?{...quote,jobId}:quote;
}
export function signTemporaryHire(storage,id,jobId,expected){
 const record=readEconomy(storage),quote=quoteTemporaryHire(storage,id,jobId),state=companyForSigning(storage,record);
 const reject=reason=>({accepted:false,reason,record});
 if(!quote.ok||!state.ok)return reject(quote.reason??state.reason);
 if(expected?.jobId!==jobId)return reject('stale');
 const {legacyRevision,roster}=state.checkpoint,plan=planCompanyHire(roster,record,id,expected,{temporary:true});
 if(!plan.ok)return reject(plan.reason);
 const temporaryHire={id,serviceId:quote.serviceId,jobId,cost:quote.cost,issued:record.issued,previous:roster.deployed.map(row=>row.serviceId)};
 const next={...plan.wallet,companyCheckpoint:{legacyRevision,roster:plan.company},temporaryHire};
 return writeEconomy(storage,next)?{accepted:true,record:next,hire:plan.hire}:reject('storage');
}
export function cancelTemporaryHire(storage){
 const record=readEconomy(storage),lease=record.temporaryHire,state=companyForSigning(storage,record);
 const reject=reason=>({accepted:false,reason,record});
 if(!lease||record.issued!==record.settled||!state.ok)return reject('temporary-hire');
 const roster=releaseTemporaryHire(state.checkpoint.roster,lease);
 if(!roster||record.balance>Number.MAX_SAFE_INTEGER-lease.cost)return reject('invalid-company');
 const next={...record,balance:record.balance+lease.cost,companyCheckpoint:{...state.checkpoint,roster},recruitment:{version:1,hired:record.recruitment.hired.filter(h=>h.serviceId!==lease.serviceId)}};
 delete next.temporaryHire;
 return writeEconomy(storage,next)?{accepted:true,record:next}:reject('storage');
}
const requestBroker=(wallet,id)=>id==='nexo'?{id:'nexo',name:'Joaquim',markup:1.3,condition:[45,85]}:BROKERS.find(b=>b.id===id&&!b.desk&&b.known(wallet));
export function quoteSupplyRequest(storage,brokerId,kind,id,quantity=1){const wallet=readEconomy(storage),broker=requestBroker(wallet,brokerId);return broker?requestQuote(wallet,broker,kind,id,quantity):{ok:false,reason:'unknown-broker'};}
export function orderSupply(storage,brokerId,kind,id,expected){const wallet=readEconomy(storage),broker=requestBroker(wallet,brokerId);if(!broker)return {accepted:false,reason:'unknown-broker',record:wallet};const result=placeBrokerRequest(wallet,broker,kind,id,expected);return result.accepted&&writeEconomy(storage,result.record)?result:result.accepted?{accepted:false,reason:'storage',record:wallet}:result;}
export function dismissSupply(storage,brokerId){const wallet=readEconomy(storage),result=declineBrokerRequest(wallet,brokerId);return result.accepted&&writeEconomy(storage,result.record)?result:result.accepted?{accepted:false,reason:'storage',record:wallet}:result;}
export function markSupplyMessagesRead(storage){const wallet=readEconomy(storage);return !wallet.supplyRequests?.messages.some(m=>!m.read)||writeEconomy(storage,readRequestMessages(wallet));}
