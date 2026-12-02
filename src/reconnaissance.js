// Fictional game dossier: numeric summaries only, no live positions or simulation changes.
export const RECON_COST=25;
export function reconScope(parts){
 if(!Array.isArray(parts))return null;
 const key=JSON.stringify(parts);
 return key.length<=512?key:null;
}
export function normalizeRecon(value,issued){
 if(!value||value.issued!==issued||!Number.isSafeInteger(issued)||issued<0||typeof value.key!=='string'||!value.key.length||value.key.length>512||![1,2].includes(value.tier))return null;
 return {key:value.key,issued,tier:value.tier};
}
export function reconQuote(wallet,key){
 const current=normalizeRecon(wallet?.recon,wallet?.issued);
 if(typeof key!=='string'||!key.length||key.length>512)return {ok:false,reason:'scope',tier:0,cost:0};
 const tier=current?.key===key?current.tier:0;
 const replacing=!!current&&current.key!==key;
 if(tier===2)return {ok:false,reason:'complete',tier,cost:0,replacing};
 const ok=Number.isSafeInteger(wallet?.balance)&&wallet.balance>=RECON_COST;
 return {ok,reason:ok?null:'funds',tier,cost:RECON_COST,replacing};
}
export function reconFacts(state,tier){
 const count=(label,items)=>Array.isArray(items)?label+': '+items.length:null;
 const sec=state?.security||{};
 const basic=[count('Vigilantes del escenario',state?.guards),count('Sistemas electrónicos',sec.sensors),count('Cerraduras electrónicas',sec.locks),count('Alarmas',sec.alarms)];
 const advanced=[count('Terminales',sec.terminals),count('Ordenadores',sec.computers),count('Conductos',state?.vents),count('Cuadros eléctricos',sec.breakers)];
 return (tier===1?basic:tier===2?[...basic,...advanced]:[]).filter(Boolean);
}
