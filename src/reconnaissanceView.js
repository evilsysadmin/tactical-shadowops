import {gunAdvice} from './gunAdvice.js';
import {reconQuote,reconFacts} from './reconnaissance.js';
const panels=new WeakMap();
export function renderReconnaissance(anchor,{wallet,key,state,allowed,buy,city=null}){
 let panel=panels.get(anchor);
 if(!panel){
  const doc=anchor.ownerDocument,details=doc.createElement('details'),summary=doc.createElement('summary'),note=doc.createElement('p'),facts=doc.createElement('ul'),says=doc.createElement('div'),button=doc.createElement('button'),status=doc.createElement('p');
  details.className='dossier-journal';details.id='briefing-nexo-intel';summary.textContent='Dossier de Joaquim';
  note.className='briefing-note';button.type='button';status.setAttribute('role','status');
  says.className='gun-advice';facts.className='recon-facts';details.append(summary,note,says,facts,button,status);anchor.after(details);
  panel={details,note,facts,says,button,status,key:null};panels.set(anchor,panel);
 }
 if(panel.key!==key){panel.key=key;panel.status.textContent='';}
 const quote=reconQuote(wallet,key);
 panel.note.textContent='Nivel '+quote.tier+'/2 · '+wallet.balance+' € disponibles. Cada nivel cuesta 25 €. Nivel 1: recuento de vigilancia y seguridad. Nivel 2: inventario adicional del escenario y perfiles de enemigos registrados. Válido para esta configuración hasta el próximo despliegue. Los contactos conservan su propia inteligencia gratuita.'+(quote.replacing?' Comprar sustituirá tu dossier anterior.':'')+(quote.reason==='funds'?' Fondos insuficientes.':'');
 panel.facts.replaceChildren(...reconFacts(state,quote.tier).map(fact=>{const li=anchor.ownerDocument.createElement('li');li.textContent=fact;return li;}));
 const words=gunAdvice({state,tier:quote.tier,wallet,city});panel.says.hidden=!words.length;
 panel.says.replaceChildren(...words.map(w=>{const d=anchor.ownerDocument,p=d.createElement('p'),who=d.createElement('b'),gun=d.createElement('strong');who.textContent=w.name+': ';gun.textContent=w.gun+'. ';p.dataset.serial=String(w.serial);p.append(who,gun,'«'+w.text+'»');if(w.wish){const wish=d.createElement('em');wish.className='gun-wish';wish.dataset.serial=String(w.wish.serial);wish.textContent='«'+w.wish.text+'»';p.append(' ',wish);}return p;}));
 panel.button.hidden=quote.tier===2;
 panel.button.disabled=!allowed||!quote.ok;
 panel.button.textContent=(quote.replacing?'Sustituir dossier':quote.tier===1?'Ampliar dossier':'Comprar dossier')+' · '+quote.cost+' €';
 panel.button.onclick=()=>{const result=buy(key,quote.tier);panel.status.textContent=result.accepted?'Inteligencia recibida.':({funds:'Fondos insuficientes.',stale:'La configuración ha cambiado.',storage:'No se pudo guardar la compra.'}[result.reason]||'Compra no disponible.');};
}
