import {SIDE_JOBS,sideJobOffers,clientConcessionStatus} from './mercenarySideJobs.js';
// An advance is a portion of the fee, not a second payment. The wallet owns
// both the spendable credits and the outstanding obligation.
const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const jobFor=id=>SIDE_JOBS.find(j=>j.id===id);
export function normalizeAdvanceFinance(raw,issued,settled){
 let debt=count(raw?.debt);
 const entry=raw?.advance,job=jobFor(entry?.id);
 if(!job||!Number.isSafeInteger(entry.amount)||entry.amount<=0||entry.amount>job.pay)return {debt};
 const amount=entry.amount;
 if(entry.run===null)return {debt,advance:{id:job.id,amount,run:null}};
 if(Number.isSafeInteger(entry.run)&&entry.run===issued&&issued>settled)
  return {debt,advance:{id:job.id,amount,run:issued}};
 // Never silently forgive a grant whose deployment was superseded.
 debt=Math.min(Number.MAX_SAFE_INTEGER,debt+amount);
 return {debt};
}
export function advanceQuote(record,id){
 const finance=normalizeAdvanceFinance(record?.mercenaryFinance,record?.issued,record?.settled);
 const job=sideJobOffers(record).find(j=>j.id===id);
 if(!job||!clientConcessionStatus(record,job.client).advance||finance.debt||finance.advance||record.issued!==record.settled)return null;
 return {id:job.id,amount:Math.floor(job.pay/4),fee:job.pay};
}
export function grantAdvance(record,id){
 const quote=advanceQuote(record,id);
 if(!quote||record.balance>Number.MAX_SAFE_INTEGER-quote.amount)return null;
 return {...record,balance:record.balance+quote.amount,mercenaryFinance:{debt:0,advance:{id,amount:quote.amount,run:null}}};
}
export function cancelAdvance(record){
 const finance=normalizeAdvanceFinance(record.mercenaryFinance,record.issued,record.settled);
 if(!finance.advance||finance.advance.run!==null)return null;
 const refund=Math.min(record.balance,finance.advance.amount);
 return {...record,balance:record.balance-refund,mercenaryFinance:{debt:finance.debt+finance.advance.amount-refund}};
}
export function bindAdvance(record,request,run){
 const finance=normalizeAdvanceFinance(record.mercenaryFinance,record.issued,record.settled);
 if(!finance.advance)return {ok:true,finance};
 if(finance.advance.run!==null||request?.id!==finance.advance.id||
    (request?.terms??'standard')!=='standard')return {ok:false};
 return {ok:true,finance:{...finance,advance:{...finance.advance,run}}};
}
export function settleAdvance(record,run,patronPayment,success){
 const finance=normalizeAdvanceFinance(record.mercenaryFinance,record.issued,record.settled);
 const advance=finance.advance;
 if(advance&&(advance.run!==run||!patronPayment))return {ok:false};
 if(!patronPayment)return {ok:true,finance,payment:null};
 let debt=finance.debt;
 if(!success){
  if(advance&&debt>Number.MAX_SAFE_INTEGER-advance.amount)return {ok:false};
  return {ok:true,finance:{debt:debt+(advance?.amount??0)},payment:patronPayment};
 }
 const prepaid=advance?.amount??0;
 if(!Number.isSafeInteger(patronPayment.total)||patronPayment.total<0)return {ok:false};
 // A man delivered dead may be worth less than what was already handed over:
 // the night is settled all the same, and the difference is owed.
 if(prepaid>patronPayment.total){
  const short=prepaid-patronPayment.total;if(debt>Number.MAX_SAFE_INTEGER-short)return {ok:false};
  return {ok:true,finance:{debt:debt+short},payment:{items:[...patronPayment.items,{label:'Anticipo ya abonado',credits:-patronPayment.total}],total:0}};
 }
 const withheld=Math.min(debt,patronPayment.total-prepaid);
 const items=[...patronPayment.items];
 if(prepaid)items.push({label:'Anticipo ya abonado',credits:-prepaid});
 if(withheld)items.push({label:'Amortización de deuda',credits:-withheld});
 return {ok:true,finance:{debt:debt-withheld},payment:{items,total:patronPayment.total-prepaid-withheld}};
}
