// The company's money in the heading of every room where it can be spent.
const ROOMS=['squad-stock','operative-dossier','mercenary-clinic','personnel-archive','fixer-market'];
export function mountCrewPurses(doc=document){
 const figures=[];
 for(const id of ROOMS){
  const form=doc.getElementById(id)?.querySelector('form[method=dialog]');if(!form)continue;
  const purse=doc.createElement('p'),label=doc.createElement('small'),cash=doc.createElement('strong');
  purse.className='crew-purse';label.textContent='Fondos';purse.append(label,cash);form.before(purse);figures.push(cash);
 }
 return balance=>{const text=balance+' CR';for(const cash of figures)if(cash.textContent!==text)cash.textContent=text;};
}
