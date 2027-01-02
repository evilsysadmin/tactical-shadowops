import {finishItem,priced} from '../src/companyRate.js';
import {extraPapersItem} from '../src/contractCache.js';
import {jobExpenses} from '../src/jobExpenses.js';
// What a client owes on delivery, from the company's name when the job was
// taken and how it was left. `record` is the wallet before departure.
export const askedPay=(record,job)=>priced(record.mercenary,job).pay;
export function owed(record,job,report={}){
 const fee=askedPay(record,job);return fee+(finishItem(job,{success:true,...report},fee)?.credits??0)+(extraPapersItem(job,report,fee)?.credits??0)-jobExpenses(job,[],{fee}).total;
}
