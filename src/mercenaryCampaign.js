// Mercenary company progression is independent of operative XP and free play.
// Pure, JSON-serializable domain state. Nexo and mission adapters come next.
// Amounts are provisional integer credits, not yet connected to the inventory.
const define = value => Object.freeze(value);
export const CONTRACTS = Object.freeze([
  define({id:'ledger-01',kind:'main',requires:null,minReputation:0,mapId:'warehouse-v1',client:'Mantis',title:'Un encargo sencillo',brief:'Recupera un expediente retenido en el almacén. No preguntes por su contenido.',pay:140,intelConfidence:40,complexity:1,lootRights:'allowed'}),
  define({id:'ledger-02',kind:'main',requires:'ledger-01',minReputation:0,mapId:'black-envelope',client:'Mantis',title:'Cabos sueltos',brief:'Recupera el expediente de las oficinas. El cliente insiste en que no existe relación con el encargo anterior.',pay:190,intelConfidence:45,complexity:2,lootRights:'allowed'}),
  define({id:'ledger-03',kind:'main',requires:'ledger-02',minReputation:0,mapId:'lab-v1',client:'Helix',title:'El libro negro',brief:'Un nuevo contacto ofrece comprar información sobre las operaciones anteriores. Recupera el registro original.',pay:300,intelConfidence:60,complexity:3,lootRights:'allowed'}),
  define({id:'side-warehouse',kind:'side',requires:null,minReputation:0,mapId:'warehouse-v1',client:'Rook',title:'Documentación extraviada',brief:'Recupera documentación de un almacén. Pago al entregar.',pay:90,intelConfidence:50,complexity:1,lootRights:'allowed'}),
  define({id:'side-docks',kind:'side',requires:null,minReputation:10,mapId:'docks-v1',client:'Rook',title:'Manifiesto de carga',brief:'Recupera el manifiesto retenido en el muelle.',pay:230,intelConfidence:65,complexity:2,lootRights:'allowed'})
]);
const lookup = id => CONTRACTS.find(c => c.id === id);
const natural = value => Number.isSafeInteger(value) && value >= 0;
export function newCampaign() {
  return {version:1,credits:180,reputation:0,completedMain:[],nextRun:1,active:null};
}
// Main chapters never require side-contract grind. Side contracts may repeat.
export function availableContracts(state) {
  if (state.active) return [];
  return CONTRACTS.filter(c => state.reputation >= c.minReputation &&
    (!c.requires || state.completedMain.includes(c.requires)) &&
    (c.kind !== 'main' || !state.completedMain.includes(c.id)));
}
export function acceptContract(state, id) {
  const contract = availableContracts(state).find(c => c.id === id);
  if (!contract) throw new Error('Contract unavailable');
  if (!natural(state.nextRun) || state.nextRun >= Number.MAX_SAFE_INTEGER)
    throw new Error('Invalid run sequence');
  return {...state,nextRun:state.nextRun+1,active:{contractId:id,runId:state.nextRun}};
}
// Only call with verified simulation results in a future integration.
// No loot-value input: extracted items must go through the separate stash/market.
export function settleContract(state, {runId,extracted,objectiveComplete}) {
  if (!state.active || state.active.runId !== runId)
    throw new Error('Stale or unknown contract run');
  if (typeof extracted !== 'boolean' || typeof objectiveComplete !== 'boolean')
    throw new Error('Invalid mission outcome');
  const contract = lookup(state.active.contractId);
  if (!contract) throw new Error('Unknown active contract');
  const success = extracted && objectiveComplete;
  const pay = success ? contract.pay : 0;
  if (!natural(state.credits) || !natural(state.credits+pay))
    throw new Error('Invalid treasury');
  const reputation = Math.min(100,Math.max(0,state.reputation+(success ? (contract.kind==='main'?5:3) : -2)));
  return {...state,credits:state.credits+pay,reputation,active:null,
    completedMain:success && contract.kind==='main'
      ? [...state.completedMain,contract.id] : [...state.completedMain]};
}
