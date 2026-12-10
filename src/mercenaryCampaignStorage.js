import {CONTRACTS,newCampaign,availableContracts} from './mercenaryCampaign.js';

export const CAMPAIGN_KEY='tactical-shadowops:mercenary-campaign:v1';
const natural=n=>Number.isSafeInteger(n)&&n>=0;
const mainIds=CONTRACTS.filter(c=>c.kind==='main').map(c=>c.id);
const invalid=()=>{throw new Error('Invalid mercenary campaign save');};

// Do not silently erase a damaged save or downgrade a newer version.
export function validateCampaign(raw){
  if(!raw || raw.version!==1 || !natural(raw.credits) ||
    !natural(raw.reputation) || raw.reputation>100 ||
    !natural(raw.nextRun) || raw.nextRun<1 ||
    !Array.isArray(raw.completedMain) ||
    raw.completedMain.length>mainIds.length ||
    raw.completedMain.some((id,i)=>id!==mainIds[i]) ||
    raw.completedMain.length>=raw.nextRun) invalid();
  const state={version:1,credits:raw.credits,reputation:raw.reputation,
    completedMain:[...raw.completedMain],nextRun:raw.nextRun,active:null};
  if(raw.active!==null){
    const run=raw.active;
    if(!run || !natural(run.runId) || run.runId<1 ||
      run.runId!==state.nextRun-1 || run.runId<=state.completedMain.length ||
      !availableContracts(state).some(c=>c.id===run.contractId)) invalid();
    state.active={contractId:run.contractId,runId:run.runId};
  }
  return state;
}

export function loadCampaign(storage=globalThis.localStorage){
  const raw=storage.getItem(CAMPAIGN_KEY);
  return raw===null ? newCampaign() : validateCampaign(JSON.parse(raw));
}

// Single-writer adapter: keep the entire campaign in one storage record.
// A caller must only publish the returned state after setItem succeeds.
// Cross-tab locking and inventory/treasury atomicity belong to integration.
export function saveCampaign(state,storage=globalThis.localStorage){
  const validated=validateCampaign(state);
  // A bad or unsupported existing record must not be overwritten.
  const current=storage.getItem(CAMPAIGN_KEY);
  if(current!==null) validateCampaign(JSON.parse(current));
  storage.setItem(CAMPAIGN_KEY,JSON.stringify(validated));
  return validated;
}
