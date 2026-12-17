import {validWeaponServiceRecord} from './weaponServiceValidation.js';
import {validateCompanyRoster} from './companyRoster.js';
import {recruitmentContacts} from './mercenaryRecruitment.js';
// The last 32 operators are retained by the ledger; totals cover all recorded
// deployments. Do not equate absence of history with zero lifetime usage.
export function weaponServiceSummary(unit,wallet){
 const record=unit?.serviceRecord;
 if(unit?.identified===false||!validWeaponServiceRecord(record))return null;
 const roster=validateCompanyRoster(wallet?.companyCheckpoint?.roster);
 const people=new Map([...(roster?.members??[]),...(roster?.fallen??[])].map(row=>[row.serviceId,row.callsign]));
 const names=id=>people.get(id)??recruitmentContacts.find(row=>'merc-'+row.id===id)?.alias??id;
 return {deployments:record.deployments,successes:record.successes,uses:record.uses,lastRun:record.lastRun,
  operators:record.operators.map(row=>({...row,name:names(row.serviceId)}))};
}
export function renderWeaponService(doc,unit,wallet){
 const summary=weaponServiceSummary(unit,wallet);
 if(!summary)return null;
 const details=doc.createElement('details');details.className='depot-weapon-service-history';details.dataset.weaponService=String(unit.serial);
 const heading=doc.createElement('summary');heading.textContent='Historial de servicio · '+summary.deployments+' operaciones';details.append(heading);
 const line=copy=>{const p=doc.createElement('small');p.className='depot-serial-assignment';p.textContent=copy;details.append(p);};
 line(summary.successes+' extracciones completadas · '+summary.uses+' usos registrados');
 line('Última operación registrada: #'+summary.lastRun);
 for(const operator of summary.operators)line(operator.name+' · '+operator.deployments+' operaciones · '+operator.uses+' usos');
 return details;
}
